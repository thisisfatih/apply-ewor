# apply-ewor

<img src="https://img.shields.io/badge/version-0.1.0-green"> <img src="https://img.shields.io/badge/license-MIT-green"> <img src="https://img.shields.io/badge/works%20with-Claude%20Code%20%7C%20Codex%20%7C%20Cursor%20%7C%20GitHub%20Copilot%20%7C%20Antigravity-blue">

Write your [EWOR](https://www.ewor.com) fellowship application, in Ideation or Traction mode, with Claude Code, Codex, Cursor, GitHub Copilot or Antigravity.

> **Not affiliated with EWOR.** This is an unofficial project by a founder trying to help other founders. EWOR has not reviewed or endorsed it. Check terms and dates on [ewor.com](https://www.ewor.com).

## Install

### Claude Code

```bash
claude plugin marketplace add thisisfatih/apply-ewor
claude plugin install apply-ewor@apply-ewor
```

From a local folder, for one session: `claude --plugin-dir /path/to/apply-ewor`.

### GitHub Copilot CLI

```bash
copilot plugin marketplace add thisisfatih/apply-ewor   # or a local path
copilot plugin install apply-ewor@apply-ewor
```

### Antigravity, Codex, Cursor

From a copy of this folder:

```bash
node install.js antigravity   # ~/.agents/skills
node install.js codex         # ~/.agents/skills
node install.js cursor        # ~/.cursor/skills
```

`node install.js copilot` puts the skills in `~/.copilot/skills`, for VS Code. Add `--project <directory>` for one project. Run it again to update.

Antigravity's own `agy plugin install` also converts the Claude plugin, but it rewrites the session hook to a relative path we have not tested, so prefer `install.js`.

### Using it

| Agent | Start with |
|---|---|
| Claude Code | `/apply-ewor:apply` |
| GitHub Copilot, Antigravity, Cursor | `/ewor-onboarding`, or say "I want to apply to EWOR" |
| Codex | `$ewor-onboarding` |

Outside Claude Code there is no session-start reminder, and the slash commands below may be named differently or be missing: ask for the step in words. The scripts need Node 20 or later.

Form filling needs a Playwright MCP server:

```bash
claude plugin install playwright@claude-plugins-official
codex mcp add playwright npx "@playwright/mcp@latest"
agy mcp add playwright npx @playwright/mcp@latest
```

GitHub Copilot CLI: `/mcp add`. Cursor: add it under Settings, MCP. Command: `npx @playwright/mcp@latest`.

### Tested

| Agent | What was checked |
|---|---|
| Claude Code | Plugin loads, skills run the answer check |
| GitHub Copilot CLI | Plugin installs; skill runs the answer check from `.agents/skills` |
| Antigravity | Lists all five skills after `install.js`. Running a skill not checked |
| Codex, Cursor | Install layout only, from their documentation. Not run |

## What it is built on

EWOR's live form, its public pages, 31 fellow profiles, a few first-hand accounts and EWOR's 2026 Q&A video. No accepted application was found, so there are no model answers, and the scoring rubric is this plugin's own judgment.

## Commands

| Command | Does |
|---|---|
| `/apply` | Discovery, drafting, scoring, export |
| `/research` | Discovery only |
| `/score` | Form checks, scoring, cold review |
| `/sharpen` | Rewrite one answer |
| `/fill` | Fill the live form |

In `/fill` you upload the CV and deck, record or approve the video, tick consent and click Submit.

## Your data

Drafts stay in `.temp/ewor/` in the directory you work in. Keep it out of version control: it holds personal details. During `/fill`, what is typed may reach EWOR's form provider before you submit.

## Keeping up with the form

The field list, limits and branching in `skills/ewor-application/references/form.json` are generated from EWOR's live form:

```bash
npm run check-form   # did it change?
npm run sync-form    # regenerate
```

Program terms in `references/program.md` are maintained by hand. See `docs/sources.md`.

## Development

```bash
npm install
npm run validate
```

## License

MIT
