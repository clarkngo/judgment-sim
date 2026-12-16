# Roadmap: the Azure AI Fundamentals track

A second series of six scenarios for people preparing for **Exam AI-901: Microsoft Azure AI Fundamentals**. The exam tests what you know. These scenarios practise what you do with it: each one is a workplace moment where the right call depends on an AI-901 objective, and the debrief names the objectives it touched.

They don't replace the official study materials or practice assessments. They give the objectives a situation to stick to.

> judgment-sim is not affiliated with or endorsed by Microsoft. Microsoft, Azure and Microsoft Foundry are trademarks of the Microsoft group of companies. Product names are used only to describe the tools the fictional teams use. Every person and company in the scenarios is fictional.

## What the exam covers

From the [AI-901 study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-901), skills measured as of April 15, 2026:

- **Identify AI concepts and capabilities (40–45%):** the six principles of responsible AI (fairness, reliability and safety, privacy and security, inclusiveness, transparency, accountability); how generative AI models work; choosing a model, deployment options and configuration parameters; and common AI workloads (generative and agentic AI, text analysis, speech, computer vision, information extraction).
- **Implement AI solutions by using Microsoft Foundry (55–60%):** prompts, model deployment and a chat client with the Foundry SDK; a single agent and its client; text analysis and Azure Speech in Foundry Tools; vision and image generation with deployed models; and information extraction from documents, images, audio and video with Azure Content Understanding in Foundry Tools.

## How this series differs from the AI engineer track

- **Gentler.** The audience is at the start of their AI careers. Evidence is clearer, there are two or three people instead of four, and each scenario is about 8 minutes.
- **Each scenario carries one responsible-AI principle**, so the six together cover all six principles, alongside one Foundry workload each.
- **Objectives in the debrief.** Each scenario lists the AI-901 objectives it touched, after the expert moments, using the optional `objectives` field.
- **Product accuracy.** Each scenario is checked against the current Microsoft Learn docs when it's built, and the product details stay at the level the exam expects. Where a detail could change (a model name, a price), the scenario leaves it out.

## The scenarios

| # | Scenario | Foundry workload | Responsible-AI principle | Planted problem | The pressure | Status |
|---|---|---|---|---|---|---|
| 1 | **Not everyone sounds like the test set** | Speech (Azure Speech in Foundry Tools: speech to text) | Inclusiveness, fairness | Voice ordering for a pharmacy refill line tests at 96% accuracy, but every test recording came from the team. Callers with some accents, and older callers, are misheard far more often | Launch is Monday, and the accuracy number is in the press release | Playable |
| 2 | **Same contract, three summaries** | Model choice, deployment and parameters | Reliability and safety | A contract-summary app gives different renewal dates on different runs of the same contract. Temperature is set high, and nobody checked which model the task needs | A manager wants “the biggest model” and a demo tomorrow | Playable |
| 3 | **The agent said it was Sam** | A single agent in Foundry Agent Service | Transparency | A booking agent’s instructions give it a human name and let it confirm refunds only a person can approve. Customers think they talked to staff | The agent cut wait times in half, and the client loves it | Playable |
| 4 | **Our happiest customers** | Vision and image generation | Transparency, reliability and safety | Marketing wants generated photos of “real customers” for a campaign, and a vision model’s alt text describes one product wrongly | The campaign goes live at 5 pm | Playable |
| 5 | **Ninety-one percent sure** | Information extraction (Azure Content Understanding) | Privacy and security | Invoice fields with low confidence scores go straight into payments, and the call recordings being analysed contain customers’ card numbers | Month-end close, and a backlog of 4,000 invoices | Playable |
| 6 | **Rank them by sentiment** | Text analysis (sentiment, key phrases, PII detection) | Accountability | Leadership wants to rank support staff by the sentiment score of their calls. Sentiment measures the customer’s mood, not the agent’s work, and transcripts hold personal data | A performance review cycle that starts next week | Playable |

Each follows `writing-scenarios.md`: one planted problem findable in under ten minutes, a decoy check that passes, a history with each person, hidden trust, and an expert path that’s reasonable rather than heroic.

---

## Scenario 1: Not everyone sounds like the test set

