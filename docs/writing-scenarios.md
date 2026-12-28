# Writing a scenario

A scenario is one JavaScript file in `scenarios/` that registers itself on `window.JS_SCENARIOS`. The engine (`assets/engine.js`) plays it and shows the debrief. Look at `scenarios/demo-at-3.js` for a complete example.

## Design rules

1. **One planted problem, findable in under 10 minutes.** The player has to *choose* to look in the right place. A passing check that can't find the problem is a good decoy.
2. **Each person has a pressure of their own.** The manager has a promise to keep, the teammate has their own code to defend, and the client has customers waiting. The conflict comes from these, not from villains.
3. **Each person has a history with you.** One line each in the brief (who backs you, who is touchy about what, who arrives sceptical), starting trust to match, and two or three moments where it pays off. Keep it to one line: the history is felt in how people talk, not explained.
4. **Every action costs time.** The clock forces a trade-off between checking and acting.
5. **Trust stays hidden while you play.** Players should read people, not meters. Trust is revealed in the debrief.
6. **No single right answer, but an expert path.** Several paths should be reasonable. The debrief shows what an experienced practitioner did and *why*.
7. **Score behaviour, not outcome.** A player can lose the client and still show good judgment, and the markers should say so.
8. **Fictional people and companies only.** Write with practitioners, but change every name and detail.

## Shape of the file

```js
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['my-id'] = {
  id, title, length, company, channel,
  start, deadline, deadlineLabel,   // minutes since midnight
  first: 'start', late: 'late',     // first node; node to jump to when time runs out
  setting: ['…'], brief: ['…'],     // paragraphs; **bold** and *italic* allowed
  cast: { key: { name, initials, role, color, history } },  // history: one line of shared past, shown in the brief
  trust: { key: 50 },               // starting trust, 0–100, hidden while playing
  objectives: { title, note, items: ['…'] },  // optional: exam objectives listed in the debrief
  case: { at: ['sceneId'], pieces: [{ flag, label }] },  // optional: "Your case" chips at the scenes where you argue (a piece can use has(s) instead of flag)
  remember: true,  // optional: "X will remember that." when a choice moves someone's trust by 8 or more (direction never shown)
  rewind: true,  // optional: the debrief offers "Replay from a turning point" (on for the AI engineer track)
  expert: 'analyst',  // optional: names who the debrief compares you with (“What an experienced analyst did”); default 'engineer'
  theme: 'operator',  // optional: the OT track's control-room look (body.theme-operator in style.css)
  further: { text, label, href },  // optional: a 'Go deeper' link at the end of the debrief (https only)
  nodes: {
    id: {
      label: 'Short scene name',     // shown on the flowchart (required)
      enter(s, api) {},             // optional: runs on arrival
      msgs: [ { from: 'key', text }, { sys }, { evidence, label, note } ],  // or a function of state
      after: { nodeId: msg },  // optional: one line shown first when arriving from that scene (msg or function of state)
      ask: 'Prompt above the choices',
      final: true,                  // optional: the out-of-time redirect doesn't apply
      choices: [ { say | does, cost, show(s), effect(s, api), next: 'id' | fn | 'END', tag, quiet } ]
    }
  },
  debrief(s) { return { outcome: { title, text, color }, markers: [ { name, score 0–3, note } ], experts: [ { moment, you, expert, why, match } ] }; },
  reflect: ['question', '…']
};
```

- `say` is something the player says; `does` is an action (shown as "You …").
- The engine shuffles `say` choices each time a scene shows, so their order in the file doesn't matter; `does` choices keep their places. Don't let length or tone give the answer away either: every wrong answer should be something a capable person might really say, with a reason that sounds sound (a track record, a passing test, a sensible plan), and roughly as long as the right one. "I’ll take a look" next to a 200-character confession is a tell. So is the time cost: `say` choices that show together should cost the same minutes, so give the wrong ones the right answer’s cost (the walker’s ideal path stays the same). When an answer sets off real work the story shows, like a 25-minute fix, give it the same talking cost and add the rest in its `effect` (`s.t += 23`), so the label matches but the clock still moves.
- `api.trust(key, delta)` changes a person's trust.
- A message from someone the player didn't just act on (after a `does` that doesn't name them, outside a final scene) counts as an interruption: it gets a highlight and, if the player turned sound on, a chime. Set `ping: true` or `ping: false` on a message to decide this yourself.
- People notice what you just did. Give the hub an `after` map with one line per check scene: a colleague glancing at your screen, a manager reacting to the green dashboard. Keep it to one line, add no new evidence, and leave choices and scoring alone. Use `ping: false` on cast lines so they don't chime. `s.from` holds the scene the player just left, if a `msgs` function needs it.
- `s.flags` holds anything you want to remember; `s.path` is the list of choices so far.

Add the file to `play.html` with a `<script>` tag, and a card to `index.html`.

## The flowchart

Each scenario has a generated graph, `scenarios/<id>.graph.js`, listing every scene, every choice between scenes, and every ending. Regenerate it whenever you change the scenario, and add it to `play.html` after the scenario's script:

```bash
node tools/walk.js <id> --graph
```

The walk refuses to write a graph while any path has an error, and every node needs a `label`. Each ending node must set `s.flags.outcome` in `enter`, so the graph knows which ending it is.

The flowchart reads left to right, in story order. A scene that two or more loops return to (an "At your desk" hub) is drawn as a shaded phase panel with the scenes on those loops inside it, labelled with the hub's `label`, so give hubs a short place name. All endings share one column; scenes after an ending (a retro, a 9 am review) come after it.

## Before you publish

Check that every path ends: `node tools/walk.js <id>` runs every combination of choices and confirms each one reaches the debrief without errors, with 5 markers and 6 expert moments, trust within 0–100, and every node reachable. It also prints the best and worst total scores (the expert path should score 15). `demo-at-3` has 16,137 paths; `bot-said-yes` has 1,371,078 (it needs `node --max-old-space-size=8192`).

Keep the hub small. Every cheap action that can be done in any order multiplies the paths, and a hub with nine options is also too many for a ten-minute scenario.

## Live calls (optional timed moments)

A scene can happen on a call: add `call: { from: 'castKey', kind: 'video' | 'voice', seconds: 25 }` to the node, and one choice with `timeout: true`. The timeout choice is never shown as an option. While it is available (use `show` to limit it, for example to the first visit), the options appear inside a call with a countdown. If time runs out, the timeout choice happens. Give it a `does` (for the debrief) and a `line`, the narration shown in place of the usual "You …" echo.

Players can switch live calls off on the brief screen (stored as `judgment-sim:timed`), or press "No timer" during a call. The countdown pauses while the tab is hidden or the notes sheet is open. The walker explores timeout choices like any other choice, and checks that each call has one.

## Continuity within a track

A recurring person can send one text on the brief screen, based on how the player's latest run of the previous scenario in the track ended:

```js
continuity: { prev: 'demo-at-3', prevTitle: 'The demo is at 3 pm',
  who: { key: 'dana', home: 'demo-at-3', name, initials, color, role },
  cold: { below: 40, text: '…' },          // shown instead if their trust ended below 40 in your latest run of `home`
  lines: { good: '…', mixed: '…', poor: '…' } }  // by the ending colour of your latest run of `prev`
```

`cold` is optional: leave it (and `who.home`) out for someone who has no scenario of their own. Nothing shows if the previous scenario hasn't been played. It reads saved runs only, so Sync carries it, and it never changes scoring. In the AI engineer track, Dana Okafor (the first manager, from "The demo is at 3 pm") texts before each later scenario. In the AI-901 track, Kit Moreno, a study partner, does.
