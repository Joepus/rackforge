# RackForge 0.6 — drum plugin → Drum Rack, one click

RackForge records every pad of a drum plugin (EZdrummer 3, or any plugin on a GM / custom map)
and writes a **Drum Rack preset** into your User Library. Each pad gets velocity layers and
optional round robins. The rack uses only Live's own Drum Rack and Sampler, so it plays the same
in Live, on Push and on **Push 3 standalone**, and DrumForge (EZdrummer map) drives it
unchanged.

For your own use: the kits are recordings of your plugin's samples, so keep them private as the
plugin's licence asks.

## What you need

- Live 12.3 or later (Suite or Max for Live). The preset is in Live 12.3's format.
- The drum plugin on a MIDI track, set to the map you'll pick in RackForge (EZdrummer 3 = its
  default GM Extended map, which is DrumForge's EZdrummer map).

## Install

Unzip the folder anywhere that stays put, for example
`User Library/Presets/Audio Effects/Max Audio Effect/RackForge/`. Keep every file next to the
two `.amxd` files: `rackforge-v0.6.js`, `rackforge-probe-v0.6.js`, `rackforge-node-v0.6.js` and
`rackforge-progress-v0.6.js`. Coming from KitForge: remove KitForge's files and devices; RackForge replaces them (kits you made stay in
`Samples/KitForge` and `Presets/Instruments/Drum Rack/KitForge`). Updating later: replace all the files.

## Use

1. On the plugin's track, the chain is: **RackForge Probe → drum plugin → RackForge**.
   Probe is a MIDI Effect, so it goes *before* the plugin. RackForge is an Audio Effect, so it
   goes *after* the plugin. DrumForge (if it's there) stays first; Probe passes all MIDI through.
2. Stop the transport. The **Probe** light on RackForge turns green when the two devices see
   each other.
3. Pick **Map**, **Notes**, **Velocity layers**, **Round robins** and **Max length**. You can also
   type a kit name and press Enter.
4. Press **CONVERT**. The status line names the pad being recorded. The progress bar below it shows
   how far along the run is, the time left and the hit count. The time left gets more accurate as
   cymbals and drums have each been heard once. When it's done:
   - Everything is in **one kit folder**: `User Library/Presets/Instruments/Drum Rack/RackForge/<kit>/`,
     with the preset `<kit>.adg` and a `Samples` folder of 32-bit float WAVs (no clipping, the
     plugin's levels kept). In the browser it's under User Library or Drums.
   - A new MIDI track named after the kit is created and selected. **Double-click the preset in
     the browser** to load it there. (Live doesn't let a Max device load a preset itself; this
     is the only step it can't do for you.)

| Setting | What it does |
| --- | --- |
| Map | Pad names, the hi-hat choke group (closed / pedal cut open) and pad colours. The notes for Mapped. EZdrummer 3 · General MIDI · Custom (`rackforge-maps.json`). |
| Notes | **Mapped**: only the map's notes. For EZdrummer 3 these are the 20 that DrumForge plays (a few minutes at 4 layers). **All**: tries all 128 notes and keeps every note that sounds. Notes with no sound cost about 0.6 s each. |
| Velocity layers | 1–8. Each layer is recorded at the top of its velocity zone (4 layers: 1–32, 33–64, 65–95, 96–127). |
| Round robins | 1–4 takes per layer, alternated by the Sampler's Round Robin. Only useful if the plugin varies its own hits; EZdrummer does. |
| Max length | The longest a hit may ring (2–10 s); a safety limit only. |
| Tail | A hit ends as soon as its sound is this far below its peak (-40 / -50 / -60 / -70 dB), or down at the plugin's noise floor. RackForge measures that floor before the first hit. -60 keeps the full natural tail; -40/-50 gives shorter samples and a quicker run. A short fade is added at the end. |
| Dynamics | Vol < Vel in every Sampler: how much velocity also turns a sample down within its layer. |
| Stop | Cancels. The samples recorded so far stay on disk. |
| Rebuild | Writes the last kit's preset again with the current Dynamics, Map names and `rackforge-maps.json`, without recording again. |
| Show kit | Shows the preset in Finder / Explorer. |
| Folder… | RackForge finds the User Library Live uses from Live's own settings, even on another drive. Folder… overrides it; RackForge then uses `<folder>/Presets/Instruments/Drum Rack/RackForge/<kit>/`. |

## Push 3 standalone

Copy the **kit folder** (`Presets/Instruments/Drum Rack/RackForge/<kit>`) to Push: in Live's
browser, drag it from User Library into **Places > Push**, into Push's User Library (for example its
`Presets/Instruments/Drum Rack` folder). The preset finds its samples in the `Samples` folder
next to it, so it works wherever the folder lands.

For a Set you already made with the kit: **File > Collect All and Save**, then send the Set to Push.
Live copies the samples into the Set's project folder, so this always works too.

## Custom maps (GetGood, Superior Drummer, Addictive Drums …)

Copy `rackforge-maps.example.json` to `rackforge-maps.json` next to the device and put your
plugin's notes under `"custom"`. Then pick **Map: Custom**. With **Notes: All** you don't need a
map: every note that sounds is kept and named after its note (`D#3 63`), so a map only adds
names, chokes and colours. Press **Rebuild** after editing names.

## How it works

Probe plays one hit at a time: the loudest layer first. If that hit makes no sound, the note
isn't in the kit and its other hits are skipped. RackForge records the plugin's output with
`record~`, waits for the tail to die away, trims the take to just before the transient (with a
0.3 ms pre-roll) and fades out the last 10 ms. Before each hit it waits for silence, so tails
never bleed into the next sample. A `node.script` helper makes the folders and writes the
Drum Rack. The rack's XML is a real Live 12.3 Drum Rack (see `NOTICE.txt`); RackForge only fills
in pads, samples, zones, names, chokes and colours.

## First check in Live

The engine and the whole capture pipeline are tested against a simulator (`npm test`), and the
preset's XML structure is checked element for element against a preset that Live 12.3 saved.
Things only Live can confirm:

1. The two devices load without errors in the Max console, and the Probe light turns green.
2. A Mapped, 1-layer run on EZdrummer 3 finishes, and the WAVs sound right and start on the hit.
3. The `.adg` loads, the pads are on the right notes, and the hi-hats choke.
4. On a 4-layer kit, soft and hard hits play different samples (velocity layers).

If something fails, the Max console line starting with `RackForge:` says what.
