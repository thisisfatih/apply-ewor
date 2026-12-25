#!/usr/bin/env node
/**
 * Copies the EWOR skills into the folder your coding agent reads.
 *   node install.js codex|cursor|copilot|antigravity  for your user
 *   node install.js <agent> --project <directory>    for one project
 *
 * Claude Code does not need this: install it as a plugin.
 */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

// [user folder, project folder]. VS Code's Copilot is dropping .agents, so it gets its own.
// Cursor's CLI is reported to miss .agents.
const DIRS = {
  codex: ['.agents', '.agents'],
  antigravity: ['.agents', '.agents'],
  cursor: ['.cursor', '.cursor'],
  copilot: ['.copilot', '.github'],
};

const [agent, flag, project] = process.argv.slice(2);
if (!Object.hasOwn(DIRS, agent) || (flag && (flag !== '--project' || !project))) {
  console.error(`usage: node install.js ${Object.keys(DIRS).join('|')} [--project <directory>]`);
  process.exit(2);
}

const source = path.join(__dirname, 'skills');
const target = path.resolve(project ?? os.homedir(), DIRS[agent][project ? 1 : 0], 'skills');
fs.mkdirSync(target, { recursive: true });
// The skills find each other as sibling folders, so all of them are installed together.
for (const skill of fs.readdirSync(source).filter((name) => name.startsWith('ewor-'))) {
  const to = path.join(target, skill);
  fs.rmSync(to, { recursive: true, force: true });
  fs.cpSync(path.join(source, skill), to, { recursive: true });
  console.log(to);
}
