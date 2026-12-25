---
name: ewor-eval-answers
description: Score an EWOR application draft and gate export. Trigger on "score my EWOR application", "is this ready", "review my draft", or after drafting. Runs the form checks, scores each written answer, gets a cold read, then exports a copy-paste file.
---

# Evaluate and export

1. Get the draft: `.temp/ewor/answers.json`. If the founder pasted text instead, save it under the keys in `../ewor-application/references/form.json`. If a draft already exists, save the paste to `.temp/ewor/pasted.json` and check that file; never overwrite the draft without asking. Keep `.temp/.gitignore` containing `*`.
2. Run `node <this skill's folder>/../ewor-application/scripts/check-answers.js` from the founder's directory. Report `FIX` and `BY HAND` lines.
3. Score each written answer, and `.temp/ewor/video-script.md` if it exists, with `../ewor-application/references/rubric.md`. For the `Outlier` dimension, compare against `../ewor-application/references/who-gets-in.md` and `../ewor-application/references/selector.md`.
4. Get a cold read. If you can start a subagent, give it `references/cold-read.md` and the draft path, without your scores. If not, follow that file yourself and say the read was not independent.
5. Report:

```
| Answer | Score | Weakest dimension | Fix |
Form checks: [n to fix]
Reviewer verdict: [...]
Ready: yes / no   (from scores and form checks; the reviewer verdict is advice)
```

For each answer under 7.0 give a rewrite. Use only facts already in the profile; ask for missing ones.

## Export

When the gate passes, or the founder says to export anyway, write `.temp/ewor/application.md`: every answered field as a heading with the form's label, the answer verbatim below (leave out `deck_password`), then the video script, then a "Do by hand" list (CV, deck, video, consent boxes). Tell them the path.
