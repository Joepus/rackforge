'use strict';
const pkg = require('../package.json');
const version = pkg.release || pkg.version;
module.exports = {
  version: version,
  main: 'rackforge-v' + version + '.js',
  probe: 'rackforge-probe-v' + version + '.js',
  node: 'rackforge-node-v' + version + '.js',
  progress: 'rackforge-progress-v' + version + '.js',
};
