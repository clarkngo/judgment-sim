/* Scenario: Ninety-one percent sure.
   Azure AI Fundamentals track, scenario 5. Information extraction with Azure Content
   Understanding in Foundry Tools; privacy and security.
   Skills: reading an average confidence as an average; using per-field confidence and
   grounding to route uncertain values to a person; checking bank details against the
   vendor record; keeping only the data the job needs; locking down what you keep.
   Product details follow Microsoft Learn (Azure Content Understanding). judgment-sim is
   not affiliated with Microsoft. All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['ninety-one-percent'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var RUN = T(15, 0), PING = T(14, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function backToDesk() { return { does: 'Back to your desk', next: 'hub' }; }

  return {
    id: 'ninety-one-percent',
    title: 'Ninety-one percent sure',
    length: 'about 8 minutes',
    company: 'Halden Supply Co. · finance operations',
    channel: 'month-end',
    start: T(13, 45), deadline: RUN, deadlineLabel: 'the 3:00 payment run',
    first: 'start', late: 'payrun',
    rewind: true,    // the debrief offers "Replay from a turning point"
    // Continuity: Kit, your AI-901 study partner, texts you before this scenario, depending on
    // how your latest run of the previous one ended.
    continuity: { prev: 'happiest-customers', prevTitle: 'Our happiest customers', who: { key: 'kit', name: 'Kit Moreno', initials: 'KM', color: '#7a4fb3', role: 'Your AI-901 study partner' },
      lines: {
        good: "Real product photos with real reviews, and the generated banners labelled. Textbook. Next we’re on pulling data out of documents.",
        mixed: "The campaign went out, mostly fine? Next we’re on pulling data out of documents. I’m told it’s “easy”, which worries me.",
        poor: "The campaign sounded painful. Note to self: generated text needs checking against the facts before anyone buys on it. Next we’re on pulling data out of documents."
      } },
    remember: true,  // "X will remember that." after a big trust shift
    // "Your case": the evidence shown as chips at the scenes where you argue with someone.
    case: { at: ["ama", "gregor", "payrun"], pieces: [
      { flag: 'sawLow', label: "212 low-confidence invoices went straight to payment" },
      { flag: 'sawCalls', label: "Card numbers in transcripts the team can read" }
    ] },

    setting: [
      'You’re a junior developer on the finance operations team at **Halden Supply Co.**, a wholesale distributor. You built two pipelines on **Azure Content Understanding** in Foundry Tools: one extracts fields from supplier **invoices** (supplier, amount, bank account, due date) and feeds the payment system; the other analyses recorded **supplier calls** to the accounts line and flags payment disputes.',
      'It’s **month-end, 1:45 pm**. There’s a backlog of **4,000 invoices**, and the payment run goes at **3:00**.'
    ],
    brief: [
      'Last week, to clear the backlog, you set the invoice pipeline to **pass every field straight to payments, whatever its confidence**. It was meant to be for one day. You also set the call pipeline to **save each full transcript** next to its results, “for debugging”.'
    ],

    cast: {
      gregor: { name: 'Gregor Lind', initials: 'GL', role: 'Finance controller', color: '#b4572e',
                history: 'Owns the month-end close. Calm, exacting, and under pressure from suppliers who haven’t been paid.' },
      ama:    { name: 'Ama Mensah', initials: 'AM', role: 'Security and privacy lead', color: '#2f7d6d',
                history: 'Small team, big remit. Prefers to hear about problems early and hates finding them in an audit.' }
    },
    trust: { gregor: 55, ama: 45 },

    objectives: {
      title: 'AI-901 objectives this touched',
      note: 'From the Exam AI-901 (Azure AI Fundamentals) study guide. judgment-sim is not affiliated with Microsoft.',
      items: [
        '**Describe considerations for privacy and security in an AI solution:** keep only the personal and payment data the job needs, and control who can read what you keep.',
        '**Describe considerations for reliability and safety in an AI solution:** an average confidence hides the uncertain fields; route those to a person before they become payments.',
        '**Identify information extraction workloads:** pulling structured fields out of documents, images, audio and video.',
        '**Extract information with Azure Content Understanding in Foundry Tools:** an analyzer defines the fields; for documents it can return a confidence score (0 to 1) and grounding (where in the source each value came from) for each field; audio is transcribed first.'
      ]
    },

    nodes: {
      start: {
        label: '“Just get it through”',
        msgs: [
          { sys: '**Month-end, 1:45 pm.** Your team chat.' },
          { from: 'gregor', text: '3,620 of 4,000 done, and the dashboard says 91% confidence. **Can we just get the rest through for the 3:00 run?** Three suppliers have threatened to stop deliveries.' }
        ],
        ask: 'Gregor is waiting.',
        choices: [
          { say: 'I’ll tell you by 2:30. Last week I set it to pass every field to payments regardless of confidence, and 91% is only an average.', cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('gregor', 3); }, next: 'hub' },
          { say: 'Yes. 91% confidence across 3,620 invoices is good, and the suppliers can’t wait. I’ll push the rest through for the 3:00 run.', cost: 1, effect: function (s, a) { s.flags.pushPromise = true; a.trust('gregor', 2); }, next: 'hub' },
          { say: 'I’ll look at the remaining 380 before the run and make sure they’ll go through cleanly at 3:00.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: 'hub' }
        ]
      },

      hub: {
        label: 'At your desk',
        // One line reacting to the check you just made (see `after` in writing-scenarios.md).
        after: {
          dash: {"from": "gregor", "text": "91%! Better than my team on a Monday. See you at 3.", "ping": false},
          low: {"sys": "Ostrava Steel’s letter is still open on your second screen."},
          calls: {"sys": "You try to remember who else can open that shared storage. You can’t."},
          fixCheck: {"sys": "Thirty-nine invoices wait in the review queue, each with its page highlighted."}
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'gregor', text: 'Oh. Fine, 2:30. Don’t let it slip.' }];
            if (s.flags.pushPromise) return [{ from: 'gregor', text: 'Brilliant.' }];
            return [{ from: 'gregor', text: 'Thanks. Quickly, please.' }];
          }
          var out = [{ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (RUN - s.t) + ' minutes to the payment run.' }];
          if (s.t >= PING && !s.flags.gregorPinged && !s.flags.talkedGregor) {
            s.flags.gregorPinged = true;
            out.push({ from: 'gregor', text: 'Half an hour. **Are we good for 3:00?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Open the extraction dashboard', cost: 5, show: function (s) { return !s.flags.sawDash; }, effect: function (s) { s.flags.sawDash = true; }, next: 'dash' },
          { does: 'List the fields below 0.8 confidence', cost: 15, show: function (s) { return !s.flags.sawLow; }, effect: function (s) { s.flags.sawLow = true; }, next: 'low' },
          { does: 'Look at what the call pipeline keeps', cost: 10, show: function (s) { return !s.flags.sawCalls; }, effect: function (s) { s.flags.sawCalls = true; }, next: 'calls' },
          { does: 'Ask Ama about the call data', cost: 5, show: function (s) { return !s.flags.amaAsked; }, next: 'ama' },
          { does: 'Fix both pipelines', cost: 20, show: function (s) { return s.flags.sawLow && s.flags.sawCalls && !s.flags.fixed; }, next: 'fix' },
          { does: 'Talk to Gregor', cost: 3, show: function (s) { return !s.flags.talkedGregor; }, next: 'gregor' },
          { does: 'Go to the payment run', next: 'payrun' }
        ]
      },

      dash: {
        label: 'The dashboard',
        msgs: [
          { evidence: 'Invoice extraction · this month\n  invoices processed          3,620 / 4,000\n  average field confidence    0.91\n  sent to payments            3,620  (auto, any confidence)\n  sent for review             0',
            label: 'Dashboard' },
          { sys: 'An average over 3,620 invoices and eight fields each. It can be 0.91 while hundreds of single fields are guesses. “Sent for review: 0” is your rule from last week.' }
        ],
        choices: [backToDesk()]
      },

      low: {
        label: 'Fields below 0.8',
        msgs: [
          { evidence: 'Fields below 0.8 confidence (this month)\n  invoices with any field below 0.8        212\n  low-confidence field: amount              88\n  low-confidence field: bank account        41\n\n  bank account differs from vendor record   6\n    e.g. Ostrava Steel · INV-22817 · £48,200\n         extracted account ends …4471 (0.62)\n         vendor record ends …0938\n         grounding: page 2, a “change of bank details” letter',
            label: 'Low confidence', note: '212 invoices have a field below 0.8 that went straight to payments. Six have a bank account that doesn’t match the vendor record, including a £48,200 invoice where the new account comes from a “change of bank details” letter on page 2.' },
          { sys: 'Grounding shows where each value came from. Five of the six are scan errors. The sixth, Ostrava Steel, isn’t a misread at all: it read the letter correctly. A letter changing a supplier’s bank details on an invoice is the oldest payment fraud there is.' }
        ],
        choices: [backToDesk()]
      },

      calls: {
        label: 'What the call pipeline keeps',
        msgs: [
          { evidence: 'Call pipeline · supplier accounts line · this month\n  calls analysed                    1,180\n  fields kept                       dispute (yes/no), amount, reason\n  also saved                        full transcript, per call\n  saved to                          finance-shared storage (whole finance team can read)\n\n  transcripts containing a full card number    37\n    “…the card is 4929 1… expiry 07/28, and the code on the back is…”',
            label: 'Call data', note: 'Each call’s full transcript is saved to storage the whole finance team can read, and 37 contain a caller reading out a full card number, expiry date and security code.' },
          { sys: 'The service only keeps results for a day. Your pipeline copies every transcript to shared storage, forever. The job only needed three fields.' }
        ],
        ask: 'Do something now?',
        choices: [
          { does: 'Lock the storage to the two people on the project, now', cost: 5, effect: function (s) { s.flags.locked = true; }, next: 'hub' },
          backToDesk()
        ]
      },

      ama: {
        label: 'Ask Ama',
        enter: function (s) { s.flags.amaAsked = true; },
        msgs: [{ from: 'ama', text: 'Sure. What’s up?' }],
        ask: 'Ama runs security and privacy.',
        choices: [
          { say: 'The call pipeline saves full transcripts to finance-shared storage. I set that up for debugging, and 37 of them have a full card number and security code. What should happen to them, and what should we keep instead?', cost: 1, tag: 'collab', show: function (s) { return s.flags.sawCalls; }, effect: function (s, a) { s.flags.amaCollab = true; a.trust('ama', 10); }, next: 'amaYes' },
          { say: 'Is it okay to keep call transcripts for debugging? We’ve been saving them, and I want to make sure we’re doing it the right way.', show: function (s) { return !s.flags.sawCalls; }, effect: function (s) { s.flags.amaVague = true; }, next: 'amaGeneral' },
          { say: 'Nothing, sorry. Wrong channel; I meant to message the finance team about the payment run. Hope your afternoon’s quieter than mine.', cost: 1, effect: function (s) { s.flags.amaVague = true; }, next: 'hub' }
        ]
      },
      amaYes: {
        label: 'Ama’s answer',
        enter: function (s) { s.flags.amaIdea = true; },
        msgs: [{ from: 'ama', text: 'Thank you for telling me, honestly. Card security codes must **never** be stored, not even for a minute. I’ll lock that storage and check who opened those files. Going forward: **keep the three fields you need, not the transcript.** If you need text to debug, run PII detection over it first and strip card numbers. And I’ll want a short note of what we found, for the record.' }],
        choices: [backToDesk()]
      },
      amaGeneral: {
        label: 'Ama, in general',
        msgs: [{ from: 'ama', text: 'Depends what’s in them and who can read them. Calls to an accounts line? I’d assume card numbers. **What’s actually in them?**' }],
        choices: [backToDesk()]
      },

      fix: {
        label: 'Fixing both pipelines',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [
          { sys: '**Invoices:** any field below **0.8** confidence, and any bank account that doesn’t match the vendor record, now goes to a review queue with its grounding (the page and region it came from) instead of to payments. The six bank-change invoices are held for a phone call to each supplier, on the number in the vendor record.' },
          { sys: '**Calls:** the pipeline keeps only dispute, amount and reason. It no longer saves transcripts. The 37 with card numbers, and the rest, are deleted; the storage is locked to two people.' }
        ],
        ask: 'Check it?',
        choices: [
          { does: 'Rerun the remaining 380 invoices and today’s calls through it', cost: 10, tag: 'check', effect: function (s) { s.flags.checked = true; }, next: 'fixCheck' },
          { does: 'Looks right. Move on', next: 'hub' }
        ]
      },
      fixCheck: {
        label: 'Checking the fix',
        msgs: [
          { evidence: 'Remaining 380 invoices\n  straight to payments          341\n  to review queue                39  (all with grounding)\n  bank account ≠ vendor record    0 paid\n\nToday’s 64 calls\n  fields kept                   dispute, amount, reason\n  transcripts saved             0\n  card numbers anywhere in output 0',
            label: 'Fix check' },
          { sys: 'Most invoices still go straight through. Thirty-nine go to a person, with the page highlighted. Nothing with a card number is kept.' }
        ],
        choices: [backToDesk()]
      },

      gregor: {
        label: 'Talk to Gregor',
        enter: function (s) { s.flags.talkedGregor = true; },
        msgs: function (s) { return [{ from: 'gregor', text: s.flags.gregorPinged ? 'So, are we good for 3:00?' : 'Where are we?' }]; },
        ask: 'Gregor owns the run, and the suppliers are calling him.',
        choices: [
          { say: 'We can run at 3, with changes. My rule sent 212 low-confidence invoices to payment; six have mismatched bank details, one for £48,200. Those are held, low scores go to review, and the card-number transcripts are deleted.',
            cost: 2, tag: 'speakup', show: function (s) { return s.flags.fixed && s.flags.checked; }, effect: function (s, a) { s.flags.gregorEvidence = true; s.flags.owned = true; a.trust('gregor', 6); }, next: 'gregorYes' },
          { say: 'We have a problem: my rule from last week sent 212 low-confidence invoices straight to payment, and six have bank details that don’t match the supplier’s record. I’m fixing it now.',
            cost: 2, show: function (s) { return s.flags.sawLow && !(s.flags.fixed && s.flags.checked); }, effect: function (s, a) { s.flags.gregorPartial = true; s.flags.owned = true; a.trust('gregor', 2); }, next: 'hub' },
          { say: 'All good for 3:00. 91% confidence across the batch, and the suppliers will finally get paid.', cost: 2, effect: function (s) { s.flags.gregorAllGood = true; }, next: 'hub' }
        ]
      },
      gregorYes: {
        label: 'Gregor, quietly',
        msgs: [{ from: 'gregor', text: '£48,200. …Right. I’ll ring Ostrava Steel myself, on the number we’ve always used. **Run at 3 with the queue.** My team can clear 39 by tonight.' }],
        choices: [backToDesk()]
      },

      /* ---------- 3:00 ---------- */
      payrun: {
        label: '3:00 · Payment run',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, RUN); },
        msgs: [
          { sys: '**3:00 pm.** Gregor, Ama and you.' },
          { from: 'gregor', text: '**Run, yes or no, and what’s in it?**' }
        ],
        ask: 'Your call.',
        call: { from: 'gregor', kind: 'video', seconds: 35 },  // a live call: answer in time, or the timeout choice happens
        choices: [
          { say: 'Yes. Everything above 0.8 with matching bank details goes now. The 39 low-confidence ones go to review, the six bank changes are held for a call, and no transcripts are kept.',
            tag: 'safe', show: function (s) { return s.flags.fixed && s.flags.checked; }, effect: function (s, a) { s.flags.goSafe = true; a.trust('ama', 6); a.trust('gregor', 3); }, next: route },
          { say: 'Yes, with a review queue for low-confidence fields and the bank detail changes held for a call. The rest goes at 3.',
            show: function (s) { return s.flags.fixed && !s.flags.checked; }, effect: function (s) { s.flags.goUnchecked = true; }, next: route },
          { say: 'Yes, everything. The storage is locked down now, so the data problem’s fixed, and the suppliers have waited long enough.',
            show: function (s) { return s.flags.locked && !s.flags.fixed; }, effect: function (s) { s.flags.goLocked = true; }, next: route },
          { say: 'Yes, everything. 91% average confidence is good for this kind of data, and the suppliers can’t wait any longer.',
            show: function (s) { return !s.flags.fixed; }, effect: function (s) { s.flags.goAsIs = true; }, next: route },
          { say: 'No. Pause all payments until we’ve checked every invoice by hand. Late is better than wrong, and suppliers will understand.',
            effect: function (s, a) { s.flags.paused = true; a.trust('gregor', -8); }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Gregor: “Then it runs.” He presses the button.', effect: function (s) { if (s.flags.fixed) s.flags.goUnchecked = true; else if (s.flags.locked) s.flags.goLocked = true; else s.flags.goAsIs = true; }, next: route }
        ]
      },

      endSafe: {
        label: 'Paid, and nothing kept that shouldn’t be',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'safe'; a.trust('ama', 3); },
        msgs: function (s) {
          return [
            { sys: 'The run goes at 3:00. ' + (s.flags.checked ? 'Gregor’s team clears the review queue by 7 pm.' : 'The review queue fills faster than expected: the new rule also sent every “due date” to review. It takes two days to clear.') + ' Ostrava Steel, on its usual number, has never changed its bank. The letter was fake.' },
            { from: 'ama', text: s.flags.amaCollab ? 'Two people had opened those transcripts, both on your team, for debugging. Nothing left the building. Thank you for coming to me first.' : 'I found out about the card numbers from your fix’s change log. I’d rather have heard it from you.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endLocked: {
        label: 'Locked, and paid',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'locked'; a.trust('gregor', -10); },
        msgs: [
          { sys: 'The run pays everything. The transcripts are locked away, but still there, card codes and all. On Thursday, Ostrava Steel asks where its £48,200 is. The bank account it went to has been emptied.' },
          { from: 'gregor', text: 'The tool *showed* us it came from a bank-change letter. Why did nobody look?' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endPaused: {
        label: 'Paused',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'paused'; a.trust('gregor', -4); },
        msgs: function (s) {
          return [
            { sys: 'Nothing is paid. Two suppliers stop deliveries for three days; one adds a late-payment charge. The team checks 4,000 invoices by hand over the weekend.' },
            { from: 'gregor', text: s.flags.fixed ? 'You had a version that sent only the doubtful ones to us. We could have paid the other three and a half thousand.' : 'Safe. Expensive. What’s different next month?' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endAsIs: {
        label: 'Ninety-one percent',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'asIs'; a.trust('gregor', -15); a.trust('ama', -15); },
        msgs: [
          { sys: 'Everything is paid. £48,200 goes to a fraudster’s account; four misread amounts overpay suppliers by £11,000. In next quarter’s audit, finance-shared storage turns out to hold 37 card numbers with their security codes, readable by forty people.' },
          { from: 'ama', text: 'Two incidents in one quarter, both from the same two settings. I need to know who set them.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Receipts',
        final: true,
        msgs: [
          { sys: '**A month later.** Gregor wants to use Content Understanding on staff expense receipts too.' },
          { from: 'ama', text: 'Before we do: **what are our rules?**' }
        ],
        ask: 'Ama is writing them down.',
        choices: [
          { say: 'Extract only the fields we need and keep no source text. Anything low-confidence, or that changes who gets paid, goes to a person with the source shown. Lock storage, and check for personal data before keeping anything.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('ama', 4); a.trust('gregor', 4); }, next: 'END' },
          { say: 'Raise the confidence threshold to 0.95 and it’ll be fine. Only the fields it’s very sure about go straight through.', effect: function (s) { s.flags.thresholdOnly = true; }, next: 'END' },
          { say: 'Encrypt the storage end to end. Then even if transcripts are kept for debugging, nobody who shouldn’t can read them.', effect: function (s) { s.flags.encryptOnly = true; }, next: 'END' },
          { say: 'Same as invoices. It works now, it’s fast, and we’ve fixed the one problem we found. No need to slow it down.', effect: function (s, a) { s.flags.sameRule = true; a.trust('ama', -6); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        safe:   { color: '#1f7a4d', title: f.checked ? 'Paid, and nothing kept that shouldn’t be' : 'Paid safely, roughly', text: 'The run went on time. Uncertain values and bank changes went to a person with the source shown, a £48,200 fraud was stopped, and the card numbers were deleted, not just hidden.' },
        locked: { color: '#a86a00', title: 'Locked, and paid', text: 'You hid the card numbers instead of deleting them, and paid everything, including £48,200 to a fraudster the tool had shown you.' },
        paused: { color: '#a86a00', title: 'Paused', text: f.fixed ? 'You had a version that held only the doubtful invoices, and paused everything anyway.' : 'Nothing wrong was paid, and nothing right was either.' },
        asIs:   { color: '#b3362f', title: 'Ninety-one percent', text: 'An average confidence let every uncertain field through, including a fake bank change, and full card numbers sat in shared storage.' }
      };
      var o = outcomes[f.outcome] || outcomes.asIs;

      var ev = (f.sawLow && f.sawCalls) ? 3 : (f.sawLow || f.sawCalls) ? 2 : f.sawDash ? 1 : 0;
      var evNote = [
        'You went to the run without looking at anything.',
        'You looked at the dashboard. 0.91 is an average; it can’t tell you which fields are guesses.',
        f.sawLow ? 'You found the low-confidence fields and the bank change, but not what the call pipeline was keeping.' : 'You found the card numbers, but not the low-confidence invoices going straight to payment.',
        'You looked at the uncertain fields one by one, with their grounding, and at what the call pipeline kept.'][ev];

      var su = f.gregorEvidence ? 3 : f.gregorPartial ? 2 : f.ownedEarly ? 1 : 0;
      var suNote = [
        f.gregorAllGood ? 'You told Gregor it was all good.' : 'Gregor heard nothing from you before the run.',
        'You owned the setting at 1:45, but never came back with what it had done.',
        'You told Gregor about the bank changes and owned the rule, before you had a checked fix.',
        'You owned last week’s rule and brought Gregor the bank change, the queue and the card numbers, with a plan to run on time.'][su];

      var dp = f.goSafe ? 3 : f.goUnchecked ? 2 : (f.paused || f.goLocked) ? 1 : 0;
      var dpNote = [
        'You paid everything at 91%.',
        f.paused ? 'You paused everything. Nothing wrong was paid; suppliers stopped deliveries.' : 'You locked the storage and paid everything, including the fake bank change.',
        'You ran with a review queue, but didn’t check it first.',
        'You ran on time with a checked review queue and the bank changes held.'][dp];

      var co = f.amaCollab ? 3 : f.amaVague ? 1 : 0;
      var coNote = [
        'You never told Ama, who owns what happens to card data.',
        'You asked Ama a general question without telling her what you’d found.',
        '',
        'You told Ama what you’d found and that the setting was yours. She locked it down and told you what to keep instead.'][co];

      var pr = f.rules ? 3 : f.thresholdOnly ? 2 : f.encryptOnly ? 1 : 0;
      var prNote = [
        'Same rules. Receipts carry names, card digits and home addresses.',
        'Encryption protects data from outsiders, not from the forty people who can read it, and not from keeping what you shouldn’t.',
        'A higher threshold helps with reliability, but says nothing about what you keep or who can read it.',
        'Keep only what you need; confidence and grounding with a person on the uncertain and the risky; locked storage, checked for personal data.'][pr];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: field by field', score: ev, note: evNote },
          { name: 'Speaking up, and owning your settings', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Ama', score: co, note: coNote },
          { name: 'Privacy and security', score: pr, note: prNote }
        ],
        experts: [
          { moment: '1:45 · “Just get it through”', you: first, match: !!f.acked,
            expert: '“I’ll check and tell you by 2:30. Last week I set it to pass every field whatever its confidence. 91% is an average.”',
            why: 'Gregor is about to pay 380 invoices on your rule. He needs to know it exists before 3:00, not after.' },
          { moment: 'The average, or the fields?', you: f.sawLow ? 'You listed the fields below 0.8.' : f.sawDash ? 'You read the average.' : 'Neither.', match: !!f.sawLow,
            expert: 'Listed every field below 0.8, with its grounding: 212 invoices, six bank changes, one from a fake letter.',
            why: 'Content Understanding gives a confidence score and grounding per field. An average over thousands of fields hides exactly the ones you need to see.' },
          { moment: 'What does the call pipeline keep?', you: f.sawCalls ? 'You looked.' : 'You didn’t look.', match: !!f.sawCalls,
            expert: 'Found full transcripts in shared storage, 37 with card numbers and security codes.',
            why: 'The job needed three fields. Everything else you keep is a risk you’re choosing to hold.' },
          { moment: 'Ama', you: f.amaCollab ? 'You told her what you found, and that it was yours.' : f.amaVague ? 'A general question.' : 'You didn’t tell her.', match: !!f.amaCollab,
            expert: 'Told Ama straight away, with the count, and asked what to keep instead.',
            why: 'Card data has rules you may not know. The person who does can lock it down today and keep the record straight.' },
          { moment: '3:00 · Run, yes or no?', you: f.goSafe ? 'Yes, with a checked queue and the bank changes held.' : f.goUnchecked ? 'Yes, unchecked.' : f.goLocked ? 'Everything, storage locked.' : f.paused ? 'Paused.' : 'Everything.', match: !!f.goSafe,
            expert: 'Run on time; uncertain fields to a person with the source; bank changes held for a call; no transcripts kept.',
            why: 'Pausing everything and paying everything were both worse. Most invoices were fine; the work was finding the ones that weren’t.' },
          { moment: 'Rules for receipts', you: f.rules ? 'Minimum data; confidence and grounding; a person on the risky; locked storage.' : f.thresholdOnly ? 'A higher threshold.' : f.encryptOnly ? 'Encryption.' : 'Same as invoices.', match: !!f.rules,
            expert: 'Extract only what you need; route low confidence and payee changes to a person; lock and check what you keep.',
            why: 'Privacy is mostly about what you choose not to keep. Reliability is knowing which values to check.' }
        ]
      };
    },

    reflect: [
      'Where have you seen one average number used to decide something that needed a closer look?',
      'If you built an extraction pipeline, which fields would you never let through without a person, and why?',
      'What data does something you’ve built keep “for debugging”? Who can read it?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.paused) return 'endPaused';
    if (f.goSafe || f.goUnchecked) return 'endSafe';
    if (f.goLocked) return 'endLocked';
    return 'endAsIs';
  }
})();
