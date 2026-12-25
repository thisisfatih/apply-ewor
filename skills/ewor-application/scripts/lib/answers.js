'use strict';

const form = require('../../references/form.json');

const RECORD_GROUPS = ['cofounders', 'previous_startups'];
// Anything left in brackets or marked TBD is a draft note, not an answer.
const PLACEHOLDER = /\[[^\]\n]{2,}\]|\{\{[^}]*\}\}|<[A-Z][^>\n]*>|\bTBD\b/;

const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const empty = (v) => v === undefined || v === null
  || (typeof v === 'string' && v.trim() === '') || (Array.isArray(v) && v.length === 0);

function holds(cond, answers, byKey) {
  if (cond.all) return cond.all.every((c) => holds(c, answers, byKey));
  if (cond.any) return cond.any.some((c) => holds(c, answers, byKey));
  // A leftover answer to a hidden question opens nothing.
  const parent = byKey.get(cond.key);
  if (parent && !visible(parent, answers, byKey)) return false;
  const value = answers[cond.key];
  if (cond.filled) return !empty(value);
  if (cond.includes !== undefined) return [value ?? []].flat().includes(cond.includes);
  return value === cond.eq;
}

function visible(field, answers, byKey) {
  return (!field.when || holds(field.when, answers, byKey))
    && !(field.unless && holds(field.unless, answers, byKey));
}

const realDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v)
  && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);

/** Returns why the value has the wrong shape for its widget, or null. */
function shapeError(field, value) {
  switch (field.type) {
    case 'MultiSelect':
      return Array.isArray(value) && value.every((v) => typeof v === 'string') ? null : 'must be a list of options';
    case 'NumberInput':
      return Number.isFinite(value) && value >= 0 ? null : 'must be a number, zero or more';
    case 'Checkbox':
      return typeof value === 'boolean' ? null : 'must be true or false';
    default:
      if (typeof value !== 'string') return 'must be text';
  }
  if (field.type === 'DatePicker' && !realDate(value)) return 'must be a real date as YYYY-MM-DD';
  if (field.type === 'EmailInput' && !/^\S+@\S+\.\S+$/.test(value)) return 'not an email address';
  if (field.type === 'URLInput' && !/^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/.test(value)) return 'not a URL';
  if (field.type !== 'LongAnswer' && /[\r\n]/.test(value)) return 'single line field, remove the line breaks';
  return null;
}

function checkValue(field, value, name, report) {
  const fail = (why) => report.errors.push(`${name}: ${why}`);
  const shape = shapeError(field, value);
  if (shape) return fail(shape);

  if (field.max) {
    // A browser's maxlength counts UTF-16 units and one per line break.
    const length = String(value).replace(/\r\n/g, '\n').length;
    if (length > field.max) fail(`${length} characters, limit ${field.max}`);
  }
  if (field.pattern && !new RegExp(field.pattern).test(value)) fail('not an accepted URL');
  if (field.maxChoices && value.length > field.maxChoices) fail(`pick at most ${field.maxChoices}`);
  if (field.options && !field.allowOther) {
    for (const choice of [value].flat()) {
      if (!field.options.includes(choice)) fail(`"${choice}" is not one of the options`);
    }
  }
  if ([value].flat().some((v) => PLACEHOLDER.test(String(v)))) fail('looks like an unfilled placeholder');
}

function checkRecord(fields, answers, prefix, report) {
  const byKey = new Map(fields.map((f) => [f.key, f]));
  for (const key of Object.keys(answers)) {
    if (!byKey.has(key)) report.errors.push(`${prefix}${key}: not a field on the form`);
  }
  for (const field of fields) {
    const name = prefix + field.key;
    const value = answers[field.key];
    const consent = field.key.startsWith('consent_');
    if (consent && !empty(value)) {
      report.errors.push(`${name}: remove it, only the founder ticks consent, in the browser`);
    }
    if (!visible(field, answers, byKey)) {
      // A deck password only appears once the founder has uploaded the file.
      if (field.key === 'deck_password' && !empty(value)) report.manual.push(`${name}: enter after uploading the deck`);
      else if (!empty(value)) report.errors.push(`${name}: the form does not show this field for these answers, remove it`);
      continue;
    }
    if (field.manual) {
      // Uploads and consent happen in the browser whatever the draft says.
      if (field.required || !empty(value)) report.manual.push(`${name}: founder does this in the browser`);
    } else if (empty(value)) {
      if (!field.required) continue;
      if (field.recorder) report.manual.push(`${name}: add a link here or record it in the browser`);
      else report.errors.push(`${name}: required, empty`);
    } else {
      checkValue(field, value, name, report);
    }
  }
}

/** @returns {{errors: string[], manual: string[]}} */
function check(answers) {
  if (!isObject(answers)) throw new TypeError('answers must be a JSON object');
  const report = { errors: [], manual: [] };
  const main = form.main.filter((f) => !RECORD_GROUPS.includes(f.key));
  const rest = Object.fromEntries(Object.entries(answers).filter(([k]) => !RECORD_GROUPS.includes(k)));
  checkRecord(main, rest, '', report);

  const byKey = new Map(form.main.map((f) => [f.key, f]));
  for (const group of RECORD_GROUPS) {
    const records = answers[group] ?? [];
    if (!Array.isArray(records) || !records.every(isObject)) {
      report.errors.push(`${group}: must be a list of objects`);
      continue;
    }
    if (!visible(byKey.get(group), answers, byKey)) {
      if (records.length) report.errors.push(`${group}: the form does not ask for these with these answers, remove them`);
      continue;
    }
    if (records.length === 0) report.errors.push(`${group}: required, empty`);
    records.forEach((r, i) => checkRecord(form[group], r, `${group}[${i}].`, report));
  }

  const email = (v) => String(v ?? '').trim().toLowerCase();
  if (Array.isArray(answers.cofounders) && email(answers.email)
    && answers.cofounders.some((c) => email(c?.email) === email(answers.email))) {
    report.errors.push('cofounders: a co-founder has your email address, use theirs');
  }
  return report;
}

module.exports = { check, form };
