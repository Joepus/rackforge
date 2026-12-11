'use strict';
// A small Max/Live simulator for RackForge's [v8] script: virtual clock, Task, LiveAPI, Buffer, outlets,
// messnamed, a drum "plugin" that answers Probe's notes with decaying noise, record~ and buffer~ (crop,
// writewave as a real float WAV) and the real node helper behind node.script.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const F = require('../tools/files');

function wav32(file, chans, sr) {
  const n = chans[0].length, ch = chans.length, data = Buffer.alloc(n * ch * 4);
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) data.writeFloatLE(chans[c][i], (i * ch + c) * 4);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(3, 20); h.writeUInt16LE(ch, 22); h.writeUInt32LE(sr, 24);
  h.writeUInt32LE(sr * ch * 4, 28); h.writeUInt16LE(ch * 4, 32); h.writeUInt16LE(32, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, data]));
}

function run(opts) {
  const SR = 48000, STEP = 5;
  let clock = 1e6;
  const log = [], tasks = [], bars = [];
  const ui = {};
  // the plugin: which notes sound, how long they ring
  const sounding = opts.sounding;               // { note: decaySeconds }
  const voices = [];
  let seed = 1;
  function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff * 2 - 1; }
  const latency = opts.latencyFrames || 0;
  // record~ + buffer~
  const buf = { name: 'rfrec_tmp', ch: [new Float32Array(SR), new Float32Array(SR)], recording: false, pos: 0 };
  const obuf = { name: 'rfout_tmp', ch: [new Float32Array(10), new Float32Array(10)] };
  let v8;
  process.env.RACKFORGE_ROOT = opts.root;
  const nodeMod = require(path.join('..', 'max', F.node));
  nodeMod.state.root = null; nodeMod.state.kit = null;
  nodeMod.sink = function () { const a = Array.prototype.slice.call(arguments); later(function () { v8.node.apply(null, a.map(String)); }); };
  const pending = [];
  function later(fn) { pending.push(fn); }

  function bufferMsg(sel) {
    const a = Array.prototype.slice.call(arguments, 1);
    if (sel === 'crop_samples' || sel === 'writewave') throw new Error('the recording buffer is never cropped or written (' + sel + ')');
    if (sel === 'name') buf.name = a[0];
    else if (sel === 'format') buf.format = a[0];
    else if (sel === 'sizeinsamps') { buf.ch = [new Float32Array(a[0]), new Float32Array(a[0])]; }
    else if (sel === 'clear') buf.ch.forEach(function (c) { c.fill(0); });
    else if (sel === 'crop_samples') buf.ch = buf.ch.map(function (c) { return c.slice(a[0], a[1]); });
    else if (sel === 'writewave') { fs.mkdirSync(path.dirname(a[0]), { recursive: true }); wav32(a[0], buf.ch, SR); log.push(['write', a[0]]); later(function () { v8.written(); }); }
  }
  function recMsg(v) {
    if (v === 'set') return;
    if (v === 1) { buf.recording = true; buf.pos = 0; } else if (v === 0) buf.recording = false;
  }
  const ctx = {
    post: function (s) { log.push(['post', String(s).trim()]); },
    outlet: function (n) {
      const a = Array.prototype.slice.call(arguments, 1);
      if (n === 0) { ui[a[0]] = a.slice(1).join(' '); log.push(['ui'].concat(a)); if (a[0] === 'bar') bars.push({ t: clock, frac: a[1], eta: a[2], text: a[3] }); }
      else if (n === 1) bufferMsg.apply(null, a);
      else if (n === 2) recMsg.apply(null, a);
      else if (n === 4) {
        if (a[0] === 'name') obuf.name = a[1];
        else if (a[0] === 'sizeinsamps') obuf.ch = Array.from({ length: a[2] }, function () { return new Float32Array(a[1]); });
        else if (a[0] === 'writewave') { fs.mkdirSync(path.dirname(a[1]), { recursive: true }); wav32(a[1], obuf.ch, SR); log.push(['write', a[1]]); later(function () { v8.written(); }); }
      }
      else if (n === 3) {
        const h = nodeMod.handlers[a[0]]; if (h) h.apply(null, a.slice(1).map(String));
      }
    },
    messnamed: function (name, sel, p, v) {
      log.push(['mess', name, sel, p, v]);
      if (sel === 'ping' && opts.probe !== false) later(function () { v8.probe('hello'); });
      if (sel === 'note' && v > 0 && sounding[p] !== undefined) {
        voices.push({ start: frame + latency, amp: Math.pow(v / 127, 1.6) * (opts.gain || 0.8), decay: sounding[p] });
      }
    },
    Task: function (fn, self) {
      const t = { fn: fn, interval: 0, next: Infinity, rep: false };
      t.schedule = function (ms) { t.next = clock + (ms || 0); t.rep = false; tasks.push(t); };
      t.repeat = function () { t.rep = true; t.next = clock + t.interval; tasks.push(t); };
      t.cancel = function () { t.next = Infinity; t.rep = false; };
      return t;
    },
    LiveAPI: function (p) {
      const o = { id: 7, path: '"live_set tracks 2"', unquotedpath: 'live_set tracks 2', type: 'Track' };
      o.get = function (k) {
        if (k === 'canonical_parent') return ['id', 7];
        if (k === 'devices') return ['id', 5, 'id', 6, 'id', 8];
        if (k === 'is_playing') return [0];
        if (k === 'type') return [1];
        if (k === 'class_name') return ['PluginDevice'];
        if (k === 'name') return [opts.plugin || 'EZdrummer 3'];
        return [0];
      };
      if (p === 'this_device') o.id = 8;
      if (/^live_set tracks \d+$/.test(p)) { o.unquotedpath = p; o.path = '"' + p + '"'; o.id = 40; }
      o.set = function () { log.push(['set'].concat(Array.prototype.slice.call(arguments))); };
      o.call = function () { log.push(['call'].concat(Array.prototype.slice.call(arguments))); };
      o.getcount = function () { return 3; };
      return o;
    },
    Buffer: function (name) {
      if (name === obuf.name) return {
        framecount: function () { return obuf.ch[0].length; }, channelcount: function () { return obuf.ch.length; },
        peek: function (c, i, n) { return Array.from(obuf.ch[c - 1].slice(i, i + n)); },
        poke: function (c, i, vals) { for (let k = 0; k < vals.length; k++) obuf.ch[c - 1][i + k] = vals[k]; },
      };
      return {
        framecount: function () { return buf.ch[0].length; },
        channelcount: function () { return 2; },
        peek: function (c, i, n) { return Array.from(buf.ch[c - 1].slice(i, i + n)); },
        poke: function (c, i, vals) { for (let k = 0; k < vals.length; k++) buf.ch[c - 1][i + k] = vals[k]; },
      };
    },
    Date: { now: function () { return clock; } },
    Math: Math, JSON: JSON, Array: Array, String: String, Number: Number, Object: Object, Float32Array: Float32Array, Error: Error, Infinity: Infinity,
  };
  ctx.Date = Object.assign(function () { return new Date(Date.UTC(2026, 11, 11, 15, 30)); }, ctx.Date);
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'max', F.main), 'utf8'), ctx);
  v8 = ctx;
  // node's own startup hello would come here; init the device
  let frame = 0;
  const lp = { peak: 0 };
  function step() {
    // audio for STEP ms
    const n = SR * STEP / 1000;
    let pk = 0;
    for (let i = 0; i < n; i++, frame++) {
      let l = 0, r = 0;
      for (const vc of voices) {
        if (frame < vc.start) continue;
        const t = (frame - vc.start) / SR, e = vc.amp * Math.exp(-t / vc.decay * 6.9);
        if (e < 1e-7) continue;
        l += e * rnd(); r += e * rnd();
      }
      if (opts.noise) { l += opts.noise * rnd(); r += opts.noise * rnd(); }
      if (buf.recording && buf.pos < buf.ch[0].length) { buf.ch[0][buf.pos] = l; buf.ch[1][buf.pos] = r; buf.pos++; }
      pk = Math.max(pk, Math.abs(l), Math.abs(r));
    }
    ctx.lvl(pk);
    clock += STEP;
    for (const t of tasks.slice()) {
      if (t.next <= clock) {
        if (t.rep) t.next = clock + Math.max(1, t.interval); else { t.next = Infinity; }
        t.fn.call(t);
      }
    }
    while (pending.length) pending.shift()();
  }
  ctx.setsr(SR);
  ['map', 'mode', 'layers', 'rr', 'maxlen', 'tail'].forEach(function (k) { if (opts[k] !== undefined) ctx[k](opts[k]); });
  if (opts.kit) ctx.setname(opts.kit);
  ctx.init();
  for (let i = 0; i < 200; i++) step();
  if (opts.beforeConvert) opts.beforeConvert(ctx);
  ctx.convert();
  const limit = (opts.seconds || 600) * 1000 / STEP;
  for (let i = 0; i < limit; i++) { step(); if (/^Done|^Error/.test(ui.status || '') && i > 10) break; }
  for (let i = 0; i < 40; i++) step();          // tasks scheduled at the end (the new track)
  return { ui: ui, log: log, ctx: ctx, node: nodeMod, seconds: (clock - 1e6) / 1000, bars: bars, end: clock };
}

module.exports = { run };
