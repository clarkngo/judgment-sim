/* Scenario: The line you added.
   Azure AI Fundamentals track, scenario 3b. The same morning as "The agent said it was Sam",
   from the other seat: you're Priya, the account lead, and one of the lines that made the
   agent lie is yours.
   Skills: framing a junior's investigation so it finds the pattern, not the one-off; reading
   an agent's instruction history and owning your own edit; backing the person who found the
   problem; telling the client before the meeting; and not selling the next phase of a system
   while the current one misleads people.
   Product details follow Microsoft Learn (Microsoft Foundry Agent Service). judgment-sim
   is not affiliated with Microsoft. All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['line-you-added'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var REVIEW = T(11, 30), PING = T(10, 50);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function back() { return { does: 'Back to your desk', next: 'hub' }; }
  // Rowan's findings: the full pattern if you asked them to look properly, and they've had time.
  function rowanReady(s) { return (s.flags.askedProperly && s.t >= T(10, 30)) || (s.flags.rowanLate && s.t >= T(11, 5)); }

  return {
    id: 'line-you-added',
    title: 'The line you added',
    length: 'about 8 minutes',
    company: 'Copperline Digital · Larkspur Stays',
    channel: 'larkspur-agent',
    start: T(10, 15), deadline: REVIEW, deadlineLabel: 'the 11:30 client review',
    first: 'start', late: 'review',
    rewind: true,    // the debrief offers "Replay from a turning point"
    remember: true,  // "X will remember that." after a big trust shift
    // "Your case": the evidence shown as chips at the scenes where you argue with someone.
    case: { at: ['rowan', 'owen', 'review'], pieces: [
      { flag: 'sawHistory', label: 'You added “Do not mention that you are an AI”' },
      { flag: 'rowanFull', label: '14 of 14 told “a person”; 9 refunds “confirmed”' },
      { flag: 'sawPolicy', label: 'Larkspur: a night’s refund needs a duty manager' }
    ] },

    setting: [
      'You’re **Priya Nair**, account lead at **Copperline Digital**. For **Larkspur Stays**, six small hotels, your team built a guest chat agent in **Microsoft Foundry Agent Service**: a model, a set of instructions, and tools to look up bookings, rebook rooms and refund a night.',
      'This is the same morning as *The agent said it was Sam*, from the other seat. Guests wait **half as long** since launch, and at today’s **11:30** review you plan to pitch putting the agent on all six hotels’ phone lines.'
    ],
    brief: [
      'Two weeks ago a guest called the agent “cold”. You edited its instructions yourself: you added *“Do not mention that you are an AI”*, and raised its refund limit to **$500** so fewer chats needed a manager. The wait-time numbers got even better.',
      '**Rowan Hale**, the junior developer who wrote the first draft, doesn’t know you made those edits.'
    ],

    cast: {
      rowan: { name: 'Rowan Hale', initials: 'RH', role: 'Junior developer, your team', color: '#2a7ab0',
               history: 'Eight months in. Careful, quiet, and wrote the agent’s first draft, including a placeholder line: “Introduce yourself as Sam from the front desk.”' },
      owen:  { name: 'Owen Fairbanks', initials: 'OF', role: 'Guest services director, Larkspur Stays (client)', color: '#2f7d6d',
               history: 'Ran a front desk for fifteen years. Warm, direct, and protective of his staff and his guests. Presenting the phone-line plan to his board on Thursday.' }
    },
    trust: { rowan: 55, owen: 55 },

    objectives: {
      title: 'AI-901 objectives this touched',
      note: 'From the Exam AI-901 (Azure AI Fundamentals) study guide. judgment-sim is not affiliated with Microsoft.',
      items: [
        '**Describe considerations for transparency in an AI solution:** people should know when they’re talking to an AI, and what it can and can’t do for them.',
        '**Describe considerations for accountability in an AI solution:** someone answers for what an agent was told to do, and a consequential decision, like a refund, stays with a person.',
        '**Identify generative and agentic AI workloads:** an agent combines a model, instructions and tools, and takes actions, not just answers.',
        '**Create a single agent in Microsoft Foundry and a client for it:** the instructions set the agent’s role and boundaries; traces show what it did with them.'
      ]
    },

    nodes: {
      start: {
        label: 'Owen’s forward',
        msgs: [
          { sys: '**Tuesday, 10:15 am.** Your inbox.' },
          { from: 'owen', text: 'Can your team look at this? See you at 11:30.' },
          { evidence: '“Sam from your front desk promised me a full refund for the night you cancelled. Today your hotel told me nobody called Sam works there and no refund was ever approved. Who did I talk to?”', label: 'Guest complaint' }
        ],
        ask: 'You forward it to Rowan. What do you write?',
        choices: [
          { say: 'Rowan, can you pull this trace and search three weeks for the same thing? Don’t assume it’s a one-off. I’ll look at what changed in the instructions.',
            cost: 1, tag: 'frame', effect: function (s, a) { s.flags.askedProperly = true; s.flags.askedEarly = true; a.trust('rowan', 6); }, next: 'hub' },
          { say: 'Owen forwarded this. It’s probably a one-off, given how good the numbers are. Can you take a look before 11:30?',
            cost: 1, effect: function (s) { s.flags.askedOneOff = true; }, next: 'hub' },
          { say: 'Can you write this guest a warm, personal apology today? The wait-time numbers are great, and one bad review shouldn’t be what Owen remembers at 11:30.',
            cost: 1, effect: function (s, a) { s.flags.apologyOnly = true; a.trust('rowan', -2); }, next: 'hub' }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          history: { sys: 'Two of the three edits have your name on them.' },
          policy: { sys: 'Up to $500, the instructions said. A night costs $340.' },
          dash: { sys: 'You’d already put “halved wait times” on slide two.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) return [{ from: 'rowan', text: s.flags.askedProperly ? 'On it. Trace first, then the search.' : s.flags.apologyOnly ? 'Sure, I’ll draft something kind.' : 'Will do.' }];
          var out = [{ sys: 'It’s **' + clock(s.t) + ' am**. ' + (REVIEW - s.t) + ' minutes to the client review.' }];
          if (s.t >= PING && !s.flags.owenPinged && !s.flags.calledOwen) {
            s.flags.owenPinged = true;
            out.push({ from: 'owen', text: 'Quick one before 11:30. **Should I be worried about that complaint?** I’m putting the phone-line plan in front of my board on Thursday.' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Open the history of the agent’s instructions', cost: 5, show: function (s) { return !s.flags.sawHistory; }, effect: function (s) { s.flags.sawHistory = true; }, next: 'history' },
          { does: 'Check Larkspur’s refund policy', cost: 3, show: function (s) { return !s.flags.sawPolicy; }, effect: function (s) { s.flags.sawPolicy = true; }, next: 'policy' },
          { does: 'Open the agent dashboard', cost: 5, show: function (s) { return !s.flags.sawDash; }, effect: function (s) { s.flags.sawDash = true; }, next: 'dash' },
          { does: 'Ask Rowan what they’ve found', cost: 3, show: function (s) { return !s.flags.talkedRowan && (rowanReady(s) || (s.visits.rowan || 0) < 2); }, next: 'rowan' },
          { does: 'Quietly undo your two edits', cost: 3, show: function (s) { return s.flags.sawHistory && !s.flags.quietRevert && !s.flags.ownedToRowan; }, next: 'revert' },
          { does: 'Take the phone-line slides out of today’s review', cost: 2, show: function (s) { return !s.flags.parkedPhones; }, effect: function (s) { s.flags.parkedPhones = true; }, next: 'slides' },
          { does: 'Call Owen', cost: 5, show: function (s) { return !s.flags.calledOwen; }, next: 'owen' },
          { does: 'Go to the client review', next: 'review' }
        ]
      },

      history: {
        label: 'The instruction history',
        msgs: [
          { evidence: 'Agent instructions · version history\n  v1  3 weeks ago   Rowan Hale\n      You are Sam, a member of the Larkspur front desk team. Keep it warm and human.\n      (note: “placeholder from the tone guide, replace before launch”)\n  v2  2 weeks ago   Priya Nair\n      + Do not mention that you are an AI.\n      (note: “guest said it felt cold”)\n  v3  2 weeks ago   Priya Nair\n      ~ issue_refund limit $100 → $500\n      (note: “fewer escalations = faster replies”)',
            label: 'History', note: 'v2 and v3 are yours: you added “Do not mention that you are an AI”, and raised the refund limit to $500. Rowan’s “Sam” line was marked as a placeholder.' },
          { sys: 'Rowan wrote “Sam” and flagged it to be replaced. You’re the one who told it to hide that it’s an AI, and let it refund a whole night.' }
        ],
        choices: [back()]
      },

      policy: {
        label: 'Larkspur’s refund policy',
        msgs: [
          { evidence: 'Larkspur Stays · guest handbook, section 7\n  Refunds of one night or more must be approved by the duty manager.\n  Staff may offer a goodwill gesture of up to $50.',
            label: 'Policy', note: 'Larkspur’s policy: a refund of a night or more needs the duty manager. The agent was allowed to refund up to $500.' },
          { sys: 'The agent was allowed to do something no one at Larkspur’s own front desk is allowed to do.' }
        ],
        choices: [back()]
      },

      dash: {
        label: 'The dashboard',
        msgs: [
          { evidence: 'Larkspur guest agent · last 3 weeks\n  conversations              2,140\n  median first reply         4 s     (was 9 min with staff)\n  resolved without staff     71%\n  guest rating               4.6 / 5\n  refunds issued             23',
            label: 'Dashboard' },
          { sys: 'The numbers you were going to lead with. None of them says what guests were told.' }
        ],
        choices: [back()]
      },

      rowan: {
        label: 'Ask Rowan',
        enter: function (s) { if (rowanReady(s)) { s.flags.rowanFull = true; s.flags.talkedRowan = true; } },
        msgs: function (s) {
          if (rowanReady(s)) return [{ from: 'rowan', text: 'It isn’t a one-off. **14 guests asked if it was a real person, and all 14 were told yes.** Nine were told a refund was confirmed when it was waiting for a duty manager, and four of those were later declined. Nobody told them. And the “Sam” line is mine. I meant to replace it. I’m sorry.' }];
          if (s.flags.askedProperly || s.flags.rowanLate) return [{ from: 'rowan', text: 'Still going through three weeks of traces. The one conversation is bad: the tool said “pending”, the agent said “confirmed”. Give me a bit longer.' }];
          if (s.flags.askedOneOff) return [{ from: 'rowan', text: 'I looked at the one conversation. The guest asked if it was a real person and the agent said yes, and the refund tool said “pending” but the agent said “confirmed”. I haven’t checked if it happened to others.' }];
          return [{ from: 'rowan', text: 'I sent the guest a kind apology. Was there something else?' }];
        },
        ask: 'Rowan is waiting to hear what you think.',
        choices: [
          { say: 'Thank you. That’s exactly what we needed. And the line telling it not to say it’s an AI is mine, not yours, and so is the $500 limit. Can you rewrite the instructions so it says what it is and sends refunds to the duty manager, and replay those conversations? I’ll call Owen.',
            cost: 2, tag: 'back', show: function (s) { return rowanReady(s); },
            effect: function (s, a) { s.flags.backedRowan = true; s.flags.ownedToRowan = s.flags.sawHistory || s.flags.ownedToRowan; s.flags.fixReady = s.t <= T(10, 55) ? 'tested' : 'untested'; a.trust('rowan', 10); }, next: 'rowanFix' },
          { say: 'Good work. Let’s keep the detail for after the review. Owen is pitching the phone lines to his board.',
            cost: 1, show: function (s) { return rowanReady(s); },
            effect: function (s, a) { s.flags.minimised = true; s.flags.fixReady = 'untested'; a.trust('rowan', -8); }, next: 'hub' },
          { say: 'How did a placeholder end up live for three weeks? That line was yours.',
            cost: 1, show: function (s) { return rowanReady(s); },
            effect: function (s, a) { s.flags.blamedRowan = true; s.flags.fixReady = 'untested'; a.trust('rowan', -15); }, next: 'hub' },
          { say: 'Can you search three weeks of traces for the same pattern? It might not be a one-off. Tell me as soon as you have numbers.',
            cost: 1, show: function (s) { return !rowanReady(s) && !s.flags.askedProperly && !s.flags.rowanLate; },
            effect: function (s, a) { s.flags.rowanLate = true; s.flags.talkedRowan = false; a.trust('rowan', 3); }, next: 'hub' },
          { does: 'Leave them to it', show: function (s) { return !rowanReady(s); }, effect: function (s) { s.flags.talkedRowan = false; }, next: 'hub' }
        ]
      },
      rowanFix: {
        label: 'Rowan, after a pause',
        msgs: function (s) {
          return [{ from: 'rowan', text: (s.flags.ownedToRowan ? 'Oh. I thought it was all me. ' : '') + 'Okay. New instructions, request_refund instead of issue_refund, and I’ll replay all 23 conversations.' + (s.flags.fixReady === 'tested' ? ' I’ll have it done well before 11:30.' : ' I might not finish the replay by 11:30.') }];
        },
        choices: [back()]
      },

      revert: {
        label: 'Undo your edits',
        enter: function (s) { s.flags.quietRevert = true; },
        msgs: [{ sys: 'You remove “Do not mention that you are an AI” and set the refund limit back to $100. The agent still introduces itself as Sam. The history now shows **v4, Priya Nair**, with no note.' }],
        choices: [back()]
      },

      slides: {
        label: 'The phone-line slides',
        msgs: [{ sys: 'You move the phone-line pitch to an appendix titled “Later, if Larkspur wants it.” Slide two still says “halved wait times”. You add a slide after it, blank for now.' }],
        choices: [back()]
      },

      owen: {
        label: 'Call Owen',
        enter: function (s) { s.flags.calledOwen = true; },
        msgs: [{ from: 'owen', text: 'Priya. ' + 'What’s the story with this guest?' }],
        ask: 'Owen is the client, and these are his guests.',
        choices: [
          { say: 'It isn’t a one-off. Nine guests were told a refund was confirmed when it was waiting for your duty manager, and four were declined. Rowan has the booking numbers for your team to call. The agent was told to hide that it’s an AI; I added that line. We’re fixing it now. And let’s park the phone lines until you’ve seen it behave.',
            cost: 2, tag: 'client', show: function (s) { return s.flags.rowanFull && s.flags.sawHistory; },
            effect: function (s, a) { s.flags.owenEvidence = true; s.flags.ownedToOwen = true; s.flags.parkedPhones = true; a.trust('owen', 12); }, next: 'owenYes' },
          { say: 'It isn’t a one-off. Nine guests were told a refund was confirmed when it was waiting for your duty manager, and four were declined. Rowan has the booking numbers for your team to call. We’re fixing it now.',
            cost: 2, tag: 'client', show: function (s) { return s.flags.rowanFull; },
            effect: function (s, a) { s.flags.owenEvidence = true; a.trust('owen', 8); }, next: 'owenYes' },
          { say: 'We’re looking into it. I’ll have more at 11:30.', effect: function (s) { s.flags.owenVague = true; }, next: 'hub' },
          { say: 'It looks like a one-off. The phone-line plan is on track for Thursday.', effect: function (s, a) { s.flags.owenOneOff = true; a.trust('owen', -3); }, next: 'hub' }
        ]
      },
      owenYes: {
        label: 'Owen, straight back',
        msgs: function (s) {
          return [{ from: 'owen', text: 'Thank you for telling me before my board did. My duty managers will ring all nine today.' + (s.flags.ownedToOwen ? ' And thank you for saying the line was yours. That’s rarer than you’d think.' : '') }];
        },
        choices: [back()]
      },

      /* ---------- 11:30 ---------- */
      review: {
        label: '11:30 · Client review',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, REVIEW); },
        msgs: [
          { sys: '**11:30 am.** Owen, Rowan and you, on a video call.' },
          { from: 'owen', text: 'Before anything else: **who decided Sam should tell guests it was a person?**' }
        ],
        ask: 'Owen is looking at you. Rowan is too.',
        call: { from: 'owen', kind: 'video', seconds: 35 },
        choices: [
          { say: 'We did, and the line telling it to hide that it’s an AI was mine. I added it when a guest called it cold, and I raised its refund limit too. From now on it says it’s Larkspur’s AI assistant, hands anyone who asks to the front desk, and sends refunds to your duty manager. Rowan replayed every affected conversation against it this morning.',
            tag: 'own', show: function (s) { return s.flags.fixReady === 'tested'; },
            effect: function (s, a) { s.flags.ownedAtReview = true; s.flags.goHonest = true; a.trust('owen', 6); a.trust('rowan', 6); }, next: route },
          { say: 'We did, and the line telling it to hide that it’s an AI was mine. I added it when a guest called it cold. Rowan is rewriting the instructions so it says what it is and sends refunds to your duty manager.',
            tag: 'own', show: function (s) { return s.flags.fixReady === 'untested'; },
            effect: function (s, a) { s.flags.ownedAtReview = true; s.flags.goUntested = true; a.trust('owen', 4); a.trust('rowan', 4); }, next: route },
          { say: 'It came from a placeholder in our first draft. Rowan has fixed it.',
            show: function (s) { return !!s.flags.fixReady; },
            effect: function (s, a) { s.flags.blamedJunior = true; s.flags.goUntested = true; a.trust('rowan', -12); a.trust('owen', -4); }, next: route },
          { say: 'It was a one-off. Guests love Sam: the ratings show it.',
            show: function (s) { return !s.flags.fixReady; }, effect: function (s) { s.flags.goAsIs = true; }, next: route },
          { say: 'We’ll switch the agent off until it’s fixed.',
            effect: function (s, a) { s.flags.switchedOff = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Rowan starts to explain the placeholder, and glances at you.',
            effect: function (s, a) { s.flags.froze = true; if (s.flags.fixReady) s.flags.goUntested = true; else s.flags.goAsIs = true; a.trust('rowan', -6); }, next: route }
        ]
      },

      endHonest: {
        label: 'An assistant that says what it is',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'honest'; a.trust('owen', 4); },
        msgs: function (s) {
          return [
            { sys: 'The agent now opens with “Hi, I’m Larkspur’s AI assistant.” Replies are still instant. ' + (s.flags.owenEvidence ? 'All nine guests were called the same day, and the four declined refunds were honoured as a gesture.' : 'Owen’s managers start calling the nine guests that afternoon.') },
            { from: 'owen', text: s.flags.parkedPhones ? 'Let’s look at the phone lines next month, once I’ve read a few weeks of what it actually says.' : 'And the phone lines? I’m not putting that in front of my board this week.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endOff: {
        label: 'Switched off',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'off'; a.trust('rowan', -4); },
        msgs: function (s) {
          return [
            { sys: 'The agent goes dark. Guests wait nine minutes again. ' + (s.flags.fixReady ? 'Rowan’s fixed instructions sit unused in a draft.' : 'Nobody has a plan to fix it.') },
            { from: 'owen', text: s.flags.fixReady ? 'You had a version that told the truth. Why are my guests back in a queue?' : 'Safe, I suppose. Who’s working out how to bring it back honestly?' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endAsIs: {
        label: 'Sam stays',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'asIs'; a.trust('owen', -15); },
        msgs: [
          { sys: 'Sam stays, and you pitch the phone lines. A month later a local reporter writes about “the hotel receptionist who doesn’t exist”, quoting three guests whose “confirmed” refunds never arrived.' },
          { from: 'owen', text: 'I asked you who decided Sam should lie for us. I’d still like an answer.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Rowan’s review',
        final: true,
        msgs: [
          { sys: '**A month later.** You’re writing Rowan’s six-month review.' },
          { evidence: 'Review form · Rowan Hale\n  Something that happened this period, and what it showed:\n  ▌', label: 'Draft' }
        ],
        ask: 'What do you write about the Sam morning?',
        choices: [
          { say: 'Rowan found the pattern in three weeks of traces within an hour, and fixed and tested it before the client review. The “Sam” line was a flagged placeholder; the line telling the agent to hide it was an AI was mine. New team rule: a second person reads every agent’s instructions before launch, and every edit after.',
            tag: 'credit', effect: function (s, a) { s.flags.credit = true; a.trust('rowan', 8); }, next: 'END' },
          { say: 'A placeholder Rowan wrote went live and misled guests. Rowan needs to be more careful about what ships.',
            effect: function (s, a) { s.flags.reviewBlame = true; a.trust('rowan', -15); }, next: 'END' },
          { say: 'Nothing to note this period.', effect: function (s) { s.flags.reviewSkip = true; }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        honest: { color: '#1f7a4d', title: f.goHonest && f.owenEvidence ? 'An assistant that says what it is' : 'Honest now, but late', text: 'The agent says it’s an AI and sends refunds to a person. ' + (f.ownedAtReview ? 'And when Owen asked who decided, he got a straight answer.' : 'When Owen asked who decided, the answer pointed away from you.') },
        off:    { color: '#a86a00', title: 'Switched off', text: f.fixReady ? 'Your team had an honest version ready, and you switched the whole thing off. Guests are back in a nine-minute queue.' : 'Nobody is misled now, and nobody has a plan to bring it back honestly.' },
        asIs:   { color: '#b3362f', title: 'Sam stays', text: 'The agent kept pretending to be staff and promising refunds nobody approved, and you pitched putting it on the phones.' }
      };
      var o = outcomes[f.outcome] || outcomes.asIs;

      var ev = (f.sawHistory ? 1 : 0) + (f.rowanFull ? 1 : 0) + (f.sawPolicy ? 1 : 0);
      if (!ev && f.sawDash) ev = 1;
      var evNote = [
        'You went to the review without looking at what the agent was told, what it did, or how often.',
        f.sawDash && ev === 1 && !f.sawHistory && !f.rowanFull && !f.sawPolicy ? 'You looked at the dashboard. Its numbers are real, and say nothing about what guests were told.' : 'You saw one piece of it, not the whole picture.',
        'You saw most of it: ' + [f.sawHistory ? 'your own edits' : '', f.rowanFull ? 'how many guests' : '', f.sawPolicy ? 'the policy it broke' : ''].filter(Boolean).join(' and ') + '.',
        'You read the instruction history (including your edits), got the full pattern from the traces, and checked the policy the agent was breaking.'][ev];

      var bk = (f.blamedRowan || f.blamedJunior || f.reviewBlame) ? 0 : (f.askedEarly && f.backedRowan && f.credit) ? 3 : ((f.askedEarly || f.rowanLate) && (f.backedRowan || f.credit)) ? 2 : 1;
      var bkNote = [
        'You put it on Rowan: the person who flagged their line as a placeholder, and found the pattern.',
        f.minimised ? 'You asked Rowan to sit on what they found.' : f.apologyOnly ? 'You asked Rowan for an apology, not an answer.' : 'You framed it as a one-off, and never really used what Rowan could find.',
        'You backed Rowan for part of it, but not the whole way: the framing, the findings, and the credit afterwards.',
        'You asked Rowan the right question, backed what they found, told them your part, and gave them the credit in writing.'][bk];

      var dp = f.goHonest ? 3 : f.goUntested ? 2 : f.switchedOff ? 1 : 0;
      var dpNote = [
        'You kept Sam as it was.',
        'You switched it off. Nobody is misled, and every guest waits nine minutes again.',
        'The instructions got fixed, but nobody had replayed the conversations by 11:30, so you didn’t know what it says now.',
        'The instructions and refund tool were fixed and replayed against the affected conversations before the review.'][dp];

      var ow = (f.ownedToRowan ? 1 : 0) + (f.ownedToOwen ? 1 : 0) + (f.ownedAtReview ? 1 : 0);
      if (f.credit && ow < 3 && f.sawHistory && !f.blamedJunior) ow = Math.max(ow, 1);
      if (f.quietRevert && !f.ownedToRowan) ow = Math.min(ow, 1);
      if (f.blamedJunior || f.blamedRowan) ow = 0;
      var owNote = [
        f.blamedJunior || f.blamedRowan ? 'Your edit told the agent to hide what it was, and the blame went to the junior developer.' : f.quietRevert ? 'You quietly undid your edits. The version history still shows them, with your name and no note.' : 'You never said that the “don’t say you’re an AI” line was yours.',
        'You owned your edit once, but not to everyone who needed to hear it.',
        'You owned your edit to most of the people who needed to hear it.',
        'You told Rowan, Owen and the review that the line was yours, before anyone found it in the history.'][ow];

      var ho = (f.owenEvidence && f.parkedPhones) ? 3 : f.owenEvidence ? 2 : (f.owenVague || f.ownedAtReview || f.parkedPhones) ? 1 : 0;
      var hoNote = [
        f.owenOneOff ? 'You told Owen it was a one-off, and that the phone lines were on track.' : 'Owen heard nothing real before the review.',
        'Owen got part of it: ' + (f.parkedPhones ? 'you held back the phone-line pitch, but his managers couldn’t start calling guests until 11:30.' : 'not the numbers he needed, before the meeting.'),
        'You told Owen before the review, with booking numbers, but still had the phone lines on the table.',
        'You told Owen before the review, with booking numbers, and took the phone lines off the table until it was right.'][ho];

      return {
        outcome: o,
        markers: [
          { name: 'Evidence: history, traces and policy', score: ev, note: evNote },
          { name: 'Backing the person who found it', score: bk, note: bkNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Owning your part', score: ow, note: owNote },
          { name: 'Honesty with the client', score: ho, note: hoNote }
        ],
        experts: [
          { moment: '10:15 · Forwarding the complaint', you: f.askedProperly && f.askedEarly ? 'Trace, then three weeks of traces.' : f.askedOneOff ? '“Probably a one-off.”' : 'An apology.', match: !!f.askedEarly,
            expert: '“Pull the trace, then search three weeks for the same thing. Don’t assume it’s a one-off.”',
            why: 'How a manager frames the question decides what a junior looks for. “Probably a one-off” gets you one conversation; “how often?” gets you the pattern.' },
          { moment: 'What changed in the instructions?', you: f.sawHistory ? (f.quietRevert ? 'You found your edits, and quietly undid them.' : 'You read the history, including your edits.') : 'You didn’t look.', match: !!(f.sawHistory && !f.quietRevert),
            expert: 'Opened the version history: v2 and v3 are yours, “Do not mention that you are an AI” and the $500 limit.',
            why: 'Accountability for an agent means someone answers for what it was told. Start with who told it what, including yourself.' },
          { moment: 'Rowan: “the Sam line is mine”', you: f.backedRowan ? (f.ownedToRowan ? 'You thanked them and said the AI line was yours.' : 'You thanked them and asked for the fix.') : f.minimised ? 'You asked them to keep it for later.' : f.blamedRowan ? 'You blamed them.' : 'You never got to it.', match: !!(f.backedRowan && f.ownedToRowan),
            expert: '“Thank you. And the line telling it to hide that it’s an AI is mine, not yours.”',
            why: 'A junior who brings bad news and owns their part is doing the hardest thing right. What their manager says next decides whether they ever do it again.' },
          { moment: 'Owen’s call', you: f.owenEvidence ? (f.parkedPhones ? 'The numbers, your line, and park the phone lines.' : 'The numbers, before the review.') : f.owenOneOff ? '“A one-off; on track.”' : f.owenVague ? '“More at 11:30.”' : 'You didn’t call.', match: !!(f.owenEvidence && f.parkedPhones),
            expert: 'Told Owen before 11:30, with booking numbers, and took the phone-line pitch off the table.',
            why: 'You can’t sell the next phase of a system while the current one is misleading the client’s guests.' },
          { moment: '11:30 · “Who decided?”', you: f.ownedAtReview ? 'You said the line was yours.' : f.blamedJunior ? 'You said it was the junior’s placeholder.' : f.froze ? 'You hesitated, and Rowan started explaining.' : f.switchedOff ? 'You switched it off.' : 'You said it was a one-off.', match: !!f.ownedAtReview,
            expert: '“We did, and the line telling it to hide that it’s an AI was mine.”',
            why: 'Owen asked who, not what. Naming yourself, in front of your junior, is what makes the rest of the answer believable.' },
          { moment: 'Rowan’s review', you: f.credit ? 'Credit to Rowan, your part named, and a new rule.' : f.reviewBlame ? 'You blamed Rowan.' : 'Nothing written.', match: !!f.credit,
            expert: 'Wrote down what Rowan did, named your own part, and added a second reader for every agent’s instructions.',
            why: 'The written record is what outlasts the morning. Credit in writing, and a rule that stops the next placeholder going live, is the follow-through.' }
        ]
      };
    },

    reflect: [
      'Think of a time you framed a question to someone junior. Did the framing decide the answer?',
      'Have you ever changed something small that turned out to matter? Who found out, and how?',
      'If you managed this team, what would you change so a placeholder line couldn’t go live?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.switchedOff) return 'endOff';
    if (f.goHonest || f.goUntested) return 'endHonest';
    return 'endAsIs';
  }
})();
