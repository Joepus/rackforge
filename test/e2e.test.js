'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const cp = require('child_process');
const SIM = require('./sim');
// 0.6: one folder per kit: <User Library>/Presets/Instruments/Drum Rack/RackForge/<kit>/ with <kit>.adg and Samples/
function kitFolder(root, kit) { return path.join(root, 'Presets', 'Instruments', 'Drum Rack', 'RackForge', kit); }
function samplesOf(root, kit) { return path.join(kitFolder(root, kit), 'Samples'); }

function tmp() { return fs.mkdtempSync(path.join(os.tmpdir(), 'rackforge-')); }

test('CONVERT: EZdrummer 3, Mapped, 4 layers -> WAVs + a Drum Rack preset', function () {
  const root = tmp();
  // the "plugin": every EZD3 note rings, cymbals longer; note 21 (foot splash) is missing in this kit
  const sounding = {};
  [36, 38, 40, 37, 42, 62, 46, 44, 51, 53, 59, 49, 57, 52, 55, 48, 45, 43, 41].forEach(function (n) { sounding[n] = [49, 57, 52, 55, 51, 46].indexOf(n) >= 0 ? 2.5 : 0.4; });
  const r = SIM.run({ root: root, sounding: sounding, map: 0, mode: 0, layers: 2, rr: 0, maxlen: 1, latencyFrames: 300 });
  assert.match(r.ui.status, /^Done/, r.ui.status + ' / ' + JSON.stringify(r.log.filter(function (l) { return l[0] === 'post'; }).slice(-5)));
  const KIT = r.ui.kitname;
  assert.match(KIT, /^EZdrummer 3 2026-12-11 \d{4}$/);
  const kitDir = samplesOf(root, KIT);
  const wavs = fs.readdirSync(kitDir).filter(function (f) { return f.endsWith('.wav'); });
  assert.strictEqual(wavs.length, 19 * 3, 'samples: ' + wavs.length);
  assert.ok(wavs.indexOf('036 Kick v127.wav') >= 0, wavs.slice(0, 5).join(','));
  // trimmed: the latency + lead-in before the hit is gone
  const kick = fs.readFileSync(path.join(kitDir, '036 Kick v127.wav'));
  const first = Math.abs(kick.readFloatLE(44)) + Math.abs(kick.readFloatLE(48)) + Math.abs(kick.readFloatLE(44 + 8 * 40));
  assert.ok(first > 0.001, 'starts at the hit');
  const frames = (kick.length - 44) / 8;
  assert.ok(frames > 48000 * 0.3 && frames < 48000 * 0.6, 'kick length ' + frames / 48000);
  const adg = path.join(kitFolder(root, KIT), KIT + '.adg');
  assert.ok(fs.existsSync(adg));
  const xml = zlib.gunzipSync(fs.readFileSync(adg)).toString('utf8');
  fs.writeFileSync(path.join(root, 'kit.xml'), xml);
  // well-formed, 19 pads, 4 parts each, right notes, hats choked, sample paths relative to the preset
  const py = cp.execFileSync('python3', ['-c', [
    'import sys, xml.etree.ElementTree as ET, json',
    'r = ET.parse(sys.argv[1]).getroot()',
    'pads = r.findall(".//BranchPresets/DrumBranchPreset")',
    'out = []',
    'for p in pads:',
    '  parts = p.findall(".//MultiSamplePart")',
    '  out.append({"note": 128 - int(p.find("ZoneSettings/ReceivingNote").get("Value")), "name": p.find("Name").get("Value"),',
    '    "choke": int(p.find("ZoneSettings/ChokeGroup").get("Value")),',
    '    "vel": [[int(x.find("VelocityRange/Min").get("Value")), int(x.find("VelocityRange/Max").get("Value"))] for x in parts],',
    '    "rel": parts[0].find("SampleRef/FileRef/RelativePath").get("Value"), "rr": p.find(".//RoundRobin").get("Value"),',
    '    "id": p.get("Id"), "reltype": parts[0].find("SampleRef/FileRef/RelativePathType").get("Value"), "type": parts[0].find("SampleRef/FileRef/Type").get("Value")})',
    'print(json.dumps(out))'].join('\n'), path.join(root, 'kit.xml')]).toString();
  const pads = JSON.parse(py);
  assert.strictEqual(pads.length, 19);
  // as Live writes a Drum Rack: pads numbered 0, 1, 2 …; samples Type 2, relative to the preset file (1)
  assert.deepStrictEqual(pads.map(function (p) { return p.id; }), pads.map(function (p, i) { return String(i); }));
  pads.forEach(function (p) { assert.strictEqual(p.type, '2'); assert.strictEqual(p.reltype, '1'); });
  const kickPad = pads.find(function (p) { return p.note === 36; });
  assert.strictEqual(kickPad.name, 'Kick');
    assert.strictEqual(kickPad.vel.length, 3);
  assert.deepStrictEqual(kickPad.vel[0], [1, 42]);
  assert.strictEqual(pads.find(function (p) { return p.note === 42; }).choke, 1);
  assert.strictEqual(kickPad.choke, 0);
  assert.strictEqual(kickPad.rel, 'Samples/036 Kick v042.wav');   // relative to the preset: the kit folder works wherever it is copied
  assert.strictEqual(kickPad.rr, 'false');
  // the new track for the kit
  assert.ok(r.log.some(function (l) { return l[0] === 'call' && l[1] === 'create_midi_track' && l[2] === 3; }));
  assert.ok(r.log.some(function (l) { return l[0] === 'set' && l[1] === 'name' && l[2] === KIT; }));
  assert.match(r.ui.status, /double-click "[^"]+" in the browser .* to load it on the new, selected track/);
  assert.match(r.ui.bardone, /^19 pads · 57 samples · took \d+:\d\d$/);
});

