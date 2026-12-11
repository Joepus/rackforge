// [node.script] helper of RackForge: files and folders (Max can't make folders), the kit maps, and the
// Drum Rack preset (.adg). tools/bundle.js glues the engine modules and this file into
// max/rackforge-node-v<version>.js.
//
// From the device ([v8] outlet 3):
//   init                       -> "root <User Library or folder>" "maps <labels json>"
//   setroot <folder>           use this folder instead of the User Library (kept in the prefs file)
//   prepare <json>             {kit, map, mode} -> "prepared <json>" {dir, kit, notes, names}
//   part <json>                one sample written: {note, vmin, vmax, rr, vel, frames, sr, file}
//   build <json>               {velScale} -> "built <adg path>"
//   rebuild <json>             the last kit again (names / chokes / Dynamics changed) -> "built <path>"
//   reveal                     show the last kit's preset in Finder / Explorer
// Errors: "error <text>"
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const zlib = require('zlib');
const cp = require('child_process');
let Max;
try { Max = require('max-api'); } catch (e) { Max = null; }     // the tests run without Max

const MAPS = require('./maps');
const ADG = require('./adg');
const PLAN = require('./plan');
const T = require('./templates');

const IS_WIN = process.platform === 'win32';
const PREFS = path.join(IS_WIN ? (process.env.APPDATA || os.homedir()) : path.join(os.homedir(), 'Library', 'Application Support'), 'RackForge', 'prefs.json');

let state = { root: null, maps: MAPS.MAPS.slice(), kit: null };

function out() { if (Max) Max.outlet.apply(Max, arguments); else (module.exports.sink || function () {}).apply(null, arguments); }
function fail(e) { out('error', String((e && e.message) || e)); }
function slash(p) { return p.replace(/\\/g, '/'); }

function readPrefs() { try { return JSON.parse(fs.readFileSync(PREFS, 'utf8')); } catch (e) { return {}; } }
function writePrefs(p) { try { fs.mkdirSync(path.dirname(PREFS), { recursive: true }); fs.writeFileSync(PREFS, JSON.stringify(p, null, 1)); } catch (e) { } }

// The User Library: Folder… (the prefs file), else the one Live itself uses (Library.cfg in Live's preferences,
// newest Live first), else Live's default places, else a RackForge folder in Documents. (0.3 skipped Live's own
// setting and wrote to ~/Music/Ableton/User Library while Joep's Live uses one on another drive.)
function liveUserLibrary(prefsDir) {
  const base = prefsDir || (IS_WIN ? path.join(process.env.APPDATA || '', 'Ableton') : path.join(os.homedir(), 'Library', 'Preferences', 'Ableton'));
  let dirs;
  try { dirs = fs.readdirSync(base); } catch (e) { return null; }
  const cfgs = dirs.map(function (d) {
    const f = IS_WIN ? path.join(base, d, 'Preferences', 'Library.cfg') : path.join(base, d, 'Library.cfg');
    try { return { f: f, t: fs.statSync(f).mtimeMs }; } catch (e) { return null; }
  }).filter(Boolean).sort(function (a, b) { return b.t - a.t; });     // the Live used last first
  for (const c of cfgs) {
    try {
      const x = fs.readFileSync(c.f, 'utf8');
      const m = /<UserLibrary>[\s\S]*?<ProjectName Value="([^"]*)"[\s\S]*?<ProjectPath Value="([^"]*)"/.exec(x);
      if (!m) continue;
      const dir = path.join(unxml(m[2]), unxml(m[1]));
      if (fs.existsSync(dir)) return dir;
    } catch (e) { }
  }
  return null;
}
function unxml(s) { return s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); }

function findRoot() {
  if (process.env.RACKFORGE_ROOT) return process.env.RACKFORGE_ROOT;      // tests
  const p = readPrefs();
  if (p.root && fs.existsSync(p.root)) return p.root;
  const live = liveUserLibrary();
  if (live) return live;
  const home = os.homedir();
  const guesses = IS_WIN
    ? [path.join(home, 'Documents', 'Ableton', 'User Library'), path.join(home, 'OneDrive', 'Documents', 'Ableton', 'User Library')]
    : [path.join(home, 'Music', 'Ableton', 'User Library')];
  for (const g of guesses) if (fs.existsSync(g)) return g;
  return path.join(home, 'Documents', 'RackForge');
}

