/* Scenario: The number for the board.
   Data analyst track, scenario 1.
   Reconciling to source: a number is not ready for the board until it matches the system of
   record, and a join you wrote can change what a table counts without any error.
   Skills: reconciling a dashboard to the finance ledger instead of trusting a green refresh;
   checking a table's grain after a join; owning a change you made; bringing finance in;
   giving the CFO a corrected number, not just a doubt.
   All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['number-for-the-board'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(8, 37), ROSA_AT = T(8, 15), PING = T(8, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= ROSA_AT && !s.flags.rosaCame ? 'rosa' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'number-for-the-board',
    expert: 'analyst',
    title: 'The number for the board',
    length: 'about 10 minutes',
    company: 'Fenwick & Hale · Analytics team',
    channel: 'analytics',
    start: T(8, 0), deadline: CALL, deadlineLabel: 'the CFO’s 8:37 call',
    first: 'start', late: 'decide',
    rewind: true,
    remember: true,
    case: { at: ['tomasz', 'decide'], pieces: [
      { flag: 'sawRecon', label: 'Dashboard Q3 $14.2M, ledger $13.1M' },
      { flag: 'sawJoin', label: 'Your promotions join, six weeks ago' },
      { flag: 'sawDupes', label: '8,412 orders counted twice, all since September' }
    ] },

    setting: [
      'You’re a junior data analyst at **Fenwick & Hale** (fictional), a homeware retailer with 60 stores and a website. Seven months in, you look after the **sales dashboard** that everyone from store managers to the CFO reads.',
      'It’s **Thursday, 8:00 am**. The CFO’s quarterly deck goes to the **board at 9:00**. Its headline, taken from your dashboard: **Q3 revenue up 18% on last year**.'
    ],
    brief: [
      'Six weeks ago, marketing asked to see sales by promotion. You added a **join from orders to the promotions table** in the dashboard’s data model. It ran without errors, so you didn’t compare totals before and after. Nobody reviewed it.'
    ],

    cast: {
      tomasz: { name: 'Tomasz Wolak', initials: 'TW', role: 'Analytics lead', color: '#b4572e',
                history: 'Hired you. Calm, protective of the team’s reputation with finance, and hates surprises in front of the CFO.' },
      rosa:   { name: 'Rosa Delgado', initials: 'RD', role: 'Finance analyst (owns the ledger reports)', color: '#2f7d6d',
                history: 'Closes the books every month. Precise, a little wary of “the dashboard people” after an argument last year over returns.' },
      helen:  { name: 'Helen Marsh', initials: 'HM', role: 'Chief financial officer (by video)', color: '#6b4fb3', hidden: true,
                history: 'Presents to the board at 9. Has never needed to ask you anything before.' }
    },
    trust: { tomasz: 55, rosa: 45 },

    objectives: {
      title: 'Data practice ideas this touched',
      note: 'General practice in analytics and financial reporting, at the level of ideas. Details here are simplified and fictional.',
      items: [
        '**Reconcile to the system of record:** a reported figure should match the finance ledger (or say why not) before it leaves the team. A dashboard that refreshed is not a dashboard that’s right.',
        '**Know the grain:** a join can multiply rows without any error. Check row counts and totals before and after any change to a shared model.',
        '**Review changes to shared data:** a second pair of eyes on a model change is cheaper than a restatement.',
        '**Correct fast and plainly:** when a published number is wrong, say what the right number is, what caused it, and what changes so it can’t happen again.'
      ]
    },

    nodes: {
      start: {
        label: '“Board pack goes at nine”',
        msgs: [
          { sys: '**Thursday, 8:00 am.** The analytics corner, nearly empty.' },
          { from: 'tomasz', text: 'Morning. Helen’s deck goes to the board at nine, and the headline is your number: **Q3 up 18%.** She’ll call at 8:37 to confirm it. Anything I should know?' }
        ],
        ask: 'Tomasz is waiting.',
        choices: [
          { say: 'I’ll reconcile Q3 to the ledger first. Six weeks ago I added a promotions join to that model and never compared totals before and after.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('tomasz', -2); }, next: toHub },
          { say: 'It refreshed fine overnight with no errors, and the model hasn’t thrown a warning in months. Should be good.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('tomasz', 3); }, next: toHub },
          { say: 'I’ll run through the Q3 numbers on the dashboard once more before she calls and make sure nothing looks odd.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          fresh: { from: 'tomasz', text: 'Refreshed at six, all green. Good.', ping: false },
          recon: { sys: 'Q2 matches to the dollar. Q3 doesn’t.' },
          join: { sys: 'Your name is on the commit.' },
          dupes: { sys: 'You save the query and its output.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'tomasz', text: '…Okay. Check it, and tell me straight either way.' }];
            if (s.flags.promised) return [{ from: 'tomasz', text: 'Great. I’ll tell Helen we’re solid.' }];
            return [{ from: 'tomasz', text: 'Before 8:37.' }];
          }
          var out = [];
          if (s.flags.rosaReply) {
            out.push(s.flags.rosaReply === 'dismissed' ? { from: 'rosa', text: 'Okay. It’s your dashboard.' } : { from: 'rosa', text: 'I’ll mention it to Tomasz if I see him.' });
            delete s.flags.rosaReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' am**. ' + (CALL - s.t) + ' minutes until Helen calls.' });
          if (s.t >= PING && !s.flags.grahamPinged && !s.flags.talkedTomasz) {
            s.flags.grahamPinged = true;
            out.push({ from: 'tomasz', text: 'Seven minutes. **Is 18% right?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Check the dashboard’s refresh status', cost: 3, show: function (s) { return !s.flags.sawFresh; }, effect: function (s) { s.flags.sawFresh = true; }, next: 'fresh' },
          { does: 'Reconcile Q3 revenue to the finance ledger', cost: 5, show: function (s) { return !s.flags.sawRecon; }, effect: function (s) { s.flags.sawRecon = true; }, next: 'recon' },
          { does: 'Open the data model’s change history', cost: 4, show: function (s) { return !s.flags.sawJoin; }, effect: function (s) { s.flags.sawJoin = true; }, next: 'join' },
          { does: 'Count orders that appear more than once', cost: 4, show: function (s) { return !s.flags.sawDupes; }, effect: function (s) { s.flags.sawDupes = true; }, next: 'dupes' },
          { does: 'Fix the join and re-run Q3', cost: 3, show: function (s) { return s.flags.sawJoin && s.flags.sawDupes && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Rosa in finance', cost: 2, show: function (s) { return !s.flags.rosaCame; }, effect: function (s) { s.flags.rosaCalled = true; }, next: 'rosa' },
          { does: 'Talk to Tomasz', cost: 4, show: function (s) { return !s.flags.talkedTomasz; }, next: 'tomasz' },
          { does: 'Wait for Helen’s call', next: 'decide' }
        ]
      },

      fresh: {
        label: 'Refresh status',
        msgs: [
          { evidence: 'Sales dashboard · refresh status\n  last refresh    06:00 today    succeeded\n  rows loaded     1,284,902\n  tests           3 of 3 passed  (not null, dates valid, stores known)\n  warnings        none',
            label: 'Refresh' },
          { sys: 'Everything ran, and every test passed. None of the tests compares the total to anything.' }
        ],
        choices: [back()]
      },
      recon: {
        label: 'Reconcile to the ledger',
        msgs: [
          { evidence: 'Revenue · dashboard vs finance ledger (net of returns)\n            dashboard     ledger     difference\n  Q2        $12.6M        $12.6M     $0\n  Q3        $14.2M        $13.1M     +$1.1M\n  Q3 last year             $12.0M\n\n  growth on last year:  dashboard 18%   ·   ledger 9%',
            label: 'Reconciliation', note: 'The dashboard’s Q3 revenue is $1.1M higher than the finance ledger. Q2 matches exactly. On the ledger, Q3 growth is 9%, not 18%.' },
          { sys: 'Something changed between Q2 and Q3, and the board headline doubles because of it.' }
        ],
        choices: [back()]
      },
      join: {
        label: 'Data model change history',
        msgs: [
          { evidence: 'sales_model · change history\n  6 weeks ago   you    add join orders → order_promotions (on order_id)\n                       “so marketing can slice sales by promotion”\n                       review: none   ·   row-count check: none\n  4 months ago  T. Wolak   add store region   (reviewed: you)',
            label: 'Change history', note: 'Six weeks ago you joined orders to the order-promotions table on order_id. Nobody reviewed it, and no totals were compared before and after. If an order can have more than one promotion, it now appears more than once.' },
          { sys: 'Until September, an order could only use one promotion code. The autumn sale allowed two.' }
        ],
        choices: [back()]
      },
      dupes: {
        label: 'Orders counted twice',
        msgs: [
          { evidence: 'Orders appearing more than once in sales_model\n  before 1 Sept     0\n  since 1 Sept      8,412   (all with 2 promotion codes)\n  revenue counted twice:   $1.10M',
            label: 'Duplicates', note: 'Since the autumn sale started on 1 September, 8,412 orders with two promotion codes appear twice in the model, adding $1.10M of revenue that never happened.' },
          { sys: '$1.10M is the whole gap to the ledger.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'Fix and re-run',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You roll up promotions to one row per order before the join, and re-run Q3 in a copy of the model. **Q3: $13.1M, up 9%.** It matches the ledger to the dollar. You leave the live dashboard untouched until someone else reviews the change.' }],
        choices: [back()]
      },

      rosa: {
        label: 'Rosa, in finance',
        enter: function (s) { s.flags.rosaCame = true; },
        msgs: function (s) {
          return s.flags.rosaCalled
            ? [{ from: 'rosa', text: 'Hi. Quick one? I’m in the close.' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' am**. A message from finance.' },
               { from: 'rosa', text: 'Morning. **Helen’s draft says Q3 is up 18%. My ledger says 9%.** Has anyone on your side looked?' }];
        },
        ask: 'Rosa owns the ledger.',
        choices: [
          { say: 'You’re right to ask, and I think it’s mine: six weeks ago I added a promotions join that double-counts orders with two codes. Can you check by region against the ledger with me, so we know that’s the whole gap before Helen calls?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.rosaWith = true; a.trust('rosa', 10); }, next: 'rosaReport' },
          { say: 'Could you raise it with Tomasz? Finance’s numbers carry more weight with him than mine do, and you own the ledger.', cost: 4, effect: function (s, a) { s.flags.rosaAlone = true; s.flags.rosaReply = 'alone'; a.trust('rosa', -3); }, next: 'hub' },
          { say: 'The dashboard refreshed fine this morning, with no errors. The gap might just be timing between our systems; it usually closes by month end.', cost: 4, effect: function (s, a) { s.flags.rosaDismissed = true; s.flags.rosaReply = 'dismissed'; a.trust('rosa', -8); }, next: 'hub' }
        ]
      },
      rosaReport: {
        label: 'Rosa’s check',
        msgs: [
          { from: 'rosa', text: '**Every region matches the ledger until September.** After that, the gap is all orders from the autumn sale. Nothing else is off. And thank you for saying it was yours; last time we argued for a week.' },
          { sys: 'The gap is fully explained, and finance has checked it independently.' }
        ],
        choices: [back()]
      },

      tomasz: {
        label: 'Talk to Tomasz',
        enter: function (s) { s.flags.talkedTomasz = true; },
        msgs: function (s) {
          var out = [{ from: 'tomasz', text: s.flags.grahamPinged ? 'Well? Is it 18?' : 'What have you got?' }];
          if (s.flags.rosaWith) out.unshift({ sys: 'Rosa comes over with her laptop.' });
          return out;
        },
        ask: 'Tomasz doesn’t want a surprise in front of the CFO.',
        choices: [
          { say: 'It’s 9%, not 18%. Q3 is $1.1M over the ledger: 8,412 orders counted twice, from a promotions join I added without checking totals. Fixed in a copy, it matches the ledger exactly. Helen needs 9%.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawRecon && s.flags.sawJoin && s.flags.sawDupes && s.flags.fixed; },
            effect: function (s, a) { s.flags.grahamEvidence = true; s.flags.owned = true; a.trust('tomasz', s.flags.rosaWith ? 6 : 3); }, next: 'tomaszYes' },
          { say: 'I’m not sure 18% is right. Something looks off in Q3 against the ledger, and I’d like to check before Helen calls.', cost: 3,
            show: function (s) { return s.flags.sawRecon || s.flags.sawJoin || s.flags.sawDupes; }, effect: function (s) { s.flags.grahamPartial = true; }, next: toHub },
          { say: 'It all checks out. The refresh ran clean overnight, and 18% is in line with what sales have been saying all quarter.', cost: 3, effect: function (s) { s.flags.grahamAllGood = true; }, next: toHub }
        ]
      },
      tomaszYes: {
        label: 'Tomasz, thinking',
        msgs: function (s) {
          return [
            s.flags.rosaWith ? { from: 'rosa', text: 'Finance agrees: 9%, and the ledger backs every dollar of it.' } : { sys: 'Tomasz reads the reconciliation twice.' },
            { from: 'tomasz', text: 'I should have asked for a review on that change. …Nine it is. **Helen calls at 8:37. You tell her; I’ll be on the call.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '8:37 · Helen calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**8:37 am.** Helen, on video, the board deck open behind her.' },
          { from: 'helen', text: 'Morning. Quick one. **Q3 up 18%: can I say that to the board at nine?**' }
        ],
        ask: 'Helen is waiting.',
        call: { from: 'helen', kind: 'video', seconds: 35 },
        choices: [
          { say: 'No. It’s 9%. A join I added double-counted autumn sale orders. The corrected $13.1M matches the ledger exactly, and Rosa has checked it. I’ll send the reconciliation now.',
            tag: 'correct', show: function (s) { return s.flags.grahamEvidence; },
            effect: function (s) { s.flags.corrected = true; }, next: route },
          { say: 'It’s 9%, not 18%. I found a problem in a join this morning and fixed it, so the corrected figure is ready for the deck.',
            show: function (s) { return !s.flags.grahamEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.corrected = true; s.flags.lateFix = true; }, next: route },
          { say: 'Could you hold the revenue slide? I think the number’s wrong, and I’d rather it was missing from the deck than wrong in it.',
            show: function (s) { return !s.flags.grahamEvidence && !s.flags.fixed && (s.flags.sawRecon || s.flags.sawJoin || s.flags.sawDupes); },
            effect: function (s) { s.flags.flagged = true; }, next: route },
          { say: 'Yes, 18% is right. The dashboard has refreshed cleanly every day this quarter, and it’s what sales expected.',
            show: function (s) { return !s.flags.grahamEvidence; },
            effect: function (s) { s.flags.inflated = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Tomasz answers Helen.',
            effect: function (s) { s.flags.froze = true; if (s.flags.grahamEvidence) s.flags.corrected = true; else s.flags.inflated = true; }, next: route }
        ]
      },

      endCorrected: {
        label: 'Nine percent, and why',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'corrected'; if (s.flags.rosaWith) a.trust('rosa', 4); },
        msgs: function (s) {
          return [
            { sys: 'Helen changes one slide. At nine she tells the board **Q3 is up 9%**, and that the team found and fixed a counting error before the pack went out. One director asks how it was caught. Helen reads out the reconciliation.' },
            { from: 'tomasz', text: (s.flags.rosaWith ? 'Rosa’s already asked to make the ledger check a standing step. ' : '') + 'Eighteen would have been in the minutes. Restating it next quarter would have been much worse.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endFlagged: {
        label: 'Slide held, no number',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'flagged'; a.trust('tomasz', -3); },
        msgs: [
          { sys: 'Helen pulls the revenue slide and tells the board the Q3 figure is **“under review”**. The board spends twenty minutes asking what’s wrong with the numbers. The corrected 9% goes out by email that afternoon.' },
          { sys: 'Nothing wrong was published. But the board heard doubt instead of a number, and it took finance until lunch to find what you could have found by 8:30.' },
          { from: 'rosa', text: 'Next time, come to me first. We’d have had it in half an hour.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endInflated: {
        label: 'Eighteen percent, in the minutes',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'inflated'; a.trust('rosa', -8); a.trust('tomasz', -6); },
        msgs: [
          { sys: 'At nine, Helen tells the board **Q3 revenue is up 18%**. It goes in the minutes, and into a note to the company’s lenders.' },
          { sys: 'At the quarter close, finance can’t reconcile it. Three weeks later Helen has to tell the board, and the lenders, that the real figure was 9%. The audit committee asks for a review of every dashboard.' },
          { from: 'rosa', text: 'I asked if anyone had looked.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · The review',
        final: true,
        msgs: [
          { sys: '**A month later.** The audit committee asks the analytics team what changes.' },
          { from: 'tomasz', text: '**What do we tell them?**' }
        ],
        ask: 'Tomasz is writing it down.',
        choices: [
          { say: 'Board numbers are reconciled to the ledger first, on record. Model changes compare totals before and after, with a second reviewer, mine included. And the dashboard shows when it last matched the ledger.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('tomasz', 4); a.trust('rosa', 4); }, next: 'END' },
          { say: 'Finance checks every number before it goes to the board. They own the ledger, so they’re the natural last check.', effect: function (s) { s.flags.financeRule = true; }, next: 'END' },
          { say: 'No more joins to the promotions table. That’s where the double-counting came from, so we take it out of the model.', effect: function (s) { s.flags.noJoinRule = true; }, next: 'END' },
          { say: 'If the refresh passes its tests, the numbers are fine. That’s what the tests are there to catch, and they caught nothing.', effect: function (s, a) { s.flags.testsRule = true; a.trust('rosa', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        corrected: { color: '#1f7a4d', title: f.froze ? 'Nine percent, with Tomasz answering' : f.lateFix ? 'Nine percent, at the last minute' : 'Nine percent, and why', text: 'You reconciled to the ledger, found the join you’d added, fixed it, and gave the CFO the right number with the reason.' },
        flagged: { color: '#a86a00', title: 'Slide held, no number', text: 'Nothing wrong was published, but the board heard doubt instead of a figure, and the fix took finance until lunch.' },
        inflated: { color: '#b3362f', title: 'Eighteen percent, in the minutes', text: 'A double-counted number went to the board and the lenders, and had to be restated three weeks later.' }
      };
      var o = outcomes[f.outcome] || outcomes.inflated;

      var ev = (f.sawRecon ? 1 : 0) + (f.sawJoin ? 1 : 0) + (f.sawDupes ? 1 : 0);
      if (!ev && f.sawFresh) ev = 1;
      var evNote = [
        'You confirmed 18% without checking anything.',
        f.sawFresh && !f.sawRecon && !f.sawJoin && !f.sawDupes ? 'You checked the refresh. It ran fine; whether the total was right was the question.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawRecon ? 'the gap to the ledger' : '', f.sawJoin ? 'your join' : '', f.sawDupes ? 'the double-counted orders' : ''].filter(Boolean).join(' and ') + '.',
        'The $1.1M gap to the ledger, the join you added, and the 8,412 orders it counted twice.'][ev];

      var told = f.grahamEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.grahamPartial) ? 1 : 0;
      var suNote = [
        f.grahamAllGood || f.promised ? 'You told Tomasz it all checked out.' : 'Tomasz never heard what you found.',
        f.ownedEarly && !told ? 'You owned the join at 8:00, but never brought back what you found.' : 'You raised a doubt, without what Tomasz needed.',
        'You gave Tomasz the evidence, but not that the join was yours.',
        'You gave Tomasz the right number and the reason, and owned the join you’d added.'][su];

      var dp = f.outcome === 'corrected' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'flagged' ? 1 : 0;
      var dpNote = [
        'Eighteen percent went to the board.',
        'You stopped a wrong number, but couldn’t give a right one.',
        f.froze ? 'The number was right, but you hesitated and Tomasz answered.' : 'You gave Helen the right number, without Tomasz or finance knowing first.',
        'The corrected number, checked by finance, with the reason, before the board.'][dp];

      var co = f.rosaWith ? 3 : f.rosaAlone ? 1 : 0;
      var coNote = [
        f.rosaDismissed ? 'Rosa told you the ledger said 9%. You told her the dashboard had refreshed.' : 'You never asked finance what the ledger said.',
        'You asked Rosa to raise it with Tomasz herself.',
        '',
        'You told Rosa the join was yours and checked the gap with her, region by region.'][co];

      var tb = f.rules ? 3 : f.financeRule ? 2 : f.noJoinRule ? 1 : 0;
      if (f.inflated) tb = Math.min(tb, 1);
      var tbNote = [
        'Passing tests is how a double-counted total reached the board.',
        f.inflated ? 'Today an unreconciled number went to the board. Whatever the rules say, that happened.' : 'Banning one join fixes this bug, not the next one.',
        'Finance checking helps, but the team that changes the model should check it first.',
        'Reconcile board numbers to the ledger, check totals on every model change with a review, and show when the dashboard last matched.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: ledger, join and duplicates', score: ev, note: evNote },
          { name: 'Speaking up, and owning the join', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Rosa', score: co, note: coNote },
          { name: 'Reconciling to source', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '8:00 · “Anything I should know?”', you: first, match: !!f.acked,
            expert: '“I’ll reconcile to the ledger before she calls. And I added a promotions join six weeks ago without checking totals.”',
            why: 'Naming the change you’re least sure of tells everyone where to look first, including you.' },
          { moment: 'Refresh or reconcile?', you: f.sawRecon ? 'You reconciled to the ledger.' : f.sawFresh ? 'You checked the refresh.' : 'Neither.', match: !!f.sawRecon,
            expert: 'Reconcile Q3 to the finance ledger: $1.1M over, while Q2 matches.',
            why: 'A refresh tells you the pipeline ran. Only a comparison with the system of record tells you the number is right.' },
          { moment: 'The join you added', you: f.sawJoin && f.sawDupes ? (f.fixed ? 'You found it and fixed it in a copy.' : 'You found it, and left it.') : f.sawJoin || f.sawDupes ? 'You found half of it.' : 'You didn’t look.', match: !!f.fixed,
            expert: 'Found the duplicated orders behind your join, rolled promotions up to one row per order, and checked the total matched.',
            why: 'Giving a corrected number, not just a doubt, is what lets a CFO act in 20 minutes.' },
          { moment: 'Rosa, from finance', you: f.rosaWith ? 'It’s mine; check it with me.' : f.rosaAlone ? 'Raise it yourself.' : f.rosaDismissed ? '“It refreshed fine.”' : 'You didn’t ask.', match: !!f.rosaWith,
            expert: 'Told Rosa the join was yours and checked the gap against the ledger with her.',
            why: 'Finance owns the source of truth. Their independent check is what makes the corrected number trustworthy.' },
          { moment: 'Telling Tomasz', you: f.grahamEvidence ? 'Nine, the cause, owned, fixed.' : f.grahamPartial ? 'A doubt.' : f.grahamAllGood ? '“It all checks out.”' : 'You didn’t talk to him.', match: !!f.grahamEvidence,
            expert: 'Gave Tomasz the reconciliation, the cause and the fix, and owned the join.',
            why: 'Your lead shouldn’t hear about your mistake for the first time on a call with the CFO.' },
          { moment: '8:37 · “Can I say 18%?”', you: f.corrected ? (f.lateFix ? 'Nine, without the background.' : f.froze ? 'You hesitated.' : 'No: 9%, why, and the reconciliation.') : f.flagged ? 'Hold the slide.' : 'Yes, 18%.', match: !!(f.corrected && !f.lateFix && !f.froze),
            expert: '“No. It’s 9%. A join I added double-counted autumn orders. It matches the ledger, and Rosa has checked it.”',
            why: 'The right number, the reason and who checked it: everything she needs to say it to the board with confidence.' }
        ]
      };
    },

    reflect: [
      'Which number you report has never been compared with the system of record?',
      'What changes have you made to shared data that nobody else reviewed?',
      'If you found your own mistake an hour before a deadline, who would you tell first?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.corrected) return 'endCorrected';
    return f.flagged ? 'endFlagged' : 'endInflated';
  }
})();
