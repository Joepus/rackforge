#!/usr/bin/env node
'use strict';
// Generates the two devices (Forge suite style: the patches are code, built here, never edited in Max):
//   max/RackForge.amxd        Audio Effect, after the drum plugin: records, trims, writes the kit
//   max/RackForge Probe.amxd  MIDI Effect, before the drum plugin: plays the hits RackForge asks for
// plus the .maxpat twins for reading.
const fs = require('fs');
const path = require('path');
const F = require('./files');
const PLAN = require('../engine/plan');
const { amxd } = require('./amxd');

function Patch() {
  const P = { boxes: [], lines: [], ids: {} };
  P.add = function (b, inl, outl) { P.boxes.push({ box: b }); P.ids[b.id] = { inl: inl, outl: outl }; return b; };
  P.obj = function (id, text, x, y, w, inl, outl, extra) {
    return P.add(Object.assign({ id: id, maxclass: 'newobj', text: text, numinlets: inl, numoutlets: outl,
      outlettype: new Array(outl).fill(''), patching_rect: [x, y, w || 120, 22] }, extra || {}), inl, outl);
  };
  P.msg = function (id, text, x, y, w) {
    return P.add({ id: id, maxclass: 'message', text: text, numinlets: 2, numoutlets: 1, outlettype: [''], patching_rect: [x, y, w || 80, 22] }, 2, 1);
  };
  P.live = function (id, cls, x, y, w, h, inl, outl, valueof, extra) {
    return P.add(Object.assign({ id: id, maxclass: cls, numinlets: inl, numoutlets: outl, outlettype: new Array(outl).fill(''),
      patching_rect: [x, y, w, h], parameter_enable: valueof ? 1 : 0, varname: valueof ? valueof.parameter_longname : id,
      saved_attribute_attributes: valueof ? { valueof: valueof } : undefined }, extra || {}), inl, outl);
  };
  P.comment = function (id, text, rect, extra) {
    return P.add(Object.assign({ id: id, maxclass: 'comment', text: text, fontsize: 9.5, numinlets: 1, numoutlets: 0,
      patching_rect: [rect[0] + 1200, rect[1] + 600, rect[2], rect[3]], presentation: 1, presentation_rect: rect,
      textcolor: [0.82, 0.82, 0.82, 1] }, extra || {}), 1, 0);
  };
  P.show = function (id, rect) { const b = P.boxes.find(function (x) { return x.box.id === id; }).box; b.presentation = 1; b.presentation_rect = rect; };
  P.wire = function (a, ao, b, bi) { P.lines.push({ patchline: { source: [a, ao], destination: [b, bi] } }); };
  P.check = function () {
    const seen = {};
    P.boxes.forEach(function (b) { if (seen[b.box.id]) throw new Error('two boxes with the id ' + b.box.id); seen[b.box.id] = 1; });
    for (const l of P.lines) {
      const [a, ao] = l.patchline.source, [b, bi] = l.patchline.destination;
      if (!P.ids[a] || !P.ids[b]) throw new Error('wire to unknown box ' + a + ' -> ' + b);
      if (ao >= P.ids[a].outl) throw new Error('outlet ' + ao + ' does not exist on ' + a);
      if (bi >= P.ids[b].inl) throw new Error('inlet ' + bi + ' does not exist on ' + b);
    }
  };
  P.patcher = function (width, banks) {
    P.check();
    const parameters = {};
    for (const b of P.boxes) {
      const va = b.box.saved_attribute_attributes && b.box.saved_attribute_attributes.valueof;
      if (b.box.parameter_enable && va) parameters[b.box.id] = [va.parameter_longname, va.parameter_shortname, 0];
    }
    if (banks) {
      const named = Object.keys(parameters).map(function (k) { return parameters[k][0]; });
      parameters.parameterbanks = {};
      banks.forEach(function (bank, i) {
        bank.parameters.forEach(function (n) { if (n !== '-' && named.indexOf(n) === -1) throw new Error('bank parameter missing: ' + n); });
        parameters.parameterbanks[String(i)] = { index: i, name: bank.name, parameters: bank.parameters };
      });
    }
    parameters.inherited_shortname = 1;
    return { patcher: {
      fileversion: 1, openinpresentation: 1, devicewidth: width,
      appversion: { major: 9, minor: 0, revision: 0, architecture: 'x64', modernui: 1 },
      classnamespace: 'box', rect: [40, 40, 1100, 760], default_fontsize: 12.0, gridsize: [15, 15],
      boxes: P.boxes, lines: P.lines, parameters: parameters,
    } };
  };
  return P;
}

