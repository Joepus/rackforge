// [v8] of RackForge (Audio Effect, placed after the drum plugin). tools/bundle.js glues the engine
// modules and this file into max/rackforge-v<version>.js.
//
// One click (CONVERT): for every note of the map (or all 128 notes), every velocity layer and every
// round robin, RackForge Probe (MIDI Effect, before the plugin) plays the hit, this device records
// the plugin's output, trims it to the hit and writes a 32-bit float WAV. Then the node helper writes
// a Drum Rack preset (one Sampler per pad, velocity layers and round robins inside) into the User
// Library and the device makes a new MIDI track for it, selected, ready for the preset.
//
// Inlet: init · lvl <peak> · setsr <rate> · written · probe <msg..> · node <msg..>
//        map|mode|layers|rr|maxlen|tail <menu index> · dyn <0-100> · setname <words..> · folder <path>
//        convert · stop · rebuild · reveal
// Outlet 0: UI   status <text> · progress <text> · led <0/1> · busy <0/1> · kitname <text> · recvname <name> · root <text>
//                  bar <0..1> <seconds left> <text> · barphase <text> · bardone <text> · baridle  (the progress bar)
// Outlet 1: buffer~ (the recording)   sizeinsamps / clear / name / format
// Outlet 4: buffer~ (the trimmed hit)  sizeinsamps / writewave / name / format  -> its right outlet: written
// Outlet 2: record~   set <buffer> · 1 / 0
// Outlet 3: node.script
var RF = { maps: __require('maps'), plan: __require('plan'), an: __require('analyze') };

inlets = 1;
outlets = 5;

var P = { map: 0, mode: 0, layers: 3, rr: 0, maxlen: 2, tail: 2, dyn: 25 };   // menu indexes as Live restores them
var kitName = '';                 // typed by the user; empty = the plugin's name + date
var sr = 48000, level = 0;
var uid = Math.floor(Math.random() * 1e9).toString(36);
var trackId = 0, ready = false, bufName = 'rfrec_' + uid, outName = 'rfout_' + uid;
var probeSeen = 0, pollTask = null;
var job = null;                   // the running conversion
var rootText = '', lastKit = '';

function say(s) { outlet(0, 'status', String(s)); post('RackForge: ' + s + '\n'); }
function prog(s) { outlet(0, 'progress', String(s)); }
function args(a) { return Array.prototype.slice.call(a); }
function now() { return Date.now(); }

// ------------------------------------------------------------------ set-up
function init() {
  outlet(1, 'name', bufName);
  outlet(1, 'format', 'float32');
  outlet(4, 'name', outName);
  outlet(4, 'format', 'float32');
  outlet(2, 'set', bufName);
  var t = new Task(function () {
    try {
      trackId = findTrackId();
      outlet(0, 'recvname', 'set', 'rf_cap_' + trackId);
      ready = true;
      outlet(3, 'init');
      ping();
      if (!pollTask) { pollTask = new Task(idlePoll, this); pollTask.interval = 1500; pollTask.repeat(); }
      say('Ready. Put RackForge Probe before the drum plugin, then press CONVERT.');
    } catch (e) { say('could not reach Live: ' + e.message); }
  }, this);
  t.schedule(300);
}

// The track this device sits on (also inside racks): both devices talk on that track's id.
function findTrackId() {
  var o = new LiveAPI('this_device');
  for (var i = 0; i < 12; i++) {
    o = new LiveAPI('id ' + parseId(o.get('canonical_parent')));
    if (String(o.type) === 'Track') return o.id;
  }
  throw new Error('no track found');
}
function parseId(v) { v = [].concat(v); return v[v.length - 1]; }

function ping() { if (ready) messnamed('rf_probe_' + trackId, 'ping'); }
function idlePoll() {
  if (!job) ping();
  outlet(0, 'led', job || now() - probeSeen < 4000 ? 1 : 0);
}

