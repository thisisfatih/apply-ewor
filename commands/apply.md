---
description: Start or resume your EWOR application, from discovery to reviewed answers.
---

Run the pipeline, resuming from whatever already exists in `.temp/ewor/`:

1. `apply-ewor:ewor-onboarding` skill (load it with the Skill tool) if nothing exists, to pick Ideation or Traction.
2. `apply-ewor:ewor-founder-profile` skill (load it with the Skill tool) until the angle check is confirmed.
3. `apply-ewor:ewor-application` skill (load it with the Skill tool), full draft.
4. `apply-ewor:ewor-eval-answers` skill (load it with the Skill tool), then export.
5. Offer `/fill`.

Arguments given with the command are intake facts; do not ask for them again: $ARGUMENTS
