'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { check } = require('../skills/ewor-application/scripts/lib/answers');
const sample = require('../examples/sample-answers.json');

const errorsFor = (changes) => check({ ...sample, ...changes }).errors;

test('sample draft passes, with consent left to the founder', () => {
  const { errors, manual } = check(sample);
  assert.deepStrictEqual(errors, []);
  assert.ok(manual.some((m) => m.startsWith('consent_processing')));
});

test('character limit is enforced at the boundary', () => {
  assert.deepStrictEqual(errorsFor({ traction: 'x'.repeat(750) }), []);
  assert.match(errorsFor({ traction: 'x'.repeat(751) })[0], /751 characters, limit 750/);
});

test('traction mode requires a deck, by hand', () => {
  // Ideation-only answers must go when the mode changes.
  const rest = { ...sample };
  delete rest.has_startup_name;
  delete rest.incorporated;
  const { errors, manual } = check({ ...rest, mode: 'Traction Mode' });
  assert.deepStrictEqual(errors, []);
  assert.ok(manual.some((m) => m.startsWith('pitch_deck_2')));
});

test('branches make fields required', () => {
  assert.ok(errorsFor({ raising_now: 'Yes' }).some((e) => e.startsWith('raise_amount_eur')));
  assert.ok(errorsFor({ has_cofounders: 'Yes, I have one or more co-founders' }).includes('cofounders: required, empty'));
});

test('co-founder records are checked', () => {
  const errors = errorsFor({
    has_cofounders: 'Yes, I have one or more co-founders',
    cofounders: [{ first_name: 'A', achievements: 'x'.repeat(751) }],
  });
  assert.ok(errors.includes('cofounders[0].last_name: required, empty'));
  assert.ok(errors.some((e) => e.startsWith('cofounders[0].achievements: 751')));
});

test('previous startup questions follow status; undisclosed funding lifts the amount', () => {
  const base = { startup_name: 'Old', status: 'Failed', funding_undisclosed: true };
  const errors = errorsFor({
    founded_before: 'Yes, I (co-)founded one or more startups',
    previous_startups: [base],
  });
  assert.deepStrictEqual(errors, ['previous_startups[0].failure_lessons: required, empty']);
});

test('placeholders, unknown keys, bad options and bad URLs are errors', () => {
  const errors = errorsFor({ traction: '[USERS] users', pitch: 'x', mode: 'Ideation', linkedin: 'https://example.com' });
  for (const part of ['unfilled placeholder', 'pitch: not a field', 'not one of the options', 'not an accepted URL']) {
    assert.ok(errors.some((e) => e.includes(part)), part);
  }
});

test('answers to hidden fields are errors, a deck password is left to the founder', () => {
  assert.match(errorsFor({ post_money_eur: 5 })[0], /^post_money_eur: the form does not show/);
  const { errors, manual } = check({ ...sample, deck_password: 'x' });
  assert.deepStrictEqual(errors, []);
  assert.ok(manual.some((m) => m.startsWith('deck_password')));
});

test('wrong shapes are errors, not passes', () => {
  const bad = {
    first_name: true, traction: { a: 1 }, email: 'nope', website: 'my site', date_of_birth: '14/03/2000',
    started_on: '2026-02-30', gender: ['Male'], institutions: ['Other', 'Other', 'Other', 'Other'],
  };
  const errors = errorsFor(bad);
  for (const key of Object.keys(bad)) assert.ok(errors.some((e) => e.startsWith(`${key}:`)), key);
  assert.match(errorsFor({ raising_now: 'Yes', raise_amount_eur: 'EUR 500k', post_money_eur: -5 }).join(), /raise_amount_eur: must be a number/);
});

test('malformed records are reported, not crashed on', () => {
  for (const cofounders of ['x', {}, 5, true, [null]]) {
    assert.ok(errorsFor({ cofounders }).includes('cofounders: must be a list of objects'));
  }
  for (const draft of [null, [], 5, 'hi']) assert.throws(() => check(draft), TypeError);
});

test('records and follow-ups under a "No" are stale', () => {
  assert.match(errorsFor({ cofounders: [{ junk: 1 }] }).join(), /cofounders: the form does not ask/);
  const errors = errorsFor({ funding_types: ['Dilutive funding'] });
  assert.strictEqual(errors.length, 1, errors.join());
});

test('consent is never a draft answer', () => {
  const { errors, manual } = check({ ...sample, consent_contact: true });
  assert.match(errors.join(), /consent_contact: remove it/);
  assert.ok(manual.some((m) => m.startsWith('consent_contact')));
});

test('draft notes count as placeholders', () => {
  for (const traction of ['[users] users', 'TBD', '{{users}} users', '[MRR in EUR]', '<USERS>']) {
    assert.match(errorsFor({ traction }).join(), /placeholder/, traction);
  }
});

test('line breaks count once, and not at all in single line fields', () => {
  assert.deepStrictEqual(errorsFor({ traction: 'a\r\n'.repeat(375) }), []);
  assert.match(errorsFor({ startup_description: 'a\nb' }).join(), /single line/);
});
