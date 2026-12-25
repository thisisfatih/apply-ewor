'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const install = path.join(root, 'install.js');

test('installed skills work on their own, also in an ES module project', () => {
  for (const [agent, folder] of [['codex', '.agents'], ['antigravity', '.agents'], ['cursor', '.cursor'], ['copilot', '.github']]) {
    const project = fs.mkdtempSync(path.join(os.tmpdir(), 'ewor-'));
    fs.writeFileSync(path.join(project, 'package.json'), '{"type":"module"}');
    execFileSync('node', [install, agent, '--project', project]);
    execFileSync('node', [install, agent, '--project', project]); // reinstall is safe
    const skills = path.join(project, folder, 'skills');
    assert.strictEqual(fs.readdirSync(skills).length, fs.readdirSync(path.join(root, 'skills')).length);
    // The path the skills tell the model to run.
    const script = `${skills}/ewor-eval-answers/../ewor-application/scripts/check-answers.js`;
    const out = execFileSync('node', [script, path.join(root, 'examples', 'sample-answers.json')], { cwd: project });
    assert.match(String(out), /all checks passed/);
    fs.rmSync(project, { recursive: true });
  }
});

test('unknown agent installs nothing', () => {
  assert.strictEqual(spawnSync('node', [install, 'constructor']).status, 2);
});

test('skill names match their folders', () => {
  for (const folder of fs.readdirSync(path.join(root, 'skills'))) {
    const body = fs.readFileSync(path.join(root, 'skills', folder, 'SKILL.md'), 'utf8');
    assert.ok(body.includes(`\nname: ${folder}\n`), folder);
  }
});

test('user installs go to the folder each agent reads', () => {
  for (const [agent, folder] of [['copilot', '.copilot'], ['codex', '.agents']]) {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), 'ewor-home-'));
    execFileSync('node', [install, agent], { env: { ...process.env, HOME: home } });
    assert.ok(fs.existsSync(path.join(home, folder, 'skills', 'ewor-onboarding', 'SKILL.md')), agent);
    fs.rmSync(home, { recursive: true });
  }
});
