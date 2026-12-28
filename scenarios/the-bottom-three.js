/* Scenario: The bottom three.
   First-time manager track, scenario 6.
   Measuring what matters: a productivity tool ranks claims handlers by cases closed and how much
   they use the AI assistant. The bottom three handle the hardest claims and have the best
   outcomes. The COO wants them on improvement plans. The manager has posted the leaderboard
   every Friday.
   Skills: looking at what each person's work is; checking outcomes, not activity; seeing what the
   measure made people do; owning the leaderboard; asking the person at the bottom; proposing
   measures that match the job instead of only refusing.
   All people and companies are fictional. No real product is described. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['the-bottom-three'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(16, 37), MATE_AT = T(16, 15), PING = T(16, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'leon' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'the-bottom-three',
    title: 'The bottom three',
    length: 'about 10 minutes',
    expert: 'manager',
    company: 'Fairmont Insurance · Claims team',
    channel: 'claims-team',
    start: T(16, 0), deadline: CALL, deadlineLabel: 'Greg’s 4:37 call',
    first: 'start', late: 'decide',
    rewind: true,
    remember: true,
    continuity: { prev: 'who-pressed-send', prevTitle: 'Who pressed send?',
      who: { key: 'danny', home: 'who-pressed-send', name: 'Danny Quinlan', initials: 'DQ', color: '#2f7d6d', role: 'Communications coordinator at Bellbrook Travel' },
      cold: { below: 40, text: 'You think about messaging Danny to say you’ve moved to Fairmont. You don’t.' },
      lines: {
        good: 'Heard you’re at Fairmont now. I run the test sends now, and nobody skips them. Whatever they measure you on there, make sure it’s the thing that matters.',
        mixed: 'Heard you’re at Fairmont now. Three people missed check-in that day. Fix things for the customers first.',
        poor: 'Heard you’re at Fairmont now. I still have that warning on file. Please look for the cause, not the name.'
      } },
    case: { at: ['patricia', 'decide'], pieces: [
      { flag: 'sawCases', label: 'The bottom three handle every injury and fraud claim' },
      { flag: 'sawOutcomes', label: 'Their outcomes are the team’s best' },
      { flag: 'sawQueue', label: 'Since the leaderboard, hard claims wait three times longer' }
    ] },

    setting: [
      'Six months ago you became **team lead** of eight claims handlers at **Fairmont Insurance** (fictional). In the spring the company introduced a **productivity tool** that scores each handler weekly.',
      'It’s **Friday, 4:00 pm**. Greg, the chief operating officer, has asked every lead for their **“bottom three”** by score, to go on **performance improvement plans** on Monday. He calls at **4:37**.'
    ],
    brief: [
      'Every Friday since the tool arrived you’ve posted its **leaderboard** in the team chat, with a 🏆 for the top three. You thought it would motivate people.'
    ],

    cast: {
      patricia: { name: 'Patricia Nwankwo', initials: 'PN', role: 'Claims director (your manager)', color: '#b4572e',
                  history: 'Agreed to the tool to show the board the team is efficient. Not sure what it measures.' },
      leon:     { name: 'Leon Hartmann', initials: 'LH', role: 'Senior claims handler (your report)', color: '#2f7d6d',
                  history: 'Fourteen years in claims. Takes the injury and fraud cases. Bottom of the leaderboard.' },
      greg:     { name: 'Greg Hollins', initials: 'GH', role: 'Chief operating officer (by video)', color: '#6b4fb3', hidden: true,
                  history: 'Bought the tool. Wants the board to see it working.' }
    },
    trust: { patricia: 55, leon: 45 },

    objectives: {
      title: 'Management ideas this touched',
      note: 'General practice in leading a team, at the level of ideas.',
      items: [
        '**What gets measured gets done, including the wrong thing.** Count cases closed, and people take the quick cases. Count tool use, and people use the tool whether or not it helps.',
        '**Measure outcomes, not activity.** Cases closed and AI use are activity. Claims paid correctly, reopened claims and customer satisfaction are outcomes.',
        '**Account for difficulty.** A ranking that treats a complex injury claim like a broken phone screen punishes the people doing the hardest work.',
        '**Public leaderboards change behaviour fast.** Before you post one, ask what it will make people avoid.'
      ]
    },

    nodes: {
      start: {
        label: '“Bottom three?”',
        msgs: [
          { sys: '**Friday, 4:00 pm.** The claims floor, emptying for the weekend.' },
          { evidence: 'Productivity score · this quarter · your team\n  rank  handler           cases closed/wk   AI assistant use\n   1    Kofi Mensah             41               92%\n   …\n   6    Leon Hartmann            7               18%\n   7    Sara Whitcombe           8               22%\n   8    Joel Amari               9               25%',
            label: 'Scores', note: 'The tool ranks Leon, Sara and Joel bottom: fewer cases closed per week and low use of the AI assistant.' },
          { from: 'patricia', text: 'Greg calls at 4:37 for your bottom three. **Leon, Sara and Joel, I assume?**' }
        ],
        ask: 'Patricia is waiting.',
        choices: [
          { say: 'That’s what the tool says, but I want to check what it measures. I’ve posted that leaderboard every Friday, which may have skewed it.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('patricia', -2); }, next: toHub },
          { say: 'Yes. The scores are clear, and it’s been the same three at the bottom for weeks. The tool’s scoring everyone the same way.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('patricia', 3); }, next: toHub },
          { say: 'Probably. Let me finish going through the scores and I’ll confirm before Greg calls.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          explain: { from: 'patricia', text: 'So the tool’s clear.', ping: false },
          cases: { sys: 'Every injury claim. Every fraud review.' },
          outcomes: { sys: 'The bottom three have the best results.' },
          queue: { sys: 'Three days became nine.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'patricia', text: '…Fair. Check, then.' }];
            if (s.flags.promised) return [{ from: 'patricia', text: 'Thanks. I’ll let Greg know.' }];
            return [{ from: 'patricia', text: 'Before 4:37.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'leon', text: 'Right. Quick ones from Monday, then.' } : { from: 'leon', text: 'I’ve never spoken to Patricia about my numbers. I’ll try.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until Greg calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'patricia', text: 'Seven minutes. **Names?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Open the tool’s explanation of Leon’s score', cost: 2, show: function (s) { return !s.flags.sawExplain; }, effect: function (s) { s.flags.sawExplain = true; }, next: 'explain' },
          { does: 'Look at which claims each handler takes', cost: 4, show: function (s) { return !s.flags.sawCases; }, effect: function (s) { s.flags.sawCases = true; }, next: 'cases' },
          { does: 'Check outcomes: reopened claims and complaints', cost: 5, show: function (s) { return !s.flags.sawOutcomes; }, effect: function (s) { s.flags.sawOutcomes = true; }, next: 'outcomes' },
          { does: 'Check the complex-claims queue since spring', cost: 4, show: function (s) { return !s.flags.sawQueue; }, effect: function (s) { s.flags.sawQueue = true; }, next: 'queue' },
          { does: 'Write up measures that match the job', cost: 3, show: function (s) { return s.flags.sawCases && s.flags.sawOutcomes && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Leon', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'leon' },
          { does: 'Talk to Patricia', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'patricia' },
          { does: 'Wait for Greg’s call', next: 'decide' }
        ]
      },

      explain: {
        label: 'The tool’s explanation',
        msgs: [
          { evidence: 'Score explanation · Leon Hartmann\n  throughput           low   (7 cases closed per week)\n  AI assistant use     low   (18% of cases)\n  suggestion           “Increase use of AI drafting to raise\n                        throughput.”',
            label: 'Explanation' },
          { sys: 'It explains its score in its own terms. It doesn’t know what kind of claims Leon takes.' }
        ],
        choices: [back()]
      },
      cases: {
        label: 'Who takes what',
        msgs: [
          { evidence: 'Case mix · this quarter\n                   simple claims   injury and fraud   avg days per case\n  top five              96%              4%                0.5\n  Leon, Sara, Joel      12%             88%                3.4\n  (all of the team’s injury and fraud claims went to these three)\n  AI assistant: not approved for injury or fraud decisions',
            label: 'Case mix', note: 'Leon, Sara and Joel handle 88% complex claims, every injury and fraud case the team had, and these take seven times longer. The top five mostly handle simple ones. The AI assistant isn’t approved for injury or fraud decisions, so they can’t use it on most of their work.' },
          { sys: 'They’re bottom because they do the work nobody else does, and the tool isn’t allowed on it.' }
        ],
        choices: [back()]
      },
      outcomes: {
        label: 'Outcomes',
        msgs: [
          { evidence: 'Claim outcomes · this quarter\n                    reopened claims   complaints   customer rating\n  team average           11%              14           4.1\n  top five               15%              12           3.9\n  Leon, Sara, Joel        2%               1           4.7',
            label: 'Outcomes', note: 'Leon, Sara and Joel have the team’s best outcomes: 2% of their claims reopened against 15% for the top five, one complaint between them, and the highest customer rating.' },
          { sys: 'Fewest cases. Fewest mistakes. Happiest customers.' }
        ],
        choices: [back()]
      },
      queue: {
        label: 'The complex-claims queue',
        msgs: [
          { evidence: 'Complex claims waiting · average days\n  before the tool (Feb)     3 days\n  since the Friday leaderboard (Apr–now)   9 days\n  Team chat, Fridays: “🏆 Pace leaderboard: well done Kofi, Ama, Tom!”\n  (posted by you, 22 weeks running)',
            label: 'Queue', note: 'Since you started posting the leaderboard each Friday, the wait for complex claims has tripled, from three days to nine. People avoid the cases that lower their score.' },
          { sys: 'The leaderboard taught the team which claims to avoid.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'Measures that match the job',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You write a one-page proposal: **weight cases by complexity**, add **reopened claims, complaints and customer rating**, and stop counting AI-assistant use where it isn’t allowed. Nobody goes on a plan on the tool’s score alone; you’ll review anyone flagged against these measures. And you stop the Friday leaderboard, starting today.' }],
        choices: [back()]
      },

      leon: {
        label: 'Leon, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'leon', text: 'Hi. Before the weekend?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. A message from Leon.' },
               { from: 'leon', text: 'Bottom again this week. **Should I stop taking the injury claims so my numbers go up?** Honestly asking. Someone has to do them.' }];
        },
        ask: 'Leon takes the hardest claims.',
        choices: [
          { say: 'Please don’t; they need you. My leaderboard pushed people away from those claims. Greg wants the bottom three for plans. Can you help me show what your work really is, so I can argue for fairer measures?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('leon', 10); }, next: 'leonReport' },
          { say: 'Could you raise it with Patricia? You know your claims best, and it’ll sound better from you than from me.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('leon', -3); }, next: 'hub' },
          { say: 'Maybe try the AI assistant more, and mix in some quick claims. It would lift your numbers a lot, and Greg watches them.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('leon', -8); }, next: 'hub' }
        ]
      },
      leonReport: {
        label: 'Leon’s view',
        msgs: [
          { from: 'leon', text: '**An injury claim is a week of calls, doctors’ reports and checking. Close it fast and it comes back.** That’s why ours don’t reopen. Count that, and the difficulty, and we’re not bottom. …Thanks for asking what the work is.' },
          { sys: 'The person at the bottom of the list knows exactly what the list leaves out.' }
        ],
        choices: [back()]
      },

      patricia: {
        label: 'Talk to Patricia',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'patricia', text: s.flags.pinged ? 'Well? Names?' : 'What have you found?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Leon has sent you three of his claim files as examples.' });
          return out;
        },
        ask: 'Patricia agreed to the tool.',
        choices: [
          { say: 'No names. The bottom three handle every injury and fraud claim, where the AI isn’t allowed, and have the best outcomes: 2% reopened against 15%. My leaderboard made others avoid those claims. I’ve drafted fairer measures.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawCases && s.flags.sawOutcomes && s.flags.sawQueue && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('patricia', s.flags.mateWith ? 6 : 3); }, next: 'patriciaYes' },
          { say: 'I’m not sure the scores are fair to them. Can I look a bit closer at what they handle before Greg calls?', cost: 3,
            show: function (s) { return s.flags.sawCases || s.flags.sawOutcomes || s.flags.sawQueue; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'Leon, Sara and Joel. They’ve been at the bottom of the board for weeks, and the tool scores everyone the same way.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      patriciaYes: {
        label: 'Patricia, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { sys: 'You show Patricia one of Leon’s injury files: 31 calls, four medical reports, no reopen.' } : { sys: 'Patricia reads the outcomes table twice.' },
            { from: 'patricia', text: 'We’d have put our best people on improvement plans. …I agreed to that tool. **Tell Greg. I’ll back the proposal.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '4:37 · Greg calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**4:37 pm.** Greg, on video, with Patricia.' },
          { from: 'greg', text: 'Quick one. **Your bottom three, so HR can start the plans on Monday?**' }
        ],
        ask: 'Greg is waiting.',
        call: { from: 'greg', kind: 'video', seconds: 35 },
        choices: [
          { say: 'I won’t, because the score measures the wrong thing. They take every injury and fraud claim and have the best outcomes: 2% reopened against 15%. My leaderboard made others avoid those claims. Here’s a fairer proposal.',
            tag: 'measured', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.measured = true; }, next: route },
          { say: 'I don’t think the scores are right for this team. I’ve sent you a proposal for different measures; I’d rather wait for that.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.measured = true; s.flags.lateFix = true; }, next: route },
          { say: 'I’d rather not name anyone this week. I want to be sure before I put someone on an improvement plan.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawCases || s.flags.sawOutcomes || s.flags.sawQueue); },
            effect: function (s) { s.flags.paused = true; }, next: route },
          { say: 'Leon Hartmann, Sara Whitcombe and Joel Amari. Their scores have been lowest for weeks, and the tool treats everyone alike.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.plans = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Patricia answers Greg.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.measured = true; else s.flags.plans = true; }, next: route }
        ]
      },

      endMeasured: {
        label: 'Measuring the work',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'measured'; if (s.flags.mateWith) a.trust('leon', 4); },
        msgs: function (s) {
          return [
            { sys: 'Greg agrees to pilot the new measures on your team. Nobody goes on a plan. Without the leaderboard, complex claims start getting picked up again; within two months the wait is back to four days.' },
            { from: 'patricia', text: (s.flags.mateWith ? 'Leon’s helping design the difficulty weighting. ' : '') + 'Greg wants every team on the new measures next quarter. He said the board cares about reopened claims more than he thought.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endPaused: {
        label: 'Not this week',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'paused'; a.trust('patricia', -3); },
        msgs: [
          { sys: 'Greg lets your team skip a week. Nobody goes on a plan, but the tool and the leaderboard carry on, and the complex-claims queue keeps growing.' },
          { sys: 'Next month he asks again, and you still have nothing to offer instead.' },
          { from: 'leon', text: 'Saying no bought us a month. Saying what to count instead would have fixed it.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endPlans: {
        label: 'Improvement plans',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'plans'; a.trust('leon', -8); a.trust('patricia', -6); },
        msgs: [
          { sys: 'Leon, Sara and Joel go on improvement plans. Leon resigns within a month; Sara starts taking only simple claims to raise her score. Joel is off with stress.' },
          { sys: 'By the next quarter, injury claims wait three weeks, and reopened claims across the team have doubled. The tool shows the team’s best productivity ever.' },
          { from: 'leon', text: 'I asked if I should stop taking the injury claims. I suppose I have.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Leadership meeting',
        final: true,
        msgs: [
          { sys: '**A month later.** Greg asks the leads how Fairmont should measure claims handlers.' },
          { from: 'patricia', text: '**What do we tell him?**' }
        ],
        ask: 'Patricia is writing it down.',
        choices: [
          { say: 'Measure outcomes, weighted by difficulty, not activity or tool use. No plan on a score alone: a lead reviews it with the person. And no public leaderboards; mine taught people which claims to avoid.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('patricia', 4); a.trust('leon', 4); }, next: 'END' },
          { say: 'Leads review the bottom three before any plan goes ahead. A person checks every case the tool flags, so nobody is judged by a number.', effect: function (s) { s.flags.reviewRule = true; }, next: 'END' },
          { say: 'Drop the tool entirely. If it scores our best people lowest, it’s doing more harm than good to the team.', effect: function (s) { s.flags.dropRule = true; }, next: 'END' },
          { say: 'Keep the scores; they’re objective. Everyone is measured the same way, which is fairer than a manager’s opinion.', effect: function (s, a) { s.flags.scoreRule = true; a.trust('leon', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        measured: { color: '#1f7a4d', title: f.froze ? 'Measuring the work, with Patricia answering' : f.lateFix ? 'Measuring the work, explained late' : 'Measuring the work', text: 'You looked at what the score counted and what it missed, owned the leaderboard, protected your best people, and offered measures that fit the job.' },
        paused: { color: '#a86a00', title: 'Not this week', text: 'Nobody went on a plan, but the measures that caused it stayed, with nothing proposed in their place.' },
        plans: { color: '#b3362f', title: 'Improvement plans', text: 'The people doing the hardest work, with the best results, were put on improvement plans.' }
      };
      var o = outcomes[f.outcome] || outcomes.plans;

      var ev = (f.sawCases ? 1 : 0) + (f.sawOutcomes ? 1 : 0) + (f.sawQueue ? 1 : 0);
      if (!ev && f.sawExplain) ev = 1;
      var evNote = [
        'You didn’t look past the ranking.',
        f.sawExplain && !f.sawCases && !f.sawOutcomes && !f.sawQueue ? 'You read the tool’s explanation. It explains its score, not the work.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawCases ? 'the case mix' : '', f.sawOutcomes ? 'the outcomes' : '', f.sawQueue ? 'the queue' : ''].filter(Boolean).join(' and ') + '.',
        'What they do, how well they do it, and what the leaderboard made everyone else do.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You gave Patricia the three names.' : 'Patricia never heard what you found.',
        f.ownedEarly && !told ? 'You owned the leaderboard at 4:00, but never brought back what you found.' : 'You doubted the scores, without what Patricia needed.',
        'You gave Patricia the evidence, but not that the leaderboard was yours.',
        'You gave Patricia the evidence and a proposal, and owned the leaderboard.'][su];

      var dp = f.outcome === 'measured' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'paused' ? 1 : 0;
      var dpNote = [
        'You put your best handlers forward for improvement plans.',
        'You refused, with nothing to offer instead.',
        f.froze ? 'The plan was right, but you hesitated and Patricia answered.' : 'You sent a proposal, without making the case to Greg.',
        'No plans, the evidence, a better measure, and your director behind it.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Leon asked if he should stop taking injury claims. You suggested quick ones and the AI.' : 'You never asked Leon about his work.',
        'You sent Leon to argue for himself.',
        '',
        'You owned the leaderboard to Leon and asked him what the score misses.'][co];

      var tb = f.rules ? 3 : f.reviewRule ? 2 : f.dropRule ? 1 : 0;
      if (f.plans) tb = Math.min(tb, 1);
      var tbNote = [
        'Scores that count activity aren’t objective about the work; they’re objective about the wrong thing.',
        f.plans ? 'Today the best handlers went on improvement plans. Whatever the rule says, that happened.' : 'Dropping the tool loses the data; the problem was what it counted.',
        'A lead’s review helps, but the score still pushes people away from the hard work.',
        'Outcomes, difficulty, no tool-use targets, review before plans, and no public leaderboards.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: cases, outcomes, queue', score: ev, note: evNote },
          { name: 'Speaking up, and owning the leaderboard', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Leon', score: co, note: coNote },
          { name: 'Measuring what matters', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '4:00 · “Leon, Sara and Joel?”', you: first, match: !!f.acked,
            expert: '“That’s what the tool says. I want to check what it measures, and I’ve posted the leaderboard every week.”',
            why: 'If you amplified the measure, you’re the first person who should question it.' },
          { moment: 'The score, or the work?', you: f.sawCases ? 'You looked at the case mix.' : f.sawExplain ? 'You read the tool’s explanation.' : 'Neither.', match: !!f.sawCases,
            expert: 'Looked at the case mix: the bottom three take every injury and fraud claim.',
            why: 'A ranking without difficulty punishes whoever takes the hard cases.' },
          { moment: 'Something better', you: f.fixed ? 'You wrote measures that match the job.' : f.sawOutcomes ? 'You saw the outcomes, but proposed nothing.' : 'You didn’t check outcomes.', match: !!f.fixed,
            expert: 'Proposed weighting by difficulty, counting outcomes, and stopping the leaderboard.',
            why: 'A no needs a better yes beside it, or the same request comes back next month.' },
          { moment: 'Leon, asking', you: f.mateWith ? 'Don’t stop; my leaderboard; show me the work.' : f.mateAlone ? 'Raise it with Patricia.' : f.mateDismissed ? '“Try the AI, and quick ones.”' : 'You didn’t ask.', match: !!f.mateWith,
            expert: 'Told Leon not to stop, owned the leaderboard, and asked what the score misses.',
            why: 'The person at the bottom of a bad measure can tell you exactly what it leaves out.' },
          { moment: 'Telling Patricia', you: f.mgrEvidence ? 'No names; evidence; a proposal; owned.' : f.mgrPartial ? 'A doubt.' : f.mgrAllGood ? 'The three names.' : 'You didn’t talk to her.', match: !!f.mgrEvidence,
            expert: 'Gave Patricia the case mix, outcomes and queue, a proposal, and owned the leaderboard.',
            why: 'Patricia agreed to the tool. Evidence and a proposal let her change course with you.' },
          { moment: '4:37 · “Your bottom three?”', you: f.measured ? (f.lateFix ? 'A proposal, without the case.' : f.froze ? 'You hesitated.' : 'No; here’s why, and a better measure.') : f.paused ? 'Not this week.' : 'The three names.', match: !!(f.measured && !f.lateFix && !f.froze),
            expert: '“I won’t put them forward. They do the hardest claims best. Here’s a measure that shows it.”',
            why: 'Protect the people, fix the measure, and give the COO something to take to the board.' }
        ]
      };
    },

    reflect: [
      'What does your team get measured on? What would someone do to raise their score?',
      'Who on your team takes the work that makes their numbers look worse?',
      'Have you shared a ranking that changed what people chose to work on?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.measured) return 'endMeasured';
    return f.paused ? 'endPaused' : 'endPlans';
  }
})();
