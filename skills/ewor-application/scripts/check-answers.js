#!/usr/bin/env node
/**
 * Checks drafted answers against the form's required fields, limits and options.
 *   node scripts/check-answers.js [path]   default: .temp/ewor/answers.json
 */
'use strict';

const fs = require('fs');
const { check } = require('./lib/answers');

const file = process.argv[2] ?? '.temp/ewor/answers.json';
let report;
try {
  report = check(JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')));
} catch (err) {
  console.error(`cannot read ${file}: ${err.message}`);
  process.exit(2);
}

const { errors, manual } = report;
for (const line of errors) console.log(`FIX     ${line}`);
for (const line of manual) console.log(`BY HAND ${line}`);
console.log(errors.length ? `${errors.length} to fix` : 'all checks passed');
process.exit(errors.length ? 1 : 0);