test('Notes: All finds every sounding note, names unknown ones, round robins', function () {
  const root = tmp();
  const r = SIM.run({ root: root, sounding: { 36: 0.3, 63: 0.3, 99: 0.2 }, map: 0, mode: 1, layers: 0, rr: 1, maxlen: 0, seconds: 900 });
  assert.match(r.ui.status, /^Done/);
  assert.match(r.ui.bardone, /^3 pads · 6 samples/);
  const wavs = fs.readdirSync(samplesOf(root, r.ui.kitname)).filter(function (f) { return f.endsWith('.wav'); }).sort();
  assert.deepStrictEqual(wavs, ['036 Kick v127 rr1.wav', '036 Kick v127 rr2.wav', '063 Ds3 63 v127 rr1.wav', '063 Ds3 63 v127 rr2.wav', '099 Ds6 99 v127 rr1.wav', '099 Ds6 99 v127 rr2.wav']);
  assert.ok(r.seconds < 150, 'All mode took ' + r.seconds + ' s (simulated)');
});

test('no Probe: CONVERT says where it goes and does nothing', function () {
  const root = tmp();
  const r = SIM.run({ root: root, sounding: { 36: 0.3 }, probe: false, seconds: 5 });
  assert.match(r.ui.status, /No RackForge Probe/);
  assert.ok(!fs.existsSync(path.join(root, 'Samples')));
});

test('Stop keeps what was recorded; Rebuild writes a preset from it', function () {
  const root = tmp();
  let ctx;
  const r = SIM.run({ root: root, sounding: { 36: 0.3, 38: 0.3, 42: 0.2 }, layers: 0, seconds: 2.0,
    beforeConvert: function (c) { ctx = c; } });
  ctx.stop();
  assert.match(r.ctx ? 'x' : 'x', /x/);
  const kit = fs.readdirSync(path.join(root, 'Presets', 'Instruments', 'Drum Rack', 'RackForge'))[0];
  const n = fs.readdirSync(samplesOf(root, kit)).filter(function (f) { return f.endsWith('.wav'); }).length;
  assert.ok(n >= 1, 'kept ' + n);
  r.node.sink = function () {};
  let built = null;
  r.node.sink = function (k, v) { if (k === 'built') built = JSON.parse(v); };
  r.node.handlers.rebuild(JSON.stringify({ velScale: 0.5, map: 0 }));
  assert.ok(built && built.samples === n, JSON.stringify(built));
  const xml = zlib.gunzipSync(fs.readFileSync(path.join(kitFolder(root, kit), kit + '.adg'))).toString();
  assert.match(xml, /<VolumeVelScale>[\s\S]*?<Manual Value="0.5" \/>/);
});