// The plugin's name: the device just before this one in the same chain
function pluginName() {
  try {
    var me = new LiveAPI('this_device');
    var parent = new LiveAPI('id ' + parseId(me.get('canonical_parent')));
    var ids = [].concat(parent.get('devices')).filter(function (x) { return x !== 'id'; }).map(String);
    var i = ids.indexOf(String(me.id));
    for (var k = i - 1; k >= 0; k--) {
      var d = new LiveAPI('id ' + ids[k]);
      if (Number(d.get('type')) === 1 || String(d.get('class_name')).indexOf('Plugin') !== -1) return String(d.get('name'));
    }
    if (i > 0) return String(new LiveAPI('id ' + ids[i - 1]).get('name'));
  } catch (e) { }
  return 'Drum Kit';
}

// ------------------------------------------------------------------ inlet
function lvl(v) { level = +v; }
function setsr(v) { if (+v > 0) sr = +v; }
function written() { if (job && job.state === 'write') job.writtenAt = now(); }
function probe() {
  var a = args(arguments);
  if (a[0] === 'hello') { probeSeen = now(); outlet(0, 'led', 1); }
}
function node() {
  var a = args(arguments), k = a.shift(), rest = a.join(' ');
  if (k === 'prepared' && job && job.state === 'prepare') return prepared(JSON.parse(rest));
  if (k === 'built') return built(JSON.parse(rest));
  if (k === 'root') { rootText = 'Kits go to: ' + rest; if (!job) prog(rootText); return; }
  if (k === 'error') {
    say('Error: ' + rest);
    if (job) { if (job.emptyNotes) prog('No sound from the plugin on: ' + job.emptyNotes.join(', ')); outlet(0, 'barphase', 'Error'); finish(false); }
    return;
  }
}
function map(i) { P.map = i | 0; }
function mode(i) { P.mode = i | 0; }
function layers(i) { P.layers = i | 0; }
function rr(i) { P.rr = i | 0; }
function maxlen(i) { P.maxlen = i | 0; }
function tail(i) { P.tail = i | 0; }
function dyn(v) { P.dyn = +v; }
function setname() {
  var a = args(arguments);
  if (a[0] === 'text') a.shift();
  kitName = a.join(' ').trim();
}
function folder() { outlet(3, 'setroot', args(arguments).join(' ')); }
function reveal() { outlet(3, 'reveal'); }
function rebuild() {
  if (job) return say('Busy: press Stop first.');
  outlet(3, 'rebuild', JSON.stringify({ velScale: P.dyn / 100, map: P.map }));
  say('Rebuilding the last kit…');
}

// ------------------------------------------------------------------ CONVERT
function convert() {
  if (!ready) return say('Not ready yet: wait a second after loading.');
  if (job) return say('Already converting (Stop to cancel).');
  if (now() - probeSeen > 4000) { ping(); return say('No RackForge Probe on this track: put it BEFORE the drum plugin.'); }
  try {
    if (Number(new LiveAPI('live_set').get('is_playing'))) return say("Stop Live's transport first, so nothing else plays the drums.");
  } catch (e) { }
  var plugin = pluginName();
  job = {
    state: 'prepare', t: now(), started: now(), plugin: plugin, done: 0, silent: 0, clipped: 0, quietLayers: 0,
    layers: RF.plan.LAYER_CHOICES[P.layers] || 4, rr: RF.plan.RR_CHOICES[P.rr] || 1,
    maxlen: (RF.plan.MAXLEN_CHOICES[P.maxlen] || 6) * 1000,
    tailRel: RF.an.DB(RF.plan.TAIL_CHOICES[P.tail] !== undefined ? RF.plan.TAIL_CHOICES[P.tail] : -60),
    floor: 0, notePeak: {}, topPeaks: [], lens: [],
    st: { soundHits: 0, soundTime: 0, silentNotes: 0, silentTime: 0, soundNotes: 0, first: {}, cls: { long: [0, 0], short: [0, 0], other: [0, 0] } }, eta: -1, uiAt: 0, all: P.mode === 1,
  };
  outlet(0, 'barphase', 'Preparing…');
  outlet(0, 'busy', 1);
  var kit = kitName || RF.plan.defaultKitName(plugin);
  outlet(3, 'prepare', JSON.stringify({ kit: kit, map: P.map, mode: P.mode, source: plugin }));
  say('Preparing ' + kit + '…');
  job.tick = new Task(tick, this);
  job.tick.interval = 5;
  job.tick.repeat();
}

