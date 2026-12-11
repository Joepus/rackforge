'use strict';
// Finds the hit in a recording: where it starts (just before the transient), where its tail has died
// away, and the short fade-out at the end. Works on plain arrays of samples, one per channel, so the
// same code runs in Max ([v8] + buffer~) and in the tests.

const DB = function (db) { return Math.pow(10, db / 20); };

const DEFAULTS = {
  silence: DB(-70),      // a recording whose peak stays below this is "no sound" (note not in the kit)
  onsetRel: DB(-30),     // the hit has clearly started once it reaches peak -30 dB …
  quietRel: DB(-60),     // … and we walk back to where it was still below peak -60 dB
  preroll: 0.0003,       // then 0.3 ms earlier, so the transient is never cut
  tailRel: DB(-60),      // the tail ends where it stays below peak -60 dB …
  tailFloor: DB(-90),    // … or below -90 dBFS, whichever is higher
  tailPad: 0.005,        // keep 5 ms after that
  fade: 0.010,           // and fade the last 10 ms out (at most a quarter of the sample)
};

function analyze(chans, sr, opts) {
  const o = Object.assign({}, DEFAULTS, opts || {});
  const len = chans.reduce(function (m, c) { return Math.min(m, c.length); }, Infinity);
  if (!len || len === Infinity) return { silent: true, peak: 0 };
  // envelope: the loudest channel per sample
  let peak = 0, peakAt = 0;
  const env = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    let a = 0;
    for (let c = 0; c < chans.length; c++) { const v = Math.abs(chans[c][i]); if (v > a) a = v; }
    env[i] = a;
    if (a > peak) { peak = a; peakAt = i; }
  }
  if (peak < o.silence) return { silent: true, peak: peak };

  let on = 0;
  const onThr = peak * o.onsetRel;
  while (on < peakAt && env[on] < onThr) on++;
  const quiet = peak * o.quietRel;
  let back = 0;
  const maxBack = Math.round(sr * 0.02);           // never walk back more than 20 ms
  while (on > 0 && back < maxBack && env[on - 1] >= quiet) { on--; back++; }
  const start = Math.max(0, on - Math.round(sr * o.preroll));

  const tailThr = Math.max(peak * o.tailRel, o.tailFloor);
  let last = len - 1;
  while (last > peakAt && env[last] < tailThr) last--;
  const end = Math.min(len, last + 1 + Math.round(sr * o.tailPad));
  const frames = end - start;
  const fade = Math.max(1, Math.min(Math.round(sr * o.fade), Math.floor(frames / 4)));
  return {
    silent: false, peak: peak, peakDb: 20 * Math.log10(peak),
    start: start, end: end, frames: frames,
    fadeStart: end - fade, fadeLen: fade,
    clipped: peak >= 1,
  };
}

// The fade-out gains for the last fadeLen samples (linear to 0)
function fadeGains(len) {
  const g = new Array(len);
  for (let i = 0; i < len; i++) g[i] = 1 - (i + 1) / len;
  return g;
}

module.exports = { analyze, fadeGains, DEFAULTS, DB };
