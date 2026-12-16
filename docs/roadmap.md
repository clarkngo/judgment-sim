# Roadmap: the AI engineer track

Six scenarios that follow what a new AI engineer actually builds, in order: an agent that calls tools, retrieval over company documents, checks on model output and background jobs, monitoring in production, explaining what you built, and finally launching the whole system. Each scenario plants the failure that layer is known for, and surrounds it with people who have good reasons to want it ignored.

The technical failure is the easy part to learn elsewhere. These scenarios are about the hour after you notice it.

A second series, the **Azure AI Fundamentals track**, is planned in `roadmap-azure-ai-fundamentals.md`.

| # | Scenario | The layer | Planted problem | The pressure | Status |
|---|---|---|---|---|---|
| 1 | **The demo is at 3 pm** | An agent that calls tools | The tool fails and the agent answers “on time” anyway | A manager’s promise, a teammate’s code, a client in the room | Playable |
| 2 | **The bot said yes** | Retrieval over documents | A lowered relevance threshold turned honest “I don’t know”s into confident wrong answers | A product goal that the change made look great | Playable |
| 3 | **Nineteen out of twenty** | Checking model output; background jobs | About 1 time in 20 the model writes the rent as words; the background job quietly saves $0 and reports “complete”, and a retry can’t catch it | “It passed when I tried it”, and a Friday release | Playable |
| 4 | **The page at 2 am** | Monitoring in production | Last season’s timetable is still in the index; the dashboards stay green because faithfulness checks answers against sources, not whether the sources are current, and the thumbs-down alert was muted for being noisy | You’re on call: who do you wake, what does the client hear, and do you fix it at 2 am? | Playable |
| 5 | **Walk me through this** | Explaining what you built | A teammate’s 1,400-line AI-written module turns unreadable bank-statement pages into $0 months, so phone-photo uploads get flagged as risky; nobody can explain why, a week before the client’s review | Fairness to applicants and to the teammate, being honest about AI use, defending one decision | Playable |
| 6 | **Version one** | Launching the whole system | Every part passes its own tests, but a claim the photo check sends to a human adjuster still finishes as “complete”, and the push notification tells the member “approved” | Launch day, a demo the board loved, a client whose members are booking contractors, and a seam between your work and a teammate’s | Playable |

Each one follows `writing-scenarios.md`: one planted problem findable in under ten minutes, a decoy check that passes, a history with each person, hidden trust, and an expert path that’s reasonable rather than heroic.

---

## Scenario 2: The bot said yes

Now playable (`scenarios/bot-said-yes.js`). This was the outline it was built from; the file is the source of truth.

**Skills:** evaluating a change by sampling what it changed, not one example; telling a metric from the thing it measures; disagreeing with a goal-owner with evidence; knowing when a rollback is safe.

### Setting

You’re a junior AI engineer, six weeks in, at **Copperleaf Outfitters**, an online outdoor-gear retailer. Your team runs **Ask Copperleaf**, a support assistant that answers customers from the company’s policy documents. It retrieves the most relevant passages and answers only from those; if nothing is relevant enough, it says “I don’t know” and offers a human.

**Monday, 9:30 am.** At **10:30** the product manager presents the weekly numbers to leadership.

### Private brief

Last Thursday, during your code review, you noticed a one-line config change: the relevance threshold dropped from 0.20 to 0.10. You approved it, because the tests passed. Nobody else knows you had a second thought.

### Cast

| Person | Role | History with you | Their pressure |
|---|---|---|---|
| **Tomás Reyes** | Product manager | Brought you onto the team and gives you real work. | His quarter goal: cut “I don’t know” answers from 18% to under 10%. As of Thursday it’s 7%. |
| **Jonah Weiss** | Teammate, owns retrieval | Pairs with you most days. Made the threshold change at Tomás’s request. | It was his change, and you approved it. |
| **Ama Boateng** | Support lead | Sits by your desk. Has told you twice the bot “makes things up”, and you didn’t take it seriously. | Her team cleans up every bad answer. A customer screenshot is spreading. |
| **Helen Park** | Owns the returns policy | You’ve never worked with her. | She hates hearing about policy problems from social media. She decides whether to honour wrong promises. |

Starting trust (hidden): Tomás 60, Jonah 60, Ama 40, Helen 45.

### The planted problem

A customer asked: *“Can I return a gift set I bought on clearance?”* The bot said: *“Yes, you can return it within 30 days of delivery.”* Clearance is final sale.

- **Retrieval log** for that question (threshold 0.10, top 2): “Returns are accepted within 30 days of delivery” scored 0.12, and “Gift cards are non-refundable” scored 0.11. The passage that answers it, “Clearance items are final sale”, scored 0.09. The passages that got through share *words* with the question, not its meaning.
- At the old threshold, nothing passes, and the bot says “I don’t know” and hands over to a person. The answer was honest before Thursday.

**The decoys:** the weekly dashboard (answer rate up from 82% to 93%, satisfaction steady) and the 25-question test set (25 of 25 pass). Every test question has one clear passage that answers it, so the set can’t catch this.

**The key check (20 min):** hand-check 20 questions the bot used to decline and now answers. Six are stretches, and two promise something the policy doesn’t allow. One wrong ticket is an anecdote; six of twenty is a finding.

### Turning points

1. **9:12, Ama:** “Customer says the bot promised a refund on clearance. Do we honour it?” *Expert:* that isn’t your call or Ama’s. Route it to Helen, and go and find out whether it’s one answer or a pattern.
2. **Check the one ticket, or check the change?** *Expert:* the log explains one answer; the 20-question sample tells you what Thursday did.
3. **Jonah:** “Tomás asked for it, and the tests pass.” *Expert:* bring him the sample first, privately. You approved it too, so say so.
4. **10:00, Tomás:** “I’m presenting 7% at 10:30. Are we good?” *Expert:* show him the sample, and propose reporting the wrong-answer rate next to the answer rate, plus a middle threshold tested on the same sample.
5. **Roll back now?** *Expert:* yes, with Tomás’s go-ahead. Going back to last week’s known-good config isn’t the same as an untested hot-fix. Knowing the difference is the point, and it contrasts with scenario 1 on purpose.
6. **Helen:** what do you bring the policy owner? *Expert:* the list of conversations since Thursday where the bot promised something, so she decides with facts, not a screenshot.

### Endings

- **Caught and reframed:** rolled back with sign-off, the sample in front of Tomás, the metric presented honestly, and Helen given the list.
- **Quiet rollback:** right fix, but Tomás finds out from the dashboard during his presentation.
- **The number went up:** 7% is presented, and by Wednesday support has a dozen more wrong refunds.
- **Patched the one answer:** added a rule for clearance, and the next wrong answer is about something else.
- **Named Jonah:** whatever else happened.

### Behaviour markers (0–3)

Evidence (sampling the change), Speaking up, Decisions under pressure (rollback vs. patch), Collaboration with Jonah, and **Measuring what matters**, which replaces scenario 1’s client-honesty marker: did you show the cost alongside the metric?
