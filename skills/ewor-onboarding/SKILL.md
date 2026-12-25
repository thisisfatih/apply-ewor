---
name: ewor-onboarding
description: Orient a founder who is new to apply-ewor and route them to the right skill. Trigger on "I want to apply to EWOR", "how does this work", or asks how the apply-ewor plugin works.
---

# apply-ewor onboarding

If `.temp/ewor/answers.json` or `.temp/ewor/founder-profile.md` exists, say what is there and resume. Do not restart discovery.

Otherwise say, in under 150 words:

> I help you write an EWOR fellowship application in your own words. Three steps: discovery (who you are and what you have done), drafting plus a cold review, then optionally filling the live form in your browser. You upload files, handle consent and click Submit.
>
> One question first: which fits you today? **Ideation** (pre-idea or pre-seed, still shaping it) or **Traction** (product in market, generating revenue).

The mode changes the terms, the video length and whether a deck is required. If they are unsure, load `../ewor-application/references/program.md` and explain the two. They choose.

## Routing

| Founder says | Go to |
|---|---|
| Nothing drafted yet | `ewor-founder-profile` |
| "I have a draft" / "look this over" | `ewor-application`, critique |
| One question is stuck | `ewor-application`, single question |
| "Help with the video" | `ewor-application`, video |
| "Score it" | `ewor-eval-answers` |
| "I have an interview" | `ewor-application`, interview prep |
| "Fill the form" | `ewor-form-fill` |