function prepared(info) {
  job.dir = info.dir; job.kit = info.kit; job.names = info.names;
  job.list = RF.plan.jobs(info.notes, job.layers, job.rr);
  job.i = 0;
  job.started = now();
  outlet(0, 'kitname', job.kit);
  job.overview = 'Converting ' + job.plugin + ' -> ' + job.kit + ' (' + info.notes.length + ' notes × ' + job.layers + ' layers' + (job.rr > 1 ? ' × ' + job.rr + ' rr' : '') + ')';
  prog(job.overview);
  say('Listening to the plugin\'s noise floor…');
  job.floorMax = 0;
  next('floor');
}

function next(state) { job.state = state; job.t = now(); }

function tick() {
  if (!job) return;
  var j = job, t = now() - j.t;
  if (j.list && j.hitStart && j.state !== 'build' && now() - j.uiAt >= 200) showProgress();
  if (j.state === 'prepare') { if (t > 8000) { say('Error: the node helper did not answer (is rackforge-node next to the device?)'); finish(false); } return; }
  if (j.state === 'floor') {
    // 300 ms of the plugin with nothing playing: its noise floor sets every threshold below
    if (t > 40 && level > j.floorMax) j.floorMax = level;
    if (t >= 340) {
      j.floor = Math.max(j.floorMax, RF.an.DB(-120));
      if (j.floor > RF.an.DB(-45)) say('Warning: the plugin is not quiet (' + db(j.floor) + ' dBFS): is something still playing? Hits will end at its noise.');
      startHit();
    }
    return;
  }
  if (j.state === 'settle') {
    // the previous tail has to be far below the coming hit (or at the noise floor); at most 2 s
    if (level < settleLevel(j)) { if (!j.quiet) j.quiet = now(); } else j.quiet = 0;
    if ((j.quiet && now() - j.quiet >= 30) || t > 2000) { j.quiet = 0; arm(); }
    return;
  }
  if (j.state === 'lead') {
    if (t >= 25) {
      var h = j.list[j.i];
      messnamed('rf_probe_' + trackId, 'note', h.note, h.vel);
      j.noteOn = now(); j.offSent = false; j.peak = 0;
      next('wait');
    }
    return;
  }
  if (j.state === 'wait' || j.state === 'tail') {
    var since = now() - j.noteOn;
    if (!j.offSent && since >= 60) { messnamed('rf_probe_' + trackId, 'note', j.list[j.i].note, 0); j.offSent = true; }
    if (level > j.peak) j.peak = level;
    if (j.state === 'wait') {
      if (level > Math.max(RF.an.DB(-70), j.floor * 4)) { next('tail'); j.quietAt = 0; }
      else if (since > 500) { stopRec(); next('analyze'); }
      return;
    }
    // the hit is over as soon as its tail is Tail dB below its peak (or down at the noise floor) for 100 ms
    var thr = Math.max(j.peak * j.tailRel, j.floor * 2, RF.an.DB(-100));
    if (level < thr) { if (!j.quietAt) j.quietAt = now(); } else j.quietAt = 0;
    if ((j.quietAt && now() - j.quietAt >= 100 && since > 80) || since >= j.maxlen) { stopRec(); next('analyze'); }
    return;
  }
  if (j.state === 'analyze') { if (t >= 40) analyzeHit(); return; }
  if (j.state === 'write') {
    if (j.writtenAt || t > 6000) { j.writtenAt = 0; reportPart(); advance(); }
    return;
  }
  if (j.state === 'build') { if (t > 20000) { say('Error: building the preset took too long.'); finish(false); } return; }
}

function arm() {
  var frames = Math.ceil(sr * (job.maxlen / 1000 + 1.5));
  job.frames = frames;
  outlet(1, 'sizeinsamps', frames, 2);
  outlet(1, 'clear');
  outlet(2, 1);
  job.recAt = now();
  next('lead');
}

function stopRec() { outlet(2, 0); job.recFrames = Math.min(job.frames, Math.ceil((now() - job.recAt + 80) / 1000 * sr)); }