// rackforge-maps.json next to the device: { "custom": {...}, "anyname": {...} } — "custom" fills the
// Custom slot of the Map menu; the rest are kept for later versions (the menu is fixed for Push).
function loadMaps(dir) {
  state.maps = MAPS.MAPS.slice();
  const f = path.join(dir || __dirname, 'rackforge-maps.json');
  if (!fs.existsSync(f)) return;
  try {
    const j = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (j.custom) state.maps[2] = MAPS.fromJson('custom', j.custom);
    if (j.ezd3) state.maps[0] = merge(MAPS.EZD3, MAPS.fromJson('ezd3', j.ezd3));
    if (j.gm) state.maps[1] = merge(MAPS.GM, MAPS.fromJson('gm', j.gm));
  } catch (e) { fail('rackforge-maps.json: ' + e.message); }
}
function merge(base, extra) {
  return { id: base.id, label: base.label, notes: Object.assign({}, base.notes, extra.notes) };
}

function unique(p, ext) {
  let n = 1, q = p + (ext || '');
  while (fs.existsSync(q)) { n++; q = p + ' ' + n + (ext || ''); }
  return { path: q, n: n };
}

function presetDir() { return path.join(state.root, 'Presets', 'Instruments', 'Drum Rack', 'RackForge'); }
// 0.6: one folder per kit, the preset and its samples together (Joep: copying to Push must be easy and reliable):
//   <User Library>/Presets/Instruments/Drum Rack/RackForge/<kit>/<kit>.adg  +  …/<kit>/Samples/*.wav
// The preset points at its samples relative to itself (RelativePathType 1, "Samples/<file>"), so the kit folder
// works wherever it is copied: another User Library, Push 3's, a USB stick.
function kitDir(kit) { return path.join(presetDir(), kit); }

function init() {
  state.root = findRoot();
  loadMaps(__dirname);
  out('root', slash(state.root));
  out('maps', JSON.stringify(state.maps.map(function (m) { return m.label + ' (' + Object.keys(m.notes).length + ')'; })));
}

function setroot(dir) {
  dir = String(dir).replace(/\/$/, '');
  if (!fs.existsSync(dir)) return fail('folder not found: ' + dir);
  state.root = dir;
  const p = readPrefs(); p.root = dir; writePrefs(p);
  out('root', slash(dir));
}

function prepare(j) {
  state.root = findRoot();          // looked up again at every CONVERT: a library moved in Live's Settings counts at once
  out('root', slash(state.root));
  const map = state.maps[j.map | 0] || state.maps[0];
  const name = PLAN.clean(j.kit || 'Drum Kit') || 'Drum Kit';
  // one name for the preset and the samples folder, free in both
  let n = 1, kit = name;
  while (fs.existsSync(kitDir(kit)) || fs.existsSync(path.join(presetDir(), kit + '.adg'))) { n++; kit = name + ' ' + n; }
  const dir = path.join(kitDir(kit), 'Samples');
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(presetDir(), { recursive: true });
  const notes = (j.mode | 0) === 1 ? Array.from({ length: 128 }, function (_, i) { return i; }) : MAPS.mappedNotes(map);
  if (!notes.length) throw new Error('the ' + map.label + ' map has no notes (add them to rackforge-maps.json, or use Notes: All)');
  const names = {};
  notes.forEach(function (x) { names[x] = MAPS.padInfo(map, x).name; });
  state.kit = { name: kit, dir: dir, map: j.map | 0, mode: j.mode | 0, parts: [], created: new Date().toISOString(), source: j.source || '' };
  saveManifest();
  out('prepared', JSON.stringify({ dir: slash(dir), kit: kit, notes: notes, names: names }));
}

function saveManifest() {
  if (!state.kit) return;
  try { fs.writeFileSync(path.join(state.kit.dir, 'rackforge.json'), JSON.stringify(state.kit, null, 1)); } catch (e) { }
}

// a note whose loudest hit gave (almost) no sound: kept in rackforge.json, to tell a plugin gap from a miss
function empty(j) {
  if (!state.kit) return;
  (state.kit.empty = state.kit.empty || []).push({ note: j.note | 0, vel: j.vel | 0, peakDb: j.peakDb === null ? null : +j.peakDb });
  saveManifest();
}