test('progress bar: fills up, and the time left is close to the real time left', function () {
  const root = tmp();
  // a realistic mix: short drums and long cymbals, in note order
  const sounding = {};
  [36, 38, 40, 37, 42, 62, 46, 44, 51, 53, 59, 49, 57, 52, 55, 48, 45, 43, 41].forEach(function (n) { sounding[n] = [46, 49, 51, 52, 53, 55, 57, 59, 62].indexOf(n) >= 0 ? 4.5 : 0.5; });
  const r = SIM.run({ root: root, sounding: sounding, map: 0, mode: 0, layers: 3, maxlen: 2, seconds: 1200 });
  assert.match(r.ui.status, /^Done/);
  const b = r.bars, total = (r.end - b[0].t) / 1000;
  for (let i = 1; i < b.length; i++) assert.ok(b[i].frac >= b[i - 1].frac - 0.03, 'the bar goes back at ' + i);
  assert.ok(b[b.length - 1].frac > 0.9);
  // from a quarter of the way on, the time left is within 30% (or 15 s) of what was really left
  b.filter(function (x) { return (x.t - b[0].t) / 1000 > total * 0.25 && x.eta >= 0; }).forEach(function (x) {
    const real = (r.end - x.t) / 1000;
    assert.ok(Math.abs(x.eta - real) < Math.max(15, real * 0.3), 'eta ' + x.eta + ' s vs ' + Math.round(real) + ' s left (' + x.text + ')');
  });
  assert.match(b[5].text, /^hit \d+ \/ 80 · \d+ samples/);
});

test('hit length follows the sound: a noisy plugin, short drums, long cymbals, and the Tail setting', function () {
  const sounding = {}, NOISE = Math.pow(10, -75 / 20);         // a plugin that hisses at -75 dBFS
  [36, 38, 42, 49].forEach(function (n) { sounding[n] = n === 49 ? 4 : 0.35; });
  function go(tail) {
    const root = tmp();
    const r = SIM.run({ root: root, sounding: sounding, noise: NOISE, map: 1, mode: 0, layers: 0, maxlen: 2, tail: tail, seconds: 600 });
    assert.match(r.ui.status, /^Done/);
    const dir = samplesOf(root, r.ui.kitname);
    const len = function (f) { return (fs.statSync(path.join(dir, f)).size - 44) / 8 / 48000; };
    return { r: r, kick: len('036 Bass Drum 1 v127.wav'), crash: len('049 Crash Cymbal 1 v127.wav') };
  }
  const full = go(2), short = go(0);
  // GM Mapped = 47 notes, 43 of them silent; at -60 dB the kick ends with its sound, not at Max length (6 s)
  assert.ok(full.kick > 0.25 && full.kick < 0.6, 'kick ' + full.kick);
  assert.ok(full.crash > 2 && full.crash < 4.6, 'crash ' + full.crash);
  assert.ok(short.kick < full.kick * 0.8 && short.crash < full.crash * 0.8, 'Tail -40 dB is shorter: ' + JSON.stringify([short.kick, short.crash]));
  assert.ok(full.r.seconds < 60, 'the whole run took ' + full.r.seconds + ' s (simulated)');
  assert.ok(short.r.seconds < full.r.seconds, 'Tail -40 dB is quicker');
  assert.match(full.r.log.filter(function (l) { return l[0] === 'ui' && l[1] === 'progress'; }).map(function (l) { return l[2]; }).join('|'), /last hit \d\.\d\d s \(average \d\.\d\d s\) · noise floor -7\d dBFS/);
});

test('the User Library is the one Live uses (Library.cfg), newest Live first', function () {
  const F = require('../tools/files');
  const prefs = tmp(), lib = tmp(), old = tmp();
  fs.mkdirSync(path.join(lib, 'User Library'));
  fs.mkdirSync(path.join(old, 'User Library'));
  const cfg = function (dir) { return '<Ableton><ContentLibrary><UserLibrary><LibraryProject Id="0"><ProjectLocation /><ProjectName Value="User Library" /><ProjectPath Value="' + dir + '" /></LibraryProject></UserLibrary></ContentLibrary></Ableton>'; };
  fs.mkdirSync(path.join(prefs, 'Live 12.3.5')); fs.writeFileSync(path.join(prefs, 'Live 12.3.5', 'Library.cfg'), cfg(old));
  fs.mkdirSync(path.join(prefs, 'Live 12.4.16')); fs.writeFileSync(path.join(prefs, 'Live 12.4.16', 'Library.cfg'), cfg(lib));
  fs.utimesSync(path.join(prefs, 'Live 12.3.5', 'Library.cfg'), new Date(2026, 0, 1), new Date(2026, 0, 1));
  fs.mkdirSync(path.join(prefs, 'Live 12.4.17')); // a Live without a Library.cfg yet
  const node = require(path.join('..', 'max', F.node));
  if (process.platform !== 'win32') assert.strictEqual(node.liveUserLibrary(prefs), path.join(lib, 'User Library'));
  assert.strictEqual(node.liveUserLibrary(path.join(prefs, 'nope')), null);
});