function peekAll(buf, ch, n) {
  var out = [], CH = 65536;
  for (var i = 0; i < n; i += CH) {
    var part = buf.peek(ch, i, Math.min(CH, n - i));
    part = [].concat(part);
    for (var k = 0; k < part.length; k++) out.push(part[k]);
  }
  return out;
}

function analyzeHit() {
  var j = job, h = j.list[j.i];
  if (typeof Buffer === 'undefined') { say('Error: this Max has no Buffer object in [v8] (needs Live 12.2+ / Max 9).'); return finish(false); }
  var buf = new Buffer(bufName);
  var n = Math.min(buf.framecount(), j.recFrames || buf.framecount());
  var chans = [peekAll(buf, 1, n), buf.channelcount() > 1 ? peekAll(buf, 2, n) : null].filter(Boolean);
  var r = RF.an.analyze(chans, sr, { tailRel: j.tailRel, tailFloor: Math.max(j.floor * 2, RF.an.DB(-100)), silence: Math.max(RF.an.DB(-70), j.floor * 4) });
  if (r.silent) {
    if (h.first) {                       // the loudest hit of this note made no sound: not in this kit
      j.silent++;
      // how loud it really was: true digital silence means the plugin has nothing on this note; a level just
      // under the threshold would mean RackForge missed a (very soft) sound
      var lvlTxt = r.peak < 1e-7 ? 'digital silence' : r.peak < Math.max(j.floor * 2, RF.an.DB(-90)) ? 'silent, ' + db(r.peak) + ' dBFS of noise' : 'a sound at ' + db(r.peak) + ' dBFS, under the -70 dBFS threshold';
      (j.emptyNotes = j.emptyNotes || []).push((j.names[h.note] || RF.maps.noteName(h.note)) + ' (' + RF.maps.noteName(h.note) + ' ' + h.note + ': ' + lvlTxt + ')');
      outlet(3, 'empty', JSON.stringify({ note: h.note, vel: h.vel, peakDb: r.peak < 1e-7 ? null : db(r.peak) }));
      j.st.silentNotes++; j.st.silentTime += now() - j.hitStart; j.st.first[h.note] = 0;
      j.i = RF.plan.skipNote(j.list, j.i);
    } else { j.quietLayers++; j.i++; }   // a soft layer below the noise floor: left out of the pad
    return proceed();
  }
  if (r.clipped) j.clipped++;
  j.notePeak[h.note] = { peak: r.peak, vel: h.vel };
  if (h.first) j.topPeaks.push(r.peak);
  j.lens.push(r.frames / sr);
  // the hit alone (start to end, the end faded out) into its own buffer, which is written as the WAV.
  // (0.4.2 cropped the recording buffer with crop_samples; Live's Max ignored that, so every file was the whole
  // recording: silence before the hit and seconds of zeros after it.)
  var g = RF.an.fadeGains(r.fadeLen), fadeAt = r.fadeStart - r.start;
  outlet(4, 'sizeinsamps', r.frames, chans.length);
  var ob = new Buffer(outName);
  for (var c = 1; c <= chans.length; c++) {
    var seg = chans[c - 1].slice(r.start, r.end);
    for (var k = 0; k < r.fadeLen; k++) seg[fadeAt + k] *= g[k];
    for (var o = 0; o < seg.length; o += 65536) ob.poke(c, o, seg.slice(o, o + 65536));
  }
  var file = RF.plan.fileName(h, j.names[h.note] || RF.maps.noteName(h.note), j.rr);
  j.hit = { file: file, frames: r.frames, peakDb: Math.round(r.peakDb * 10) / 10 };
  outlet(4, 'writewave', j.dir + '/' + file);
  j.writtenAt = 0;
  next('write');
}

function reportPart() {
  var h = job.list[job.i], st = job.st, d = now() - job.hitStart;
  st.soundHits++; st.soundTime += d;
  var c = st.cls[kind(job, h.note)]; c[0] += d; c[1]++;
  if (h.first) { st.soundNotes++; st.first[h.note] = d; }
  outlet(3, 'part', JSON.stringify({ note: h.note, vmin: h.vmin, vmax: h.vmax, rr: h.rr, vel: h.vel, frames: job.hit.frames, sr: sr, file: job.hit.file, peakDb: job.hit.peakDb }));
  job.done++;
}

