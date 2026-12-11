// [v8] of RackForge Probe (MIDI Effect, placed before the drum plugin): plays the hits RackForge asks
// for. Everything else (DrumForge, Push, clips) passes straight through in the patch.
//
// Inlet: init · ping · note <pitch> <velocity> · panic
// Outlet 0: "set rf_probe_<track id>" -> [receive];  Outlet 1: "<pitch> <velocity>" -> [midiformat]
inlets = 1;
outlets = 2;

var trackId = 0, held = {};

function init() {
  var t = new Task(function () {
    try {
      var o = new LiveAPI('this_device');
      for (var i = 0; i < 12; i++) {
        var v = [].concat(o.get('canonical_parent'));
        o = new LiveAPI('id ' + v[v.length - 1]);
        if (String(o.type) === 'Track') break;
      }
      trackId = o.id;
      outlet(0, 'set', 'rf_probe_' + trackId);
      hello();
      post('RackForge Probe: ready\n');
    } catch (e) { post('RackForge Probe: ' + e.message + '\n'); }
  }, this);
  t.schedule(300);
}

function hello() { if (trackId) messnamed('rf_cap_' + trackId, 'hello'); }
function ping() { hello(); }

function note(p, v) {
  p = p | 0; v = v | 0;
  if (p < 0 || p > 127) return;
  if (v > 0) held[p] = 1; else delete held[p];
  outlet(1, p, Math.max(0, Math.min(127, v)));
}

function panic() { Object.keys(held).forEach(function (p) { outlet(1, Number(p), 0); }); held = {}; }
