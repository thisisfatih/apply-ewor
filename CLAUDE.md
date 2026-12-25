# apply-ewor

Claude Code plugin for EWOR fellowship applications. Sibling of apply-yc and apply-a16z.

## Layout

- `skills/`: ewor-onboarding, ewor-founder-profile, ewor-application, ewor-eval-answers, ewor-form-fill. Logic lives here.
- `commands/`: thin entry points to skills.
- `agents/`: reviewer (cold read), form-checker (form drift). Interactive work stays in skills, since a subagent cannot pause to ask the founder.
- `skills/ewor-application/scripts/`: form sync and answer checks. `hooks/`: reports an existing draft at session start.
- `install.js` copies skills for Codex, Cursor, GitHub Copilot and Antigravity. A skill may only reach files under `skills/`, by relative path: nothing else is installed there.
- State: `.temp/ewor/` in the founder's directory.

## Rules

- `form.json` is generated. Change `skills/ewor-application/scripts/lib/fillout.js`, then `npm run sync-form`. Never hand edit it.
- No invented facts about EWOR. Cite URL and date; list what is unknown.
- No fabricated founder metrics. Placeholders like `[USERS]`.
- No em dashes in skills.
- Version matches in plugin.json, marketplace.json, package.json, README badge and CHANGELOG.
- Run `npm run validate` before committing.
