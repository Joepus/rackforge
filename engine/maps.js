'use strict';
// Note maps: which pads a kit gets in "Mapped" mode, what each pad is called, its choke group and its
// pad colour. "All" mode probes every MIDI note and keeps the ones that make a sound; notes a map
// doesn't name get their note name ("D#3 63").
//
// EZdrummer 3 is DrumForge's EZdrummer map (every note confirmed by Joep in EZdrummer with
// DrumForge's kit check, 2026-10-28), plus nothing else, so a Mapped kit has exactly the pads
// DrumForge plays. General MIDI is the GM 1 percussion key map (35-81).
// More maps (GetGood, Superior Drummer, Addictive Drums …) go in rackforge-maps.json next to the
// device: the node helper merges that file over these (see README).

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Ableton's naming: note 36 = C1, note 60 = C3
function noteName(n) { return NOTE_NAMES[n % 12] + (Math.floor(n / 12) - 2); }

// Live's 70-colour palette (Live 11/12 chain colour index): a few clear ones for the pieces
const COLOR = { kick: 14, snare: 17, hihat: 21, ride: 22, crash: 24, china: 26, splash: 25, tom: 19, perc: 1, other: 13 };

function pad(name, piece, choke) { return { name: name, piece: piece, choke: choke || 0 }; }

const EZD3 = {
  id: 'ezd3',
  label: 'EZdrummer 3',
  notes: {
    36: pad('Kick', 'kick'),
    38: pad('Snare', 'snare'), 40: pad('Snare Rimshot', 'snare'), 37: pad('Sidestick', 'snare'),
    42: pad('HH Closed', 'hihat', 1), 62: pad('HH Half', 'hihat', 1), 46: pad('HH Open', 'hihat', 1),
    44: pad('HH Pedal', 'hihat', 1), 21: pad('HH Foot Splash', 'hihat', 1),
    51: pad('Ride', 'ride'), 53: pad('Ride Bell', 'ride'), 59: pad('Ride Edge', 'ride'),
    49: pad('Crash 1', 'crash'), 57: pad('Crash 2', 'crash'), 52: pad('China', 'china'), 55: pad('Splash', 'splash'),
    48: pad('Tom 1', 'tom'), 45: pad('Tom 2', 'tom'), 43: pad('Tom 3', 'tom'), 41: pad('Tom 4', 'tom'),
  },
};

const GM_LIST = [
  [35, 'Acoustic Bass Drum', 'kick'], [36, 'Bass Drum 1', 'kick'], [37, 'Side Stick', 'snare'],
  [38, 'Acoustic Snare', 'snare'], [39, 'Hand Clap', 'perc'], [40, 'Electric Snare', 'snare'],
  [41, 'Low Floor Tom', 'tom'], [42, 'Closed Hi-Hat', 'hihat', 1], [43, 'High Floor Tom', 'tom'],
  [44, 'Pedal Hi-Hat', 'hihat', 1], [45, 'Low Tom', 'tom'], [46, 'Open Hi-Hat', 'hihat', 1],
  [47, 'Low-Mid Tom', 'tom'], [48, 'Hi-Mid Tom', 'tom'], [49, 'Crash Cymbal 1', 'crash'],
  [50, 'High Tom', 'tom'], [51, 'Ride Cymbal 1', 'ride'], [52, 'Chinese Cymbal', 'china'],
  [53, 'Ride Bell', 'ride'], [54, 'Tambourine', 'perc'], [55, 'Splash Cymbal', 'splash'],
  [56, 'Cowbell', 'perc'], [57, 'Crash Cymbal 2', 'crash'], [58, 'Vibraslap', 'perc'],
  [59, 'Ride Cymbal 2', 'ride'], [60, 'Hi Bongo', 'perc'], [61, 'Low Bongo', 'perc'],
  [62, 'Mute Hi Conga', 'perc'], [63, 'Open Hi Conga', 'perc'], [64, 'Low Conga', 'perc'],
  [65, 'High Timbale', 'perc'], [66, 'Low Timbale', 'perc'], [67, 'High Agogo', 'perc'],
  [68, 'Low Agogo', 'perc'], [69, 'Cabasa', 'perc'], [70, 'Maracas', 'perc'],
  [71, 'Short Whistle', 'perc'], [72, 'Long Whistle', 'perc'], [73, 'Short Guiro', 'perc'],
  [74, 'Long Guiro', 'perc'], [75, 'Claves', 'perc'], [76, 'Hi Wood Block', 'perc'],
  [77, 'Low Wood Block', 'perc'], [78, 'Mute Cuica', 'perc'], [79, 'Open Cuica', 'perc'],
  [80, 'Mute Triangle', 'perc'], [81, 'Open Triangle', 'perc'],
];
const GM = { id: 'gm', label: 'General MIDI', notes: {} };
GM_LIST.forEach(function (e) { GM.notes[e[0]] = pad(e[1], e[2], e[3]); });

// The Custom slot is empty until rackforge-maps.json fills it (node helper).
const CUSTOM = { id: 'custom', label: 'Custom', notes: {} };

const MAPS = [EZD3, GM, CUSTOM];          // the order of the device's Map menu

// A map from rackforge-maps.json: { "label": "...", "notes": { "36": "Kick" | {"name":"Kick","piece":"kick","choke":1} } }
function fromJson(id, j) {
  const m = { id: id, label: String(j.label || id), notes: {} };
  Object.keys(j.notes || {}).forEach(function (k) {
    const n = parseInt(k, 10);
    if (!(n >= 0 && n <= 127)) return;
    const v = j.notes[k];
    if (typeof v === 'string') m.notes[n] = pad(v, guessPiece(v), guessPiece(v) === 'hihat' ? 1 : 0);
    else if (v && typeof v === 'object') m.notes[n] = pad(String(v.name || noteName(n)), v.piece || guessPiece(String(v.name || '')), v.choke | 0);
  });
  return m;
}

function guessPiece(name) {
  const s = String(name).toLowerCase();
  if (/kick|bass drum|bd\b/.test(s)) return 'kick';
  if (/snare|rim|stick|sd\b/.test(s)) return 'snare';
  if (/hat|hh\b/.test(s)) return 'hihat';
  if (/ride/.test(s)) return 'ride';
  if (/china/.test(s)) return 'china';
  if (/splash/.test(s)) return 'splash';
  if (/crash|cym/.test(s)) return 'crash';
  if (/tom/.test(s)) return 'tom';
  return 'other';
}

// What a pad is called / coloured / choked under a map (notes the map doesn't know: their note name)
function padInfo(map, note) {
  const p = map && map.notes[note];
  if (p) return { name: p.name, choke: p.choke | 0, color: COLOR[p.piece] !== undefined ? COLOR[p.piece] : COLOR.other };
  return { name: noteName(note) + ' ' + note, choke: 0, color: COLOR.other };
}

function mappedNotes(map) {
  return Object.keys(map.notes).map(Number).sort(function (a, b) { return a - b; });
}

module.exports = { MAPS, EZD3, GM, CUSTOM, COLOR, noteName, padInfo, mappedNotes, fromJson, guessPiece };