function advance() { job.i++; proceed(); }

function proceed() {
  var j = job;
  if (j.i >= j.list.length) {
    next('build');
    say('Writing the Drum Rack…');
    outlet(0, 'barphase', 'Writing the Drum Rack…');
    outlet(3, 'build', JSON.stringify({ velScale: P.dyn / 100 }));
    return;
  }
  startHit();
}

function db(v) { return Math.round(20 * Math.log10(Math.max(v, 1e-9))); }

// How quiet the plugin must be before the next hit: 72 dB below what that hit will peak at (from this
// note's previous hit, or the kit's loud hits), never below the noise floor. So a kick's room tail
// doesn't have to die away completely before the next soft layer, only far enough to be inaudible.
function settleLevel(j) {
  var h = j.list[j.i], prev = j.notePeak[h.note];
  // a note not heard yet may turn out silent or very soft: the last tail has to be gone (noise floor or -90 dBFS),
  // or it would be taken for this note's sound (0.5: a crash tail showed up as "peak -75 dBFS" on the next note)
  if (!prev) return Math.max(j.floor * 2, RF.an.DB(-90));
  var expect = prev.peak * Math.pow(h.vel / prev.vel, 1.6);
  return Math.max(j.floor * 2, expect * RF.an.DB(-72), RF.an.DB(-100));
}

function clock(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }

// ------------------------------------------------------------------ progress + time left
function startHit() {
  var j = job, h = j.list[j.i];
  j.hitStart = now();
  say('Recording ' + (j.names[h.note] || RF.maps.noteName(h.note)) + ' · v' + h.vel + (j.rr > 1 ? ' · take ' + h.rr : '') + (j.all ? ' (note ' + h.note + ')' : ''));
  next('settle');
}

// Seconds the rest will take, from what the hits so far took: a note whose loudest hit is done takes
// about that long per hit (cymbals ring longer than kicks); a note not reached yet takes the average,
// or next to nothing if it turns out silent (likely in Notes: All).
// What kind of pad a note is, from its name: cymbals and open hats ring long, drums and closed hats don't.
function kind(j, note) {
  var n = j.names[note] || '';
  if (/open|half|splash/i.test(n)) return 'long';
  var p = RF.maps.guessPiece(n);
  if (p === 'crash' || p === 'china' || p === 'splash' || p === 'ride') return 'long';
  if (p === 'kick' || p === 'snare' || p === 'tom' || p === 'hihat') return 'short';
  return 'other';
}

function estimate(j) {
  var st = j.st;
  var avgS = st.soundHits ? st.soundTime / st.soundHits : 1500;
  // a sounding hit of each kind: what that kind took so far, else a guess (long ones ring most of Max length)
  var guess = { long: Math.min(j.maxlen * 0.7, 5000) + 400, short: 1000, other: avgS }, per = {};
  ['long', 'short', 'other'].forEach(function (k) { var c = st.cls[k]; per[k] = c[1] ? c[0] / c[1] : guess[k]; });
  var avgQ = st.silentNotes ? st.silentTime / st.silentNotes : 650;
  var prior = j.all ? 0.75 : 0.05, w = 4;                 // before much is known: All mode is mostly empty notes
  var pSil = (st.silentNotes + prior * w) / (st.silentNotes + st.soundNotes + w);
  var rem = 0;
  for (var k = j.i; k < j.list.length; k++) {
    var h = j.list[k], f = st.first[h.note];
    var e = per[kind(j, h.note)];
    if (f !== undefined) rem += f;
    else if (h.first) rem += pSil * avgQ + (1 - pSil) * e;
    else rem += (1 - pSil) * e;
  }
  // the hit being recorded now: part of it is behind us
  var cur = j.list[j.i], curEst = st.first[cur.note] !== undefined ? st.first[cur.note] : avgS;
  rem -= Math.min(now() - j.hitStart, curEst * 0.95);
  return Math.max(0, rem / 1000);
}