// ====================================================================== RackForge (Audio Effect)
function rackforge() {
  const P = Patch(), W = 560;
  const { obj, msg, live, comment, show, wire } = P;

  // ---- audio: straight through, recorded, metered
  // plugin~ / plugout~ take CHANNEL NUMBERS: 'plugin~ 2' (0.1-0.4.2) was the right channel alone, so the kits were mono
  obj('in', 'plugin~ 1 2', 20, 20, 80, 2, 2, { outlettype: ['signal', 'signal'] });
  obj('out', 'plugout~ 1 2', 20, 300, 80, 2, 0);
  wire('in', 0, 'out', 0); wire('in', 1, 'out', 1);
  obj('rec', 'record~ rfrec_tmp 2', 120, 120, 130, 4, 1, { outlettype: ['signal'] });
  wire('in', 0, 'rec', 0); wire('in', 1, 'rec', 1);
  obj('buf', 'buffer~ rfrec_tmp 1000 2', 120, 200, 160, 1, 2, { outlettype: ['float', 'bang'] });
  obj('absL', 'abs~', 300, 60, 40, 1, 1, { outlettype: ['signal'] });
  obj('absR', 'abs~', 350, 60, 40, 1, 1, { outlettype: ['signal'] });
  wire('in', 0, 'absL', 0); wire('in', 1, 'absR', 0);
  obj('maxi', 'maximum~', 300, 90, 70, 2, 1, { outlettype: ['signal'] });
  wire('absL', 0, 'maxi', 0); wire('absR', 0, 'maxi', 1);
  obj('peak', 'peakamp~ 5', 300, 120, 80, 2, 1, { outlettype: ['float'] });
  wire('maxi', 0, 'peak', 0);
  obj('pre-lvl', 'prepend lvl', 300, 150, 80, 1, 1);
  wire('peak', 0, 'pre-lvl', 0);

  // ---- the script
  obj('v8', 'v8 ' + F.main, 300, 300, 220, 1, 5);
  obj('outbuf', 'buffer~ rfout_tmp 1000 2', 120, 280, 160, 1, 2, { outlettype: ['float', 'bang'] });
  wire('v8', 4, 'outbuf', 0);
  wire('pre-lvl', 0, 'v8', 0);
  wire('v8', 1, 'buf', 0);
  wire('v8', 2, 'rec', 0);
  obj('w-t', 't b', 120, 230, 30, 1, 1);
  wire('outbuf', 1, 'w-t', 0);                 // the trimmed hit is written from its own buffer
  msg('w-m', 'written', 120, 255, 60);
  wire('w-t', 0, 'w-m', 0); wire('w-m', 0, 'v8', 0);
  obj('dsp', 'dspstate~', 500, 20, 80, 1, 4);
  obj('pre-sr', 'prepend setsr', 500, 50, 90, 1, 1);
  wire('dsp', 1, 'pre-sr', 0); wire('pre-sr', 0, 'v8', 0);
  obj('node', 'node.script ' + F.node + ' @autostart 1 @watch 0', 600, 380, 300, 1, 2);
  wire('v8', 3, 'node', 0);
  obj('pre-node', 'prepend node', 600, 410, 90, 1, 1);
  wire('node', 0, 'pre-node', 0); wire('pre-node', 0, 'v8', 0);
  obj('recv', 'receive', 300, 220, 60, 1, 1);
  obj('pre-probe', 'prepend probe', 300, 250, 90, 1, 1);
  wire('recv', 0, 'pre-probe', 0); wire('pre-probe', 0, 'v8', 0);
  obj('print', 'print RackForge', 900, 330, 90, 1, 0);

  // ---- loading: the script first, then the menus say their (saved or initial) values
  obj('thisdevice', 'live.thisdevice', 500, 200, 100, 1, 3);
  obj('load-t', 't b b b', 500, 230, 60, 1, 3);
  wire('thisdevice', 0, 'load-t', 0);
  msg('m-init', 'init', 500, 260, 40);
  wire('load-t', 2, 'm-init', 0); wire('m-init', 0, 'v8', 0);
  wire('load-t', 1, 'dsp', 0);

  // ---- UI from the script
  const UI = ['status', 'progress', 'led', 'busy', 'kitname', 'recvname', 'bar', 'barphase', 'bardone', 'baridle'];
  obj('route-ui', 'route ' + UI.join(' '), 300, 340, 420, 1, UI.length + 1);
  wire('v8', 0, 'route-ui', 0);
  wire('route-ui', UI.length, 'print', 0);
  wire('route-ui', UI.indexOf('recvname'), 'recv', 0);

  // ---- the strip
  P.add({ id: 'bg', maxclass: 'panel', numinlets: 1, numoutlets: 0, patching_rect: [1200, 560, 40, 20], bgfillcolor: [0.16, 0.16, 0.16, 1],
    border: 0, rounded: 0, background: 1, presentation: 1, presentation_rect: [0, 0, W, 169] }, 1, 0);
  comment('title', 'RackForge', [6, 2, 80, 20], { fontsize: 14, fontface: 1, textcolor: [1.0, 0.62, 0.15, 1] });
  comment('ver', 'v' + F.version + ' · plugin -> Drum Rack', [74, 7, 150, 14], { fontsize: 8.5, textcolor: [0.6, 0.6, 0.6, 1] });
  P.add({ id: 'led', maxclass: 'led', numinlets: 1, numoutlets: 1, outlettype: ['int'], patching_rect: [1200, 520, 14, 14],
    oncolor: [0.35, 0.95, 0.35, 1], ignoreclick: 1, parameter_enable: 0, presentation: 1, presentation_rect: [478, 6, 12, 12] }, 1, 1);
  wire('route-ui', UI.indexOf('led'), 'led', 0);
  comment('l-probe', 'Probe', [492, 4, 60, 14], { fontsize: 9 });

  function label(id, text, x, y) { comment(id, text, [x, y, 80, 13], { fontsize: 9, textcolor: [0.65, 0.65, 0.65, 1] }); }
  function menu(id, name, items, init, x, y, w, cmd, info) {
    live(id, 'live.menu', 700 + x, 40 + y, w, 15, 1, 3, {
      parameter_longname: name, parameter_shortname: name, parameter_type: 2, parameter_enum: items,
      parameter_mmax: items.length - 1, parameter_initial_enable: 1, parameter_initial: [init], parameter_info: info,
    });
    show(id, [x, y, w, 15]);
    obj(id + '-c', 'prepend ' + cmd, 700 + x, 70 + y, 90, 1, 1);
    wire(id, 0, id + '-c', 0); wire(id + '-c', 0, 'v8', 0);
    wire('load-t', 0, id, 0);
  }
  const C1 = 6, C2 = 112;
  label('l-map', 'Map (pad names)', C1, 26);
  menu('map', 'Map', ['EZdrummer 3', 'General MIDI', 'Custom'], 0, C1, 39, 100, 'map',
    'Which note map the plugin uses: names, hi-hat choke and colours of the pads, and the notes Mapped records. Custom comes from rackforge-maps.json next to the device.');
  label('l-notes', 'Notes', C2, 26);
  live('mode', 'live.tab', 700 + C2, 79, 96, 15, 1, 3, {
    parameter_longname: 'Notes', parameter_shortname: 'Notes', parameter_type: 2, parameter_enum: ['Mapped', 'All'],
    parameter_mmax: 1, parameter_initial_enable: 1, parameter_initial: [0],
    parameter_info: 'Mapped: only the notes of the map (DrumForge plays exactly these). All: tries all 128 notes and keeps every one that makes a sound.',
  }, { num_lines_patching: 1, num_lines_presentation: 1 });
  show('mode', [C2, 39, 96, 15]);
  obj('mode-c', 'prepend mode', 700 + C2, 110, 90, 1, 1);
  wire('mode', 0, 'mode-c', 0); wire('mode-c', 0, 'v8', 0); wire('load-t', 0, 'mode', 0);

  label('l-layers', 'Velocity layers', C1, 60);
  menu('layers', 'Layers', PLAN.LAYER_CHOICES.map(String), 3, C1, 73, 100, 'layers',
    'Velocity layers per pad, each recorded at the top of its velocity zone. 4 is a good start; 6-8 for very dynamic kits.');
  label('l-rr', 'Round robins', C2, 60);
  menu('rr', 'Round robin', PLAN.RR_CHOICES.map(String), 0, C2, 73, 96, 'rr',
    'Takes per layer. Above 1 the Sampler alternates them (no machine-gun on fast double kicks), if the plugin varies its own hits.');
  label('l-len', 'Max length', C1, 94);
  menu('maxlen', 'Max length', PLAN.MAXLEN_CHOICES.map(function (s) { return s + ' s'; }), 2, C1, 107, 100, 'maxlen',
    'The longest a hit may ring before it is cut (with a short fade). Cymbals and room tails want 6-10 s.');
  label('l-tail', 'Tail', C2, 94);
  menu('tail', 'Tail', PLAN.TAIL_CHOICES.map(function (d) { return d + ' dB'; }), 2, C2, 107, 48, 'tail',
    'A hit ends as soon as its sound has fallen this far below its peak (or down to the plugin\'s noise floor). -60 dB keeps the full natural tail; -40/-50 dB is quicker and gives shorter samples; -70 dB for very quiet, reverby kits.');
  label('l-dyn', 'Dynamics', C2 + 52, 94);
  live('dyn', 'live.numbox', 700 + C2, 140, 44, 15, 1, 2, {
    parameter_longname: 'Dynamics', parameter_shortname: 'Dynamics', parameter_type: 0, parameter_unitstyle: 5,
    parameter_mmin: 0, parameter_mmax: 100, parameter_initial_enable: 1, parameter_initial: [25],
    parameter_info: "How much velocity also turns each sample down within its layer (the Sampler's Vol < Vel). Used when the preset is written; Rebuild applies a new value to the last kit.",
  });
  show('dyn', [C2 + 52, 107, 44, 15]);
  obj('dyn-c', 'prepend dyn', 700 + C2, 180, 90, 1, 1);
  wire('dyn', 0, 'dyn-c', 0); wire('dyn-c', 0, 'v8', 0); wire('load-t', 0, 'dyn', 0);

  // kit name + actions
  const X = 222;
  label('l-kit', 'Kit name (empty = plugin + date)', X, 26);
  P.add({ id: 'kitname', maxclass: 'textedit', numinlets: 1, numoutlets: 4, outlettype: ['', 'int', '', ''],
    patching_rect: [1000, 40, 200, 16], fontsize: 10, lines: 1, wordwrap: 0, keymode: 1, tabmode: 0, text: '',
    bgcolor: [0.1, 0.1, 0.1, 1], textcolor: [0.95, 0.95, 0.95, 1], border: 1, bordercolor: [0.3, 0.3, 0.3, 1],
    presentation: 1, presentation_rect: [X, 39, 220, 17] }, 1, 4);
  obj('kit-c', 'prepend setname', 1000, 70, 100, 1, 1);
  wire('kitname', 0, 'kit-c', 0); wire('kit-c', 0, 'v8', 0);
  obj('kit-set', 'prepend set', 1000, 100, 80, 1, 1);
  wire('route-ui', UI.indexOf('kitname'), 'kit-set', 0); wire('kit-set', 0, 'kitname', 0);

  function button(id, text, message, rect, extra) {
    live(id, 'live.text', 1000, 140 + rect[1] * 2, rect[2], rect[3], 1, 2, null,
      Object.assign({ text: text, mode: 0, fontsize: 9 }, extra || {}));
    show(id, rect);
    obj(id + '-g', 'route bang 0', 1100, 140 + rect[1] * 2, 80, 1, 3);
    wire(id, 0, id + '-g', 0);
    msg(id + '-m', message, 1190, 140 + rect[1] * 2, 70);
    wire(id + '-g', 0, id + '-m', 0); wire(id + '-g', 2, id + '-m', 0);
    wire(id + '-m', 0, 'v8', 0);
  }
  button('b-convert', 'CONVERT', 'convert', [X, 62, 140, 40],
    { fontsize: 14, fontface: 1, bgcolor: [1.0, 0.55, 0.1, 1], textcolor: [0.1, 0.1, 0.1, 1], activebgcolor: [1.0, 0.75, 0.35, 1] });
  button('b-stop', 'Stop', 'stop', [X + 146, 62, 74, 18]);
  button('b-rebuild', 'Rebuild', 'rebuild', [X + 146, 84, 74, 18]);
  button('b-show', 'Show kit', 'reveal', [448, 39, 104, 17]);
  button('b-lib', 'Folder…', 'pickfolder', [448, 62, 104, 18]);
  // Folder…: a folder dialog, then the folder to the node helper (kept for next time)
  obj('dlg', 'opendialog fold', 1300, 400, 100, 1, 2);
  obj('pick-route', 'route pickfolder', 1300, 370, 110, 1, 2);
  // the button's message goes to the dialog, not the script
  P.lines = P.lines.filter(function (l) { return !(l.patchline.source[0] === 'b-lib-m'); });
  wire('b-lib-m', 0, 'pick-route', 0);
  wire('pick-route', 0, 'dlg', 0);
  obj('conform', 'conformpath native boot', 1300, 430, 150, 1, 2);
  wire('dlg', 0, 'conform', 0);
  obj('pre-folder', 'prepend folder', 1300, 460, 100, 1, 1);
  wire('conform', 0, 'pre-folder', 0); wire('pre-folder', 0, 'v8', 0);
  comment('hint', 'Probe (MIDI Effect) goes BEFORE the plugin, RackForge AFTER it. Stop the transport, press CONVERT.', [448, 86, 110, 40],
    { fontsize: 8, textcolor: [0.55, 0.55, 0.55, 1], linecount: 3 });

  // status lines
  comment('status', 'Loading…', [6, 125, 548, 14], { fontsize: 9.5, textcolor: [0.95, 0.95, 0.95, 1] });
  comment('progress', '', [6, 155, 548, 13], { fontsize: 8.5, textcolor: [0.6, 0.6, 0.6, 1] });
  // the progress bar: done part, % and time left, hit count ([jsui] max/progress.js)
  P.add({ id: 'bar', maxclass: 'jsui', filename: F.progress, numinlets: 1, numoutlets: 0, outlettype: [],
    patching_rect: [1300, 200, 548, 14], varname: 'rf_bar', border: 0, parameter_enable: 0, ignoreclick: 1,
    presentation: 1, presentation_rect: [6, 140, 548, 14] }, 1, 0);
  [['bar', 'bar'], ['barphase', 'phase'], ['bardone', 'done'], ['baridle', 'idle']].forEach(function (b, i) {
    obj('pre-' + b[0], 'prepend ' + b[1], 1300 + i * 90, 240, 80, 1, 1);
    wire('route-ui', UI.indexOf(b[0]), 'pre-' + b[0], 0); wire('pre-' + b[0], 0, 'bar', 0);
  });
  ['status', 'progress'].forEach(function (k) {
    obj('set-' + k, 'prepend set', 1300 + UI.indexOf(k) * 90, 300, 80, 1, 1);
    wire('route-ui', UI.indexOf(k), 'set-' + k, 0); wire('set-' + k, 0, k, 0);
  });

  const patch = P.patcher(W, [{ name: 'RackForge', parameters: ['Map', 'Notes', 'Layers', 'Round robin', 'Max length', 'Tail', 'Dynamics', '-'] }]);
  return patch;
}

