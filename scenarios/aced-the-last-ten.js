/* Scenario: It aced the last ten.
   First week with AI track, scenario 2 (Long & Magerko: What can AI do?).
   Trust it task by task: a chat assistant that summarises meeting notes perfectly is not thereby
   good at adding up a long pasted timesheet. Good at one job says little about the next.
   Skills: checking a sample by hand; noticing what the tool actually received; reading what the
   tool says it's good at; owning that you stopped checking; bringing in the person who owns
   payroll; giving your manager corrected totals, not just a doubt.
   For people with no technical background. All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['aced-the-last-ten'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(11, 37), MATE_AT = T(11, 15), PING = T(11, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'nia' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'aced-the-last-ten',
    title: 'It aced the last ten',
    length: 'about 10 minutes',
    company: 'Redwater Plumbing Supply · Office',
    channel: 'office-team',
    start: T(11, 0), deadline: CALL, deadlineLabel: 'Frank’s 11:37 call',
    first: 'start', late: 'decide',
    rewind: true,
    expert: 'colleague',
    remember: true,
    further: { text: 'Why so many beginner AI courses teach the tool and not how it works:', label: 'Every AI company teaches AI. Few teach beginners how it works.', href: 'https://clarkngo.github.io/thought-engine/posts/2026-12-28-few-teach-how-it-works/' },
    continuity: { prev: 'it-sounded-so-sure', prevTitle: 'It sounded so sure',
      who: { key: 'pat', home: 'it-sounded-so-sure', name: 'Pat Osei', initials: 'PO', color: '#2f7d6d', role: 'Compliance lead at Larkspur Dental' },
      cold: { below: 40, text: 'You think about messaging Pat to say you’ve started somewhere new. You don’t.' },
      lines: {
        good: 'Heard you’ve started somewhere new. We still use the assistant for wording, and check every fact. Good luck, and remember: being right once doesn’t make it right next time.',
        mixed: 'Heard you’ve started somewhere new. The notice took another week, but it was right. Come to the person who owns the rule first.',
        poor: 'Heard you’ve started somewhere new. We’re still answering the dental board. Please check the source, not the tool.'
      } },
    case: { at: ['hollis', 'decide'], pieces: [
      { flag: 'sawHand', label: 'By hand, Marco has 14 hours of overtime, not 6' },
      { flag: 'sawPaste', label: 'It lists 31 of 42 staff: the paste was cut short' },
      { flag: 'sawHelp', label: 'Its own help page: not reliable at long arithmetic' }
    ] },

    setting: [
      'You’re the office administrator at **Redwater Plumbing Supply** (fictional), a family-run wholesaler with 42 staff. No technical background. Two months ago you started using a **chat assistant** for office work.',
      'It’s **Friday, 11:00 am**. **Payroll closes at noon.** Frank, the owner, will call at **11:37** to approve this fortnight’s overtime totals, which the assistant worked out this morning from the timesheet you pasted in.'
    ],
    brief: [
      'The assistant has summarised every team meeting for weeks without a single mistake, so **two weeks ago you stopped checking its work**. Last week you told your manager, **“It does the timesheets now. Saves me an hour.”**'
    ],

    cast: {
      hollis: { name: 'Hollis Grant', initials: 'HG', role: 'Operations manager (your manager)', color: '#b4572e',
                history: 'Hates paperwork, loved hearing the assistant saves you an hour. Wants payroll done on time.' },
      nia:    { name: 'Nia Patel', initials: 'NP', role: 'Bookkeeper (part-time, owns payroll)', color: '#2f7d6d',
                history: 'Runs payroll from home two days a week. Checks everything twice, and has never used a chat assistant.' },
      frank:  { name: 'Frank Doyle', initials: 'FD', role: 'Owner (by phone)', color: '#6b4fb3', hidden: true,
                history: 'Started the business forty years ago. Knows most of the warehouse staff by name.' }
    },
    trust: { hollis: 55, nia: 45 },

    objectives: {
      title: 'How it works, in plain words',
      note: 'The ideas behind this scenario, for someone with no technical background. Simplified, and true of most chat assistants.',
      items: [
        '**Good at one job says little about the next.** A chat assistant is very good at language: summarising, rewording, drafting. Adding up long columns of numbers is a different job, and it can get it wrong while sounding just as sure.',
        '**It writes numbers the way it writes words.** Unless it uses a calculator feature, it produces a total that looks likely, not one it worked out step by step. Short sums are usually right; long tables often aren’t.',
        '**It can only use what it received.** A very long paste can be cut off without warning, and it will answer about what it got, not what you meant to send.',
        '**Trust it task by task.** For each new kind of job, check a sample by hand before you stop checking. For money, use a spreadsheet or the payroll system, and let the assistant help with the wording around it.'
      ]
    },

    nodes: {
      start: {
        label: '“Totals ready?”',
        msgs: [
          { sys: '**Friday, 11:00 am.** The office above the warehouse.' },
          { evidence: 'Assistant · Overtime this fortnight (from your pasted timesheet)\n  31 staff with overtime listed\n  Marco Silva        6.0 h\n  Dee Russo          4.5 h\n  …\n  Total overtime   118.5 h     “All totals calculated accurately.”',
            label: 'The totals', note: 'The assistant’s overtime summary lists 31 staff, a total of 118.5 hours, and says the totals are accurate.' },
          { from: 'hollis', text: 'Morning. Frank calls at 11:37 to approve overtime, then it goes to Nia for payroll. **Totals are done, yeah?**' }
        ],
        ask: 'Hollis is waiting.',
        choices: [
          { say: 'Nearly. It’s never done overtime before, so I want to check a few by hand. Honestly, I stopped checking its work two weeks ago.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('hollis', -2); }, next: toHub },
          { say: 'Done. It’s summarised every meeting for weeks without a single mistake, and the list looks right to me. I’ll send them to Nia straight after Frank’s call.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('hollis', 3); }, next: toHub },
          { say: 'Just finishing up. I’m giving the list one more read-through against last fortnight’s so nothing jumps out, then they’re yours before Frank calls.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          askBot: { from: 'hollis', text: 'There you go. Accurate.', ping: false },
          hand: { sys: 'Fourteen hours. It said six.' },
          paste: { sys: 'Eleven people missing.' },
          help: { sys: '“Use a spreadsheet for totals.”' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'hollis', text: '…Right. Check them, quick as you can.' }];
            if (s.flags.promised) return [{ from: 'hollis', text: 'Love it. I’ll tell Frank.' }];
            return [{ from: 'hollis', text: 'Before 11:37.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'nia', text: 'Okay. I’ll process what you send.' } : { from: 'nia', text: 'I’ll try Hollis, but I’m only online till noon.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' am**. ' + (CALL - s.t) + ' minutes until Frank calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'hollis', text: 'Seven minutes. **Can I tell Frank they’re good?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Ask the assistant to double-check its totals', cost: 2, show: function (s) { return !s.flags.askedBot; }, effect: function (s) { s.flags.askedBot = true; }, next: 'askBot' },
          { does: 'Add up three people’s hours by hand from the timesheet', cost: 5, show: function (s) { return !s.flags.sawHand; }, effect: function (s) { s.flags.sawHand = true; }, next: 'hand' },
          { does: 'Compare its list of names with the timesheet', cost: 4, show: function (s) { return !s.flags.sawPaste; }, effect: function (s) { s.flags.sawPaste = true; }, next: 'paste' },
          { does: 'Read the assistant’s help page on what it’s good at', cost: 3, show: function (s) { return !s.flags.sawHelp; }, effect: function (s) { s.flags.sawHelp = true; }, next: 'help' },
          { does: 'Redo the totals in a spreadsheet', cost: 4, show: function (s) { return s.flags.sawHand && s.flags.sawPaste && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Nia, the bookkeeper', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'nia' },
          { does: 'Talk to Hollis', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'hollis' },
          { does: 'Wait for Frank’s call', next: 'decide' }
        ]
      },

      askBot: {
        label: 'Ask the assistant',
        msgs: [
          { evidence: 'You: Can you double-check those overtime totals?\n\nAssistant: I’ve reviewed the calculations. All overtime totals\nare correct, and the fortnight total of 118.5 hours is accurate.',
            label: 'The assistant’s answer' },
          { sys: 'It sounds as sure as it did the first time. It doesn’t show any working.' }
        ],
        choices: [back()]
      },
      hand: {
        label: 'Three people, by hand',
        msgs: [
          { evidence: 'Timesheet · your own count, three people\n               timesheet    assistant\n  Marco Silva    14.0 h        6.0 h\n  Dee Russo       4.5 h        4.5 h\n  Ade Bello       9.0 h        7.5 h',
            label: 'Hand count', note: 'You added up three people by hand. One matches; Marco has 14 hours, not 6, and Ade has 9, not 7.5.' },
          { sys: 'Two of three are wrong. Both in the staff’s favour of being underpaid.' }
        ],
        choices: [back()]
      },
      paste: {
        label: 'Names, compared',
        msgs: [
          { evidence: 'Timesheet: 42 staff, 11 pages pasted in one go\nAssistant’s summary: 31 staff listed\n  missing: everyone from “Okafor” to “Zielinski”\n  (the last part of the paste)',
            label: 'Names', note: 'The timesheet has 42 staff; the assistant’s summary lists 31. Everyone near the end of the alphabet is missing, the end of a very long paste.' },
          { sys: 'It answered about what it received. The rest never made it in.' }
        ],
        choices: [back()]
      },
      help: {
        label: 'What it’s good at',
        msgs: [
          { evidence: 'Help · What is the assistant good at?\n  Good at: summarising, drafting, rewording, explaining.\n  Less reliable at: exact arithmetic on long lists, counting,\n  and very long pastes, which may be cut off without warning.\n  For totals and money, use a spreadsheet or your own system.',
            label: 'Help page', note: 'The help page says it’s good at summarising and drafting, less reliable at exact arithmetic on long lists, and that long pastes can be cut off. It says to use a spreadsheet for totals.' },
          { sys: 'Meeting notes were its strong suit. Overtime totals aren’t.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'Totals in a spreadsheet',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You put the timesheet in a spreadsheet and add each person’s overtime with a formula. **All 42 staff, 163 hours in total**, not 118.5. Eleven people had been left out, and four were short. You keep the assistant’s friendly note to staff about the new rota, and nothing else.' }],
        choices: [back()]
      },

      nia: {
        label: 'Nia, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'nia', text: 'Hi! What’s up?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' am**. A message from Nia.' },
               { from: 'nia', text: 'Quick one before I load payroll. **Marco texted me that his overtime last fortnight was short by three hours.** I paid what was on your sheet. How are you working out the totals now?' }];
        },
        ask: 'Nia owns payroll.',
        choices: [
          { say: 'The assistant has been doing them, and I stopped checking two weeks ago; that’s on me. Today’s are wrong too: it missed eleven people and got some hours short. Can you check my spreadsheet totals, and fix Marco’s from last time?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('nia', 10); }, next: 'niaReport' },
          { say: 'You know payroll better than I do, and Hollis listens to you. Could you raise it with him? It’ll land better coming from you.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('nia', -3); }, next: 'hub' },
          { say: 'The assistant’s been really accurate for weeks. Marco must have it wrong; people often misremember their own hours.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('nia', -8); }, next: 'hub' }
        ]
      },
      niaReport: {
        label: 'Nia’s check',
        msgs: [
          { from: 'nia', text: '**Your spreadsheet matches my spot checks.** I’ll add Marco’s missing three hours from last fortnight to this run, and check the other two fortnights. Thank you for telling me how the numbers were made. I’d have kept trusting them.' },
          { sys: 'The person who owns payroll has checked the totals, and last fortnight is being put right.' }
        ],
        choices: [back()]
      },

      hollis: {
        label: 'Talk to Hollis',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'hollis', text: s.flags.pinged ? 'Well? Good to go?' : 'What have you got?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Nia joins on speaker.' });
          return out;
        },
        ask: 'Hollis likes the hour it saves.',
        choices: [
          { say: 'Not the assistant’s totals. The paste was cut off, so it missed eleven people, and Marco has 14 hours, not 6. I stopped checking it two weeks ago; my mistake. I’ve redone them in a spreadsheet: 163 hours.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawHand && s.flags.sawPaste && s.flags.sawHelp && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('hollis', s.flags.mateWith ? 6 : 3); }, next: 'hollisYes' },
          { say: 'I think some of the numbers might be off. I don’t want to hold Frank up over a hunch, but I’d like a bit longer to look.', cost: 3,
            show: function (s) { return s.flags.sawHand || s.flags.sawPaste || s.flags.sawHelp; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'I asked it to go back through and double-check every line, and it confirmed them. They’re right, so we can approve.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      hollisYes: {
        label: 'Hollis, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'nia', text: 'Spreadsheet matches my checks. And I’m fixing last fortnight.' } : { sys: 'Hollis looks at Marco’s timesheet, then the spreadsheet.' },
            { from: 'hollis', text: 'Forty-four hours short. Frank would have gone spare. …**Okay. You tell Frank at 11:37; I’ll be on.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '11:37 · Frank calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**11:37 am.** Frank, on the phone from the yard.' },
          { from: 'frank', text: 'Morning. **Overtime totals: can I approve them so Nia can run payroll?**' }
        ],
        ask: 'Frank is waiting.',
        choices: [
          { say: 'Please approve 163 hours, not 118. The assistant missed eleven people and got hours short; I redid them in a spreadsheet and Nia checked them. Last fortnight was short for Marco too; Nia’s fixing it.',
            tag: 'correct', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.corrected = true; }, next: route },
          { say: 'Please approve 163 hours, not 118. I found a problem with the totals this morning and I’ve fixed it in a spreadsheet.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.corrected = true; s.flags.lateFix = true; }, next: route },
          { say: 'Could we hold payroll for a day? I think the overtime’s wrong, and I’d rather pay people late than pay them wrong.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawHand || s.flags.sawPaste || s.flags.sawHelp); },
            effect: function (s) { s.flags.held = true; }, next: route },
          { say: 'Yes, they’re ready to approve. They’re in line with last fortnight, and Nia will process them as soon as you say.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.paid = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Hollis answers Frank.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.corrected = true; else s.flags.paid = true; }, next: route }
        ],
        call: { from: 'frank', kind: 'voice', seconds: 35 }
      },

      endCorrected: {
        label: 'Everyone paid right',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'corrected'; if (s.flags.mateWith) a.trust('nia', 4); },
        msgs: function (s) {
          return [
            { sys: 'Frank approves 163 hours. Payroll closes on time. All 42 staff are paid their overtime, and Marco gets last fortnight’s three hours back.' },
            { from: 'hollis', text: (s.flags.mateWith ? 'Nia found two more short weeks going back. She’s fixing them. ' : '') + 'Eleven people would have opened their payslips to nothing.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endHeld: {
        label: 'Payroll late',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'held'; a.trust('hollis', -3); },
        msgs: [
          { sys: 'Frank holds payroll. Nobody is paid wrong, but nobody is paid on Friday: the run slips to Tuesday, and the warehouse team spend the weekend asking why.' },
          { sys: 'The right totals were one spreadsheet away.' },
          { from: 'nia', text: 'If you’d sent me the timesheet, we could have done it in twenty minutes.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endPaid: {
        label: 'Forty-four hours short',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'paid'; a.trust('nia', -8); a.trust('hollis', -6); },
        msgs: [
          { sys: 'Payroll runs on the assistant’s totals. Eleven people get no overtime at all; four more are short. On Monday there’s a queue at the office door.' },
          { sys: 'Nia spends two days on corrections, and finds the last two fortnights were short as well. Frank apologises to the warehouse team himself.' },
          { from: 'nia', text: 'I asked about Marco’s hours that morning.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Office meeting',
        final: true,
        msgs: [
          { sys: '**A month later.** Frank asks what the office uses the assistant for now.' },
          { from: 'hollis', text: '**What do we tell him?**' }
        ],
        ask: 'Hollis is writing it down.',
        choices: [
          { say: 'Trust it job by job. It keeps notes and wording. Any new kind of job gets a sample checked by hand first. Pay and billing are done in a spreadsheet or payroll, and whoever sends them checks, me included.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('hollis', 4); a.trust('nia', 4); }, next: 'END' },
          { say: 'Nia double-checks every total it does before payroll. She’s careful, she owns payroll, and it keeps the time saving.', effect: function (s) { s.flags.niaRule = true; }, next: 'END' },
          { say: 'Stop using it for anything with numbers. Words are its strength; anything with a figure in it goes back to being done by hand.', effect: function (s) { s.flags.banRule = true; }, next: 'END' },
          { say: 'Always ask it to double-check its own work before we use it. It catches a lot when you ask it to look again.', effect: function (s, a) { s.flags.askRule = true; a.trust('nia', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        corrected: { color: '#1f7a4d', title: f.froze ? 'Everyone paid right, with Hollis answering' : f.lateFix ? 'Everyone paid right, explained late' : 'Everyone paid right', text: 'You checked a sample by hand, saw what the assistant had missed, redid the totals properly, and told Frank which number to approve and why.' },
        held: { color: '#a86a00', title: 'Payroll late', text: 'Nobody was paid wrong, but 42 people were paid late when the right totals were one spreadsheet away.' },
        paid: { color: '#b3362f', title: 'Forty-four hours short', text: 'Payroll ran on totals nobody checked, and fifteen people were underpaid.' }
      };
      var o = outcomes[f.outcome] || outcomes.paid;

      var ev = (f.sawHand ? 1 : 0) + (f.sawPaste ? 1 : 0) + (f.sawHelp ? 1 : 0);
      var evNote = [
        f.askedBot ? 'You asked the assistant to double-check. It said they were right, just as smoothly. That’s not a check.' : 'You didn’t check the totals against anything.',
        'You found one piece: ' + (f.sawHand ? 'the wrong hours' : f.sawPaste ? 'the missing people' : 'what it’s good at') + '.',
        'You found two of three: ' + [f.sawHand ? 'the wrong hours' : '', f.sawPaste ? 'the missing people' : '', f.sawHelp ? 'what it’s good at' : ''].filter(Boolean).join(' and ') + '.',
        'The wrong hours, the eleven missing people, and why this job wasn’t its strength.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Hollis the totals were right.' : 'Hollis never heard what you found.',
        f.ownedEarly && !told ? 'You owned that you’d stopped checking, but never brought back what you found.' : 'You raised a doubt, without what Hollis needed.',
        'You gave Hollis the evidence, but not that you’d stopped checking.',
        'You gave Hollis the evidence and the right totals, and owned that you’d stopped checking.'][su];

      var dp = f.outcome === 'corrected' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'held' ? 1 : 0;
      var dpNote = [
        'Payroll ran on the wrong totals.',
        'You stopped wrong totals, but had no right ones to give.',
        f.froze ? 'The totals were right, but you hesitated and Hollis answered.' : 'You gave Frank the right number, without Hollis or Nia knowing first.',
        'The right totals, checked by Nia, approved before payroll closed.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Nia told you Marco was short. You said the assistant was accurate.' : 'You never asked the person who runs payroll.',
        'You asked Nia to raise it with Hollis herself.',
        '',
        'You told Nia how the totals were made, and she checked them and fixed last fortnight.'][co];

      var tb = f.rules ? 3 : f.niaRule ? 2 : f.banRule ? 1 : 0;
      if (f.paid) tb = Math.min(tb, 1);
      var tbNote = [
        'Asking it to double-check gets the same confident answer. A check is a hand count or a spreadsheet.',
        f.paid ? 'Today fifteen people were underpaid. Whatever the rule says, that happened.' : 'Banning numbers throws away jobs it might do well, if checked.',
        'Nia checking helps, but the person sending the totals should check first.',
        'Trust it job by job, sample-check new jobs by hand, money in a spreadsheet, and the sender checks.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: hours, names and the tool', score: ev, note: evNote },
          { name: 'Speaking up, and owning the shortcut', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Nia', score: co, note: coNote },
          { name: 'Trust it task by task', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '11:00 · “Totals are done?”', you: first, match: !!f.acked,
            expert: '“Nearly. It’s a new job for the assistant, so I’ll check some by hand. And I stopped checking it two weeks ago.”',
            why: 'Being right about meeting notes said nothing about overtime. A new kind of job is a new reason to check.' },
          { moment: 'Ask it, or count?', you: f.sawHand ? 'You counted three by hand.' : f.askedBot ? 'You asked the assistant.' : 'Neither.', match: !!f.sawHand,
            expert: 'Added up three people by hand: two of three were wrong.',
            why: 'A small hand count is the fastest way to find out whether a new job is one it does well.' },
          { moment: 'What did it actually get?', you: f.sawPaste ? 'You compared the names: eleven missing.' : 'You didn’t compare.', match: !!f.sawPaste,
            expert: 'Compared its list with the timesheet: everyone after “Okafor” was missing.',
            why: 'It can only answer about what it received. A long paste can be cut off without warning.' },
          { moment: 'Nia, from payroll', you: f.mateWith ? 'It was the assistant, and I stopped checking; check mine.' : f.mateAlone ? 'Raise it yourself.' : f.mateDismissed ? '“Marco must have it wrong.”' : 'You didn’t ask.', match: !!f.mateWith,
            expert: 'Told Nia how the totals were made, and asked her to check the new ones and fix Marco’s.',
            why: 'Nia owns payroll. Only she can fix past fortnights, and she can’t if she doesn’t know where the numbers came from.' },
          { moment: 'Telling Hollis', you: f.mgrEvidence ? 'The evidence, right totals, owned.' : f.mgrPartial ? 'A doubt.' : f.mgrAllGood ? '“I asked it to double-check.”' : 'You didn’t talk to him.', match: !!f.mgrEvidence,
            expert: 'Showed Hollis the hand count and the missing names, gave him the spreadsheet total, and owned that you’d stopped checking.',
            why: 'Hollis liked the hour it saved. He needs the cost of that hour too.' },
          { moment: '11:37 · “Can I approve?”', you: f.corrected ? (f.lateFix ? '163 hours, without the background.' : f.froze ? 'You hesitated.' : 'Approve 163, and why.') : f.held ? 'Hold payroll.' : 'Yes, approve.', match: !!(f.corrected && !f.lateFix && !f.froze),
            expert: '“Approve 163 hours, not 118. The assistant missed eleven people; Nia has checked the new totals.”',
            why: 'The right number, what was wrong, and who checked: enough to approve in thirty seconds.' }
        ]
      };
    },

    reflect: [
      'Which job did an AI tool do well enough that you stopped checking? Have you given it new jobs since?',
      'Before you trusted it with something new, what sample did you check by hand?',
      'Which of your tasks pay people or bill customers? Where are those numbers actually worked out?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.corrected) return 'endCorrected';
    return f.held ? 'endHeld' : 'endPaid';
  }
})();
