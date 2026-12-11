'use strict';
const test = require('node:test');
const assert = require('node:assert');
const PLAN = require('../engine/plan');
const MAPS = require('../engine/maps');
const AN = require('../engine/analyze');
const ADG = require('../engine/adg');

test('velocity zones cover 1-127 without gaps, recorded at the zone top', function () {
  for (const n of PLAN.LAYER_CHOICES) {
    const z = PLAN.zones(n);
    assert.strictEqual(z.length, n);
    assert.strictEqual(z[0].vmin, 1);
    assert.strictEqual(z[n - 1].vmax, 127);
    for (let i = 1; i < n; i++) assert.strictEqual(z[i].vmin, z[i - 1].vmax + 1);
    z.forEach(function (x) { assert.strictEqual(x.vel, x.vmax); });
  }
  assert.deepStrictEqual(PLAN.zones(4).map(function (z) { return [z.vmin, z.vmax]; }), [[1, 32], [33, 64], [65, 95], [96, 127]]);
});

test('jobs: loudest layer first per note, round robins, skipNote', function () {
  const j = PLAN.jobs([36, 38], 3, 2);
  assert.strictEqual(j.length, 12);
  assert.strictEqual(j[0].vel, 127); assert.ok(j[0].first); assert.ok(!j[1].first);
  assert.strictEqual(j[1].rr, 2);
  assert.strictEqual(PLAN.skipNote(j, 0), 6);
  assert.strictEqual(j[6].note, 38);
});

test('file names are safe', function () {
  const f = PLAN.fileName({ note: 46, vel: 96, rr: 2 }, 'HH Open / "Edge" #1', 2);
  assert.strictEqual(f, '046 HH Open Edge 1 v096 rr2.wav');
  assert.ok(/^[\w .-]+$/.test(PLAN.defaultKitName('EZdrummer 3', new Date(2026, 11, 11, 15, 30))));
});

test('EZdrummer 3 map is DrumForge\'s EZdrummer map', function () {
  const df = require('./drumforge-ezd.json');
  const ours = MAPS.mappedNotes(MAPS.EZD3);
  assert.deepStrictEqual(ours, Object.values(df).sort(function (a, b) { return a - b; }));
  assert.strictEqual(MAPS.padInfo(MAPS.EZD3, 42).choke, 1);
  assert.strictEqual(MAPS.padInfo(MAPS.EZD3, 36).choke, 0);
  assert.strictEqual(MAPS.padInfo(MAPS.EZD3, 63).name, 'D#3 63');
  assert.strictEqual(MAPS.noteName(36), 'C1');
  assert.strictEqual(MAPS.mappedNotes(MAPS.GM).length, 47);
});

test('custom maps from json', function () {
  const m = MAPS.fromJson('custom', { label: 'GGD', notes: { 36: 'Kick', 42: 'Hat Closed', 200: 'x', 49: { name: 'Crash L', piece: 'crash' } } });
  assert.deepStrictEqual(MAPS.mappedNotes(m), [36, 42, 49]);
  assert.strictEqual(m.notes[42].choke, 1);
  assert.strictEqual(MAPS.padInfo(m, 49).color, MAPS.COLOR.crash);
});

function hit(sr, pre, amp, decay, len) {
  const a = new Float32Array(len);
  let s = 3;
  for (let i = pre; i < len; i++) { s = (s * 16807) % 2147483647; a[i] = amp * Math.exp(-(i - pre) / sr / decay * 6.9) * (s / 2147483647 * 2 - 1); }
  return a;
}

test('analyze: finds the transient, keeps the tail, fades the end', function () {
  const sr = 48000, L = hit(sr, 4800, 0.7, 0.5, sr * 2), R = hit(sr, 4800, 0.6, 0.5, sr * 2);
  const r = AN.analyze([L, R], sr);
  assert.ok(!r.silent);
  assert.ok(r.start <= 4800 && r.start >= 4800 - 64, 'start ' + r.start);
  // -60 dB of a 0.5 s (to -60 dB) decay is ~0.5 s after the hit
  assert.ok(r.end > 4800 + sr * 0.4 && r.end < 4800 + sr * 0.7, 'end ' + r.end);
  assert.ok(r.fadeLen > 0 && r.fadeStart + r.fadeLen === r.end);
  assert.ok(AN.analyze([new Float32Array(1000), new Float32Array(1000)], sr).silent);
  assert.ok(AN.analyze([hit(sr, 10, 0.0002, 0.1, 9000)], sr).silent);
  assert.deepStrictEqual(AN.fadeGains(4), [0.75, 0.5, 0.25, 0]);
});

test('adg: receiving notes, pad scroll, escaping', function () {
  assert.strictEqual(ADG.receiving(36), 92);
  assert.strictEqual(ADG.receiving(67), 61);
  assert.strictEqual(ADG.padScroll([36, 38, 42]), 19);   // as a new Drum Rack: C1 in the bottom row
  assert.strictEqual(ADG.esc('a&b"<'), 'a&amp;b&quot;&lt;');
});
