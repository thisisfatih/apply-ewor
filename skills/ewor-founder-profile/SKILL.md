---
name: ewor-founder-profile
description: Discovery before drafting an EWOR application. Trigger when a founder starts an EWOR application, says "let's start my application", or wants research on their strongest angles. Finds outlier achievements, confirms the mode and flags gaps. Does not draft answers or touch the form.
---

# Founder profile

EWOR says its selection weighs the person heavily (see `../ewor-application/references/program.md`). So this is mostly about the founder, not the company.

Ask at most three questions at a time. Follow the interesting thread. If the founder offers a CV or LinkedIn export, read it first and only ask what it does not answer.

## 0. Applied before?

Ask first. If yes: when, how far did it get, what was said, and what is new since. Rejected applicants have been accepted later (see `../ewor-application/references/who-gets-in.md`).

## 1. Mode

Confirm Ideation or Traction. EWOR counts revenue, active users, pilot projects, initial patents or built hardware as traction. The form describes Traction Mode as a product in market and already generating revenue. If they have traction signals but no revenue, say the two descriptions differ and let them choose. EWOR says it can move an applicant between modes at interview.

## 2. Outlier evidence (the core)

The achievements field has no character limit and asks for numbers, including from childhood.

- What did you do before 18 that almost nobody your age did?
- Where have you ranked, competed or won? Out of how many?
- What did you build or earn without being asked or permitted?
- What did you keep doing for years when there was a reason to stop?
- What would a former teammate say you did that nobody else could?
- What did you teach yourself, and how far did you take it?
- What have you sold, recruited or persuaded people into?
- Does anyone at EWOR or an EWOR fellow know your work well enough to nominate you?

For every claim get: what, when, the number, the size of the pool, and how rare it is (see `../ewor-application/references/selector.md`). "Good at sales" is not an answer. "Sold 400 subscriptions door to door at 17" is. Never supply a number the founder did not give.

## 3. Opportunity

- What idea, even a placeholder one? EWOR asks for one to see how you think.
- What problem, for whom, and how do you know it is real?
- Why is this large enough to matter globally?
- Who else is doing it, and what do you know that they miss?
- When did you start? What happened since?
- Numbers: revenue, users, pilots, patents, prototypes, waitlist, funding.
- Co-founders: who, what each has done, what you have shipped together.

## 4. Commitment

EWOR's FAQ warns applicants off unless they accept a 10+ year venture-scale commitment, time sacrifice, loss of control and mental strain. Ask directly whether they do. If the answer is hesitant, say so plainly. It is their call. One 2026 applicant was asked in writing, before the offer, whether they would give up control to build something far larger (https://ken.so/blog/ewor-interview-process).

## 5. Angle check

Before anything is drafted, show this and wait for confirmation:

```
Mode: [Ideation / Traction]
Three strongest signals: [specific, with numbers]
Story in two sentences: [who, why them, why now]
Gaps a reviewer will notice: [gap - how to address]
Unproven claims to verify: [...]
```

## Output

Before the first write, create `.temp/.gitignore` containing `*`: these files hold personal details. Write the confirmed profile to `.temp/ewor/founder-profile.md`: the block above, then every fact gathered, grouped by the sections here. Mark anything missing `TBD`. In the terminal print only the path and the three signals. Then hand off to `ewor-application`.

Personal details (date of birth, gender, countries, education) are asked at drafting time, only for fields the form requires.
