'use strict';
// The capture plan: velocity layers, round robins, the order hits are played in and the file names.

const LAYER_CHOICES = [1, 2, 3, 4, 5, 6, 8];       // the Layers menu
const RR_CHOICES = [1, 2, 3, 4];                    // the Round robin menu
const MAXLEN_CHOICES = [2, 4, 6, 10];               // the Max length menu (seconds)
const TAIL_CHOICES = [-40, -50, -60, -70];          // the Tail menu: a hit ends this far (dB) below its peak

// Velocity zones for n layers: equal slices of 1-127. Each layer is recorded at its zone's top
// velocity, so the loudest layer is a full 127 hit and a hit at the zone top sounds as the plugin does.
function zones(n) {
  n = Math.max(1, Math.min(16, n | 0));
  const out = [];
  let lo = 1;
  for (let k = 1; k <= n; k++) {
    const hi = k === n ? 127 : Math.round(127 * k / n);
    out.push({ layer: k, vmin: lo, vmax: hi, vel: hi });
    lo = hi + 1;
  }
  return out;
}

// Every hit to record. Per note the loudest layer comes first: if that one is silent the note is
// empty in this kit and the rest of its hits are skipped (see skipNote).
function jobs(notes, layers, rr) {
  const z = zones(layers), out = [];
  rr = Math.max(1, rr | 0);
  notes.forEach(function (note) {
    for (let k = z.length - 1; k >= 0; k--) {
      for (let r = 1; r <= rr; r++) {
        out.push({ note: note, layer: z[k].layer, vel: z[k].vel, vmin: z[k].vmin, vmax: z[k].vmax, rr: r, first: k === z.length - 1 && r === 1 });
      }
    }
  });
  return out;
}

// From job index i: the index of the next job that isn't for the same note
function skipNote(list, i) {
  const n = list[i].note;
  while (i < list.length && list[i].note === n) i++;
  return i;
}

// File names: only letters, digits, spaces and . _ - (safe in Live, Max and on every OS)
function clean(s) {
  return String(s).replace(/([A-G])#/g, '$1s').replace(/[^\p{L}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim();
}

function pad3(n) { return ('00' + n).slice(-3); }

function fileName(job, padName, rrCount) {
  return pad3(job.note) + ' ' + clean(padName) + ' v' + pad3(job.vel) + (rrCount > 1 ? ' rr' + job.rr : '') + '.wav';
}

function defaultKitName(pluginName, date) {
  const d = date || new Date();
  const two = function (x) { return ('0' + x).slice(-2); };
  const stamp = d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + ' ' + two(d.getHours()) + two(d.getMinutes());
  return clean((pluginName || 'Drum Kit') + ' ' + stamp);
}

module.exports = { LAYER_CHOICES, RR_CHOICES, MAXLEN_CHOICES, TAIL_CHOICES, zones, jobs, skipNote, clean, fileName, defaultKitName };
