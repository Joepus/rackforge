'use strict';
// Writes a Max for Live device file (.amxd) around a patcher JSON.
// Layout (unfrozen device): "ampf" u32(4) <type> "meta" u32(4) u32(0) "ptch" u32(len) <json>\n\0
// type: 'mmmm' MIDI effect, 'aaaa' audio effect, 'iiii' instrument.
function u32le(n) { const b = Buffer.alloc(4); b.writeUInt32LE(n >>> 0, 0); return b; }

function amxd(patch, type) {
  const json = Buffer.from(JSON.stringify(patch, null, 1) + '\n\0', 'utf8');
  return Buffer.concat([
    Buffer.from('ampf'), u32le(4), Buffer.from(type || 'mmmm'),
    Buffer.from('meta'), u32le(4), u32le(0),
    Buffer.from('ptch'), u32le(json.length), json,
  ]);
}

// Reads it back (tests): { type, patch }
function readAmxd(buf) {
  if (buf.slice(0, 4).toString() !== 'ampf') throw new Error('not an amxd');
  const type = buf.slice(8, 12).toString();
  let o = 12;
  while (o < buf.length) {
    const tag = buf.slice(o, o + 4).toString(), len = buf.readUInt32LE(o + 4);
    if (tag === 'ptch') return { type: type, patch: JSON.parse(buf.slice(o + 8, o + 8 + len).toString('utf8').replace(/\n?\0$/, '')) };
    o += 8 + len;
  }
  throw new Error('no ptch chunk');
}

module.exports = { amxd, readAmxd };