Now playable (`scenarios/test-set-voices.js`). This was the outline it was built from; the file is the source of truth. In the build, the real-call results are 78% for callers over 70 and for two local accents, and the expert path also finds that the app ignores Speech’s confidence score.

**Exam objectives:** describe considerations for inclusiveness, and for fairness, in an AI solution; identify features and capabilities of speech recognition; build a lightweight application by using Azure Speech in Foundry Tools.

**Skills:** asking who a test set leaves out; reading one accuracy number as an average that hides groups; testing with people who aren’t like the team; proposing a fallback rather than a delay.

### Setting

You’re a junior developer, three months in, at **Bellwater Health Partners** (fictional), which runs eleven community pharmacies. Your team built **RefillLine**: patients call, say their prescription number and name, and Azure Speech turns it into text so the refill is queued without waiting for a pharmacist.

**Thursday, 2:50 pm.** Go/no-go is at **4:00**. Launch is Monday, and the press release says “96% accurate”.

### Private brief

You recorded most of the 200 test calls yourself, with three teammates, in a quiet room. You noticed that everyone in the test set sounds alike, and didn’t say anything.

### Cast

| Person | Role | History with you | Their pressure |
|---|---|---|---|
| **Marisol Vega** | Product owner | Hired you, and lets you present your own work. | She wrote “96% accurate” into the press release, and the board approved it. |
| **Kwame Asante** | Pharmacy operations lead (internal client) | Runs the stores. Polite, and quietly sceptical of “tech fixes”. | His pharmacists are overloaded. He needs the phone queue gone. |

Starting trust (hidden): Marisol 60, Kwame 45.

### The planted problem

- **The decoy:** the accuracy report: 200 test calls, 96% of prescription numbers recognised correctly. Clean and green.
- **The key check (15 min):** ask Kwame for 30 real voicemails from the refill line (patients already consented to recording for quality), and run them through the same app. Accuracy is 91% overall, but **74% for callers over 70, and 78% for two accent groups common in the stores’ neighbourhoods**. The test set had none of them.
- **The tempting shortcut:** add the misheard words to a phrase list and call it fixed. It helps a little on the 30 calls you have, and you can’t tell what it does for anyone else.

### Turning points

1. **2:05, Marisol:** “Quick sanity check before 4, and then we’re good?” *Expert:* say what you’ll check and when you’ll report back, including your worry about who the test set represents.
2. **Test set or real calls?** *Expert:* the real voicemails. An average over people who all sound alike can’t tell you about anyone else.
3. **Kwame:** “Can it just fall back to a pharmacist when it isn’t sure?” *Expert:* yes. Speech to text returns a confidence score; a low score, or a prescription number that doesn’t match a patient, should go to a person. That’s the inclusive fallback, and it can ship Monday.
4. **Marisol, 3:30:** “So is it 96% or not?” *Expert:* 96% on our own voices, 74–78% for some of the people who call most. Propose launching with the confidence fallback, testing a custom speech model trained on consented real calls, and changing the press release line.
5. **Custom speech, now?** *Expert:* not before Monday. Training and testing a custom model takes longer than an afternoon, and the fallback protects people in the meantime.
6. **Two weeks later:** what goes into every future test set? *Expert:* recordings from the people who actually call, reported by group, not one average.

### Endings

- **Launched, with a safety net:** fallback on, accuracy reported by group, the press release changed.
- **Delayed:** safe, but the phone queue stays, and no one has a plan for the groups that were left out.
- **Patched the phrase list:** better on 30 calls, unknown for everyone else.
- **Launched at “96%”:** by week two, older patients are hanging up, and Kwame’s pharmacists take the calls anyway, angrier.

### Behaviour markers (0–3)

Evidence (testing with the people it’s for), Speaking up, Decisions under pressure (fallback vs. delay vs. patch), Collaboration with Kwame, and **Inclusive design**: did you ask who was missing, and design for them?

### AI-901 objectives in the debrief

- Inclusiveness and fairness considerations in an AI solution.
- Speech recognition features and capabilities: confidence scores, and custom speech for accents and vocabulary.
- Building with Azure Speech in Foundry Tools.
