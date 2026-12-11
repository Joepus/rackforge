// RackForge progress bar ([jsui], classic Max JavaScript, ES5). DrumForge's views style.
//   bar <0..1> <seconds left | -1> <left text..>   the bar, "42% · 2:41 left" on the right, the text on the left
//   phase <text..>                                  a full-width message instead of the time ("Writing the Drum Rack…")
//   done <text..>                                   the bar full and green, with the text
//   idle                                            an empty track
autowatch = 0;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

var frac = 0, left = -1, label = '', mode = 'idle', note = '';

function themeColor(name, fallback) {
  try {
    if (typeof max !== 'undefined' && max.getcolor) {
      var c = max.getcolor(name);
      if (c && c.length >= 3) return [c[0], c[1], c[2], c.length > 3 ? c[3] : 1];
    }
  } catch (e) { }
  return fallback;
}
var ACCENT = themeColor('live_value_arc', [1.0, 0.62, 0.15, 1]);
var GREEN = [0.36, 0.8, 0.4, 1];

function words(a) { return Array.prototype.slice.call(a).join(' '); }
function bar(f, s) {
  var a = Array.prototype.slice.call(arguments);
  frac = Math.max(0, Math.min(1, +f)); left = +s; label = a.slice(2).join(' '); mode = 'run'; note = '';
  mgraphics.redraw();
}
function phase() { note = words(arguments); mode = 'run'; mgraphics.redraw(); }
function done() { frac = 1; left = -1; label = words(arguments); mode = 'done'; note = ''; mgraphics.redraw(); }
function idle() { frac = 0; left = -1; label = ''; mode = 'idle'; note = ''; mgraphics.redraw(); }

function clock(s) {
  s = Math.max(0, Math.round(s));
  if (s >= 3600) return Math.floor(s / 3600) + ':' + ('0' + Math.floor(s / 60) % 60).slice(-2) + ':' + ('0' + s % 60).slice(-2);
  return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2);
}

function setc(g, c) { g.set_source_rgba(c[0], c[1], c[2], c[3]); }
function fit(g, t, w) { while (t.length > 1 && g.text_measure(t)[0] > w) t = t.substring(0, t.length - 2) + '…'; return t; }

function paint() {
  var g = mgraphics;
  var w = box.rect[2] - box.rect[0], h = box.rect[3] - box.rect[1];
  setc(g, [0.1, 0.1, 0.1, 1]);
  g.rectangle_rounded(0, 0, w, h, 3, 3); g.fill();
  if (mode !== 'idle' && frac > 0) {
    setc(g, mode === 'done' ? GREEN : ACCENT);
    g.rectangle_rounded(0, 0, Math.max(6, w * frac), h, 3, 3); g.fill();
  }
  setc(g, [0.3, 0.3, 0.3, 1]);
  g.set_line_width(1); g.rectangle_rounded(0.5, 0.5, w - 1, h - 1, 3, 3); g.stroke();
  g.select_font_face('Arial Bold'); g.set_font_size(Math.min(10, h - 3));
  var y = h / 2 + 3.5;
  var right = '';
  if (mode === 'run') right = note || (Math.round(frac * 100) + '%' + (left >= 0 ? ' · ' + clock(left) + ' left' : ''));
  else if (mode === 'done') right = '100%';
  var rw = right ? g.text_measure(right)[0] : 0;
  // dark text where the bar is, light text on the empty track: a shadow keeps both readable
  function txt(s, x) { setc(g, [0, 0, 0, 0.55]); g.move_to(x + 0.6, y + 0.6); g.show_text(s); setc(g, [0.97, 0.97, 0.97, 1]); g.move_to(x, y); g.show_text(s); }
  if (right) txt(right, w - rw - 6);
  if (label) txt(fit(g, label, w - rw - 18), 6);
}
