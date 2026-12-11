#!/usr/bin/env node
'use strict';
// npm run release: tests, then out/rackforge-v<release>.zip with everything in rackforge-v<release>/
const cp = require('child_process');
const fs = require('fs');
const path = require('path');
const F = require('./files');
const root = path.join(__dirname, '..');
cp.execSync('npm test', { cwd: root, stdio: 'inherit' });
const name = 'rackforge-v' + F.version, stage = path.join(root, 'out', name);
fs.rmSync(stage, { recursive: true, force: true });
fs.mkdirSync(stage, { recursive: true });
['RackForge.amxd', 'RackForge Probe.amxd', F.main, F.probe, F.node, F.progress, 'rackforge-maps.example.json'].forEach(function (f) {
  fs.copyFileSync(path.join(root, 'max', f), path.join(stage, f));
});
fs.copyFileSync(path.join(root, 'README.md'), path.join(stage, 'README.md'));
fs.copyFileSync(path.join(root, 'CHANGELOG.txt'), path.join(stage, 'CHANGELOG.txt'));
fs.copyFileSync(path.join(root, 'template', 'NOTICE.txt'), path.join(stage, 'NOTICE.txt'));
const zip = path.join(root, 'out', name + '.zip');
fs.rmSync(zip, { force: true });
cp.execSync('zip -qr "' + zip + '" "' + name + '"', { cwd: path.join(root, 'out') });
console.log('out/' + name + '.zip');