// ====================================================================== RackForge Probe (MIDI Effect)
function probe() {
  const P = Patch(), W = 120;
  const { obj, comment, wire } = P;
  obj('midiin', 'midiin', 20, 20, 50, 1, 1);
  obj('midiout', 'midiout', 20, 260, 55, 1, 0);
  wire('midiin', 0, 'midiout', 0);                   // DrumForge, Push, clips: straight through
  obj('thisdevice', 'live.thisdevice', 200, 20, 100, 1, 3);
  P.msg('m-init', 'init', 200, 50, 40);
  wire('thisdevice', 0, 'm-init', 0);
  obj('v8', 'v8 ' + F.probe, 200, 120, 200, 1, 2);
  wire('m-init', 0, 'v8', 0);
  obj('recv', 'receive', 200, 160, 60, 1, 1);
  wire('v8', 0, 'recv', 0);
  wire('recv', 0, 'v8', 0);
  obj('fmt', 'midiformat', 200, 200, 80, 7, 1);
  wire('v8', 1, 'fmt', 0);
  wire('fmt', 0, 'midiout', 0);
  P.add({ id: 'bg', maxclass: 'panel', numinlets: 1, numoutlets: 0, patching_rect: [500, 20, 40, 20], bgfillcolor: [0.16, 0.16, 0.16, 1],
    border: 0, rounded: 0, background: 1, presentation: 1, presentation_rect: [0, 0, W, 169] }, 1, 0);
  comment('title', 'RackForge Probe', [6, 2, 110, 36], { fontsize: 13, fontface: 1, textcolor: [1.0, 0.62, 0.15, 1], linecount: 2 });
  comment('hint', 'Put me BEFORE the drum plugin. RackForge (after the plugin) plays the hits through me. MIDI passes through.', [6, 44, 108, 80],
    { fontsize: 8.5, textcolor: [0.6, 0.6, 0.6, 1], linecount: 6 });
  comment('ver', 'v' + F.version, [6, 150, 60, 14], { fontsize: 8, textcolor: [0.45, 0.45, 0.45, 1] });
  return P.patcher(W, null);
}

const dir = path.join(__dirname, '..', 'max');
const rf = rackforge(), pr = probe();
fs.writeFileSync(path.join(dir, 'rackforge-device.maxpat'), JSON.stringify(rf, null, 1));
fs.writeFileSync(path.join(dir, 'rackforge-probe.maxpat'), JSON.stringify(pr, null, 1));
fs.writeFileSync(path.join(dir, 'RackForge.amxd'), amxd(rf, 'aaaa'));
fs.writeFileSync(path.join(dir, 'RackForge Probe.amxd'), amxd(pr, 'mmmm'));
console.log('max/RackForge.amxd (' + rf.patcher.boxes.length + ' boxes) + max/RackForge Probe.amxd (' + pr.patcher.boxes.length + ' boxes), loading ' + F.main + ' / ' + F.node + ' / ' + F.probe);
module.exports = { rackforge: rf, probe: pr };
