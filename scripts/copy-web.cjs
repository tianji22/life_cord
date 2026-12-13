'use strict';

const fs = require('node:fs');
const path = require('node:path');
const resources = require('./web-files.cjs');
const {webDir} = require('../capacitor.config.json');
const root = path.resolve(__dirname, '..');
const output = path.join(root, webDir);

// Fail closed if a previous build directory contains anything else.
fs.mkdirSync(path.join(output, 'assets'), {recursive: true});
for (const entry of fs.readdirSync(output, {recursive: true, withFileTypes: true})) {
  const relative = path.relative(output, path.join(entry.parentPath, entry.name)).split(path.sep).join('/');
  if (relative === 'assets' && entry.isDirectory()) continue;
  if (!entry.isFile() || !resources.includes(relative)) throw Error('Unexpected web asset: ' + relative);
}
for (const file of resources) {
  fs.copyFileSync(path.join(root, file), path.join(output, file));
}
