#!/usr/bin/env node
/**
 * If this directory holds an EWOR draft, say where it stands.
 * Silent otherwise, so unrelated sessions see nothing.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { check } = require('../../skills/ewor-application/scripts/lib/answers');

const dir = path.join(process.cwd(), '.temp', 'ewor');
const answersFile = path.join(dir, 'answers.json');
const profileFile = path.join(dir, 'founder-profile.md');

if (fs.existsSync(answersFile)) {
  try {
    const { errors } = check(JSON.parse(fs.readFileSync(answersFile, 'utf8').replace(/^\uFEFF/, '')));
    console.log(`[apply-ewor] Draft found in .temp/ewor/answers.json, ${errors.length} item(s) to fix. /apply resumes, /score evaluates.`);
  } catch {
    console.log('[apply-ewor] .temp/ewor/answers.json exists but cannot be read as answers. Fix it before continuing.');
  }
} else if (fs.existsSync(profileFile)) {
  console.log('[apply-ewor] Founder profile found, no draft yet. /apply continues.');
}
