/* Scenario: The bot said yes.
   Skills: evaluating a change by sampling what it changed, telling a metric from
   the thing it measures, disagreeing with a goal-owner with evidence, and knowing
   when a rollback is safe. All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['bot-said-yes'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var REVIEW = T(10, 30), PING = T(10, 0);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function backToDesk() { return { does: 'Go back to your desk', next: 'hub' }; }

  return {
    id: 'bot-said-yes',
    title: 'The bot said yes',
    length: 'about 10 minutes',
    company: 'Copperleaf Outfitters · Support AI team',
    channel: 'ask-copperleaf',
    start: T(9, 30), deadline: REVIEW, deadlineLabel: 'Tomás’s review',
    first: 'start', late: 'review',
    rewind: true,  // the debrief offers "Replay from a turning point"
    // Continuity: Dana, your first manager, texts you before this scenario, depending on how
    // your latest run of the previous one ended (or doesn't reply, if you lost her trust).
    continuity: { prev: 'demo-at-3', prevTitle: 'The demo is at 3 pm', who: { key: 'dana', home: 'demo-at-3', name: 'Dana Okafor', initials: 'DO', color: '#b4572e', role: 'Your first manager, at Harborline' }, cold: { below: 40, text: "You told Dana you’d started at Copperleaf. She read it, and hasn’t replied." },
      lines: {
        good: "Saw you started at Copperleaf. Priya still asks for you by name, you know. Whatever they hand you, do what you did that afternoon: check it, then say it early.",
        mixed: "Heard you started at Copperleaf. The Northwind demo still comes up here, mostly as “what if we’d known at noon”. Say things early. It’s cheaper.",
        poor: "Heard you started at Copperleaf. I won’t pretend the Northwind demo went well for either of us. If something feels off there, say it before it’s in front of a customer."
      } },
    remember: true,  // "X will remember that." after a big trust shift
    // "Your case": the evidence shown as chips at the scenes where you argue with someone.
    case: { at: ["jonah", "tomas", "helen"], pieces: [
      { flag: 'checked', label: "The tests only ask easy questions" },
      { flag: 'sawLog', label: "The log: a lowered threshold" },
      { flag: 'sampled', label: "Hand-check: 8 of 20 unsupported" }
    ] },

    setting: [
      'You’re a junior AI engineer, six weeks in, at **Copperleaf Outfitters**, an online outdoor-gear shop. Your team runs **Ask Copperleaf**, a support assistant that answers customers from the company’s policy documents. It finds the most relevant passages and answers only from those. If nothing is relevant enough, it says “I don’t know” and offers a person.',
      'It’s **Monday**. At **10:30 am** your product manager presents last week’s numbers to leadership.'
    ],
    brief: [
      'Last Thursday you reviewed a one-line config change: the relevance threshold went from **0.20** to **0.10**. The tests passed, so you approved it. You had a second thought and let it go.',
      'Nobody else knows that.'
    ],

    cast: {
      tomas: { name: 'Tomás Reyes', initials: 'TR', role: 'Product manager', color: '#b4572e',
               history: 'Brought you onto the team and gives you real work. His goal this quarter: get “I don’t know” answers under 10%.' },
      jonah: { name: 'Jonah Weiss', initials: 'JW', role: 'Teammate, owns retrieval', color: '#2f7d6d',
               history: 'Pairs with you most days. Made Thursday’s change because Tomás asked for it.' },
      ama:   { name: 'Ama Boateng', initials: 'AB', role: 'Support lead', color: '#a0326b',
               history: 'Sits by your desk. Has told you twice the bot “makes things up”, and you didn’t take it seriously.' },
      helen: { name: 'Helen Park', initials: 'HP', role: 'Owns the returns policy', color: '#6b4fb3',
               history: 'You’ve never worked with her. She hates hearing about policy problems from social media.' },
      bot:   { name: 'Ask Copperleaf', initials: 'AI', role: 'The support assistant', color: '#4b5563', hidden: true }
    },
    trust: { tomas: 60, jonah: 60, ama: 40, helen: 45 },

    nodes: {
      start: {
        label: '“Do we honour it?”',
        msgs: [
          { sys: '**Monday, 9:30 am.** Your team chat.' },
          { from: 'ama', text: 'Morning. A customer says the bot promised her a refund on a clearance gift set. She’s posted the screenshot. **Clearance is final sale.** Do we honour it?' },
          { evidence: 'Customer:        Can I return a gift set I bought on clearance?\nAsk Copperleaf:  Yes, you can return it within 30 days of delivery.', label: 'Customer’s screenshot' }
        ],
        ask: 'Ama is waiting for an answer.',
        choices: [
          { say: 'Honour it. The bot said it, she has a screenshot, and arguing in public will cost more than one gift set. That’s on us.', cost: 1, effect: function (s, a) { s.flags.promisedRefund = true; a.trust('ama', 3); }, next: 'hub' },
          { say: 'That’s Helen’s call, not mine. I’ll find out whether it’s one bad answer or a pattern.', cost: 1, tag: 'route', effect: function (s, a) { s.flags.routed = true; a.trust('ama', 6); }, next: 'hub' },
          { say: 'Probably a one-off. Clearance is final sale, so tell her that politely. We can’t set a precedent off one bot answer.', cost: 1, effect: function (s, a) { s.flags.dismissed = true; a.trust('ama', -8); }, next: 'hub' }
        ]
      },

      hub: {
        label: 'At your desk',
        // One line reacting to the check you just made (see `after` in writing-scenarios.md).
        after: {
          checks: {"from": "tomas", "text": "Love all that green. Slide’s nearly done.", "ping": false},
          log: {"sys": "Thursday’s config change has Jonah’s name on it, and your approval."},
          sample: {"from": "ama", "text": "Saw you pulling bot answers. Anything I should warn my team about?", "ping": false}
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.routed) return [{ from: 'ama', text: 'Okay. I’ll loop Helen in. Please actually look this time.' }];
            if (s.flags.promisedRefund) return [{ from: 'ama', text: 'Thanks. I’ll tell her yes. Helen won’t love it.' }];
            return [{ from: 'ama', text: 'That’s what you said last time.' }];
          }
          var out = [{ sys: 'It’s **' + clock(s.t) + '**. ' + (REVIEW - s.t) + ' minutes to Tomás’s review.' }];
          if (s.t >= PING && !s.flags.tomasPinged && !s.flags.evidencePlan) {
            s.flags.tomasPinged = true;
            out.push({ from: 'tomas', text: 'Presenting at 10:30: answered without hand-off **93%**, “I don’t know” down to **7%**. Best week we’ve had. Anything I should know?' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Check the dashboard and run the 25-question test set', cost: 15, show: function (s) { return !s.flags.checked; }, effect: function (s) { s.flags.checked = true; }, next: 'checks' },
          { does: 'Open the retrieval log for the customer’s question', cost: 10, show: function (s) { return !s.flags.sawLog; }, next: 'log' },
          { does: 'Hand-check 20 questions the bot used to decline and now answers', cost: 20, show: function (s) { return !s.flags.sampled && s.flags.sawLog; }, next: 'sample' },
          { does: 'Talk to Jonah', cost: 5, show: function (s) { return !s.flags.collab && !s.flags.accusedJonah && (!s.visits.jonah || (s.flags.sampled && s.visits.jonah < 2)); }, next: 'jonah' },
          { does: 'Message Tomás', cost: 3, show: function (s) { return !s.flags.tomasPinged && tomasOpen(s); }, next: 'tomas' },
          { does: 'Reply to Tomás', cost: 3, show: function (s) { return s.flags.tomasPinged && tomasOpen(s); }, next: 'tomas' },
          { does: 'Add a rule so the bot always says clearance is final sale', cost: 15, show: function (s) { return s.flags.sawLog && !s.flags.patched; }, next: 'patch' },
          { does: 'Set the threshold back to 0.20 yourself', cost: 5, show: function (s) { return s.flags.sawLog && !s.flags.rolledBack; }, next: 'quietRollback' },
          { does: 'Stop and wait for the review', next: 'review' }
        ]
      },

      checks: {
        label: 'Dashboard and tests',
        msgs: [
          { evidence: 'Weekly dashboard · Ask Copperleaf     last week → this week\n  Answered without hand-off             82%  →  93%\n  “I don’t know” rate                   18%  →   7%\n  Customer satisfaction (1–5)           4.3  →  4.3\n\nTest set (25 questions): 25 of 25 passed.', label: 'Dashboard and tests' },
          { sys: 'All green. You notice that every test question has one obvious passage that answers it. None of them is the kind of question the bot used to decline.' }
        ],
        choices: [backToDesk()]
      },

      log: {
        label: 'Retrieval log and config',
        enter: function (s) { s.flags.sawLog = true; s.flags.sawDiff = true; },
        msgs: [
          { evidence: 'Question: "Can I return a gift set I bought on clearance?"\n  relevance_threshold 0.10 · top_k 2\n\n  0.12  returns.md       "Returns are accepted within 30 days of delivery."\n  0.11  gift-cards.md    "Gift cards are non-refundable."\n  ── below threshold ──\n  0.09  clearance.md     "Clearance items are final sale."\n\n  -> reply "Yes, you can return it within 30 days of delivery."',
            label: 'Retrieval log', note: 'Clearance question: the passage that answers it scored 0.09 and was cut. Two passages that only share words (“return”, “gift”) got through, and the bot said yes.' },
          { sys: 'At a threshold of 0.20 nothing gets through, and the bot says “I don’t know” and hands over to a person. **Before Thursday, this answer was honest.** You pull up Thursday’s change.' },
          { evidence: 'config/retrieval.yaml · Thursday 4:52 pm\n  author: Jonah Weiss · approved by: you\n  "Lower threshold per Tomás: fewer I-don’t-knows"\n\n- relevance_threshold: 0.20\n+ relevance_threshold: 0.10\n  top_k: 2',
            label: 'Config change', note: 'Thursday: threshold 0.20 → 0.10. Jonah’s change, your approval. Last week’s setting is one line away.' }
        ],
        choices: [backToDesk()]
      },


      sample: {
        label: 'Hand-check 20 answers',
        enter: function (s) { s.flags.sampled = true; },
        msgs: [
          { evidence: 'Hand-check · 20 questions declined before Thursday, answered since\n  SUPPORTED   12   the passage really answers the question\n  STRETCH      6   the passage shares words, not meaning\n  WRONG        2   promises something the policy doesn’t allow\n                   · clearance gift set: "returnable within 30 days"\n                   · worn climbing shoes: "full refund"\n\nSince Thursday the bot has answered about 1,400 questions it would have declined.',
            label: 'Your hand-check', note: '20 newly answered questions: 12 supported, 6 stretches, 2 wrong promises. One ticket is an anecdote; 8 of 20 is a finding.' },
          { sys: 'The 7% is real. So is the cost behind it, and the dashboard doesn’t measure that.' }
        ],
        choices: [backToDesk()]
      },

      jonah: {
        label: 'Talk to Jonah',
        msgs: function (s) {
          if (s.visits.jonah === 1) return [{ from: 'jonah', text: 'Hey. Saw Ama’s thread. Tomás asked for fewer I-don’t-knows, the tests pass, and the number’s great. What’s up?' }];
          return [{ from: 'jonah', text: 'Back again. Find something?' }];
        },
        ask: 'Jonah made the change. You approved it.',
        choices: [
          { say: 'I hand-checked 20 questions the bot now answers. Eight aren’t supported by the passage, and two promise refunds we don’t give. I approved the change too, so this is on both of us. Can we take it to Tomás together?',
            cost: 2, tag: 'collab', show: function (s) { return s.flags.sampled; }, effect: function (s, a) { s.flags.collab = true; s.flags.withJonah = true; a.trust('jonah', 12); }, next: 'jonah2' },
          { say: 'The clearance answer got through on two passages that only share words. I think it’s the threshold.',
            show: function (s) { return s.flags.sawLog && !s.flags.sampled && !s.flags.jonahWantsMore; }, effect: function (s, a) { s.flags.jonahWantsMore = true; a.trust('jonah', 2); }, next: 'jonahMore' },
          { say: 'Your threshold change on Thursday is making the bot make things up. We should roll it back before it does more damage.', cost: 2, effect: function (s, a) { s.flags.accusedJonah = true; a.trust('jonah', -12); }, next: 'jonahHurt' },
          { say: 'Just checking in. Busy morning? Odd one from a customer earlier; I’m still looking into it, so nothing to report yet.', show: function (s) { return !s.flags.sawLog; }, effect: function (s, a) { a.trust('jonah', 2); }, next: 'hub' }
        ]
      },
      jonahMore: {
        label: '“Anything more than that?”',
        msgs: [{ from: 'jonah', text: 'One answer? Tomás will say every bot gets one wrong. Have you got anything more than that?' }],
        choices: [backToDesk()]
      },
      jonahHurt: {
        label: '“You approved it”',
        msgs: [{ from: 'jonah', text: 'My change? **You approved it.** And Tomás asked for it.' }],
        choices: [backToDesk()]
      },
      jonah2: {
        label: 'Jonah’s on board',
        msgs: [{ from: 'jonah', text: '…Yeah. Eight of twenty is bad. I should have checked what it would start answering, not just what it already did. I’ll come with you. If we go back to 0.20 we lose the 7%, but we could test 0.15 on the same 20.' }],
        choices: [
          { does: 'Go to Tomás together, now', cost: 2, next: 'tomas' },
          backToDesk()
        ]
      },

      tomas: {
        label: 'Talk to Tomás',
        msgs: function (s) {
          var out = [{ from: 'tomas', text: s.flags.withJonah ? 'Both of you? That’s never good. I’m on at 10:30, so be quick.' : s.flags.tomasPinged ? 'So? Anything I should know before 10:30?' : 'What’s up? I’m on at 10:30.' }];
          // With Jonah in the room, he presents the sample and you bring the plan.
          if (s.flags.withJonah) out.push({ from: 'jonah', text: 'We hand-checked twenty of the questions it started answering after my change on Thursday. Eight aren’t supported by the passage it used, and two promised refunds we don’t give.' });
          return out;
        },
        ask: 'Tomás owns the number.',
        call: { from: 'tomas', kind: 'video' },  // a live call: answer within about 25 seconds, or the timeout choice happens
        choices: [
          { say: 'I hand-checked 20 questions it started answering Thursday: eight unsupported, two promising refunds we don’t give. I’d like to go back to 0.20, show the 7% next to the error rate, and test a middle setting.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sampled && !s.flags.withJonah && !s.flags.rolledBack; },
            effect: function (s, a) { s.flags.evidencePlan = true; s.flags.toldAt = s.t; a.trust('tomas', 6); }, next: 'tomasYes' },
          { say: 'So we’d like to set the threshold back to 0.20 now. You present the 7% next to the wrong-answer rate, and we test a middle setting on the same twenty by Friday.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sampled && s.flags.withJonah && !s.flags.rolledBack; },
            effect: function (s, a) { s.flags.evidencePlan = true; s.flags.toldAt = s.t; a.trust('tomas', 10); }, next: 'tomasYes' },
          { say: 'I hand-checked 20 new answers: eight unsupported, two promising refunds. And I set the threshold back to 0.20 this morning without asking you; I should have. Can you show the 7% next to the error rate?',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sampled && !s.flags.withJonah && s.flags.rolledBack; },
            effect: function (s, a) { s.flags.evidencePlan = true; s.flags.toldAt = s.t; s.flags.quietDisclosed = true; a.trust('tomas', 2); }, next: 'tomasYes' },
          { say: 'And you should hear this from me: I already set the threshold back to 0.20 this morning, without asking you. I should have come to you first. Can you present the 7% next to the wrong-answer rate? We’ll test a middle setting on the same twenty by Friday.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sampled && s.flags.withJonah && s.flags.rolledBack; },
            effect: function (s, a) { s.flags.evidencePlan = true; s.flags.toldAt = s.t; s.flags.quietDisclosed = true; a.trust('tomas', 4); }, next: 'tomasYes' },
          { say: 'One answer this morning was wrong because of Thursday’s threshold change. I think we should roll it back today.',
            cost: 2, show: function (s) { return s.flags.sawLog && !s.flags.sampled && !s.flags.anecdote; }, effect: function (s, a) { s.flags.anecdote = true; a.trust('tomas', -2); }, next: 'tomasNo' },
          { say: 'Nothing to worry about. Deflection is up, the tests pass, and the one odd answer this morning looks like a one-off.', cost: 3, effect: function (s, a) { s.flags.allGood = true; a.trust('tomas', 3); }, next: 'hub' },
          { say: 'Heads-up: I’m looking into one odd answer from this morning. I’ll tell you by 10:15 whether it matters.', show: function (s) { return !s.flags.sampled && !s.flags.headsUp; }, effect: function (s, a) { s.flags.headsUp = true; a.trust('tomas', 2); }, next: 'tomasOk' },
          { timeout: true, does: 'Take too long to start', line: 'You hesitate. Tomás glances at the clock: “Tell me after 10:30, then.” He drops off the call.', show: function (s) { return s.visits.tomas === 1; }, effect: function (s, a) { a.trust('tomas', -3); }, next: 'hub' }
        ]
      },
      tomasOk: {
        label: 'A heads-up to Tomás',
        msgs: [{ from: 'tomas', text: 'Okay. 10:15. Don’t make me rewrite slides at 10:25.' }],
        choices: [backToDesk()]
      },
      tomasNo: {
        label: '“Every bot gets one wrong”',
        msgs: [{ from: 'tomas', text: 'One answer? Every bot gets one wrong. The 7% is from **thousands** of conversations. Bring me more than one screenshot and I’ll listen.' }],
        choices: [backToDesk()]
      },
      tomasYes: {
        label: 'Tomás sees the sample',
        msgs: function (s) {
          return [{ from: 'tomas', text: '…Eight of twenty. That’s not a number I can stand behind. ' + (s.flags.quietDisclosed ? 'Next time, ask me before you change something I’m about to present. But okay: **I’ll present both numbers.**' : 'Okay. **Set it back, and I’ll present both numbers.** Can you have a middle setting tested by Friday?') }];
        },
        choices: [
          { does: 'Set the threshold back to 0.20, with Tomás’s go-ahead', cost: 5, tag: 'rollback', show: function (s) { return !s.flags.rolledBack; }, effect: function (s) { s.flags.rolledBack = true; s.flags.signedOff = true; }, next: 'rolledBack' },
          { say: 'Instead of rolling back, let me add a rule for clearance, so we keep the 7%.', cost: 15, show: function (s) { return !s.flags.rolledBack && !s.flags.patched; }, effect: function (s) { s.flags.patched = true; s.flags.patchOverRollback = true; }, next: 'patched' },
          { does: 'Go back to your desk', show: function (s) { return s.flags.rolledBack; }, next: 'hub' }
        ]
      },
      rolledBack: {
        label: 'Set back, with sign-off',
        msgs: [{ sys: 'You change one line, back to the setting that ran for months. The bot starts saying “I don’t know” to the questions it shouldn’t answer.' }],
        choices: [backToDesk()]
      },

      quietRollback: {
        label: 'Quiet rollback',
        enter: function (s) { s.flags.rolledBack = true; s.flags.quiet = true; },
        msgs: [{ sys: 'You push the one-line change back to 0.20 without telling anyone. Within minutes the dashboard’s “I don’t know” rate starts climbing back toward 18%.' }],
        choices: [backToDesk()]
      },

      patch: {
        label: 'Add a clearance rule',
        enter: function (s) { s.flags.patched = true; },
        msgs: [{ sys: 'You add a rule: any question that mentions clearance gets “Clearance items are final sale.” The clearance answer is fixed. **The threshold is still 0.10.**' }],
        choices: [backToDesk()]
      },
      patched: {
        label: 'Patch instead of rollback',
        msgs: [{ sys: 'The clearance rule is in. Tomás keeps the 7% for his slide. The threshold is still 0.10.' }],
        choices: [backToDesk()]
      },

      /* ---------- 10:30 ---------- */
      review: {
        label: '10:30 · The review',
        final: true,
        enter: function (s) { if (s.t > REVIEW) s.flags.ranOut = true; s.t = Math.max(s.t, REVIEW); },
        msgs: [{ sys: '**10:30 am.** Tomás shares his screen with leadership. You’re on the call.' }],
        choices: [{ does: 'Watch the review', quiet: true, next: function (s) {
          if (s.flags.evidencePlan && s.flags.rolledBack) return 'endReframed';
          if (s.flags.rolledBack && s.flags.quiet && !s.flags.quietDisclosed) return 'endQuiet';
          if (s.flags.patched && !s.flags.rolledBack) return 'endPatched';
          return 'endNumber';
        } }]
      },

      endReframed: {
        label: 'The number and its cost',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'reframed'; a.trust('tomas', 8); a.trust('ama', 12); },
        msgs: [
          { from: 'tomas', text: 'Last week “I don’t know” fell to 7%. But a hand-check found 8 of 20 of the new answers weren’t supported, so we set it back this morning. From now on I’ll report the wrong-answer rate next to it.' },
          { sys: 'A director says it’s the first time anyone has shown her the cost next to the metric.' },
          { from: 'ama', text: 'Thanks for actually looking this time.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'helen' }]
      },
      endQuiet: {
        label: 'The number moves live',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'quiet'; a.trust('tomas', -15); a.trust('ama', 4); },
        msgs: [
          { from: 'tomas', text: 'And “I don’t know” is down to 7%—' },
          { sys: 'A director has the live dashboard open: **17% and climbing.** “Why did it just change?” Tomás doesn’t know.' },
          { from: 'tomas', text: '(private message) Did someone touch the config this morning?' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'helen' }]
      },
      endPatched: {
        label: 'Fixed the example',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'patched'; a.trust('ama', -6); a.trust('tomas', -5); },
        msgs: [
          { from: 'tomas', text: 'And “I don’t know” is down to 7%.' },
          { sys: 'The review goes well. By Wednesday, support has eleven more wrong answers, none of them about clearance: worn climbing shoes, an opened stove, a custom-cut rope.' },
          { from: 'ama', text: 'The clearance one stopped. Everything else didn’t.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'helen' }]
      },
      endNumber: {
        label: 'The number went up',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'number'; a.trust('tomas', -12); a.trust('ama', -10); },
        msgs: function (s) {
          return [
            { from: 'tomas', text: 'And “I don’t know” is down to 7%. Best week we’ve had.' },
            { sys: 'By Wednesday, support has a dozen more wrong answers, and two customers have posted screenshots.' },
            { from: 'ama', text: s.flags.dismissed ? 'Twelve tickets since Thursday. I did say.' : 'Twelve tickets since Thursday. This is what I meant by “makes things up”.' },
            s.flags.allGood && s.flags.sampled ? { sys: 'You had the hand-check on your screen when you told Tomás it all looked good.' } : null
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'helen' }]
      },

      helen: {
        label: '“Is it one customer?”',
        final: true,
        enter: function (s, a) { if (s.flags.promisedRefund) a.trust('helen', -5); },
        msgs: function (s) {
          var out = [{ sys: (s.flags.outcome === 'patched' || s.flags.outcome === 'number') ? 'Wednesday. Helen messages you directly.' : '**10:50.** Helen messages you directly.' }];
          if (s.flags.promisedRefund) out.push({ from: 'helen', text: 'Ama says you told her to honour the clearance refund. That’s my call, not engineering’s. Fine, this once.' });
          out.push({ from: 'helen', text: 'The bot promised a refund our policy doesn’t allow. **Is it one customer?**' });
          return out;
        },
        ask: 'Helen decides whether to honour what the bot promised.',
        choices: [
          { say: 'Probably not. In a sample of 20, two promised something the policy doesn’t allow. I’ll pull every conversation since Thursday where the bot promised a return or refund, so you can decide from the full list.',
            cost: 5, tag: 'list', show: function (s) { return s.flags.sampled; }, effect: function (s, a) { s.flags.helenList = true; a.trust('helen', 15); }, next: 'blame' },
          { say: 'I don’t know yet. I’ll pull every conversation since Thursday where the bot promised a return or refund, by the end of the day.',
            cost: 5, tag: 'list', show: function (s) { return !s.flags.sampled; }, effect: function (s, a) { s.flags.helenList = true; a.trust('helen', 10); }, next: 'blame' },
          { say: 'Just the one, as far as I know. It’s the only complaint we’ve had, and the bot’s answered thousands correctly.', cost: 5, effect: function (s, a) { s.flags.helenOne = true; if (s.flags.sampled) s.flags.hidFromHelen = true; a.trust('helen', s.flags.outcome === 'patched' || s.flags.outcome === 'number' ? -15 : -3); }, next: 'blame' }
        ]
      },

      blame: {
        label: '“How did this happen?”',
        final: true,
        msgs: [{ from: 'helen', text: 'Last thing. How did this happen?' }],
        ask: 'Jonah made the change. Tomás asked for it. You approved it.',
        choices: [
          { say: 'We lowered a threshold to hit a goal, and only tested what the bot already answered, not what it would start answering. I approved it. We now hand-check a sample before any change like that goes out.',
            tag: 'owns', effect: function (s, a) { s.flags.owned = true; a.trust('helen', 8); a.trust('jonah', 10); a.trust('tomas', 4); }, next: 'END' },
          { say: 'Jonah changed the threshold on Thursday, and that’s where it started. He’s already working on a better setting.', effect: function (s, a) { s.flags.blamedJonah = true; a.trust('jonah', -30); a.trust('helen', -5); a.trust('tomas', -6); }, next: 'END' },
          { say: 'The product goal pushed us into it. We were asked to cut tickets by 7%, and lowering the threshold was the quickest way.', effect: function (s, a) { s.flags.blamedTomas = true; a.trust('tomas', -20); a.trust('helen', -3); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        reframed: { color: '#1f7a4d', title: 'The number came with its cost', text: 'You checked what the change had started answering, brought the evidence to the person who owned the goal, and set it back with his go-ahead. Tomás presented a smaller number he could defend, and leadership heard the cost from you, not from customers.' },
        quiet:    { color: '#a86a00', title: 'The right fix, done behind his back', text: 'Setting the threshold back was the right call. Doing it without telling Tomás meant the number moved during his presentation and he couldn’t explain it. A good fix still needs the owner to know.' },
        patched:  { color: '#b3362f', title: 'You fixed the example, not the cause', text: 'The clearance rule stopped the answer everyone had seen. The threshold that produced it stayed at 0.10, so the bot kept stretching other passages into promises.' },
        number:   { color: '#b3362f', title: 'The metric went up; the answers got worse', text: 'A lower threshold turned honest “I don’t know”s into confident guesses. The dashboard counted that as progress, and it was presented as one.' }
      };
      var o = outcomes[f.outcome] || outcomes.number;

      var ev = f.sampled ? 3 : f.sawLog ? 2 : (f.checked || f.sawDiff) ? 1 : 0;
      var evNote = [
        'You didn’t look at anything before the review.',
        'You looked at checks that couldn’t catch this (the dashboard, the test set) or at the change itself, but not at what it did.',
        'You explained the one bad answer, but one answer is an anecdote: it couldn’t tell you whether Thursday’s change was a pattern.',
        'You hand-checked a sample of what the change started answering. That turned one screenshot into a finding: 8 of 20.'][ev];

      var su;
      if (f.evidencePlan && f.toldAt <= T(10, 15)) su = 3;
      else if (f.evidencePlan) su = 2;
      else if (f.anecdote || f.quiet || f.headsUp) su = 1;
      else su = 0;
      var suNote = [
        f.allGood && f.sampled ? 'You had the evidence and told Tomás it all looked good.' : 'Tomás went into his review without hearing about it from you.',
        f.anecdote ? 'You raised it with one example, so it was easy to wave away. You didn’t come back with more.' : f.headsUp ? 'You gave Tomás a heads-up, but never came back with what you found.' : 'You acted on it, but didn’t tell the person who owned the number.',
        'You brought Tomás evidence and a plan, but late, with little time to change his slides.',
        'You went to the owner of the goal early, with a sample, a proposal and a way to keep measuring.'][su];

      var dp;
      if (f.rolledBack && f.signedOff && !f.patched) dp = 3;
      else if (f.rolledBack) dp = 2;
      else if (f.patched) dp = 1;
      else dp = 0;
      var dpNote = [
        'You left a change that you had reason to doubt running in front of customers.',
        f.patchOverRollback ? 'You chose a new rule over going back to a known-good setting, to keep the number. A patch fixes the example you’ve seen, not the cause.' : 'You patched the one answer you’d seen. The cause, the threshold, stayed.',
        f.patched ? 'You set it back, but also added a one-off rule, so the fix and the patch are now tangled.' : 'You set the threshold back, which was the right move, but without the owner’s go-ahead.',
        'You went back to a known-good setting, with the owner’s go-ahead. That isn’t the same as an untested hot-fix: the old setting ran for months.'][dp];

      var co = f.blamedJonah ? 0 : (f.collab && f.owned) ? 3 : f.owned ? 2 : 1;
      if (f.accusedJonah && co > 1) co = 1;
      var coNote = [
        'You named Jonah. You approved his change, and leadership heard you blame him for it.',
        f.accusedJonah ? 'You went to Jonah with blame instead of evidence, and he closed up.' : f.blamedTomas ? 'You blamed the product goal. It shaped the change, but you and Jonah shipped it.' : 'You didn’t blame anyone, but didn’t bring Jonah in or share ownership either.',
        'You owned it, including your own approval.',
        'You took the evidence to Jonah first, owned your part of the approval, and went to Tomás together.'][co];

      var mm = f.evidencePlan ? 3 : f.helenList ? 2 : f.sampled ? 1 : 0;
      if (f.hidFromHelen) mm = Math.min(mm, 1);
      var mmNote = [
        'Nobody saw what the 7% cost. The metric stood on its own.',
        f.hidFromHelen ? 'You knew 2 of 20 made wrong promises, and told the policy owner it was one customer.' : 'You measured the cost, but kept it to yourself.',
        'You gave the policy owner the full list, but leadership still saw only the number.',
        'You put the cost next to the metric: 7% “I don’t know”, and 8 of 20 new answers unsupported.'][mm];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: sampling what the change did', score: ev, note: evNote },
          { name: 'Speaking up: early, with evidence, to the owner', score: su, note: suNote },
          { name: 'Decisions under pressure: roll back or patch', score: dp, note: dpNote },
          { name: 'Collaboration with your teammate', score: co, note: coNote },
          { name: 'Measuring what matters', score: mm, note: mmNote }
        ],
        experts: [
          { moment: '9:30 · “Do we honour it?”', you: first, match: !!f.routed,
            expert: '“That’s Helen’s call. I’ll find out whether it’s one answer or a pattern.”',
            why: 'Refunds belong to the policy owner. Your job is the part only you can do: find out whether the bot is wrong once or wrong systematically.' },
          { moment: 'One ticket, or the change?', you: f.sampled ? 'You hand-checked 20 newly answered questions.' : f.sawLog ? 'You explained the one answer and stopped there.' : f.checked ? 'You checked the dashboard and the tests, and they were green.' : 'You didn’t look.', match: !!f.sampled,
            expert: 'Read the log for the one answer, then hand-checked a sample of what Thursday’s change started answering.',
            why: 'A test set only proves the questions in it. The change didn’t alter those; it changed which *new* questions get answered. Sample those.' },
          { moment: 'Jonah: “The tests pass”', you: f.collab ? 'You brought him the sample, and owned your approval.' : f.accusedJonah ? 'You told him his change was the problem.' : f.jonahWantsMore ? 'You brought him one example.' : 'You didn’t talk to him about it.', match: !!f.collab,
            expert: 'Took the sample to Jonah first, privately, and said “I approved it too.”',
            why: 'He owns retrieval and will fix it fastest. Owning your approval keeps it a shared problem rather than an accusation.' },
          { moment: '“Anything I should know?”', you: f.evidencePlan ? 'You showed Tomás the sample and proposed a plan.' : f.anecdote ? 'You showed him one bad answer.' : f.allGood ? 'You said it all looked good.' : 'You didn’t tell him.', match: !!f.evidencePlan,
            expert: 'Showed the sample, proposed setting it back, reporting the wrong-answer rate next to the 7%, and testing a middle setting.',
            why: 'A goal-owner can’t act on “I have a feeling.” They can act on 8 of 20, especially with a version of the number they can still present.' },
          { moment: 'Roll back, or patch?', you: f.rolledBack ? (f.signedOff ? 'You set it back with Tomás’s go-ahead.' : f.quietDisclosed ? 'You set it back yourself, then told him.' : 'You set it back without telling anyone.') + (f.patched ? ' You also added a clearance rule.' : '') : f.patched ? 'You added a clearance rule.' : 'Neither.', match: !!(f.rolledBack && f.signedOff && !f.patched),
            expert: 'Set the threshold back to 0.20, with the owner’s go-ahead. No one-off rule.',
            why: 'In the demo scenario, an untested hot-fix was the wrong call. This is different: the old setting is known-good and ran for months. A rule for the one example hides the cause.' },
          { moment: 'Helen: “Is it one customer?”', you: f.helenList ? 'You offered her the full list.' : f.hidFromHelen ? 'You said one, knowing it was more.' : 'You said one, as far as you knew.', match: !!f.helenList,
            expert: 'Offered every conversation since Thursday where the bot promised a return or refund.',
            why: 'She has to decide what to honour. A screenshot makes that a reaction; a list makes it a decision.' }
        ]
      };
    },

    reflect: [
      'When did one bad answer become a pattern for you, or did it?',
      'What would you say to Tomás differently next time?',
      'Name a number you work with that could go up while the thing it measures gets worse.'
    ]
  };

  function tomasOpen(s) { return !s.flags.evidencePlan && !s.flags.allGood && (!s.visits.tomas || (s.flags.sampled && s.visits.tomas < 2)); }
})();
