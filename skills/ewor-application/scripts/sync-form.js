#!/usr/bin/env node
/**
 * Generates the field list from EWOR's live Fillout forms.
 *   node scripts/sync-form.js          rewrite references/form.json
 *   node scripts/sync-form.js --check  exit 1 if the live form differs
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { parseForm } = require('./lib/fillout');

const OUT = path.join(__dirname, '..', 'references', 'form.json');
const FORMS = { main: 'sn9FZVeJWkus', cofounders: '5qeLaQKK8Fus', previous_startups: 'g5aWxmMmqXus' };

async function load(id) {
  const res = await fetch(`https://form.ewor.com/t/${id}`);
  if (!res.ok) throw new Error(`form ${id}: HTTP ${res.status}`);
  const match = (await res.text()).match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!match) throw new Error(`form ${id}: no form definition in page, Fillout markup changed`);
  return JSON.parse(match[1]).props.pageProps.flowSnapshot.template;
}

async function main() {
  const fields = {};
  for (const [group, id] of Object.entries(FORMS)) fields[group] = parseForm(await load(id), group);
  const next = JSON.stringify(fields, null, 2) + '\n';

  if (!process.argv.includes('--check')) {
    fs.writeFileSync(OUT, next);
    console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
    return;
  }
  const current = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  const changes = [];
  for (const group of Object.keys(FORMS)) {
    const before = new Map(current[group].map((f) => [f.key, JSON.stringify(f)]));
    const after = new Map(fields[group].map((f) => [f.key, JSON.stringify(f)]));
    for (const [key, value] of after) {
      if (!before.has(key)) changes.push(`added   ${group}.${key}`);
      else if (before.get(key) !== value) changes.push(`changed ${group}.${key}`);
    }
    for (const key of before.keys()) if (!after.has(key)) changes.push(`removed ${group}.${key}`);
  }
  if (changes.length === 0) return console.log('live form matches form.json');
  console.log(changes.join('\n'));
  process.exitCode = 1;
}

main().catch((err) => {
  console.error(`could not read the live form: ${err.message}`);
  process.exitCode = 2;
});
