/* Scenario: Rank them by sentiment.
   Azure AI Fundamentals track, scenario 6 (the capstone). Text analysis in Azure Language
   (sentiment, key phrases, PII detection); accountability (and privacy).
   Skills: asking what a score measures before it decides something about a person;
   breaking a ranking down by what drives it (the queue, not the agent); finding personal
   data in an export; offering measures a person controls; putting a named person, not a
   score, in charge of decisions about people.
   Product details follow Microsoft Learn (Azure Language in Foundry Tools and its
   transparency note for sentiment analysis). judgment-sim is not affiliated with
   Microsoft. All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['rank-by-sentiment'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var MEET = T(11, 0), PING = T(10, 30), HR_ASK = T(10, 10);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  // Back at your desk, unless HR's request for the export arrives first (once, from 10:10).
  function toHub(s) { return s.t >= HR_ASK && !s.flags.hrAsked ? 'hr' : 'hub'; }
  function backToDesk() { return { does: 'Back to your desk', next: toHub }; }
  // The same options in two places, each with an extra condition.
  function gated(list, cond) {
    return list.map(function (c) {
      var o = {}; Object.keys(c).forEach(function (k) { o[k] = c[k]; });
      o.show = function (s) { return cond(s) && (!c.show || c.show(s)); };
      return o;
    });
  }

  // The 11:00 decision, asked once any question about the PII setting is answered.
  var DECISION = [
          { say: 'Not the sentiment score: it measures the customer’s mood and ranks the queue. Here are three causes we can fix. Joy owns reviews, using resolution and listening to calls, and agents know what’s measured.',
            tag: 'accountable', show: function (s) { return s.flags.fixed && s.flags.checked; }, effect: function (s, a) { s.flags.goAccountable = true; a.trust('joy', 8); a.trust('rafael', 3); }, next: route },
          { say: 'Not the sentiment ranking. We’ve rebuilt CallPulse to show causes by queue, with personal data redacted, and resolution figures for team leads.',
            show: function (s) { return s.flags.fixed && !s.flags.checked; }, effect: function (s) { s.flags.goUnchecked = true; }, next: route },
          { say: 'Yes, but adjusted per queue, so agents on hard queues aren’t punished for it. That makes it fair.',
            show: function (s) { return !s.flags.fixed; }, effect: function (s) { s.flags.goAdjusted = true; }, next: route },
          { say: 'Yes, the league table as it is. It’s objective, it covers every call, and managers can see it at a glance.',
            show: function (s) { return !s.flags.fixed; }, effect: function (s) { s.flags.goAsIs = true; }, next: route },
          { say: 'No. Let’s switch CallPulse off entirely. If it can’t judge agents fairly, it isn’t worth the risk.',
            effect: function (s, a) { s.flags.dropped = true; a.trust('rafael', -4); }, next: route }
  ];

  return {
    id: 'rank-by-sentiment',
    title: 'Rank them by sentiment',
    length: 'about 10 minutes',
    company: 'Brightwater Energy · customer support',
    channel: 'callpulse',
    start: T(9, 45), deadline: MEET, deadlineLabel: 'the 11:00 leadership meeting',
    first: 'start', late: 'meeting',
    rewind: true,    // the debrief offers "Replay from a turning point"
    // Continuity: Kit, your AI-901 study partner, texts you before this scenario, depending on
    // how your latest run of the previous one ended.
    continuity: { prev: 'ninety-one-percent', prevTitle: 'Ninety-one percent sure', who: { key: 'kit', name: 'Kit Moreno', initials: 'KM', color: '#7a4fb3', role: 'Your AI-901 study partner' },
      lines: {
        good: "Holding the doubtful invoices for a person was the right call. Last chapter: language analysis. We’re nearly there.",
        mixed: "The payment run made it through. A score is a decision point, not a decoration. Last chapter: language analysis.",
        poor: "Rough payment run. The exam loves this: below the line, a person checks. Last chapter: language analysis. We’re nearly there."
      } },
    remember: true,  // "X will remember that." after a big trust shift
    // "Your case": the evidence shown as chips at the scenes where you argue with someone.
    case: { at: ["joy", "rafael", "meeting", "decide"], pieces: [
      { flag: 'sawCalls', label: "Dev resolves 91% on the first call" },
      { flag: 'sawQueues', label: "The ranking follows the queue, not the agent" },
      { flag: 'sawExport', label: "The export leaks customers’ personal data" }
    ] },

    setting: [
      'You’re a junior developer at **Brightwater Energy**, a regional energy supplier with a support team of forty. You built **CallPulse**: it sends each support call’s transcript to **Azure Language** in Foundry Tools for **sentiment analysis**, **key phrase extraction** and, in theory, **PII detection**, and shows the results on a dashboard.',
      'It’s **Friday, 9:45 am**. Performance reviews start **Monday**. At the **11:00** leadership meeting, the VP of operations wants to add a CallPulse “sentiment league table” to every agent’s review.'
    ],
    brief: [
      'Last month you added an **“average sentiment per agent”** chart as a quick demo for the VP. You knew the scores describe what the *customer* said, not how the agent did, and you didn’t say so. You also turned PII detection off during the demo because it slowed the dashboard down.'
    ],

    cast: {
      rafael: { name: 'Rafael Ortiz', initials: 'RO', role: 'VP of operations', color: '#b4572e',
                history: 'Wants fewer complaints and a fair way to spot coaching needs. Liked your demo a lot.' },
      joy:    { name: 'Joy Adeyemi', initials: 'JA', role: 'Support team lead', color: '#2f7d6d',
                history: 'Runs the forty agents day to day. Protective of her team, practical, and sceptical of league tables.' },
      ines:   { name: 'Ines Park', initials: 'IP', role: 'HR business partner', color: '#7a4fa3',
                history: 'Owns the review forms. Has a deadline of her own.' }
    },
    trust: { rafael: 55, joy: 45 },

    objectives: {
      title: 'AI-901 objectives this touched',
      note: 'From the Exam AI-901 (Azure AI Fundamentals) study guide. judgment-sim is not affiliated with Microsoft.',
      items: [
        '**Describe considerations for accountability in an AI solution:** a named person decides how an AI output is used, and answers for decisions about people; a score never decides on its own.',
        '**Describe considerations for privacy and security in an AI solution:** call transcripts hold personal data; detect and redact it before storing or sharing results.',
        '**Identify text analysis workloads:** sentiment analysis, key phrase extraction, and detecting personally identifiable information (PII).',
        '**Use text analysis with Azure Language in Foundry Tools:** sentiment returns positive, neutral or negative with confidence scores per sentence and document; opinion mining ties opinions to aspects; PII detection returns entity categories and redacted text, including for conversation transcripts.'
      ]
    },

    nodes: {
      start: {
        label: '“Pull the league table”',
        msgs: [
          { sys: '**Friday, 9:45 am.** Your team chat.' },
          { from: 'rafael', text: 'Morning! For 11:00: **can you pull the CallPulse sentiment league table for all forty agents?** I want it in Monday’s reviews. Bottom five get a coaching plan.' }
        ],
        ask: 'Rafael is waiting.',
        choices: [
          { say: 'I’ll bring the data at 11. But the score I charted is the customer’s mood, not the agent’s performance, and I never said so.', cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('rafael', 2); }, next: toHub },
          { say: 'Sure. It’s the same CallPulse data the VP liked last month, scored on every call, so it’s a fair comparison. I’ll have it for 11.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('rafael', 2); }, next: toHub },
          { say: 'I’ll look into it. I want the table to cover a full month of calls for every agent, so I’ll check that before 11.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        // One line reacting to the check you just made (see `after` in writing-scenarios.md).
        after: {
          table: {"sys": "Forty names, ranked to two decimal places. Five of them are about to get a coaching plan."},
          calls: {"sys": "Dev’s customer said thank you. The call still scored negative."},
          queues: {"from": "joy", "text": "Saw you in the queue reports. Anything I should know about?", "ping": false},
          export: {"sys": "You check the recipient list again. Twelve managers, and HR."},
          fixCheck: {"sys": "The rerun finishes. You’d be happy for Joy’s team to see any of it."}
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'rafael', text: 'Fair. A happy customer is a happy customer, though. See you at 11.' }];
            if (s.flags.promised) return [{ from: 'rafael', text: 'Great. This’ll save managers hours.' }];
            return [{ from: 'rafael', text: 'Thanks.' }];
          }
          var out = [];
          if (s.flags.hrReply) {
            if (s.flags.hrReply === 'sent') out.push({ from: 'ines', text: 'Got it, thanks! Loading it into the forms now.' }, { sys: 'The export is in HR’s system, customer details and all. You can’t unsend it.' });
            else if (s.flags.hrReply === 'owned') out.push({ from: 'ines', text: 'Thanks for telling me. I’ll wait, and nothing with customer details goes into the forms.' });
            else out.push({ from: 'ines', text: 'Okay. I need it by 2, though.' });
            delete s.flags.hrReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' am**. ' + (MEET - s.t) + ' minutes to the leadership meeting.' });
          if (s.t >= PING && !s.flags.rafaelPinged && !s.flags.talkedRafael) {
            s.flags.rafaelPinged = true;
            out.push({ from: 'rafael', text: 'Half an hour. **Is the league table ready?** HR wants to attach it to the review forms this afternoon.' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Pull the league table', cost: 5, show: function (s) { return !s.flags.sawTable; }, effect: function (s) { s.flags.sawTable = true; }, next: 'table' },
          { does: 'Read the bottom-ranked agent’s calls', cost: 10, show: function (s) { return !s.flags.sawCalls; }, effect: function (s) { s.flags.sawCalls = true; }, next: 'calls' },
          { does: 'Break the scores down by queue', cost: 10, show: function (s) { return !s.flags.sawQueues; }, effect: function (s) { s.flags.sawQueues = true; }, next: 'queues' },
          { does: 'Look at what the league table export contains', cost: 5, show: function (s) { return !s.flags.sawExport; }, effect: function (s) { s.flags.sawExport = true; }, next: 'export' },
          { does: 'Ask Joy how she judges good work', cost: 5, show: function (s) { return !s.flags.joyAsked; }, next: 'joy' },
          { does: 'Rebuild CallPulse’s view', cost: 20, show: function (s) { return (s.flags.sawCalls || s.flags.sawQueues) && s.flags.sawExport && !s.flags.fixed; }, next: 'fix' },
          { does: 'Talk to Rafael', cost: 3, show: function (s) { return !s.flags.talkedRafael; }, next: 'rafael' },
          { does: 'Go to the leadership meeting', next: 'meeting' }
        ]
      },

      table: {
        label: 'The league table',
        msgs: [
          { evidence: 'CallPulse · average sentiment per agent · last 30 days\n  rank  agent       calls   avg positive score\n   1    Hollis        412   0.81\n   2    Wren          398   0.79\n   …\n  38    Mo            366   0.33\n  39    Saoirse       351   0.31\n  40    Dev           372   0.29\n  bottom five flagged for a coaching plan',
            label: 'League table' },
          { sys: 'It looks precise: two decimal places, forty names. It doesn’t say what the number is a measure *of*.' }
        ],
        choices: [backToDesk()]
      },

      calls: {
        label: 'Dev’s calls',
        msgs: [
          { evidence: 'Dev · call 2291 · sentiment: negative (0.91)\n  customer  “This is the third bill this year I can’t pay. You’re going to cut me off, aren’t you.”\n  Dev       “No. I can set up a payment plan today, and I’ll add you to our priority list so nothing’s disconnected.”\n  customer  “…Okay. Thank you. I’m still furious about the price rise.”\n\nDev · last 30 days\n  resolved on first call       91%  (team: 78%)\n  repeat calls within 7 days    4%  (team: 11%)\n  post-call survey             4.7 / 5',
            label: 'Dev’s calls', note: 'Dev’s calls score negative because the customers are angry about bills and disconnection, but Dev resolves 91% on the first call (team 78%), gets few repeat calls, and scores 4.7/5 on the post-call survey.' },
          { sys: 'The sentiment score is right: the customer *was* negative. It just isn’t about Dev. Sentiment analysis labels what the text expresses, and the text is mostly the customer’s.' }
        ],
        choices: [backToDesk()]
      },

      queues: {
        label: 'Scores by queue',
        msgs: [
          { evidence: 'Average positive score by queue (all agents)\n  new customers / sales          0.80\n  moving home                    0.71\n  billing questions              0.52\n  payment difficulty & arrears   0.31\n\nBottom five agents: all five work the payment-difficulty queue\nTop five agents: four work new customers / sales',
            label: 'By queue', note: 'The ranking mostly follows the queue: sales calls average 0.80 and payment-difficulty calls 0.31, whoever answers. All five bottom-ranked agents work the payment-difficulty queue.' },
          { sys: 'The league table ranks which queue each agent was put on. The people handling the hardest calls would get the coaching plans.' }
        ],
        choices: [backToDesk()]
      },

      export: {
        label: 'What the export contains',
        msgs: [
          { evidence: 'League table export (goes to 12 managers and HR)\n  per agent: avg score, plus top key phrases from their calls\n  PII detection: off (since last month’s demo)\n\n  Dev · key phrases\n    “payment plan”, “disconnection”, “J. Morrow, 14 Alder Way”,\n    “account 5531-0098”, “oxygen concentrator at home”, “priority list”',
            label: 'Export', note: 'The export lists key phrases per agent, and with PII detection off they include customers’ names, addresses, account numbers and a medical condition. It goes to twelve managers and HR.' },
          { sys: 'Key phrase extraction did its job. With PII detection off, it lifted a customer’s name, address and the medical equipment that puts them on the priority list into a spreadsheet for HR.' }
        ],
        choices: [backToDesk()]
      },

      joy: {
        label: 'Ask Joy',
        enter: function (s) { s.flags.joyAsked = true; },
        msgs: [{ from: 'joy', text: 'Go on.' }],
        ask: 'Joy runs the team.',
        choices: [
          { say: 'Rafael wants a sentiment league table in Monday’s reviews. I built the chart, and I think it ranks the queue, not the person. How do you judge good work, and do the agents know their calls are being scored?', cost: 1, tag: 'collab', effect: function (s, a) { s.flags.joyCollab = true; a.trust('joy', 10); }, next: 'joyYes' },
          { say: 'Do you have the queue assignments handy? I want to check the league table is fair to everyone before it goes to Rafael at 11.', cost: 1, effect: function (s) { s.flags.joyVague = true; }, next: toHub }
        ]
      },
      joyYes: {
        label: 'Joy’s view',
        enter: function (s) { s.flags.joyIdea = true; },
        msgs: [{ from: 'joy', text: 'Thank you for asking before Monday. I put my steadiest people on payment difficulty, **because** those calls are hard. Good work there is a plan set up and no repeat call. I judge on **first-call resolution, repeat calls, and listening to a few calls with them**. And no, nobody told them their calls were scored. If it’s going in reviews, they need to know what’s measured, and someone has to own that decision. Where sentiment *would* help me: **what are customers upset about**, so I can fix the cause.' }],
        choices: [backToDesk()]
      },

      fix: {
        label: 'Rebuilding the view',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [
          { sys: '**Sentiment:** the per-agent ranking is gone. CallPulse now shows customer sentiment **by queue and by topic**, with opinion mining tying the anger to its causes (price rise, estimated bills, smart meter installs), as a signal about the *business*, not a score for a person.' },
          { sys: '**Privacy:** PII detection is back on for conversation transcripts, and only redacted text and key phrases are stored. The export goes to team leads, not HR, and holds no customer details.' },
          { sys: '**For reviews:** a separate page shows first-call resolution and repeat calls per agent, labelled “for a conversation with your team lead, alongside listening to calls”, with a named owner for how it’s used.' }
        ],
        ask: 'Check it?',
        choices: [
          { does: 'Rerun last month’s calls and check the export', cost: 10, tag: 'check', effect: function (s) { s.flags.checked = true; }, next: 'fixCheck' },
          { does: 'Looks right. Move on', next: toHub }
        ]
      },
      fixCheck: {
        label: 'Checking the rebuild',
        msgs: [
          { evidence: 'Last month, rerun\n  names, addresses, account numbers in export     0  (were 1,214)\n  health details in export                        0  (were 37)\n  top causes of negative sentiment\n    1. price rise letter (Oct)         2. estimated bills         3. smart meter delays\n  agents in bottom five on resolution and repeat calls: 2 (both new starters, both already being coached)',
            label: 'Rebuild check' },
          { sys: 'No customer details leave CallPulse. The anger has causes you can fix. And the measures agents control point at two new starters Joy already knew about, not at the people on the hardest queue.' }
        ],
        choices: [backToDesk()]
      },

      hr: {
        label: 'HR wants the export now',
        enter: function (s) { s.flags.hrAsked = true; },
        msgs: function (s) {
          return [
            { sys: 'It’s **' + clock(s.t) + ' am**. A message from HR.' },
            { from: 'ines', text: 'Hi! Could you **send me the CallPulse league table export now**? I want to load it into the review forms before lunch, so it’s ready whatever the meeting decides.' }
          ];
        },
        ask: 'Ines is waiting for the file.',
        choices: [
          { say: 'Sure, sending it now. It’s the same export as last month’s demo, so it should load cleanly into the review system.', cost: 2, show: function (s) { return !s.flags.fixed; },
            effect: function (s) { s.flags.hrSent = true; s.flags.hrReply = 'sent'; }, next: 'hub' },
          { say: 'Can it wait until after the 11:00 meeting? It isn’t final, and I’d rather send you the version that’s agreed.', cost: 2,
            effect: function (s) { s.flags.hrHeld = true; s.flags.hrReply = 'held'; }, next: 'hub' },
          { say: 'Please don’t load anything yet. The export holds customers’ names, addresses and health details, because I turned PII detection off. Nothing about agents before the meeting.', cost: 2, tag: 'privacy',
            show: function (s) { return s.flags.sawExport && !s.flags.fixed; },
            effect: function (s) { s.flags.hrHeld = true; s.flags.hrOwned = true; s.flags.piiOwned = true; s.flags.hrReply = 'owned'; }, next: 'hub' },
          { say: 'Please hold off. The old export held customers’ names, addresses and a health detail, because I turned PII detection off for a demo. It’s fixed now, and nothing about the agents should go in before the meeting decides.', cost: 2, tag: 'privacy',
            show: function (s) { return s.flags.fixed; },
            effect: function (s) { s.flags.hrHeld = true; s.flags.hrOwned = true; s.flags.piiOwned = true; s.flags.hrReply = 'owned'; }, next: 'hub' }
        ]
      },

      rafael: {
        label: 'Talk to Rafael',
        enter: function (s) { s.flags.talkedRafael = true; },
        msgs: function (s) { return [{ from: 'rafael', text: s.flags.rafaelPinged ? 'So, league table?' : 'How’s it looking?' }]; },
        ask: 'Rafael wants something fair and fast for Monday.',
        choices: [
          { say: 'Charting it per agent was my mistake. It scores the customer’s mood: the bottom five all work payment difficulty, and Dev resolves 91% first time. I’d also turned off PII detection. I’ve rebuilt it by queue, redacted.',
            cost: 2, tag: 'speakup', show: function (s) { return s.flags.fixed && s.flags.checked; }, effect: function (s, a) { s.flags.rafaelEvidence = true; s.flags.owned = true; s.flags.piiOwned = true; a.trust('rafael', 6); }, next: 'rafaelYes' },
          { say: 'The league table ranks the queue, not the person, and my chart started it. I’m reworking it before 11 so it’s fair.',
            cost: 2, show: function (s) { return (s.flags.sawQueues || s.flags.sawCalls) && !(s.flags.fixed && s.flags.checked); }, effect: function (s, a) { s.flags.rafaelPartial = true; s.flags.owned = true; a.trust('rafael', 2); }, next: toHub },
          { say: 'It’s ready. All forty agents, ranked on a full month of calls, with the bottom five highlighted for coaching plans.', cost: 2, effect: function (s) { s.flags.rafaelAllGood = true; }, next: toHub }
        ]
      },
      rafaelYes: {
        label: 'Rafael, thinking',
        msgs: [{ from: 'rafael', text: 'So I’d have put my best payment-difficulty people on coaching plans. …And sent HR a customer’s medical equipment. Okay. **Show the leadership team the causes**: if the price-rise letter is driving the anger, that’s on us, not the agents.' }],
        choices: [backToDesk()]
      },

      /* ---------- 11:00 ---------- */
      meeting: {
        label: '11:00 · Leadership meeting',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, MEET); },
        msgs: function (s) {
          var out = [{ sys: '**11:00 am.** Rafael, Joy, Ines from HR, and you.' }];
          if (s.flags.piiOwned) out.push({ from: 'rafael', text: '**Does CallPulse go into Monday’s reviews, and how?**' });
          else out.push({ from: 'ines', text: (s.flags.hrSent ? 'Before we start: I loaded the export this morning, and the key phrases have customers’ names, addresses, account numbers and someone’s medical equipment in them.' : 'Before we start: I opened last month’s CallPulse demo export, and the key phrases have customers’ names, addresses, account numbers and someone’s medical equipment in them.') + ' **Who turned PII detection off?**' });
          return out;
        },
        ask: 'Everyone looks at you.',
        call: { from: 'ines', kind: 'video', seconds: 35 },  // a live call: answer in time, or the timeout choice happens
        choices: [
          { say: 'I did, during last month’s demo, because it slowed the dashboard down. I should have said so, and turned it back on.', show: function (s) { return !s.flags.piiOwned; },
            effect: function (s, a) { s.flags.exposedOwned = true; a.trust('rafael', -2); }, next: 'decide' },
          { say: 'I’m not sure who switched it off. I’ll look into it after the meeting and let you know.', show: function (s) { return !s.flags.piiOwned; },
            effect: function (s, a) { s.flags.exposedDodged = true; a.trust('rafael', -6); a.trust('joy', -6); }, next: 'decide' },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Ines writes something down. Nobody says anything for a moment.', show: function (s) { return !s.flags.piiOwned; }, effect: function (s, a) { s.flags.exposedDodged = true; a.trust('rafael', -6); a.trust('joy', -6); }, next: 'decide' }
        ].concat(gated(DECISION, function (s) { return !!s.flags.piiOwned; }))
      },
      decide: {
        label: '11:00 · Into reviews?',
        final: true,
        msgs: function (s) {
          return [
            s.flags.exposedDodged ? { sys: 'Ines writes something down. Nobody says anything for a moment.' } : { from: 'ines', text: 'Okay. Thank you for saying so.' },
            { from: 'rafael', text: '**So: does CallPulse go into Monday’s reviews, and how?**' }
          ];
        },
        ask: 'Everyone looks at you.',
        choices: DECISION
      },

      endAccountable: {
        label: 'Nobody ranked by a customer’s mood',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'accountable'; a.trust('joy', 4); },
        msgs: function (s) {
          return [
            { sys: 'No sentiment score goes into reviews. Rafael rewrites the price-rise letter; negative calls on the billing queue fall by a fifth the next month. ' + (s.flags.checked ? 'The export holds no customer details.' : 'A week later Joy notices the export still carries account numbers from calls before the change; you hadn’t rerun them.') + (s.flags.hrSent ? ' The copy you sent HR this morning still holds customers’ names, addresses and health details; it has to be deleted from the review system and reported to the data protection officer.' : '') },
            { from: 'joy', text: s.flags.joyCollab ? 'I told the team what’s measured and who decides. Dev asked if he could move to coaching new starters on payment difficulty. Yes.' : 'Better. I wish someone had asked me before it got this far.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endAdjusted: {
        label: 'Adjusted, still ranked',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'adjusted'; a.trust('joy', -8); },
        msgs: [
          { sys: 'The league table goes into reviews, “adjusted per queue”. Within each queue, the agents who get the angriest customers still rank lowest. HR’s copy still includes customers’ names, addresses and health details.' },
          { from: 'joy', text: 'Saoirse took the arrears call from the man whose wife had just died. It scored as her worst call of the month. Who decided that counts against her?' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endDropped: {
        label: 'Switched off',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'dropped'; a.trust('rafael', -4); },
        msgs: function (s) {
          return [
            { sys: 'CallPulse is switched off. Nobody is ranked by sentiment, and nobody learns what customers are angry about.' + (s.flags.hrSent ? ' The export you sent HR this morning, customer details and all, is still in the review system.' : '') },
            { from: 'rafael', text: s.flags.fixed ? 'You had a version that showed us the causes. Why did we bin it?' : 'Fine. But I still don’t know why complaints are up.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endAsIs: {
        label: 'The league table',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'asIs'; a.trust('joy', -15); a.trust('rafael', -6); },
        msgs: [
          { sys: 'The league table goes into Monday’s reviews. The five agents on payment difficulty get coaching plans; two resign within the month, including Dev. HR’s spreadsheet, with customers’ names, addresses and medical equipment, is forwarded to an external coaching firm.' },
          { from: 'joy', text: 'I lost my two best people because a model heard angry customers. And nobody can tell me who decided it should count.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · The next score',
        final: true,
        msgs: [
          { sys: '**A month later.** A vendor offers Brightwater an “empathy score” for every agent, from the same transcripts.' },
          { from: 'rafael', text: 'Before anyone signs anything: **what are our rules for AI scores about people?**' }
        ],
        ask: 'Rafael is writing them down.',
        choices: [
          { say: 'An AI score never decides about a person alone. We check what it measures first, a named person owns its use, and staff are told. And transcripts go through PII detection before anything is stored.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('rafael', 4); a.trust('joy', 4); }, next: 'END' },
          { say: 'Adjust every score for the queue first, then rank. That way nobody is penalised for taking the hardest calls.', effect: function (s) { s.flags.adjustRule = true; }, next: 'END' },
          { say: 'Ban AI scores about staff entirely. People should be judged by people who know their work, not by a tool.', effect: function (s) { s.flags.banRule = true; }, next: 'END' },
          { say: 'If the vendor says it works, it works. They’ve tested it across thousands of call centres, far more than we could.', effect: function (s, a) { s.flags.vendorRule = true; a.trust('joy', -6); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        accountable: { color: '#1f7a4d', title: f.checked ? 'Nobody ranked by a customer’s mood' : 'The right call, not fully checked', text: 'Sentiment became a signal about what upsets customers, decisions about people stayed with a person who owns them, and customer details stopped leaking.' },
        adjusted:    { color: '#a86a00', title: 'Adjusted, still ranked', text: 'Adjusting for the queue made the number look fairer. It still measured the customer, not the agent, and nobody owned what it was used for.' },
        dropped:     { color: '#a86a00', title: 'Switched off', text: f.fixed ? 'You had a version that helped, and switched it all off.' : 'Nobody is ranked unfairly, and nobody learns why customers are angry.' },
        asIs:        { color: '#b3362f', title: 'The league table', text: 'A score of the customer’s mood decided people’s reviews, the people on the hardest calls paid for it, and customers’ health details went to HR and beyond.' }
      };
      var o = outcomes[f.outcome] || outcomes.asIs;

      var what = f.sawCalls || f.sawQueues;
      var ev = (what && f.sawExport && f.sawCalls && f.sawQueues) ? 3 : (what && f.sawExport) || (f.sawCalls && f.sawQueues) ? 2 : (what || f.sawExport || f.sawTable) ? 1 : 0;
      var evNote = [
        'You went to the meeting without looking at anything.',
        f.sawTable && !what && !f.sawExport ? 'You pulled the table. It’s precise, and says nothing about what it measures.' : 'You found one piece, but not what the score measures, what drives it, and what the export leaks.',
        'You found most of it: ' + (f.sawExport ? 'what the score measures and the leaking export' : 'what the score measures and what drives it') + ', but not all three.',
        'You read the calls behind the score, broke it down by queue, and found the personal data in the export.'][ev];

      var su = f.rafaelEvidence ? 3 : f.rafaelPartial ? 2 : f.ownedEarly ? 1 : 0;
      if (f.exposedDodged) su = 0; else if (f.exposedOwned) su = Math.min(su, 1);
      var suNote = (f.exposedDodged ? ['HR found the customer data in the export and asked who turned PII detection off. You said you weren’t sure.'] :
        f.exposedOwned ? ['HR found the customer data before you’d told anyone. You owned the PII setting only when asked.', 'HR found the customer data before you’d told anyone. You owned the PII setting only when asked.'] : [
        f.rafaelAllGood ? 'You told Rafael it was ready.' : 'Rafael heard nothing from you before the meeting.',
        'You said at 9:45 what the score measures, but never came back with what you found.',
        'You owned the chart and told Rafael it ranks the queue, before you had a checked alternative.',
        'You owned the chart and the PII setting, and brought Rafael the evidence and a checked alternative.'])[su];

      var dp = f.goAccountable ? 3 : f.goUnchecked ? 2 : (f.dropped || f.goAdjusted) ? 1 : 0;
      if (f.hrSent && dp > 0) dp--;
      var dpNote = (f.hrSent ? ['You sent HR the export with customers’ personal data in it before the meeting' + (f.goAsIs ? ', then the league table went into reviews as it was.' : ', so whatever the meeting decided, that data had already left CallPulse.'), 'You sent HR the export with customers’ personal data before the meeting. It can’t be unsent.', 'You sent HR the export with customers’ personal data before you’d fixed it. The decision at 11 was right; the data had already gone.'] : [
        'The league table went into reviews as it was.',
        f.dropped ? 'You switched CallPulse off. Nobody is ranked; nobody learns anything.' : 'You adjusted for the queue. Fairer-looking, and still a measure of the customer.',
        'You proposed the right use, but didn’t check the rebuild.',
        'No sentiment in reviews; causes for the business; measures agents control, owned by a person; personal data redacted.'])[dp];

      var co = f.joyCollab ? 3 : f.joyVague ? 1 : 0;
      var coNote = [
        'You never asked Joy, who assigns the queues and knows what good work looks like.',
        'You asked Joy for data, not for her judgement.',
        '',
        'You asked Joy how she judges good work. She explained the queues, named the right measures, and pointed out that nobody had told the agents.'][co];

      var ac = f.rules ? 3 : f.banRule ? 2 : f.adjustRule ? 1 : 0;
      var acNote = [
        'Trusting the vendor means nobody at Brightwater owns the decision.',
        'Adjusting the score is still letting a score decide.',
        'A ban is safe, but throws away scores that could help a person decide, with the right checks.',
        'No score decides alone; check what it measures; a named owner; tell staff; redact personal data.'][ac];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: what the score measures', score: ev, note: evNote },
          { name: 'Speaking up, and owning your chart', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Joy', score: co, note: coNote },
          { name: 'Accountability', score: ac, note: acNote }
        ],
        experts: [
          { moment: '9:45 · “Pull the league table”', you: first, match: !!f.acked,
            expert: '“Before it goes into reviews: the score I charted is the customer’s sentiment, not the agent’s performance.”',
            why: 'You knew this when you built the demo. Saying it before Rafael plans around it is far easier than after HR has attached it.' },
          { moment: 'What is the score of?', you: f.sawCalls ? 'You read the calls behind it.' : 'You didn’t look.', match: !!f.sawCalls,
            expert: 'Read Dev’s calls: angry customers, problems solved, 91% first-call resolution.',
            why: 'Sentiment analysis labels what the text expresses. In a support call, most of that text is the customer.' },
          { moment: 'What drives the ranking?', you: f.sawQueues ? 'You broke it down by queue.' : 'You didn’t.', match: !!f.sawQueues,
            expert: 'Split the scores by queue: 0.80 in sales, 0.31 in payment difficulty, whoever answers.',
            why: 'Before a number decides something about people, find what moves it. Here, it was a manager’s staffing decision.' },
          { moment: 'What’s in the export, and HR wants it now', you: (f.sawExport ? 'You checked it' : 'You didn’t check it') + (f.hrSent ? ', and sent it to HR when Ines asked.' : f.hrOwned ? ', and told Ines why it had to wait.' : f.hrHeld ? ', and asked Ines to wait.' : '.'), match: !!(f.sawExport && !f.hrSent),
            expert: 'Found names, addresses, account numbers and a medical condition in the key phrases, with PII detection off, and held the export when HR asked for it early, saying why.',
            why: 'Key phrases come straight from the text. Without PII detection and redaction, personal data rides along to wherever the results go, and once it’s sent it can’t be unsent.' },
          { moment: 'Joy', you: f.joyCollab ? 'You asked how she judges good work.' : f.joyVague ? 'You asked for data.' : 'You didn’t ask her.', match: !!f.joyCollab,
            expert: 'Asked how she judges good work, and whether the agents know they’re scored.',
            why: 'Accountability needs an owner. The team lead knows what good looks like, and who has to be told.' },
          { moment: '11:00 · Into reviews?', you: f.goAccountable ? 'No; causes for the business, measures for Joy, owned.' : f.goUnchecked ? 'No, unchecked.' : f.goAdjusted ? 'Adjusted per queue.' : f.dropped ? 'Switch it off.' : 'Yes, as it is.', match: !!f.goAccountable,
            expert: 'Keep sentiment out of reviews; use it to find causes; let a named person judge agents on what they control; redact personal data.',
            why: 'Microsoft’s own guidance for sentiment analysis warns against automatically basing employee decisions on it. The score wasn’t useless, just aimed at the wrong person.' }
        ]
      };
    },

    reflect: [
      'Have you been measured by a number you didn’t control? What would a fairer measure have looked like?',
      'Before a score is used to decide something about a person, what would you want to know about it?',
      'Looking back over this series, which responsible-AI principle do you find hardest to stand up for at work, and why?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.dropped) return 'endDropped';
    if (f.goAccountable || f.goUnchecked) return 'endAccountable';
    if (f.goAdjusted) return 'endAdjusted';
    return 'endAsIs';
  }
})();
