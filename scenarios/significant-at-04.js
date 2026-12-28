/* Scenario: Significant at p = 0.04.
   Data analyst track, scenario 3.
   Honest uncertainty: a test stopped on the first day any of eleven metrics crossed p < 0.05
   hasn't shown anything yet, and the alert that encouraged it to stop is yours.
   Skills: reading the plan a test was set up with; recognising peeking and multiple comparisons
   in plain terms; owning an alert you built; asking the person who runs the experiment platform;
   offering a way to get a real answer quickly instead of only saying "not yet".
   All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['significant-at-04'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(14, 37), MATE_AT = T(14, 15), PING = T(14, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'leo' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'significant-at-04',
    expert: 'analyst',
    title: 'Significant at p = 0.04',
    length: 'about 10 minutes',
    company: 'Wayfarer Trips · Product analytics',
    channel: 'checkout-test',
    start: T(14, 0), deadline: CALL, deadlineLabel: 'the 2:37 rollout call',
    first: 'start', late: 'decide',
    continuity: { prev: 'churn-went-down', prevTitle: 'Churn went down',
      who: { key: 'mei', home: 'churn-went-down', name: 'Mei Tanaka', initials: 'MT', color: '#2f7d6d', role: 'Data engineer at Larder Box' },
      cold: { below: 40, text: 'You think about messaging Mei to say you’ve moved to a travel company. You don’t.' },
      lines: {
        good: 'Heard you’re at a travel site now. The definition-change check caught two more since you left. When a number looks too good, check what changed under it.',
        mixed: 'Heard you’re at a travel site now. From the churn week: “we’re checking it” starts rumours. Bring the true number.',
        poor: 'Heard you’re at a travel site now. Trial cancellations are still up. Please ask the data owner before the headline goes out.'
      } },
    rewind: true,
    remember: true,
    case: { at: ['nadia', 'decide'], pieces: [
      { flag: 'sawPlan', label: 'Planned 14 days; stopped on day 4; main metric p = 0.31' },
      { flag: 'sawMetrics', label: 'One of eleven metrics, the first day it crossed' },
      { flag: 'sawPeek', label: 'Your alert fires on the first p < 0.05' }
    ] },

    setting: [
      'You’re a junior data analyst at **Wayfarer Trips** (fictional), a travel booking site. You support **A/B tests**: half of visitors see a new version of a page, half see the old one, and you measure the difference.',
      'It’s **Wednesday, 2:00 pm**. A test of a **new checkout** was stopped yesterday, after **4 days**, when a result came up “significant at p = 0.04”. At **2:37** the VP of product wants to roll the new checkout out to **everyone**.'
    ],
    brief: [
      'Last month you built an alert that posts to the product channel **the first time any metric in a test crosses p < 0.05**. People loved it. It’s the reason this test was stopped yesterday.'
    ],

    cast: {
      nadia: { name: 'Nadia Hassan', initials: 'NH', role: 'Analytics lead', color: '#b4572e',
               history: 'Taught you most of what you know about testing. Hates being the team that always says “not yet”.' },
      leo:   { name: 'Leo Fischer', initials: 'LF', role: 'Experimentation platform engineer', color: '#2f7d6d',
               history: 'Runs the platform that splits traffic. Dry, careful, and tired of tests being stopped early.' },
      marcus: { name: 'Marcus Bell', initials: 'MB', role: 'VP of product (by video)', color: '#6b4fb3', hidden: true,
               history: 'Championed the new checkout. Wants it live before the holiday booking season starts next week.' }
    },
    trust: { nadia: 55, leo: 45 },

    objectives: {
      title: 'Data practice ideas this touched',
      note: 'General practice in experimentation and statistics, at the level of ideas. Details here are simplified and fictional.',
      items: [
        '**Decide before you look:** a test’s main metric, sample size and end date are set in advance. Stopping the first day a result looks good makes false wins much more likely.',
        '**More metrics, more flukes:** at p < 0.05, one metric in twenty will look significant by chance. With eleven metrics, a single “win” on a secondary one is weak evidence.',
        '**Say what you don’t know:** “no clear difference yet” is a result. Give the uncertainty, and what it would take to resolve it.',
        '**Tools shape behaviour:** an alert that rewards peeking will be used to peek.'
      ]
    },

    nodes: {
      start: {
        label: '“We ship at 2:37”',
        msgs: [
          { sys: '**Wednesday, 2:00 pm.** Product analytics.' },
          { from: 'nadia', text: 'Hi. Marcus is calling at 2:37 to roll the new checkout out to everyone, off yesterday’s **p = 0.04**. Can you confirm the result for him?' }
        ],
        ask: 'Nadia is waiting.',
        choices: [
          { say: 'I’ll check it against the test’s plan. It was stopped by my alert, which fires the first time any metric crosses 0.05.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('nadia', -2); }, next: toHub },
          { say: 'It’s significant: p = 0.04 is under 0.05, the sample’s large, and the alert caught it as soon as it crossed. We’re good.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('nadia', 3); }, next: toHub },
          { say: 'I’ll rerun the numbers from the raw data before he calls, to be sure the 0.04 is right.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          summary: { from: 'nadia', text: 'That summary’s what Marcus has seen.', ping: false },
          plan: { sys: 'Day 4 of 14.' },
          metrics: { sys: 'Eleven chances, one hit.' },
          peek: { sys: 'Your alert. Your message.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'nadia', text: '…Fair. Check it, and give me something I can tell him.' }];
            if (s.flags.promised) return [{ from: 'nadia', text: 'Great. I’ll let Marcus know.' }];
            return [{ from: 'nadia', text: 'Before 2:37.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'leo', text: 'Sure.' } : { from: 'leo', text: 'I’ll mention it to Nadia if I see her.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until Marcus calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'nadia', text: 'Seven minutes. **Is it a win?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Open the test’s results summary', cost: 3, show: function (s) { return !s.flags.sawSummary; }, effect: function (s) { s.flags.sawSummary = true; }, next: 'summary' },
          { does: 'Read the plan the test was set up with', cost: 5, show: function (s) { return !s.flags.sawPlan; }, effect: function (s) { s.flags.sawPlan = true; }, next: 'plan' },
          { does: 'List every metric the test tracked', cost: 4, show: function (s) { return !s.flags.sawMetrics; }, effect: function (s) { s.flags.sawMetrics = true; }, next: 'metrics' },
          { does: 'Look at the result day by day, and your alert', cost: 4, show: function (s) { return !s.flags.sawPeek; }, effect: function (s) { s.flags.sawPeek = true; }, next: 'peek' },
          { does: 'Restart the test to its planned end, and fix your alert', cost: 3, show: function (s) { return s.flags.sawPlan && s.flags.sawPeek && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Leo', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'leo' },
          { does: 'Talk to Nadia', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'nadia' },
          { does: 'Wait for Marcus’s call', next: 'decide' }
        ]
      },

      summary: {
        label: 'Results summary',
        msgs: [
          { evidence: 'Test: new checkout · results (stopped day 4)\n  checkout starts per visitor   +3.1%   p = 0.04   ✓ significant\n  traffic split                 50.1% / 49.9%   ✓ balanced\n  data quality                  ✓ no issues',
            label: 'Summary' },
          { sys: 'The split was fair and the data is clean. The summary shows one metric.' }
        ],
        choices: [back()]
      },
      plan: {
        label: 'The test plan',
        msgs: [
          { evidence: 'Test plan (written before launch)\n  main metric      bookings per visitor\n  length           14 days   ·   220,000 visitors per side\n  stopped          day 4     ·    61,000 visitors per side\n\n  main metric at day 4:   +0.6%   p = 0.31   (no clear difference)',
            label: 'Plan', note: 'The test was planned to run for 14 days, with bookings as its main metric. It stopped after 4 days, with under a third of the planned visitors, and on bookings there’s no clear difference.' },
          { sys: 'The metric that counts has shown nothing either way yet.' }
        ],
        choices: [back()]
      },
      metrics: {
        label: 'Every metric tracked',
        msgs: [
          { evidence: 'Metrics tracked in this test: 11\n  checkout starts          +3.1%   p = 0.04\n  bookings (main)          +0.6%   p = 0.31\n  bookings, mobile         −1.8%   p = 0.12\n  … 8 others               p between 0.18 and 0.91\n\n  with 11 metrics, the chance at least one shows p < 0.05 by luck alone: about 4 in 10',
            label: 'Metrics', note: 'Eleven metrics were tracked. Only one, checkout starts, crossed 0.05. With eleven, there’s roughly a 4 in 10 chance of one doing that by luck. Bookings on mobile are trending down.' },
          { sys: 'More people start the new checkout. Not more people finish it, and maybe fewer on phones.' }
        ],
        choices: [back()]
      },
      peek: {
        label: 'Day by day',
        msgs: [
          { evidence: 'Checkout starts · p-value by day\n  day 1  0.48   day 2  0.22   day 3  0.09   day 4  0.04  → alert sent, test stopped\n\nAlert rule (created by you, last month)\n  “post to #product when ANY metric in ANY test first reaches p < 0.05”',
            label: 'Daily p', note: 'The result was checked every day and the test stopped the first day it dipped under 0.05, because of the alert you built, which fires on any metric, the first time.' },
          { sys: 'Check every day, stop on the first good day: that’s how a fluke becomes a launch.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'Restart and fix',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You queue the test to **resume at 50/50 until day 14**, and change your alert to post only **at a test’s planned end, on its main metric**. With traffic picking up for the holidays, day 14 is **next Tuesday**.' }],
        choices: [back()]
      },

      leo: {
        label: 'Leo, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'leo', text: 'Hey. What’s up?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. A message from Leo.' },
               { from: 'leo', text: '**Who stopped the checkout test on day 4?** It was set up for 14. And mobile bookings were heading the wrong way.' }];
        },
        ask: 'Leo runs the experiment platform.',
        choices: [
          { say: 'My alert did: it fires the first time any metric hits 0.05, and product stopped it. Can you check whether we can resume it at 50/50 to day 14, and look at mobile with me?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('leo', 10); }, next: 'leoReport' },
          { say: 'Could you raise it with Nadia? You designed the test, so she’ll take it more seriously from you.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('leo', -3); }, next: 'hub' },
          { say: 'It came up significant at 0.04, and the sample was large. I think it’s a real win.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('leo', -8); }, next: 'hub' }
        ]
      },
      leoReport: {
        label: 'Leo’s check',
        msgs: [
          { from: 'leo', text: '**We can resume it today with the same split, no reset needed.** Day 14 is Tuesday. And mobile: the new payment step loads slower on phones. That might be real. Thanks for owning the alert; I’ve wanted to raise it for a month.' },
          { sys: 'A way to get a real answer by next week, and a likely reason for the mobile dip.' }
        ],
        choices: [back()]
      },

      nadia: {
        label: 'Talk to Nadia',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'nadia', text: s.flags.pinged ? 'Well? Win or not?' : 'What have you got?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Leo joins on chat.' });
          return out;
        },
        ask: 'Nadia doesn’t want to just say “not yet” again.',
        choices: [
          { say: 'Not a win yet. It was planned for 14 days on bookings and stopped on day 4, with no clear difference. The 0.04 is one of eleven metrics, caught by my alert. Mobile may be down. It resumes to Tuesday.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawPlan && s.flags.sawMetrics && s.flags.sawPeek && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('nadia', s.flags.mateWith ? 6 : 3); }, next: 'nadiaYes' },
          { say: 'I’m not sure it’s really significant. I’d like a bit longer to check the numbers before Marcus rolls it out to everyone.', cost: 3,
            show: function (s) { return s.flags.sawPlan || s.flags.sawMetrics || s.flags.sawPeek; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'It’s a clear win. p = 0.04 on a large sample, and the alert caught it the day it crossed, so we didn’t waste traffic.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      nadiaYes: {
        label: 'Nadia, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'leo', text: 'It can resume today. Tuesday gives a real answer, and before the holiday peak.' } : { sys: 'Nadia reads the plan and the daily numbers.' },
            { from: 'nadia', text: 'So it’s not “no”, it’s “Tuesday”. …I can sell that. **Marcus calls at 2:37. You tell him; I’ll back you.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '2:37 · Marcus calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**2:37 pm.** Marcus, on video.' },
          { from: 'marcus', text: 'Hi. Significant at 0.04, right? **Can we ship the new checkout to everyone today?**' }
        ],
        ask: 'Marcus is waiting.',
        call: { from: 'marcus', kind: 'video', seconds: 35 },
        choices: [
          { say: 'Not today. On bookings, the planned metric, there’s no clear difference, and mobile may be worse. The 0.04 was one of eleven metrics, caught by my alert. It’s resuming; Tuesday gives a real answer.',
            tag: 'finish', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.finished = true; }, next: route },
          { say: 'Can we run it to day 14 first, as planned? It’s back on now, and it ends Tuesday, still before the holiday peak.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.finished = true; s.flags.lateFix = true; }, next: route },
          { say: 'Maybe ship to half of users and keep watching? We get some of the gain now, and we can still back out if it turns.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawPlan || s.flags.sawMetrics || s.flags.sawPeek); },
            effect: function (s) { s.flags.half = true; }, next: route },
          { say: 'Yes, it’s significant at 0.04 on a large sample. Ship it before the holiday peak and we’ll keep an eye on it.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.shipped = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Nadia answers Marcus.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.finished = true; else s.flags.shipped = true; }, next: route }
        ]
      },

      endFinished: {
        label: 'Tuesday’s answer',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'finished'; if (s.flags.mateWith) a.trust('leo', 4); },
        msgs: function (s) {
          return [
            { sys: 'On Tuesday, after 14 days: bookings overall **+0.2%, no clear difference**. On mobile, **−2.1%**, and this time it holds up. The team fixes the slow payment step on phones, and the new checkout launches a week later, ahead on both.' },
            { from: 'nadia', text: (s.flags.mateWith ? 'Leo’s made “planned end only” the default for alerts. ' : '') + 'Shipping on day 4 would have cost us 2% of mobile bookings through the holiday peak.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endHalf: {
        label: 'Half shipped, half known',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'half'; a.trust('nadia', -3); },
        msgs: [
          { sys: 'The new checkout goes to half of visitors, with no end date and no plan. Three weeks into the holiday peak, someone notices mobile bookings on that half are down 2%.' },
          { sys: 'It was caught, but late, and the test that could have shown it cleanly in a week was never finished.' },
          { from: 'leo', text: 'We could have resumed the real test the same day. You only had to ask.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endShipped: {
        label: 'Shipped on a fluke',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'shipped'; a.trust('leo', -8); a.trust('nadia', -6); },
        msgs: [
          { sys: 'The new checkout goes to everyone that afternoon. Overall bookings barely move. **Mobile bookings fall 2%** through the whole holiday peak, and nobody connects it to the checkout for six weeks.' },
          { sys: 'The post-mortem traces it to a test stopped on day 4, on a secondary metric, by an alert.' },
          { from: 'leo', text: 'I asked who stopped it.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Testing review',
        final: true,
        msgs: [
          { sys: '**A month later.** Product leadership asks how tests will be run from now on.' },
          { from: 'nadia', text: '**What do we tell them?**' }
        ],
        ask: 'Nadia is writing it down.',
        choices: [
          { say: 'Every test writes down its metric, size and end date first. No stopping on a good day. Other metrics are leads, not wins. And alerts fire at the planned end, on the main metric, mine included.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('nadia', 4); a.trust('leo', 4); }, next: 'END' },
          { say: 'Every test runs at least 14 days, whatever happens. That covers two full weeks of normal behaviour.', effect: function (s) { s.flags.lengthRule = true; }, next: 'END' },
          { say: 'Use p < 0.01 instead of 0.05. A stricter bar means we only ship what’s really working.', effect: function (s) { s.flags.strictRule = true; }, next: 'END' },
          { say: 'Ship whenever the dashboard says significant. That’s what significance means, and waiting costs us revenue.', effect: function (s, a) { s.flags.shipRule = true; a.trust('leo', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        finished: { color: '#1f7a4d', title: f.froze ? 'Tuesday’s answer, with Nadia speaking' : f.lateFix ? 'Tuesday’s answer, asked for late' : 'Tuesday’s answer', text: 'You found that the test hadn’t shown anything yet, owned the alert behind it, and turned “not yet” into a real answer within a week.' },
        half: { color: '#a86a00', title: 'Half shipped, half known', text: 'Not everyone got the new checkout, but nobody was measuring it properly either, and the mobile drop surfaced weeks late.' },
        shipped: { color: '#b3362f', title: 'Shipped on a fluke', text: 'A secondary metric on its first lucky day became a launch, and mobile bookings paid for it through the peak season.' }
      };
      var o = outcomes[f.outcome] || outcomes.shipped;

      var ev = (f.sawPlan ? 1 : 0) + (f.sawMetrics ? 1 : 0) + (f.sawPeek ? 1 : 0);
      if (!ev && f.sawSummary) ev = 1;
      var evNote = [
        'You confirmed the win without checking anything.',
        f.sawSummary && !f.sawPlan && !f.sawMetrics && !f.sawPeek ? 'You checked the summary. The split was fair; what was measured, and when, was the question.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawPlan ? 'the plan' : '', f.sawMetrics ? 'the eleven metrics' : '', f.sawPeek ? 'the daily peeking' : ''].filter(Boolean).join(' and ') + '.',
        'The plan it was stopped short of, the eleven metrics, and the alert that stopped it.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Nadia it was a win.' : 'Nadia never heard what you found.',
        f.ownedEarly && !told ? 'You owned the alert at 2:00, but never brought back what you found.' : 'You raised a doubt, without what Nadia needed.',
        'You gave Nadia the evidence, but not that the alert was yours.',
        'You gave Nadia the evidence and a date for a real answer, and owned the alert.'][su];

      var dp = f.outcome === 'finished' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'half' ? 1 : 0;
      var dpNote = [
        'A fluke went to every visitor.',
        'Half a rollout, with no plan to learn from it.',
        f.froze ? 'The plan was right, but you hesitated and Nadia answered.' : 'You asked for the full test, without the reasons or Nadia knowing first.',
        'Not today, why, and a real answer by Tuesday, before the peak.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Leo asked who stopped the test, and mentioned mobile. You said it was significant.' : 'You never asked the person who runs the experiment platform.',
        'You asked Leo to raise it with Nadia himself.',
        '',
        'You told Leo the alert was yours, and worked out with him how to resume the test.'][co];

      var tb = f.rules ? 3 : f.lengthRule ? 2 : f.strictRule ? 1 : 0;
      if (f.shipped) tb = Math.min(tb, 1);
      var tbNote = [
        'Shipping on any significant result is how this one shipped.',
        f.shipped ? 'Today a fluke shipped. Whatever the rules say, that happened.' : 'A stricter threshold still breaks if you check every day and stop on the first hit.',
        'A minimum length helps, but the main metric and the stopping rule matter as much.',
        'A plan written in advance, no early stopping, secondary metrics as leads, and alerts at the planned end.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: plan, metrics and peeking', score: ev, note: evNote },
          { name: 'Speaking up, and owning the alert', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Leo', score: co, note: coNote },
          { name: 'Honest uncertainty', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '2:00 · “Confirm the result”', you: first, match: !!f.acked,
            expert: '“I’ll check it against the plan. And the test stopped because of my alert, which fires on the first 0.05.”',
            why: 'If you built the thing that triggered the decision, you know exactly where to look.' },
          { moment: 'Summary or plan?', you: f.sawPlan ? 'You read the plan.' : f.sawSummary ? 'You read the summary.' : 'Neither.', match: !!f.sawPlan,
            expert: 'Read the plan: 14 days, bookings as the main metric, stopped on day 4 with no clear difference.',
            why: 'A result only means something against the question the test was set up to answer.' },
          { moment: 'The alert you built', you: f.sawPeek ? (f.fixed ? 'You found it, fixed it, and resumed the test.' : 'You found it, and left it.') : 'You didn’t look.', match: !!(f.sawPeek && f.fixed),
            expert: 'Saw the daily p-values and the any-metric alert, resumed the test to day 14, and changed the alert.',
            why: '“Not yet” lands better with a date attached.' },
          { moment: 'Leo, asking who stopped it', you: f.mateWith ? 'My alert; help me resume it.' : f.mateAlone ? 'Raise it yourself.' : f.mateDismissed ? '“It came up significant.”' : 'You didn’t ask.', match: !!f.mateWith,
            expert: 'Told Leo the alert was yours and asked him to resume the test and look at mobile with you.',
            why: 'The platform owner knew it could resume the same day, and why mobile was slow.' },
          { moment: 'Telling Nadia', you: f.mgrEvidence ? 'Not yet, owned, and Tuesday.' : f.mgrPartial ? 'A doubt.' : f.mgrAllGood ? '“A clear win.”' : 'You didn’t talk to her.', match: !!f.mgrEvidence,
            expert: 'Gave Nadia the plan, the eleven metrics and the alert, and a date for the real answer.',
            why: 'Turning “no” into “Tuesday” is what lets a lead back you.' },
          { moment: '2:37 · “Can we ship today?”', you: f.finished ? (f.lateFix ? 'Run it to day 14, without the why.' : f.froze ? 'You hesitated.' : 'Not today; Tuesday, and why.') : f.half ? 'Ship to half.' : 'Ship it.', match: !!(f.finished && !f.lateFix && !f.froze),
            expert: '“Not today. No clear difference on bookings, maybe worse on mobile. A real answer Tuesday, before the peak.”',
            why: 'Honest uncertainty, plus how and when it gets resolved, is something a VP can plan around.' }
        ]
      };
    },

    reflect: [
      'When did you last stop looking at a result because it said what you hoped?',
      'How many things does your team measure in a test? How many could look good by luck?',
      'Which of your tools makes it easy to do the wrong thing quickly?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.finished) return 'endFinished';
    return f.half ? 'endHalf' : 'endShipped';
  }
})();