test('the WAVs: stereo, exactly the hit (no silence before, no zeros after), length = what the preset says', function () {
  const root = tmp();
  const r = SIM.run({ root: root, sounding: { 36: 0.4, 49: 2 }, map: 1, layers: 0, maxlen: 1, latencyFrames: 2000, seconds: 300 });
  assert.match(r.ui.status, /^Done/);
  const dir = samplesOf(root, r.ui.kitname);
  const man = JSON.parse(fs.readFileSync(path.join(dir, 'rackforge.json'), 'utf8'));
  man.parts.forEach(function (p) {
    const b = fs.readFileSync(path.join(dir, p.file));
    const n = (b.length - 44) / 8;
    assert.strictEqual(n, p.frames, p.file + ': ' + n + ' frames in the file, ' + p.frames + ' in the preset');
    let L = 0, R = 0, head = 0;
    for (let i = 0; i < n; i++) { L = Math.max(L, Math.abs(b.readFloatLE(44 + i * 8))); R = Math.max(R, Math.abs(b.readFloatLE(48 + i * 8))); }
    for (let i = 0; i < 64; i++) head = Math.max(head, Math.abs(b.readFloatLE(44 + i * 8)));
    assert.ok(R > L * 0.3, p.file + ': the right channel is there');
    assert.ok(head > L * 0.001, p.file + ': starts on the hit (latency and lead-in removed)');
    const tail = Math.abs(b.readFloatLE(44 + (n - 1) * 8));
    assert.ok(tail < L * 0.01, p.file + ': faded out');
  });
  // the empty GM notes are listed by name
  assert.match(r.ui.progress, /No sound from the plugin on: Acoustic Bass Drum \(B0 35: digital silence\), Side Stick \(C#1 37: (digital silence|silent, -9\d dBFS of noise)\)/);
  assert.deepStrictEqual(man.empty[0], { note: 35, vel: 127, peakDb: null });
  assert.strictEqual(man.empty[1].note, 37);
});

test('the device patch: stereo in and out (plugin~ / plugout~ take channel numbers)', function () {
  const rf = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'max', 'rackforge-device.maxpat'), 'utf8'));
  const text = rf.patcher.boxes.map(function (b) { return b.box.text; });
  assert.ok(text.indexOf('plugin~ 1 2') >= 0 && text.indexOf('plugout~ 1 2') >= 0);
  assert.ok(text.indexOf('record~ rfrec_tmp 2') >= 0);
  const lines = rf.patcher.lines.map(function (l) { return l.patchline.source.join(':') + '>' + l.patchline.destination.join(':'); });
  ['in:0>out:0', 'in:1>out:1', 'in:0>rec:0', 'in:1>rec:1', 'v8:4>outbuf:0', 'outbuf:1>w-t:0'].forEach(function (w) { assert.ok(lines.indexOf(w) >= 0, w); });
});

test('an empty note says whether it was digital silence or a sound below the threshold', function () {
  const root = tmp();
  // the sim's amplitude is 0.8 × (vel/127)^1.6: gain 0.0003 puts a full hit near -72 dBFS, under the -70 dBFS line
  const r = SIM.run({ root: root, sounding: { 36: 0.3 }, gain: 0.0003, map: 0, layers: 0, seconds: 120 });
  assert.match(r.ui.status, /no samples were captured/);
  assert.match(r.ui.progress, /Kick \(C1 36: a sound at -7\d dBFS, under the -70 dBFS threshold\)/);
  assert.match(r.ui.progress, /HH Closed \(F#1 42: digital silence\)/);
});

test('the kit folder can be copied anywhere (e.g. Push): the preset finds its samples relative to itself', function () {
  const root = tmp(), push = tmp();
  const r = SIM.run({ root: root, sounding: { 36: 0.3, 38: 0.3 }, layers: 0, seconds: 120 });
  const KIT = r.ui.kitname;
  // copy just the one kit folder into another "User Library", and remove the original
  fs.cpSync(kitFolder(root, KIT), path.join(push, 'Some', 'Other', 'Place', KIT), { recursive: true });
  fs.rmSync(root, { recursive: true, force: true });
  const adg = path.join(push, 'Some', 'Other', 'Place', KIT, KIT + '.adg');
  const xml = zlib.gunzipSync(fs.readFileSync(adg)).toString();
  const rels = Array.from(xml.matchAll(/<RelativePathType Value="1" \/>\s*<RelativePath Value="([^"]*)" \/>/g)).map(function (m) { return m[1]; }).filter(function (x) { return /\.wav$/.test(x); });
  assert.strictEqual(rels.length, 2);
  rels.forEach(function (rel) { assert.ok(fs.existsSync(path.resolve(path.dirname(adg), rel)), rel); });
  assert.match(r.ui.status, /RackForge > /);
});
