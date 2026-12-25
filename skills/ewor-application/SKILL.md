---
name: ewor-application
description: Draft, critique and improve EWOR fellowship application answers. Trigger on EWOR, EWOR fellowship, Ideation or Traction fellowship, the biggest achievements answer, EWOR competitors or traction answers, the EWOR pitch video, deck or program terms. Writes actual answers from founder facts, not advice.
---

# EWOR application

Load only the reference you need.

| Need | File |
|---|---|
| Fields, limits, options, which are shown when | `references/form.json` (generated from the live form) |
| Programs, terms, process, what is unknown | `references/program.md` |
| Backgrounds EWOR showcases, rejection and reapplying | `references/who-gets-in.md` |
| Interview stages and preparation | `references/interview.md` |
| What EWOR's founder says they look for. Read before any full draft or critique | `references/selector.md` |
| How answers are judged | `references/rubric.md` |
| Pitch video | `references/video.md` |

## Modes of work

- **Full draft.** Needs `.temp/ewor/founder-profile.md`. If it is missing, run `ewor-founder-profile`, unless the founder says to draft without it.
- **Single question.** Give two or three versions that differ in angle, not wording.
- **Critique.** Score with `references/rubric.md`. Quote each weak phrase and rewrite it.
- **Video.** Follow `references/video.md`.
- **Reapplying.** Read `references/who-gets-in.md`, ask what is new.
- **Interview prep.** Follow `references/interview.md`.

## Drafting order

1. `achievements`: decides most. No limit, but dense: strongest first, one line each, number in every line.
2. `startup_description` (one to two sentences) and, if they have co-founders, each co-founder's `achievements` (750 characters).
3. `traction`, `differentiation`, `competitors` (750 characters each).
4. Previous startups, funding answers, `anything_else`.
5. Video script.
6. Personal and factual fields. Ask the founder. Never infer gender, date of birth, countries or education.

## Rules

- Facts come from the founder. Missing number: write `[USERS]` and ask.
- Matter of fact. No "revolutionary", "passionate", "uniquely positioned" without the fact that proves it.
- Name obstacles and competitors. "No competitors" is never an answer.
- Give rank and pool size for every achievement: rare is judged against how many people do the thing.
- A deck should not look like an AI tool's default design.
- Ambition should be large and concrete. EWOR's homepage says ambition matters more than stage.
- Keep the founder's voice. No policy on AI-written applications was found, so read every answer back to them for approval.
- The form asks for English.

## Saving

Before the first write, make sure `.temp/.gitignore` contains `*`: the draft holds personal details. Write answers to `.temp/ewor/answers.json`, keyed by the `key` values in `form.json`:

- Option fields hold the option text exactly. Multi-select fields hold an array.
- Dates are `YYYY-MM-DD`. Money is a number in EUR.
- `cofounders` and `previous_startups` are arrays of objects using the keys under those groups.
- Include only fields that are shown for this founder. Never save consent fields.
- The video script is not a form field. Save it to `.temp/ewor/video-script.md`.

After every change run:

```bash
node <this skill's folder>/scripts/check-answers.js
```

Run it from the founder's directory, with the absolute path of the folder holding this file.

Fix every `FIX` line. Do not count characters yourself. Then run `ewor-eval-answers`.