function part(j) {
  if (!state.kit) throw new Error('part before prepare');
  state.kit.parts.push({ note: j.note | 0, vmin: j.vmin | 0, vmax: j.vmax | 0, rr: j.rr | 0, vel: j.vel | 0,
    frames: j.frames | 0, sr: +j.sr || 48000, file: path.basename(String(j.file)), peakDb: j.peakDb });
  saveManifest();
}

// The kit (from the manifest) -> the .adg
function writeKit(opts) {
  const k = state.kit;
  if (!k || !k.parts.length) throw new Error('no samples were captured, so there is no kit to build');
  const map = state.maps[k.map] || state.maps[0];
  // the preset sits next to its Samples folder (0.6); kits made before 0.6 keep their old place
  const adgPath = path.basename(k.dir) === 'Samples' ? path.join(path.dirname(k.dir), k.name + '.adg') : path.join(presetDir(), k.name + '.adg');
  const relTo = path.basename(k.dir) === 'Samples';
  const byNote = {};
  k.parts.forEach(function (p) {
    const file = path.join(k.dir, p.file);
    if (!fs.existsSync(file)) return;
    const st = fs.statSync(file);
    (byNote[p.note] = byNote[p.note] || []).push({
      path: file, rel: relTo ? slash(path.relative(path.dirname(adgPath), file)) : slash(path.relative(state.root, file)), relType: relTo ? 1 : 6, vmin: p.vmin, vmax: p.vmax, rr: p.rr,
      frames: p.frames, sr: p.sr, size: st.size, mtime: st.mtimeMs / 1000, name: path.basename(p.file, '.wav'),
    });
  });
  const pads = Object.keys(byNote).map(Number).map(function (note) {
    const info = MAPS.padInfo(map, note);
    return { note: note, name: info.name, choke: info.choke, color: info.color, parts: byNote[note] };
  });
  const xml = ADG.buildXml(T, { name: k.name, adgPath: adgPath, pads: pads }, opts);
  fs.writeFileSync(adgPath, zlib.gzipSync(Buffer.from(xml, 'utf8')));
  k.adg = adgPath; k.velScale = opts.velScale;
  saveManifest();
  const p = readPrefs(); p.last = path.join(k.dir, 'rackforge.json'); writePrefs(p);
  out('built', JSON.stringify({ adg: slash(adgPath), kit: k.name, pads: pads.length, samples: k.parts.length }));
}

function build(j) { writeKit({ velScale: +j.velScale, rrMode: j.rrMode | 0 }); }

function rebuild(j) {
  if (!state.kit) {
    const last = readPrefs().last;
    if (!last || !fs.existsSync(last)) throw new Error('no kit to rebuild yet');
    state.kit = JSON.parse(fs.readFileSync(last, 'utf8'));
  }
  if (!state.root) init();
  if (j && j.map !== undefined && j.map !== null) state.kit.map = j.map | 0;
  loadMaps(__dirname);
  writeKit({ velScale: +j.velScale, rrMode: j.rrMode | 0 });
}

function reveal() {
  const k = state.kit, target = k && (k.adg || k.dir);
  if (!target) return fail('nothing to show yet');
  if (IS_WIN) cp.exec('explorer /select,"' + target + '"'); else cp.exec('open -R "' + target.replace(/"/g, '\\"') + '"');
}

function json(args) { return JSON.parse(args.join(' ')); }
function guard(fn) { return function () { try { fn.apply(null, arguments); } catch (e) { fail(e); } }; }

const handlers = {
  init: guard(init),
  setroot: guard(function () { setroot(Array.prototype.slice.call(arguments).join(' ')); }),
  prepare: guard(function () { prepare(json(Array.prototype.slice.call(arguments))); }),
  part: guard(function () { part(json(Array.prototype.slice.call(arguments))); }),
  empty: guard(function () { empty(json(Array.prototype.slice.call(arguments))); }),
  build: guard(function () { build(json(Array.prototype.slice.call(arguments))); }),
  rebuild: guard(function () { rebuild(json(Array.prototype.slice.call(arguments))); }),
  reveal: guard(reveal),
};
if (Max) Object.keys(handlers).forEach(function (k) { Max.addHandler(k, handlers[k]); });

module.exports = { handlers: handlers, state: state, sink: null, liveUserLibrary: liveUserLibrary };
// node.script starts after the device's own init message may have gone out: say hello by ourselves
if (Max) setTimeout(function () { handlers.init(); }, 50);
