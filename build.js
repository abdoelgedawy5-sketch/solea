#!/usr/bin/env node
/* Build step: data/products.json  ->  data/products.js
 *
 * Why: opening index.html straight from a folder (file://) blocks fetch() of a
 * local JSON file, so the page would render empty. products.js is the same data
 * as a plain script, which loads everywhere. products.json stays the one file
 * anyone edits (and the one a CMS/admin would edit).
 *
 * Run:  node build.js
 */
const fs = require('fs');
const path = require('path');

const root = __dirname;
const src = path.join(root, 'data', 'products.json');
const out = path.join(root, 'data', 'products.js');

const data = JSON.parse(fs.readFileSync(src, 'utf8'));
const body = 'window.SOLEA_PRODUCTS = ' + JSON.stringify(data, null, 2) + ';\n';

fs.writeFileSync(out, body);
console.log('data/products.js  <-  data/products.json  (' + data.products.length + ' products)');
