'use strict';

// Widget types an applicant answers. Everything else on the form is layout.
const INPUTS = new Set([
  'ShortAnswer', 'LongAnswer', 'EmailInput', 'URLInput', 'NumberInput', 'DatePicker',
  'Dropdown', 'MultiSelect', 'FileUpload', 'Checkbox', 'RecordPicker',
]);
// The founder does these by hand: uploads and consent. Other checkboxes are ordinary answers.
const isManual = (type, key) => type === 'FileUpload' || key.startsWith('consent_');
// Widgets that take no answer. A type in neither list means the form grew one we don't know.
const LAYOUT = new Set(['Text', 'Paragraph', 'Divider', 'Video', 'Alert', 'Button', 'ThankYou', 'Html', 'Subform']);
const MAX_OPTIONS = 40; // country and university lists are left out

// Stable answer keys by Fillout widget label. Unlisted labels fall back to a slug.
const KEYS = [
  [/^title$/i, 'title'],
  [/^first name/i, 'first_name'],
  [/^preferred name/i, 'preferred_name'],
  [/^middle name/i, 'middle_name'],
  [/^last name/i, 'last_name'],
  [/^email/i, 'email'],
  [/^linkedin/i, 'linkedin'],
  [/^github/i, 'github'],
  [/biggest achievements/i, 'achievements'],
  [/highest level of education/i, 'education_level'],
  [/field of study/i, 'field_of_study'],
  [/which institution/i, 'institutions'],
  [/name of the institution/i, 'institution_other'],
  [/previously co-founded/i, 'founded_before'],
  [/previous startup/i, 'previous_startups'],
  [/what mode/i, 'mode'],
  [/have a name/i, 'has_startup_name'],
  [/name of your current startup/i, 'startup_name'],
  [/describe your startup/i, 'startup_description'],
  [/role at the startup/i, 'role'],
  [/name of the startup you co-founded/i, 'startup_name'],
  [/^please describe \[name\]/i, 'startup_description'],
  [/how much funding \(in total\)/i, 'funding_raised_eur'],
  [/cannot be disclosed/i, 'funding_undisclosed'],
  [/current status of your startup/i, 'status'],
  [/startup failed/i, 'failure_lessons'],
  [/most proud of/i, 'proudest'],
  [/what did you make happen/i, 'your_contribution'],
  [/valuation at which your startup was sold/i, 'sale_valuation'],
  [/^please specify/i, 'specify'],
  [/storing and processing/i, 'consent_processing'],
  [/contacting me via email/i, 'consent_contact'],
  [/newsletter/i, 'consent_newsletter'],
  [/sharing my information with EWOR Fellows/i, 'consent_fellows'],
  [/sharing my profile/i, 'consent_partners'],
  [/start working on this/i, 'started_on'],
  [/already incorporated/i, 'incorporated'],
  [/which country have you incorporated/i, 'incorporation_country'],
  [/link to your website/i, 'website'],
  [/pitch deck is password/i, 'deck_password'],
  [/pitch deck/i, 'pitch_deck'],
  [/main competitors/i, 'competitors'],
  [/sets your solution/i, 'differentiation'],
  [/traction of your startup/i, 'traction'],
  [/have co-founders/i, 'has_cofounders'],
  [/your co-founder\(s\)/i, 'cofounders'],
  [/currently raising/i, 'raising_now'],
  [/post-money valuation/i, 'post_money_eur'],
  [/plan to raise/i, 'raise_amount_eur'],
  [/already raised funding/i, 'raised_before'],
  [/type of funding/i, 'funding_types'],
  [/from whom have you raised/i, 'dilutive_sources'],
  [/which accelerator/i, 'accelerators'],
  [/non-dilutive funding have/i, 'non_dilutive_detail'],
  [/most recent round/i, 'last_round_detail'],
  [/link to your video/i, 'video_url'],
  [/anything else/i, 'anything_else'],
  [/how did you hear/i, 'heard_from'],
  [/who referred you/i, 'referrer'],
  [/which event/i, 'event'],
];

const plain = (html) => String(html ?? '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, "'")
  .replace(/\{\{[^}]+\}\}/g, '[name]')
  .replace(/\s+/g, ' ')
  .trim();

const read = (prop) => prop?.logic?.value ?? prop?.logic ?? prop;
const text = (prop) => (typeof read(prop) === 'string' ? plain(read(prop)) : '');
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40);

