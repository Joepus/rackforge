# Notes for working on RackForge
- RackForge (was KitForge, renamed 2026-12-11) converts a drum plugin into a Drum Rack preset: RackForge Probe (MIDI
  Effect, before the plugin) plays each hit, RackForge (Audio Effect, after it) records, trims and writes 32-bit float
  WAVs; a node.script helper writes the .adg. Joep's first use: IOF Drummer 6 / EZdrummer 3 map, for DrumForge on Push.
- Devices are generated code like the Forge suite: `npm test` (pretest bundles + builds the .amxd) and `npm run release`
  (tests, then `out/rackforge-v<release>.zip`). Bump package.json `version` / `release` for every release.
- **No hardcoded folders (Joep)**: the User Library is resolved at every CONVERT from Live's own Library.cfg (newest
  Live first), overridable with Folder…; everything else is relative to it. No StudioPilot (Joep, 2026-12-11): a Max
  device can't load presets, so the kit is saved and the user double-clicks it onto the new selected track.
- Lessons from Live (2026-12-11): `plugin~` / `plugout~` take channel NUMBERS (`plugin~ 1 2`); buffer~ `crop_samples`
  did nothing in Live's Max: write the hit from its own buffer; an .adg needs unique DrumBranchPreset Ids (0, 1, 2 …),
  sample FileRef Type 2 and User-Library-relative paths (RelativePathType 6), as Live writes them.
- The .adg XML comes from template/ (a real Live 12.3 Drum Rack, MIT, see template/NOTICE.txt): only fill tokens,
  never reorder elements. test/e2e.test.js checks it against the structure Live writes.
