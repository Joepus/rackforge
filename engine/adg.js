'use strict';
// Writes the kit as an Ableton Drum Rack preset (.adg = gzipped XML). Every pad is a Sampler with one
// sample part per velocity layer × round robin, so velocity layers and round robins work everywhere a
// Drum Rack does, Push 3 standalone included, with Live's own devices only.
//
// The XML is a real Live 12.3 Drum Rack (template/*.xml, see template/NOTICE.txt) with tokens: we only
// fill in pads, samples, velocity zones, names, choke groups and colours, so element order and every
// default stay exactly as Live wrote them.
//
// Live 12.4.16 refused 0.4.1's presets: every pad had Id="0" (Live numbers them 0, 1, 2 …) and the samples were
// FileRef Type 1; now as Live writes them: unique pad Ids, Type 2, paths relative to the User Library (type 6).
//
// kit = { name, adgPath, pads: [{ note, name, choke, color, parts: [{ path, rel, relType, vmin, vmax, rr, frames,
//         sr, size, mtime, name }] }] }
// opts = { velScale (0-1, Sampler's Vol < Vel), rrMode (0 = Live's first Round Robin mode) }

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

function fill(t, v) {
  return t.replace(/\{\{([A-Z_]+)\}\}/g, function (m, k) {
    if (!(k in v)) throw new Error('adg: no value for ' + k);
    return v[k];
  });
}

// In the XML a pad's note is stored inverted: ReceivingNote = 128 - MIDI note (C1 / 36 -> 92)
function receiving(note) { return 128 - note; }

// The Drum Rack's pad view: the top visible row (rows counted from the top, 4 pads each, 4 rows shown)
// so C1 (36) is in the bottom row like a new Drum Rack, or the lowest pad if there's nothing from C1 up.
function padScroll(notes) {
  const up = notes.filter(function (n) { return n >= 36; });
  const low = up.length ? Math.min.apply(null, up) : Math.min.apply(null, notes.concat([36]));
  const base = low - (low % 4);
  const row = Math.floor((127 - base) / 4);
  return Math.max(0, Math.min(28, row - 3));
}

function buildXml(T, kit, opts) {
  opts = opts || {};
  const velScale = opts.velScale === undefined ? 0.25 : Math.max(0, Math.min(1, opts.velScale));
  const pads = kit.pads.filter(function (p) { return p.parts && p.parts.length; })
    .sort(function (a, b) { return a.note - b.note; });
  if (!pads.length) throw new Error('adg: the kit has no samples');
  const branches = pads.map(function (p, bi) {
    const parts = p.parts.slice().sort(function (a, b) { return a.vmin - b.vmin || a.rr - b.rr; });
    const rr = parts.some(function (a, i) { return parts.some(function (b, j) { return j !== i && b.vmin === a.vmin; }); });
    const partXml = parts.map(function (s, i) {
      return fill(T.part, {
        ID: String(i), PNAME: esc(s.name), SEL: i === parts.length - 1 ? 'true' : 'false',
        VMIN: String(s.vmin), VMAX: String(s.vmax), ROOT: '60',
        LAST: String(Math.max(0, s.frames - 1)), FRAMES: String(s.frames), SR: String(Math.round(s.sr)),
        RELTYPE: s.relType ? String(s.relType) : '6', REL: esc(s.rel), PATH: esc(s.path), SIZE: String(s.size | 0), MODDATE: String(Math.floor(s.mtime || 0)),
      });
    }).join('\n');
    return fill(T.branch, {
      BID: String(bi), NAME: esc(p.name), RECV: String(receiving(p.note)), CHOKE: String(p.choke | 0), COLOR: String(p.color | 0),
      RR: rr ? 'true' : 'false', RRMODE: String(opts.rrMode | 0), VELSCALE: String(velScale), PARTS: partXml,
    });
  }).join('\n');
  return fill(T.rack, {
    BRANCHES: branches, PAD_SCROLL: String(padScroll(pads.map(function (p) { return p.note; }))),
  });
}

module.exports = { buildXml, receiving, padScroll, esc };