function keysFor(widgets) {
  const keys = new Map();
  const seen = new Set();
  for (const [id, w] of widgets) {
    const label = text(w.template.label);
    let key = KEYS.find(([re]) => re.test(label))?.[1] ?? (slug(label) || id);
    for (let n = 2; seen.has(key); n++) key = `${key.replace(/_\d+$/, '')}_${n}`;
    seen.add(key);
    keys.set(id, key);
  }
  return keys;
}

function literal(node) {
  const t = node?.pickerStringTemplate;
  if (!t) return node;
  const ref = t.value.match(/^\{\{(\w+)\}\}$/);
  return ref && t.references?.[ref[1]] !== undefined ? t.references[ref[1]] : t.value;
}

// Fillout JSON logic -> {all|any: [...]} / {key, eq|includes|filled}. null if not expressible.
function translate(node, keys, fields) {
  if (!node || typeof node !== 'object') return null;
  const [op, args] = Object.entries(node)[0] ?? [];
  if (op === 'and' || op === 'or') {
    const parts = args.map((a) => translate(a, keys, fields));
    // Keeping only some parts would change what the condition means.
    if (parts.length === 0 || parts.some((p) => !p)) return null;
    return parts.length === 1 ? parts[0] : { [op === 'and' ? 'all' : 'any']: parts };
  }
  const id = args?.[0]?.var?.match(/\['(\w+)'\]\.value$/)?.[1];
  const key = keys.get(id);
  if (!key) return null;
  if (op === 'isTrue') return { key, eq: true };
  if (op === 'isNotEmpty') return { key, filled: true };
  // Conditions compare stored option values; answers hold the visible labels.
  const labelOf = (v) => fields.get(key)?.values?.get(v) ?? v;
  if (op === '===') return { key, eq: labelOf(literal(args[1])) };
  if (op === 'hasAll' || op === 'hasAny') return { key, includes: labelOf([literal(args[1])].flat()[0]) };
  return null;
}

function parseForm(template, group) {
  const widgets = Object.values(template.steps)
    .flatMap((step) => Object.entries(step.template.widgets ?? {}))
    .filter(([, w]) => read(w.template.alwaysHide) !== true && !LAYOUT.has(w.type))
    .sort(([, a], [, b]) => (a.position?.row ?? 0) - (b.position?.row ?? 0));

  const unknown = widgets.find(([, w]) => !INPUTS.has(w.type));
  if (unknown) throw new Error(`unknown widget type "${unknown[1].type}" on the form`);

  const keys = keysFor(widgets);
  const fields = new Map();

  for (const [id, w] of widgets) {
    const t = w.template;
    const field = { key: keys.get(id), label: text(t.label), type: w.type };
    const caption = text(t.caption);
    if (caption) field.hint = caption;
    if (read(t.required) === true) field.required = true;
    const max = Number(read(t.maxLength));
    if (max > 0) field.max = max;
    if (read(t.validationPattern) === 'regex' && text(t.regex)) field.pattern = read(t.regex);
    if (isManual(w.type, field.key)) field.manual = true;

    const maxChoices = Number(read(t.maxSelection));
    if (maxChoices > 0) field.maxChoices = maxChoices;
    if (read(t.showOtherChoice) === true) field.allowOther = true;
    if (w.type === 'FileUpload') {
      const limits = [`max ${Number(read(t.maxFiles)) || 1} file(s)`, `${Number(read(t.maxFileSize))} MB each`];
      field.hint = [field.hint, limits.join(', ')].filter(Boolean).join(' ');
    }

    // Option labels are plain text; one is literally "<none>".
    const label = (o) => String(read(o.label) ?? '').trim();
    const options = t.options?.staticOptions ?? [];
    const values = new Map(options.map((o) => [String(read(o.value) || label(o)), label(o)]));
    const labels = [...values.values()].filter(Boolean);
    if (labels.length && labels.length <= MAX_OPTIONS) field.options = labels;
    fields.set(field.key, { field, values, id });
  }

  return [...fields.values()].map(({ field, id }) => {
    const t = widgets.find(([wid]) => wid === id)[1].template;
    // Conditions that don't translate are dropped, so the field counts as always shown.
    const logic = t.showOrHideCondition?.logic;
    const condition = translate(logic, keys, fields);
    // Recorded so that --check notices when a condition we can't read appears.
    if (!condition && Object.values(logic ?? {}).flat().length) field.unreadCondition = true;
    if (condition) field[read(t.showOrHide) === 'hide_when' ? 'unless' : 'when'] = condition;
    // The form hides the video link once the built-in recorder has a video.
    if (field.key === 'video_url') field.recorder = true;
    if (group !== 'main') field.group = group;
    return field;
  });
}

module.exports = { parseForm, translate };