function showProgress() {
  var j = job, t = now();
  var est = estimate(j), dt = (t - (j.uiAt || t)) / 1000;
  // follow the estimate smoothly and count down in real time, so the clock never jumps around
  if (!isFinite(est)) return;
  j.eta = !(j.eta >= 0) ? est : Math.max(0, j.eta - dt + 0.12 * (est - (j.eta - dt)));
  j.uiAt = t;
  var el = (t - j.started) / 1000;
  var frac = el + j.eta > 0 ? el / (el + j.eta) : 0;
  var known = j.st.soundHits + j.st.silentNotes;
  outlet(0, 'bar', frac, known >= 2 ? Math.round(j.eta) : -1,
    'hit ' + Math.min(j.i + 1, j.list.length) + ' / ' + j.list.length + ' · ' + j.done + ' samples' +
    (j.silent ? ' · ' + j.silent + (j.silent === 1 ? ' empty note' : ' empty notes') : ''));
  if (j.lens.length && j.lens.length !== j.lensShown) {
    j.lensShown = j.lens.length;
    var avg = j.lens.reduce(function (a, b) { return a + b; }, 0) / j.lens.length;
    prog(j.overview + ' · last hit ' + j.lens[j.lens.length - 1].toFixed(2) + ' s (average ' + avg.toFixed(2) + ' s) · noise floor ' + db(j.floor) + ' dBFS');
  }
}

function built(info) {
  var warn = [];
  if (job && job.clipped) warn.push(job.clipped + ' samples peaked at or above 0 dBFS (float WAV, so nothing is lost; turn the plugin down if you like)');
  if (job && job.quietLayers) warn.push(job.quietLayers + ' very soft hits were below -70 dBFS and left out');
  if (job && job.emptyNotes && !job.all) warn.unshift('No sound from the plugin on: ' + job.emptyNotes.join(', ') + ' (its map differs there: try Notes: All)');
  var fresh = !!job, took = job ? clock((now() - job.started) / 1000) : '';
  if (job) finish(true);
  outlet(0, 'bardone', info.pads + ' pads · ' + info.samples + ' samples' + (took ? ' · took ' + took : ''));
  prog(warn.length ? warn.join(' · ') : rootText);
  lastKit = info.kit;
  if (fresh) { say('Done: double-click "' + info.kit + '" in the browser (User Library > Presets > Instruments > Drum Rack > RackForge > ' + info.kit + ') to load it on the new, selected track.'); newTrack(info.kit); }
  else say('Rebuilt "' + info.kit + '" in User Library > Presets > Instruments > Drum Rack > RackForge > ' + info.kit + '.');
}

// A new MIDI track right after this one, named after the kit and selected: double-click the preset
// in the browser and it lands there.
function newTrack(kit) {
  var t = new Task(function () {
    try {
      var path = String(new LiveAPI('id ' + trackId).unquotedpath || new LiveAPI('id ' + trackId).path).replace(/"/g, '');
      var m = /live_set tracks (\d+)/.exec(path);
      var song = new LiveAPI('live_set');
      var idx = m ? Number(m[1]) + 1 : -1;
      song.call('create_midi_track', idx);
      var tr = new LiveAPI(idx >= 0 ? 'live_set tracks ' + idx : 'live_set tracks ' + (song.getcount('tracks') - 1));
      tr.set('name', kit);
      new LiveAPI('live_set view').set('selected_track', 'id', tr.id);
    } catch (e) { post('RackForge: new track: ' + e.message + '\n'); }
  }, this);
  t.schedule(50);
}

function stop() {
  if (!job) return;
  outlet(2, 0);
  messnamed('rf_probe_' + trackId, 'panic');
  var kept = job.done;
  outlet(0, 'barphase', 'Stopped');
  finish(false);
  say('Stopped. ' + kept + ' samples were kept; CONVERT starts a new kit.');
}

function finish(ok) {
  if (job && job.tick) job.tick.cancel();
  if (job && job.state !== 'build') outlet(2, 0);
  job = null;
  outlet(0, 'busy', 0);
}

function notifydeleted() { if (job && job.tick) job.tick.cancel(); if (pollTask) pollTask.cancel(); }
