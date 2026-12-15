# judgment-sim

**Practise the hard moments at work before they happen.**

Short scenarios with high stakes, office politics and people who remember what you did. Each ends with a debrief showing what an experienced practitioner would have done. Think of a flight simulator for workplace judgment: speaking up, disagreeing with evidence, working with a teammate under pressure, and being honest with a client.

**Play:** https://clarkngo.github.io/judgment-sim/

This is a **prototype for testing the idea**. There is one scenario so far: *The demo is at 3 pm*, about evaluating an AI agent an hour before a client demo.

## How it works

- **A private brief.** You know one thing others don't.
- **A running clock.** Every action costs time.
- **Hidden trust.** Your manager, teammate and client react and remember. You see their trust only at the end.
- **A debrief.** The outcome, five behaviour markers (0–3), your path, what an expert did at each turning point and why, and a short reflection.

The design borrows from Crew Resource Management and Line-Oriented Flight Training in aviation, TeamSTEPPS in healthcare, Klein's research on recognition-primed decisions, and negotiation role-plays with confidential instructions. See the landing page for details.

## Run locally

It's a static site with no build step and no dependencies:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Add `&fast` to a play URL to skip the typing delays.

## Repo

- `index.html`: the landing page
- `play.html?s=<id>`: the player
- `assets/engine.js`: plays any scenario and builds the debrief
- `scenarios/*.js`: one file per scenario
- `docs/playtest.md`: how to run playtests, and what counts as success
- `docs/writing-scenarios.md`: how to write a new scenario
- `docs/roadmap.md`: the planned scenarios, and an outline of the next one

## Privacy

Everything runs in the browser. Reflections are saved in your browser's local storage only, and nothing is sent anywhere.

## License

Scenario text and design: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Code: MIT (see `LICENSE`). All people and companies in the scenarios are fictional.
