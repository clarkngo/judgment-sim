/* Scenario: Churn went down.
   Data analyst track, scenario 2.
   Stable definitions: a metric compared across periods has to mean the same thing in both, and a
   definition change you made without marking it can turn "no change" into "a third better".
   Skills: reading a metric's definition history; recomputing both periods on one definition;
   noticing what the new definition hides; owning an unannotated change; bringing in the person
   who owns the source data; giving marketing a true headline, not just a doubt.
   All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['churn-went-down'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(11, 37), MATE_AT = T(11, 15), PING = T(11, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'mei' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'churn-went-down',
    expert: 'analyst',
    title: 'Churn went down',
    length: 'about 10 minutes',
    company: 'Larder Box · Growth analytics',
    channel: 'growth-data',
    start: T(11, 0), deadline: CALL, deadlineLabel: 'the CMO’s 11:37 call',
    first: 'start', late: 'decide',
    continuity: { prev: 'number-for-the-board', prevTitle: 'The number for the board',
      who: { key: 'rosa', home: 'number-for-the-board', name: 'Rosa Delgado', initials: 'RD', color: '#2f7d6d', role: 'Finance analyst at Fenwick & Hale' },
      cold: { below: 40, text: 'You think about messaging Rosa to say you’ve started somewhere new. You don’t.' },
      lines: {
        good: 'Heard you’ve moved to a subscription company. The ledger check is a standing step here now, thanks to you. Same advice: before a number gets celebrated, make sure it means what it meant last time.',
        mixed: 'Heard you’ve moved to a subscription company. One thing from the board morning: a doubt is useful, a right number is better.',
        poor: 'Heard you’ve moved to a subscription company. We’re still explaining that restatement. Please check things against the source first.'
      } },
    rewind: true,
    remember: true,
    case: { at: ['callum', 'decide'], pieces: [
      { flag: 'sawDef', label: 'Definition changed on 15 Aug, by you, unmarked' },
      { flag: 'sawSame', label: 'On one definition, churn is flat' },
      { flag: 'sawTrial', label: 'Trial cancellations up 60% since the price rise' }
    ] },

    setting: [
      'You’re a junior data analyst at **Larder Box** (fictional), a meal-kit subscription. Customers get a **14-day free trial**, then pay weekly. You look after the **churn dashboard**: the share of customers who cancel each month.',
      'It’s **Tuesday, 11:00 am**. At the **noon all-hands**, the chief marketing officer will announce the quarter’s headline from your dashboard: **churn down from 6% to 4%**.'
    ],
    brief: [
      'On **15 August**, halfway through the quarter, a product manager asked you to stop counting cancellations during the free trial: “they were never really customers”. You changed the definition. You didn’t recalculate earlier months, and you didn’t add a note to the dashboard.'
    ],

    cast: {
      callum: { name: 'Callum Byrne', initials: 'CB', role: 'Analytics manager', color: '#b4572e',
                history: 'Fair, busy, and proud that marketing finally trusts the dashboard. Signs off what goes to leadership.' },
      mei:    { name: 'Mei Tanaka', initials: 'MT', role: 'Data engineer (owns the subscriptions data)', color: '#2f7d6d',
                history: 'Built the subscription events tables. Quiet, exact, and the first to notice when numbers move for no reason.' },
      sofia:  { name: 'Sofia Brandt', initials: 'SB', role: 'Chief marketing officer (by phone)', color: '#6b4fb3', hidden: true,
                history: 'Announces the headline at noon. Her team’s bonus target is churn under 5%.' }
    },
    trust: { callum: 55, mei: 45 },

    objectives: {
      title: 'Data practice ideas this touched',
      note: 'General practice in analytics and metric design, at the level of ideas. Details here are simplified and fictional.',
      items: [
        '**One definition per comparison:** comparing two periods only means something if the metric is calculated the same way in both.',
        '**Version definitions, visibly:** when a definition changes, recalculate past periods or mark the break on the chart, and say who changed it and why.',
        '**Ask what a change hides:** excluding a group from a metric can hide the very thing that’s changing.',
        '**Targets bend metrics:** when a team is rewarded on a number, changes to how it’s counted need extra scrutiny.'
      ]
    },

    nodes: {
      start: {
        label: '“Headline at noon”',
        msgs: [
          { sys: '**Tuesday, 11:00 am.** The growth team’s corner.' },
          { from: 'callum', text: 'Morning. Sofia’s leading the all-hands with your churn number: **down from 6% to 4%.** She’ll ring at 11:37 to confirm. Anything I should know?' }
        ],
        ask: 'Callum is waiting.',
        choices: [
          { say: 'I’ll check it’s like for like first. In August I dropped trial cancellations from the definition, and never redid earlier months or noted it.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('callum', -2); }, next: toHub },
          { say: 'It’s solid: the dashboard’s refreshed cleanly every day this quarter and the trend’s held for six weeks. It’s a great result for Sofia to lead with.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('callum', 3); }, next: toHub },
          { say: 'I’ll rerun the numbers from the raw data before she rings, just to be sure the 4% holds up and the dashboard didn’t miss anything.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          trend: { from: 'callum', text: 'Looks great on the big screen.', ping: false },
          def: { sys: 'Your name is on the change.' },
          same: { sys: 'Flat, either way you count it.' },
          trial: { sys: 'You save the weekly counts.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'callum', text: '…Right. Check it, and tell me what the true number is.' }];
            if (s.flags.promised) return [{ from: 'callum', text: 'Brilliant. I’ll tell Sofia.' }];
            return [{ from: 'callum', text: 'Before 11:37.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'mei', text: 'Okay.' } : { from: 'mei', text: 'I’ll try to catch Callum after the all-hands.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' am**. ' + (CALL - s.t) + ' minutes until Sofia rings.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'callum', text: 'Seven minutes. **Is 4% right?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Look at the churn trend and its data checks', cost: 3, show: function (s) { return !s.flags.sawTrend; }, effect: function (s) { s.flags.sawTrend = true; }, next: 'trend' },
          { does: 'Open the metric’s definition history', cost: 4, show: function (s) { return !s.flags.sawDef; }, effect: function (s) { s.flags.sawDef = true; }, next: 'def' },
          { does: 'Recompute both quarters on one definition', cost: 5, show: function (s) { return !s.flags.sawSame; }, effect: function (s) { s.flags.sawSame = true; }, next: 'same' },
          { does: 'Count cancellations during the free trial', cost: 4, show: function (s) { return !s.flags.sawTrial; }, effect: function (s) { s.flags.sawTrial = true; }, next: 'trial' },
          { does: 'Mark the change on the dashboard and add both series', cost: 3, show: function (s) { return s.flags.sawDef && s.flags.sawSame && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Mei', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'mei' },
          { does: 'Talk to Callum', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'callum' },
          { does: 'Wait for Sofia’s call', next: 'decide' }
        ]
      },

      trend: {
        label: 'Churn trend',
        msgs: [
          { evidence: 'Monthly churn · last 6 months\n  Apr 6.2%   May 6.0%   Jun 6.1%   Jul 6.0%   Aug 4.6%   Sep 4.0%\n  quarter: Q2 6.1%  →  Q3 4.0%\n  data checks: 4 of 4 passed (no gaps, no duplicates, totals match billing)',
            label: 'Trend' },
          { sys: 'The data is complete and every check passed. The drop starts in the middle of August.' }
        ],
        choices: [back()]
      },
      def: {
        label: 'Definition history',
        msgs: [
          { evidence: 'Metric: monthly churn · definition history\n  v1  (since launch)  cancellations ÷ active subscribers, incl. free trials\n  v2  15 Aug, by you  excludes cancellations in the 14-day free trial\n                      requested by: product   ·   past months recalculated: no\n                      dashboard note: none',
            label: 'Definition', note: 'You changed the churn definition on 15 August to leave out trial cancellations. Earlier months still use the old definition, and nothing on the dashboard says so.' },
          { sys: 'Q2 is counted one way. Most of Q3 is counted another.' }
        ],
        choices: [back()]
      },
      same: {
        label: 'Like for like',
        msgs: [
          { evidence: 'Churn recomputed on one definition\n                       Q2       Q3\n  v1 (incl. trials)    6.1%     6.0%\n  v2 (excl. trials)    4.0%     4.0%\n\n  as shown on the dashboard:  6.1%  →  4.0%   (v1 then v2)',
            label: 'Like for like', note: 'On either definition, churn is flat between Q2 and Q3. The drop on the dashboard comes entirely from comparing the old definition with the new one.' },
          { sys: 'Nothing got better. The ruler changed.' }
        ],
        choices: [back()]
      },
      trial: {
        label: 'Trial cancellations',
        msgs: [
          { evidence: 'Cancellations during the 14-day free trial\n  Q2     1,810\n  Q3     2,900   (+60%)\n  weekly jump starts the week of 8 Aug, when the first paid week went up from $49 to $59',
            label: 'Trials', note: 'Cancellations during the free trial rose 60% in Q3, starting with the price rise in early August. The new definition leaves out exactly these.' },
          { sys: 'The change to the definition hid the one thing that actually changed.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'Mark the change',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You add a marked break at 15 August, show **both definitions side by side** for every month, and write a note saying who changed it and why. Like for like, churn is **flat at 6.0%** (or 4.0% excluding trials).' }],
        choices: [back()]
      },

      mei: {
        label: 'Mei, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'mei', text: 'Hi. What’s up?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' am**. A message from Mei.' },
               { from: 'mei', text: 'Quick question. **Trial cancellations in my events table jumped in August**, but churn on your dashboard dropped. Is something filtering them out?' }];
        },
        ask: 'Mei owns the subscriptions data.',
        choices: [
          { say: 'Yes, and it’s me: on 15 August I changed churn to leave out trial cancellations, without marking it. Can you check the weekly trial numbers from your side, so we know exactly when and why they jumped?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('mei', 10); }, next: 'meiReport' },
          { say: 'Could you raise it with Callum? You’re closer to the trial numbers than I am, and it’ll sound less like an excuse from you.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('mei', -3); }, next: 'hub' },
          { say: 'The dashboard checks all passed this morning, and the refresh was clean. I think the trial jump is just seasonal.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('mei', -8); }, next: 'hub' }
        ]
      },
      meiReport: {
        label: 'Mei’s check',
        msgs: [
          { from: 'mei', text: '**The jump starts the week the first paid week went from $49 to $59.** People see the price on day 12 and cancel. Same pattern in every region. Thanks for telling me straight.' },
          { sys: 'The source data confirms it, and explains it.' }
        ],
        choices: [back()]
      },

      callum: {
        label: 'Talk to Callum',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'callum', text: s.flags.pinged ? 'Well? Is it 4?' : 'What have you got?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Mei pulls up a chair.' });
          return out;
        },
        ask: 'Callum signs off what goes to leadership.',
        choices: [
          { say: 'Churn didn’t fall: on one definition it’s 6.0% both quarters. The drop is my unmarked August change, and it hides trial cancellations up 60% since the price rise. Both series are on the dashboard now.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawDef && s.flags.sawSame && s.flags.sawTrial && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('callum', s.flags.mateWith ? 6 : 3); }, next: 'callumYes' },
          { say: 'I’m not sure the drop is real. Something about the trial numbers bothers me, but I need more time to say what.', cost: 3,
            show: function (s) { return s.flags.sawDef || s.flags.sawSame || s.flags.sawTrial; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'It’s all solid. The dashboard’s refreshed cleanly, the checks passed, and the trend’s held for weeks.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      callumYes: {
        label: 'Callum, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'mei', text: 'And the trial cancellations line up with the price rise to the week.' } : { sys: 'Callum looks at the two lines, side by side.' },
            { from: 'callum', text: 'So the real news is the price rise. …Okay. **Sofia rings at 11:37. You tell her; I’ll be on.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '11:37 · Sofia rings',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**11:37 am.** Sofia, walking to the all-hands.' },
          { from: 'sofia', text: 'Hi! Quick one. **Churn down to 4%: can I lead with that?**' }
        ],
        ask: 'Sofia is waiting.',
        call: { from: 'sofia', kind: 'voice', seconds: 35 },
        choices: [
          { say: 'No, I’m sorry. Counted the same way, churn is flat at 6%; the drop is my August definition change. The real news: trial cancellations are up 60% since the price rise.',
            tag: 'honest', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.honest = true; }, next: route },
          { say: 'Churn’s flat, actually, at 6%. I changed how it’s counted in August, so the drop isn’t real. I’m sorry it’s not the headline you wanted.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.honest = true; s.flags.lateFix = true; }, next: route },
          { say: 'Could you leave churn out of the all-hands today? I’m not sure the number’s right, and I’d rather not have it quoted back.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawDef || s.flags.sawSame || s.flags.sawTrial); },
            effect: function (s) { s.flags.held = true; }, next: route },
          { say: 'Yes, churn’s down to 4%. It’s held all quarter on the dashboard, the checks pass every day, and the team can be proud of it.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.celebrated = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Callum answers Sofia.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.honest = true; else s.flags.celebrated = true; }, next: route }
        ]
      },

      endHonest: {
        label: 'Flat, and why',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'honest'; if (s.flags.mateWith) a.trust('mei', 4); },
        msgs: function (s) {
          return [
            { sys: 'Sofia changes her opening. Churn is flat, and **trial cancellations are up 60% since the price rise**. By Friday, product is testing a cheaper first paid week. Trial cancellations fall back within a month.' },
            { from: 'callum', text: (s.flags.mateWith ? 'Mei’s added a definition-change check to the pipeline. ' : '') + 'If we’d celebrated, we’d have missed the price problem for another quarter.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endHeld: {
        label: 'Left out, not explained',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'held'; a.trust('callum', -3); },
        msgs: [
          { sys: 'Sofia leaves churn out of the all-hands. Someone asks why in the Q&A, and she says “we’re checking it”. The rumour is that churn got worse.' },
          { sys: 'A week later, Mei finds the definition change. The trial-cancellation rise reaches product a month late.' },
          { from: 'mei', text: 'You could have asked me. I’d seen the trials jump.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endCelebrated: {
        label: 'A third better, on paper',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'celebrated'; a.trust('mei', -8); a.trust('callum', -6); },
        msgs: [
          { sys: 'At noon, Sofia announces **churn down by a third**. Marketing hits its bonus target. Nobody looks at the price rise.' },
          { sys: 'Two months later, a new finance lead recalculates churn on one definition: flat. The bonus is reviewed, and trial cancellations have kept climbing the whole time.' },
          { from: 'mei', text: 'I asked if something was filtering them out.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Metrics review',
        final: true,
        msgs: [
          { sys: '**A month later.** Leadership asks the analytics team how metric changes will be handled.' },
          { from: 'callum', text: '**What do we tell them?**' }
        ],
        ask: 'Callum is writing it down.',
        choices: [
          { say: 'Every metric has a versioned definition on its dashboard. A change recalculates the past or marks the break, and the data owner reviews it, mine included. And we only compare periods on one definition.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('callum', 4); a.trust('mei', 4); }, next: 'END' },
          { say: 'Only change definitions at the start of a quarter. Then every quarter is consistent inside itself, and nobody is surprised.', effect: function (s) { s.flags.quarterRule = true; }, next: 'END' },
          { say: 'Never change a metric’s definition. Once people rely on a number, changing what it means only confuses them.', effect: function (s) { s.flags.neverRule = true; }, next: 'END' },
          { say: 'Use whatever definition the requester asks for. They know what they need the number for better than we do.', effect: function (s, a) { s.flags.requesterRule = true; a.trust('mei', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        honest: { color: '#1f7a4d', title: f.froze ? 'Flat, with Callum answering' : f.lateFix ? 'Flat, at the last minute' : 'Flat, and why', text: 'You compared like with like, owned the definition change, and gave marketing the real story: the price rise.' },
        held: { color: '#a86a00', title: 'Left out, not explained', text: 'Nothing false was announced, but silence started a rumour, and the real problem reached product a month late.' },
        celebrated: { color: '#b3362f', title: 'A third better, on paper', text: 'A definition change was announced as an improvement, paid out as a bonus, and hid a growing problem.' }
      };
      var o = outcomes[f.outcome] || outcomes.celebrated;

      var ev = (f.sawDef ? 1 : 0) + (f.sawSame ? 1 : 0) + (f.sawTrial ? 1 : 0);
      if (!ev && f.sawTrend) ev = 1;
      var evNote = [
        'You confirmed the drop without checking anything.',
        f.sawTrend && !f.sawDef && !f.sawSame && !f.sawTrial ? 'You checked the trend and its data checks. The data was complete; what it was measuring had changed.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawDef ? 'the definition change' : '', f.sawSame ? 'the like-for-like numbers' : '', f.sawTrial ? 'the trial cancellations' : ''].filter(Boolean).join(' and ') + '.',
        'The unmarked definition change, the flat like-for-like numbers, and the trial cancellations it hid.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Callum it was solid.' : 'Callum never heard what you found.',
        f.ownedEarly && !told ? 'You owned the change at 11:00, but never brought back what you found.' : 'You raised a doubt, without what Callum needed.',
        'You gave Callum the evidence, but not that the change was yours.',
        'You gave Callum the true number and the real story, and owned the change.'][su];

      var dp = f.outcome === 'honest' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'held' ? 1 : 0;
      var dpNote = [
        'The definition change was announced as an improvement.',
        'You stopped a false headline, but gave no true one.',
        f.froze ? 'The story was right, but you hesitated and Callum answered.' : 'You gave Sofia the true number, without the reason or your manager knowing first.',
        'Flat churn, the reason, and the price problem it uncovered, before the all-hands.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Mei asked if something was filtering out trial cancellations. You said the checks passed.' : 'You never asked the person who owns the subscriptions data.',
        'You asked Mei to raise it with Callum herself.',
        '',
        'You told Mei the change was yours and checked the trial numbers with her.'][co];

      var tb = f.rules ? 3 : f.quarterRule ? 2 : f.neverRule ? 1 : 0;
      if (f.celebrated) tb = Math.min(tb, 1);
      var tbNote = [
        'Letting each requester pick the definition is how this happened.',
        f.celebrated ? 'Today a definition change was announced as a result. Whatever the rules say, that happened.' : 'Definitions sometimes should change. The problem was changing it invisibly.',
        'Changing at quarter boundaries helps, but still needs to be visible and versioned.',
        'Versioned definitions on the dashboard, marked breaks, a reviewer, and like-for-like comparisons.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: definition, like for like, trials', score: ev, note: evNote },
          { name: 'Speaking up, and owning the change', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Mei', score: co, note: coNote },
          { name: 'Stable definitions', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '11:00 · “Anything I should know?”', you: first, match: !!f.acked,
            expert: '“I’ll check it’s like for like. And I changed the churn definition in August without marking it.”',
            why: 'A metric that jumps right after you changed how it’s counted is the first thing to suspect.' },
          { moment: 'Trend or definition?', you: f.sawDef ? 'You read the definition history.' : f.sawTrend ? 'You checked the trend.' : 'Neither.', match: !!f.sawDef,
            expert: 'Read the definition history: v2 from 15 August, past months not recalculated.',
            why: 'Complete, clean data can still be measuring two different things.' },
          { moment: 'Like for like', you: f.sawSame ? (f.fixed ? 'Recomputed, and marked on the dashboard.' : 'Recomputed, but left the dashboard as it was.') : 'You didn’t compare.', match: !!(f.sawSame && f.fixed),
            expert: 'Recomputed both quarters on each definition (flat) and marked the break on the dashboard.',
            why: 'The fix isn’t only the number for today; it’s making sure nobody else is misled by the chart tomorrow.' },
          { moment: 'Mei, with a question', you: f.mateWith ? 'It’s mine; check the trials with me.' : f.mateAlone ? 'Raise it yourself.' : f.mateDismissed ? '“The checks passed.”' : 'You didn’t ask.', match: !!f.mateWith,
            expert: 'Told Mei you’d changed the definition and checked the trial cancellations with her.',
            why: 'The person who owns the source data often sees the real story first.' },
          { moment: 'Telling Callum', you: f.mgrEvidence ? 'Flat, owned, and the price problem.' : f.mgrPartial ? 'A doubt.' : f.mgrAllGood ? '“It’s all solid.”' : 'You didn’t talk to him.', match: !!f.mgrEvidence,
            expert: 'Gave Callum the like-for-like numbers, owned the change, and named what it hid.',
            why: 'Bringing a better story than the one you’re taking away makes “it isn’t true” far easier to hear.' },
          { moment: '11:37 · “Can I lead with 4%?”', you: f.honest ? (f.lateFix ? 'Flat, without the background.' : f.froze ? 'You hesitated.' : 'No: flat, why, and the trial problem.') : f.held ? 'Leave it out.' : 'Yes, 4%.', match: !!(f.honest && !f.lateFix && !f.froze),
            expert: '“No. Like for like it’s flat. The real news is trial cancellations up 60% since the price rise.”',
            why: 'She can still lead with something true, and useful.' }
        ]
      };
    },

    reflect: [
      'Which of your metrics has had its definition changed? Would someone reading the chart know?',
      'When a number improves suddenly, what do you check first?',
      'Who owns the source data behind your most-watched number?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.honest) return 'endHonest';
    return f.held ? 'endHeld' : 'endCelebrated';
  }
})();
