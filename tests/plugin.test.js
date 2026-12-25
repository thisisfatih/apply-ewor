'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { translate } = require('../skills/ewor-application/scripts/lib/fillout');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const list = (dir) => fs.readdirSync(path.join(root, dir));

test('version matches everywhere', () => {
  const { version } = json('.claude-plugin/plugin.json');
  assert.strictEqual(json('.claude-plugin/marketplace.json').plugins[0].version, version);
  assert.strictEqual(json('package.json').version, version);
  assert.ok(read('README.md').includes(`badge/version-${version}-`), 'README badge');
  assert.ok(read('CHANGELOG.md').includes(`## [${version}]`), 'CHANGELOG section');
});

test('skills, agents and commands have frontmatter', () => {
  const files = [
    ...list('skills').map((d) => `skills/${d}/SKILL.md`),
    ...list('agents').map((f) => `agents/${f}`),
    ...list('commands').map((f) => `commands/${f}`),
  ];
  for (const file of files) {
    const head = read(file).match(/^---\n([\s\S]*?)\n---\n/);
    assert.ok(head, `${file}: no frontmatter`);
    const description = head[1].match(/^description: (.+)$/m)?.[1];
    assert.ok(description && description.length <= 1024, `${file}: description`);
  }
});

test('every skill has an eval', () => {
  const covered = new Set(json('evals/evals.json').evals.map((e) => e.skill));
  for (const skill of list('skills')) assert.ok(covered.has(skill), skill);
});

test('skills have no em dashes and their reference links resolve', () => {
  for (const skill of list('skills')) {
    const dir = path.join(root, 'skills', skill);
    const body = read(`skills/${skill}/SKILL.md`);
    assert.ok(!body.includes(' \u2014 '), `${skill}: em dash`);
    for (const [, ref] of body.matchAll(/`((?:\.\.\/[a-z-]+\/)?references\/[a-z.-]+)`/g)) {
      assert.ok(fs.existsSync(path.join(dir, ref)), `${skill}: ${ref}`);
    }
  }
});

test('every reference file is named by a skill', () => {
  const skills = list('skills').map((s) => read(`skills/${s}/SKILL.md`)).join('');
  for (const file of list('skills/ewor-application/references')) assert.ok(skills.includes(file), file);
});

test('option conditions compare labels, not stored values', () => {
  const keys = new Map([['abc', 'mode']]);
  const fields = new Map([['mode', { values: new Map([['Ideation', 'Ideation Mode']]) }]]);
  const node = { '===': [{ var: "s['abc'].value" }, { pickerStringTemplate: { value: 'Ideation', references: {} } }] };
  assert.deepStrictEqual(translate(node, keys, fields), { key: 'mode', eq: 'Ideation Mode' });
});

test('a condition is kept whole or not at all', () => {
  const keys = new Map([['abc', 'mode']]);
  const node = { or: [{ '!==': [] }, { isTrue: [{ var: "s['abc'].value" }] }] };
  assert.strictEqual(translate(node, keys, new Map()), null);
});
