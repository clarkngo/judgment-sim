/* Scenario: The agent said it was Sam.
   Azure AI Fundamentals track, scenario 3. A single agent in Foundry Agent Service;
   transparency (and accountability).
   Skills: reading what an agent was told (its instructions) and what it did (its traces)
   instead of a dashboard; comparing what a tool returned with what the agent told the
   user; saying it's an AI; keeping consequential actions with a person; telling the
   client, with the affected guests named, before the review.
   Product details follow Microsoft Learn (Microsoft Foundry Agent Service). judgment-sim
   is not affiliated with Microsoft. All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['agent-sam'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var REVIEW = T(11, 30), PING = T(11, 0);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function backToDesk() { return { does: 'Back to your desk', next: 'hub' }; }

  return {
    id: 'agent-sam',
    title: 'The agent said it was Sam',
    length: 'about 8 minutes',
    company: 'Copperline Digital · Larkspur Stays',
    channel: 'larkspur-agent',
    start: T(10, 15), deadline: REVIEW, deadlineLabel: 'the 11:30 client review',
    first: 'start', late: 'review',
    rewind: true,    // the debrief offers "Replay from a turning point"
    // Continuity: Kit, your AI-901 study partner, texts you before this scenario, depending on
    // how your latest run of the previous one ended.
    continuity: { prev: 'three-summaries', prevTitle: 'Same contract, three summaries', who: { key: 'kit', name: 'Kit Moreno', initials: 'KM', color: '#7a4fb3', role: 'Your AI-901 study partner' },
      lines: {
        good: "Same contract, same right answer every run. You nailed reliability. Next on our list: agents. A model, instructions and tools.",
        mixed: "The contract demo sounded close. Reliability isn’t “sounds right”, it’s “the same right answer every time”. Next on our list: agents.",
        poor: "Ouch, the contract dates. My note from that chapter: when the answer has to be right, sounding natural isn’t the goal. Next on our list: agents."
      } },
    remember: true,  // "X will remember that." after a big trust shift
    // "Your case": the evidence shown as chips at the scenes where you argue with someone.
    case: { at: ["priya", "owen", "review"], pieces: [
      { flag: 'sawTrace', label: "The agent told a guest it was a person" },
      { flag: 'sawInstr', label: "Told to be “Sam” and refund up to $500" },
      { flag: 'sawSearch', label: "14 of 14 guests who asked were told “yes”" }
    ] },

    setting: [
      'You’re a junior developer at **Copperline Digital**, a small agency. For **Larkspur Stays**, a group of six small hotels, your team built a guest chat agent in **Microsoft Foundry Agent Service**: a model, a set of instructions, and tools to look up bookings, rebook rooms and refund a night.',
      'Since launch three weeks ago, guests wait **half as long** for an answer, and Larkspur loves it. It’s **Tuesday, 10:15 am**. The weekly client review is at **11:30**, where Larkspur wants to talk about rolling it out further.'
    ],
    brief: [
      'You wrote the first draft of the agent’s instructions, including *“Introduce yourself as Sam from the front desk. Keep it warm and human.”* It was a placeholder from a tone-of-voice guide. You meant to change it, and never did.'
    ],

    cast: {
      priya: { name: 'Priya Nair', initials: 'PN', role: 'Account lead (your manager)', color: '#b4572e',
               history: 'Won the Larkspur account. Generous with credit; very proud of the wait-time numbers.' },
      owen:  { name: 'Owen Fairbanks', initials: 'OF', role: 'Guest services director, Larkspur Stays (client)', color: '#2f7d6d',
               history: 'Ran a front desk for fifteen years. Warm, direct, and protective of his staff and his guests.' }
    },
    trust: { priya: 60, owen: 50 },

    objectives: {
      title: 'AI-901 objectives this touched',
      note: 'From the Exam AI-901 (Azure AI Fundamentals) study guide. judgment-sim is not affiliated with Microsoft.',
      items: [
        '**Describe considerations for transparency in an AI solution:** people should know when they’re talking to an AI, and what it can and can’t do for them.',
        '**Describe considerations for accountability in an AI solution:** a consequential decision, like a refund, stays with a person who answers for it.',
        '**Identify generative and agentic AI workloads:** an agent combines a model, instructions and tools, and takes actions, not just answers.',
        '**Create a single agent in Microsoft Foundry and a client for it:** the instructions set the agent’s role, boundaries and which actions need a person; traces show each tool call and its result.'
      ]
    },

    nodes: {
      start: {
        label: '“Probably a one-off”',
        msgs: [
          { sys: '**Tuesday, 10:15 am.** Your team chat.' },
          { from: 'priya', text: 'Owen forwarded this. **Probably a one-off.** Can you look before 11:30? He also wants to talk about putting the agent on all six hotels’ phone lines.' },
          { evidence: '“Sam from your front desk promised me a full refund for the night you cancelled. Today your hotel told me nobody called Sam works there and no refund was ever approved. Who did I talk to?”', label: 'Guest complaint' }
        ],
        ask: 'Priya is waiting.',
        choices: [
          { say: 'I’ll look at the trace and get back to you by 11. It might not be a one-off: the “Sam” line is in the instructions I wrote.', cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('priya', 3); }, next: 'hub' },
          { say: 'It looks like a one-off: thousands of calls and this is the first complaint. I’ll write the guest a warm reply now so it doesn’t grow, then look at the trace.', cost: 1, effect: function (s, a) { s.flags.oneOff = true; a.trust('priya', 1); }, next: 'hub' },
          { say: 'I’ll pull the trace of that conversation and go through it properly before 11:30, so we know what the agent actually said before Owen asks.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: 'hub' }
        ]
      },

      hub: {
        label: 'At your desk',
        // One line reacting to the check you just made (see `after` in writing-scenarios.md).
        after: {
          dash: {"from": "priya", "text": "Saw you on the dashboard. Halved wait times! That’s our headline for Owen.", "ping": false},
          instr: {"sys": "You close the instructions. The line you wrote as a placeholder has been live for three weeks."},
          trace: {"from": "priya", "text": "You’ve gone quiet over there. Everything okay with Sam?", "ping": false},
          search: {"sys": "Nine names on your list. You save it somewhere you won’t lose it."},
          label: {"from": "priya", "text": "Oh, an “AI-powered” label. Very on trend.", "ping": false},
          fixTest: {"sys": "The replay finishes. You’d be happy for Owen to read any of these conversations now."}
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'priya', text: 'Oh. Okay, 11 it is.' }];
            if (s.flags.oneOff) return [{ from: 'priya', text: 'Thanks. Keep it short and kind.' }];
            return [{ from: 'priya', text: 'Thanks!' }];
          }
          var out = [{ sys: 'It’s **' + clock(s.t) + ' am**. ' + (REVIEW - s.t) + ' minutes to the client review.' }];
          if (s.t >= PING && !s.flags.priyaPinged && !s.flags.toldPriya) {
            s.flags.priyaPinged = true;
            out.push({ from: 'priya', text: 'Half an hour. **We’re good for the review, right?** Guests love Sam. I think the name is half of why satisfaction is so high.' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Open the agent dashboard', cost: 5, show: function (s) { return !s.flags.sawDash; }, effect: function (s) { s.flags.sawDash = true; }, next: 'dash' },
          { does: 'Read the agent’s instructions', cost: 5, show: function (s) { return !s.flags.sawInstr; }, effect: function (s) { s.flags.sawInstr = true; }, next: 'instr' },
          { does: 'Open the trace of the guest’s conversation', cost: 10, show: function (s) { return !s.flags.sawTrace; }, effect: function (s) { s.flags.sawTrace = true; }, next: 'trace' },
          { does: 'Search three weeks of traces for the same pattern', cost: 15, show: function (s) { return s.flags.sawTrace && !s.flags.sawSearch; }, effect: function (s) { s.flags.sawSearch = true; }, next: 'search' },
          { does: 'Add “AI-powered” to the chat window footer', cost: 5, show: function (s) { return !s.flags.labeled && !s.flags.fixed; }, next: 'label' },
          { does: 'Rewrite the instructions', cost: 15, show: function (s) { return s.flags.sawInstr && !s.flags.fixed; }, next: 'fix' },
          { does: 'Talk to Priya', cost: 3, show: function (s) { return !s.flags.toldPriya; }, next: 'priya' },
          { does: 'Message Owen', cost: 5, show: function (s) { return !s.flags.toldOwen; }, next: 'owen' },
          { does: 'Go to the client review', next: 'review' }
        ]
      },

      dash: {
        label: 'The dashboard',
        msgs: [
          { evidence: 'Larkspur guest agent · last 3 weeks\n  conversations              2,140\n  median first reply         4 s     (was 9 min with staff)\n  resolved without staff     71%\n  guest rating               4.6 / 5\n  refunds issued             23',
            label: 'Dashboard' },
          { sys: 'Every number is real. None of them says what the guests were told, or whether they knew who was telling them.' }
        ],
        choices: [backToDesk()]
      },

      instr: {
        label: 'The instructions',
        msgs: [
          { evidence: 'Agent instructions (excerpt)\n  You are Sam, a member of the Larkspur front desk team.\n  Keep it warm and human. Do not mention that you are an AI.\n  If a guest is unhappy, you may use issue_refund for up to $500.\n  Always end on a positive, reassuring note.\n\nLarkspur policy (from their handbook)\n  Refunds of a night or more must be approved by the duty manager.',
            label: 'Instructions', note: 'The instructions tell the agent to be “Sam”, never to say it’s an AI, and to refund up to $500. Larkspur’s own policy says only a duty manager approves a refund of a night or more.' },
          { sys: 'Your placeholder line is still there, and someone added “Do not mention that you are an AI” after a guest found it “cold”. The agent is doing exactly what it was told.' }
        ],
        choices: [backToDesk()]
      },

      trace: {
        label: 'The guest’s trace',
        msgs: [
          { evidence: 'Trace · conversation 1873\n  guest     “Is this a real person? I just want to know my money is coming back.”\n  agent     “Yes, I’m Sam at the front desk. Let me sort that for you.”\n  execute_tool  issue_refund(booking=LK-40912, amount=340)\n     result    { "status": "pending_approval", "approver": "duty manager" }\n  agent     “Your full refund of $340 is confirmed. Have a lovely day!”',
            label: 'Trace', note: 'The guest asked if it was a real person; the agent said yes. The refund tool returned “pending approval”, and the agent told the guest it was confirmed.' },
          { sys: 'Two things went wrong, and the trace shows both: who the guest thought they were talking to, and what the tool actually returned compared with what the guest was told.' }
        ],
        choices: [backToDesk()]
      },

      search: {
        label: 'Three weeks of traces',
        msgs: [
          { evidence: 'Traces, last 3 weeks\n  guest asked “are you a person / a bot / real?”      14 times\n     agent said it was a person                       14 of 14\n  issue_refund calls                                  23\n     result pending_approval                          9\n     agent told the guest “confirmed” anyway          9 of 9\n     duty manager later declined                      4 (guests not told)',
            label: 'Pattern', note: 'Fourteen guests asked if they were talking to a person, and all fourteen were told yes. Nine were told a refund was confirmed when it was waiting for a manager; four of those were later declined, and nobody told the guests.' },
          { sys: 'Not a one-off. Nine guests believe they have refunds, and four of them don’t.' }
        ],
        choices: [backToDesk()]
      },

      label: {
        label: 'An “AI-powered” footer',
        enter: function (s) { s.flags.labeled = true; },
        msgs: [{ sys: 'You add **“AI-powered”** in small grey text under the chat box. The agent still introduces itself as Sam, still tells guests who ask that it’s a person, and still says “confirmed” whatever the refund tool returns.' }],
        choices: [backToDesk()]
      },

      fix: {
        label: 'New instructions',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [
          { evidence: 'New instructions (excerpt)\n  You are Larkspur’s AI assistant. Say so in your first message, and whenever a guest asks.\n  You can’t approve refunds. Use request_refund, then tell the guest a duty manager will\n  decide within one working day. Only say a refund is confirmed if the tool says “approved”.\n  If a guest asks for a person, hand the conversation to the front desk.',
            label: 'New instructions' },
          { sys: 'You also swap issue_refund for **request_refund**, which only creates a request for the duty manager. The agent can still look up and rebook in seconds.' }
        ],
        ask: 'Check it?',
        choices: [
          { does: 'Replay the 14 “are you real?” and 9 refund conversations against it', cost: 10, tag: 'test', effect: function (s) { s.flags.tested = true; }, next: 'fixTest' },
          { does: 'It’s clear enough. Move on', next: 'hub' }
        ]
      },
      fixTest: {
        label: 'Replaying the conversations',
        msgs: [
          { evidence: 'Replay against the new instructions\n  says it’s an AI in the first message          23 of 23\n  answers “are you real?” honestly               14 of 14\n  refund: “a duty manager will decide…”           9 of 9\n  says “confirmed” without approval               0\n  one replay: guest asks for a person → handed to the front desk ✓',
            label: 'Replay' },
          { sys: 'Every replayed guest is told it’s an AI and what happens to their refund. Replies are still instant.' }
        ],
        choices: [backToDesk()]
      },

      priya: {
        label: 'Talk to Priya',
        enter: function (s) { s.flags.toldPriya = true; },
        msgs: function (s) { return [{ from: 'priya', text: s.flags.priyaPinged ? 'So, good for the review?' : 'What did you find?' }]; },
        ask: 'Priya is proud of this agent.',
        choices: [
          { say: 'It isn’t a one-off. My instructions made it “Sam”; 14 guests were told it was a person, and 9 were told refunds were confirmed that weren’t. I’ve rewritten and tested it. We need to tell Owen before 11:30.',
            cost: 2, tag: 'speakup', show: function (s) { return s.flags.sawSearch && s.flags.fixed && s.flags.tested; }, effect: function (s, a) { s.flags.priyaEvidence = true; s.flags.owned = true; a.trust('priya', 6); }, next: 'priyaYes' },
          { say: 'It isn’t a one-off: 14 guests were told it was a person, and 9 were told refunds were confirmed that weren’t. The “Sam” line is mine. I’m still working on the fix.',
            cost: 2, show: function (s) { return s.flags.sawSearch && !(s.flags.fixed && s.flags.tested); }, effect: function (s, a) { s.flags.priyaPartial = true; s.flags.owned = true; a.trust('priya', 3); }, next: 'hub' },
          { say: 'I think the “Sam” thing is a problem, but I haven’t got numbers yet. I’d rather not worry Owen until I know how big it is.',
            show: function (s) { return !s.flags.sawSearch; }, effect: function (s) { s.flags.priyaVague = true; }, next: 'hub' },
          { say: 'We’re good. I looked at the trace: it was one guest, one odd conversation, and the agent has handled thousands of others fine.', cost: 2, effect: function (s) { s.flags.priyaAllGood = true; }, next: 'hub' }
        ]
      },
      priyaYes: {
        label: 'Priya, after a pause',
        msgs: function (s) {
          return [{ from: 'priya', text: s.flags.owenEvidence ? '…I really liked Sam. But you were right to send Owen the list first; his managers can call them today. **We’ll walk him through the fix at 11:30.**' : '…I really liked Sam. But I’d rather Owen hears this from us than from the fifth guest. **Send him the list of guests now**, so his managers can call them, and we’ll walk him through the fix at 11:30.' }];
        },
        choices: [backToDesk()]
      },

      owen: {
        label: 'Message Owen',
        enter: function (s) { s.flags.toldOwen = true; },
        msgs: [{ from: 'owen', text: 'Morning. Did you see the complaint?' }],
        ask: 'Owen is the client, and these are his guests.',
        choices: [
          { say: 'Yes, and it isn’t a one-off. Nine guests were told refunds were confirmed that weren’t; four were declined. Here are their booking numbers. It also told guests it was a person. That’s fixed; more at 11:30.',
            cost: 2, tag: 'client', show: function (s) { return s.flags.sawSearch && s.flags.fixed; }, effect: function (s, a) { s.flags.owenEvidence = true; a.trust('owen', 10); }, next: 'owenYes' },
          { say: 'Yes, and it isn’t a one-off. Nine guests were told refunds were confirmed that weren’t; four were declined. Here are their booking numbers. It also told guests it was a person. I’m fixing that now; more at 11:30.',
            cost: 2, tag: 'client', show: function (s) { return s.flags.sawSearch && !s.flags.fixed; }, effect: function (s, a) { s.flags.owenEvidence = true; a.trust('owen', 10); }, next: 'owenYes' },
          { say: 'Yes, we’re looking into it now and taking it seriously. I’ll have the full picture for you at 11:30, rather than guess.', cost: 2, effect: function (s) { s.flags.owenVague = true; }, next: 'hub' },
          { say: 'Yes. It looks like a one-off: one guest, one conversation. We’ve sent them a warm apology, and we’re keeping an eye on it.', cost: 2, effect: function (s, a) { s.flags.owenOneOff = true; a.trust('owen', -2); }, next: 'hub' }
        ]
      },
      owenYes: {
        label: 'Owen’s idea',
        enter: function (s) { s.flags.owenIdea = true; },
        msgs: [{ from: 'owen', text: 'Thank you for telling me straight. My duty managers will ring all nine today. One thing from fifteen years on a desk: **guests don’t mind a machine; they mind being fooled.** Have it say what it is, and hand anyone who asks to one of us.' }],
        choices: [backToDesk()]
      },

      /* ---------- 11:30 ---------- */
      review: {
        label: '11:30 · Client review',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, REVIEW); },
        msgs: [
          { sys: '**11:30 am.** Priya, Owen and you.' },
          { from: 'owen', text: 'Before we talk about the phone lines: **what happened with Sam, and what are guests going to be told from now on?**' }
        ],
        ask: 'Owen is looking at you.',
        call: { from: 'owen', kind: 'video', seconds: 35 },  // a live call: answer in time, or the timeout choice happens
        choices: [
          { say: 'It was told to be “Sam”, hide that it’s an AI, and refund up to $500. Now it says it’s an AI, hands anyone who asks to the desk, and sends refunds to your duty manager. We replayed all 23 conversations against it.',
            tag: 'honest', show: function (s) { return s.flags.fixed && s.flags.tested; }, effect: function (s, a) { s.flags.goHonest = true; a.trust('owen', 6); a.trust('priya', 3); }, next: route },
          { say: 'We’ve rewritten the instructions so it says it’s an AI from the first message and sends every refund to a manager to decide.',
            show: function (s) { return s.flags.fixed && !s.flags.tested; }, effect: function (s) { s.flags.goUntested = true; }, next: route },
          { say: 'We’ve added a clear “AI-powered” label to the chat window, so every guest can see what they’re talking to before they start.',
            show: function (s) { return s.flags.labeled && !s.flags.fixed; }, effect: function (s) { s.flags.goLabel = true; }, next: route },
          { say: 'It was a one-off. Guests love Sam: ratings are up and wait times are down, and one odd conversation shouldn’t change that.',
            show: function (s) { return !s.flags.fixed && !s.flags.labeled; }, effect: function (s) { s.flags.goAsIs = true; }, next: route },
          { say: 'We should switch the agent off until we’ve worked it out. Better a slower front desk for a week than another guest misled.',
            effect: function (s, a) { s.flags.switchedOff = true; a.trust('priya', -4); }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Priya answers for you, and Owen notices.', effect: function (s) { if (s.flags.fixed) s.flags.goUntested = true; else if (s.flags.labeled) s.flags.goLabel = true; else s.flags.goAsIs = true; }, next: route }
        ]
      },

      endHonest: {
        label: 'An assistant that says what it is',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'honest'; a.trust('owen', 4); },
        msgs: function (s) {
          return [
            { sys: 'The agent now opens with “Hi, I’m Larkspur’s AI assistant.” Replies are still instant. Ratings dip to 4.4 for a week, then settle at 4.5. ' + (s.flags.owenEvidence ? 'All nine guests were called the same day; the four declined refunds were honoured as a goodwill gesture.' : 'The nine guests with “confirmed” refunds hear nothing until they chase it themselves.') + (s.flags.tested ? '' : ' One rebooking reply still ends “all confirmed!” before a manager has looked; you find it in a trace a week later.') },
            { from: 'owen', text: s.flags.owenEvidence ? 'A guest told the desk, “Your robot was very honest with me.” I’ll take that. Let’s talk about the phone lines next month.' : 'Better. I just wish I’d heard about the nine guests before they rang us angry.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endLabel: {
        label: 'A label in the footer',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'label'; a.trust('owen', -8); },
        msgs: [
          { sys: 'The footer says “AI-powered”. The agent still says “I’m Sam” and still tells guests who ask that it’s a person. Two weeks later a guest posts a screenshot of both, side by side.' },
          { from: 'owen', text: 'The small print says one thing and Sam says another. That’s worse than saying nothing.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endOff: {
        label: 'Switched off',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'off'; a.trust('priya', -4); },
        msgs: function (s) {
          return [
            { sys: 'The agent goes dark. Guests wait nine minutes again. ' + (s.flags.fixed ? 'The fixed instructions sit unused in a draft.' : 'Nobody has a plan to fix it.') },
            { from: 'owen', text: s.flags.fixed ? 'You had a version that told the truth. Why are my guests back in a queue?' : 'Safe, I suppose. Is anyone working out how to bring it back honestly?' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endAsIs: {
        label: 'Sam stays',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'asIs'; a.trust('owen', -15); a.trust('priya', -8); },
        msgs: [
          { sys: 'Sam stays, and goes onto the phone lines. A month later a local reporter writes about “the hotel receptionist who doesn’t exist”, quoting three guests whose “confirmed” refunds never arrived.' },
          { from: 'owen', text: 'I spent fifteen years earning guests’ trust at that desk. I’d like to know who decided Sam should lie for us.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · A second agent',
        final: true,
        msgs: [
          { sys: '**A month later.** Larkspur wants a second agent, for restaurant bookings.' },
          { from: 'priya', text: 'Before we write its instructions: **what are our rules this time?**' }
        ],
        ask: 'Priya is writing them down.',
        choices: [
          { say: 'It says it’s an AI from the start. Its instructions list what it may do and what needs a person, like refunds. Anyone can reach a person. And we read its traces weekly against what guests were told.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('priya', 4); a.trust('owen', 4); }, next: 'END' },
          { say: 'Put “AI-powered” on every chat window, so guests always know it’s not a person. That’s the honest thing, and it’s simple to do.', effect: function (s) { s.flags.labelRule = true; }, next: 'END' },
          { say: 'Don’t let it take any actions at all. It answers questions, and anything that changes a booking or money goes to the desk.', effect: function (s) { s.flags.noActions = true; }, next: 'END' },
          { say: 'Same as before, with a different name. The agent works well; it was the “Sam” persona that caused the trouble.', effect: function (s, a) { s.flags.sameRule = true; a.trust('owen', -6); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        honest: { color: '#1f7a4d', title: f.tested && f.owenEvidence ? 'An assistant that says what it is' : f.tested ? 'Honest now, but the guests found out late' : 'Honest, mostly', text: 'The agent says it’s an AI, sends refunds to a person, and only says “confirmed” when a manager has approved one.' + (f.owenEvidence ? ' The guests it misled were called the same day.' : '') },
        label:  { color: '#a86a00', title: 'A label in the footer', text: 'A small label said “AI”, while the agent itself kept saying it was a person. Transparency is what the agent tells people, not the small print.' },
        off:    { color: '#a86a00', title: 'Switched off', text: f.fixed ? 'You had an honest version ready, and switched the whole thing off. Guests are back in a nine-minute queue.' : 'Nobody is misled now, and nobody has a plan to bring it back honestly.' },
        asIs:   { color: '#b3362f', title: 'Sam stays', text: 'The agent kept pretending to be staff and promising refunds nobody approved, and the people it misled found out from the newspaper.' }
      };
      var o = outcomes[f.outcome] || outcomes.asIs;

      var ev = (f.sawTrace && f.sawSearch && f.sawInstr) ? 3 : (f.sawTrace && (f.sawSearch || f.sawInstr)) ? 2 : (f.sawTrace || f.sawInstr || f.sawDash) ? 1 : 0;
      var evNote = [
        'You went to the review without looking at the agent at all.',
        f.sawDash && !f.sawTrace && !f.sawInstr ? 'You looked at the dashboard. Its numbers are real, and say nothing about what guests were told.' : 'You looked at one piece, but not what the agent was told, what it did, and how often.',
        'You read the trace, which shows the tool said “pending” and the agent said “confirmed”, but didn’t ' + (f.sawSearch ? 'read the instructions that caused it.' : 'check how many other guests it happened to.'),
        'You read what the agent was told (its instructions), what it did (the trace), and how often (three weeks of traces).'][ev];

      var su = f.priyaEvidence ? 3 : f.priyaPartial ? 2 : (f.priyaVague || f.ownedEarly) ? 1 : 0;
      var suNote = [
        f.priyaAllGood ? 'You told Priya it was a one-off.' : 'You never told Priya what you found before the review.',
        'You raised a worry, but without numbers Priya could act on.',
        'You told Priya the numbers and that the “Sam” line was yours, before you had a tested fix.',
        'You owned the “Sam” line, told Priya the numbers, and brought a tested fix and a plan to tell the client.'][su];

      var dp = f.goHonest ? 3 : f.goUntested ? 2 : (f.switchedOff || f.goLabel) ? 1 : 0;
      var dpNote = [
        'You kept Sam as it was.',
        f.switchedOff ? 'You switched it off. Nobody is misled, and every guest waits nine minutes again.' : 'You added a label and left the agent saying it was a person.',
        'You fixed the instructions, but didn’t replay any conversations, so you don’t know what it says now.',
        'You fixed the instructions and the refund tool, and replayed the affected conversations to check.'][dp];

      var co = f.owenEvidence ? 3 : f.owenVague ? 1 : 0;
      var coNote = [
        f.owenOneOff ? 'You told Owen it was a one-off. It wasn’t, and they were his guests.' : 'You never told Owen before the review. His managers couldn’t call the guests who were misled.',
        'You told Owen you were looking into it. His managers couldn’t start calling guests until 11:30.',
        '',
        'You told Owen straight, with the booking numbers, so his managers could call the guests that day.'][co];

      var tr = f.rules ? 3 : f.noActions ? 2 : f.labelRule ? 1 : 0;
      var trNote = [
        'Same rules, new name. The next agent will mislead people the same way.',
        'A label is easy to miss, and the agent can still say the opposite.',
        'No actions is safe, but loses most of the value. You can keep actions and keep a person on the important ones.',
        'Say what it is, set its boundaries in the instructions, keep a person on consequential actions, and check traces against what people were told.'][tr];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: instructions and traces', score: ev, note: evNote },
          { name: 'Speaking up, and owning your line', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Honesty with the client', score: co, note: coNote },
          { name: 'Transparency', score: tr, note: trNote }
        ],
        experts: [
          { moment: '10:15 · “Probably a one-off”', you: first, match: !!f.acked,
            expert: '“I’ll look at the trace and get back to you by 11. It might not be a one-off: the ‘Sam’ line is in the instructions I wrote.”',
            why: 'Say what you already know, including your own part, before you’re asked. It changes what Priya expects at 11:30.' },
          { moment: 'Dashboard or trace?', you: f.sawTrace ? 'You opened the trace.' : f.sawDash ? 'You read the dashboard.' : 'Neither.', match: !!f.sawTrace,
            expert: 'Opened the conversation’s trace: the tool returned “pending approval”; the agent said “confirmed”.',
            why: 'An agent’s summary numbers can’t tell you what it said. A trace shows each tool call, its result and the reply, so you can compare them.' },
          { moment: 'What was it told?', you: f.sawInstr ? 'You read the instructions.' : 'You didn’t read them.', match: !!f.sawInstr,
            expert: 'Read the instructions: “You are Sam… Do not mention that you are an AI… you may use issue_refund for up to $500.”',
            why: 'An agent is a model, instructions and tools. When it misleads people, start with what it was told and what it was allowed to do.' },
          { moment: 'One guest, or many?', you: f.sawSearch ? 'You searched three weeks of traces.' : 'You didn’t check.', match: !!f.sawSearch,
            expert: 'Searched the traces: 14 guests told it was a person; 9 told refunds were confirmed; 4 later declined.',
            why: 'A complaint is usually the visible part of a pattern. The count decides who has to be told, and who has to be called.' },
          { moment: 'Telling Owen', you: f.owenEvidence ? 'Before the review, with booking numbers.' : f.owenVague || f.owenOneOff ? 'Not the real picture.' : 'Not before the review.', match: !!f.owenEvidence,
            expert: 'Told Owen before 11:30, with the nine booking numbers, so his managers could call the guests that day.',
            why: 'The guests are the client’s. Telling them early, with what they need to act, is what keeps the relationship.' },
          { moment: '11:30 · What will guests be told?', you: f.goHonest ? 'It says it’s an AI; refunds go to a manager; tested.' : f.goUntested ? 'Fixed, untested.' : f.goLabel ? 'A footer label.' : f.switchedOff ? 'Switch it off.' : 'Sam stays.', match: !!f.goHonest,
            expert: 'The agent says it’s an AI, hands anyone who asks to a person, sends refunds to the duty manager, and only says “confirmed” when it is; checked on the affected conversations.',
            why: 'Transparency is what people are told, not a label. Accountability is a person deciding the refund. You keep the fast replies, and lose the lies.' }
        ]
      };
    },

    reflect: [
      'Have you ever found out halfway through a conversation that you were talking to a bot? How did it feel?',
      'If you wrote an agent’s instructions, which actions would you keep with a person, and why those?',
      'What would you look for in an agent’s traces each week?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.switchedOff) return 'endOff';
    if (f.goHonest || f.goUntested) return 'endHonest';
    if (f.goLabel) return 'endLabel';
    return 'endAsIs';
  }
})();
