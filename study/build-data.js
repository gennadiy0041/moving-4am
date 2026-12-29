// node study/build-data.js : puts the results of the four studies into data.js for the page
'use strict';
const fs = require('fs'), path = require('path'), r = (n) => JSON.parse(fs.readFileSync(path.join(__dirname, n + '.json'), 'utf8'));
const round = (k, v) => typeof v === 'number' ? +v.toFixed(3) : v;
fs.writeFileSync(path.join(__dirname, '..', 'data.js'), 'self.DATA = ' + JSON.stringify({ results: r('results'), lab: r('lab'), why: r('why'), habits: r('habits') }, round) + ';\n');
