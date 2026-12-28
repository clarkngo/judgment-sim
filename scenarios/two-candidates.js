/* Scenario: Two candidates, one promotion.
   First-time manager track, scenario 3.
   Judging work, not visibility: a new team lead is about to put forward the agent they see every
   day, whose ticket count is highest. The remote agent handles most escalations and trains the
   new starters, and the lead has cancelled five of her six one-to-ones.
   Skills: looking at what the work is, not how much; asking who else sees it; checking your own
   calendar; owning the cancelled one-to-ones; asking the candidate; building the case on criteria.
   All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['two-candidates'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(14, 37), MATE_AT = T(14, 15), PING = T(14, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'beatriz' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'two-candidates',
    title: 'Two candidates, one promotion',
    length: 'about 10 minutes',
    expert: 'manager',
    company: 'Ridgeway Logistics · Customer operations',
    channel: 'support-leads',
    start: T(14, 0), deadline: CALL, deadlineLabel: 'the panel’s 2:37 call',
    first: 'start', late: 'decide',
    rewind: true,
    remember: true,
    continuity: { prev: 'date-you-promised', prevTitle: 'The date you promised',
      who: { key: 'mateo', home: 'date-you-promised', name: 'Mateo Ferraz', initials: 'MF', color: '#2f7d6d', role: 'Designer at Saltwick Studio' },
      cold: { below: 40, text: 'You think about messaging Mateo to say you’ve started at Ridgeway. You don’t.' },
      lines: {
        good: 'Heard you’re at Ridgeway now. I still take my leave, every time. Look out for the ones on your team who never ask for anything.',
        mixed: 'Heard you’re at Ridgeway now. The launch slipped, but I slept. Next time, find the part that fits.',
        poor: 'Heard you’re at Ridgeway now. I’m back after being off sick. Please notice the quiet ones sooner.'
      } },
    case: { at: ['simon', 'decide'], pieces: [
      { flag: 'sawCases', label: 'Beatriz takes 80% of escalations, each 4× longer' },
      { flag: 'sawTraining', label: 'She trained four of the last five new starters' },
      { flag: 'sawOneToOnes', label: 'You cancelled five of her six one-to-ones' }
    ] },

    setting: [
      'Three months ago you became **team lead** of nine customer-support agents at **Ridgeway Logistics** (fictional). Most work in the office; two work from home.',
      'It’s **Tuesday, 2:00 pm**. You must put forward **one person** for the new **senior agent** role. The promotion panel calls at **2:37** for your recommendation.'
    ],
    brief: [
      'Your draft names **Jake Turner**: he sits next to you, closes the most tickets and is great in meetings. Beatriz Alves works from home. You’ve **cancelled five of her last six one-to-ones**, usually for something in the office.'
    ],

    cast: {
      simon:   { name: 'Simon Okoro', initials: 'SO', role: 'Head of customer operations (your manager)', color: '#b4572e',
                 history: 'Likes Jake too. Wants a recommendation the panel won’t argue with.' },
      beatriz: { name: 'Beatriz Alves', initials: 'BA', role: 'Support agent, works from home (your report)', color: '#2f7d6d',
                 history: 'Six years at Ridgeway. Takes the calls nobody else wants. Rarely mentions it.' },
      naomi:   { name: 'Naomi Feld', initials: 'NF', role: 'HR partner, chairs the panel (by video)', color: '#6b4fb3', hidden: true,
                 history: 'Asks every manager the same question: what’s your evidence?' }
    },
    trust: { simon: 55, beatriz: 45 },

    objectives: {
      title: 'Management ideas this touched',
      note: 'General practice in leading a team, at the level of ideas.',
      items: [
        '**Visibility isn’t performance.** People you see every day feel like your best people. That’s proximity, not evidence, and it falls hardest on remote and quieter staff.',
        '**Count the right thing.** Volume rewards whoever takes the easy work. Look at what the work is: difficulty, outcomes, and what people do for others.',
        '**Your own calendar is evidence too.** Who you meet, and whose meetings you cancel, shapes what you know about them.',
        '**Judge against the role’s criteria, in writing.** Write the evidence for each candidate against the same criteria before you decide, and tell the one who isn’t chosen exactly what would change it.'
      ]
    },

    nodes: {
      start: {
        label: '“Jake, right?”',
        msgs: [
          { sys: '**Tuesday, 2:00 pm.** The support floor.' },
          { from: 'simon', text: 'Panel calls at 2:37. **Jake, right?** Seems obvious.' }
        ],
        ask: 'Simon is waiting.',
        choices: [
          { say: 'I’d like to check first. Jake’s who I see most, and I’ve cancelled most of my one-to-ones with Beatriz, so I may not know her work.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('simon', -2); }, next: toHub },
          { say: 'Jake. He closes the most tickets on the team, he’s great in meetings, and I see the quality of his work every day.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('simon', 3); }, next: toHub },
          { say: 'Probably. I’m finishing the write-up now, and I’ll make sure the case is solid before the panel.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          board: { from: 'simon', text: 'See? Jake.', ping: false },
          cases: { sys: 'Eighty percent of the hard ones.' },
          training: { sys: 'Four of five new starters. All hers.' },
          calendar: { sys: 'Five cancelled. All hers.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'simon', text: '…Fair. Check, then.' }];
            if (s.flags.promised) return [{ from: 'simon', text: 'Good. Easy one.' }];
            return [{ from: 'simon', text: 'Before 2:37.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'beatriz', text: 'Okay. Thanks anyway.' } : { from: 'beatriz', text: 'I don’t really know Simon. I’ll try.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until the panel calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'simon', text: 'Seven minutes. **Jake?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Check the tickets-closed leaderboard', cost: 3, show: function (s) { return !s.flags.sawBoard; }, effect: function (s) { s.flags.sawBoard = true; }, next: 'board' },
          { does: 'Look at what kind of cases each one handles', cost: 4, show: function (s) { return !s.flags.sawCases; }, effect: function (s) { s.flags.sawCases = true; }, next: 'cases' },
          { does: 'Read the new starters’ feedback', cost: 4, show: function (s) { return !s.flags.sawTraining; }, effect: function (s) { s.flags.sawTraining = true; }, next: 'training' },
          { does: 'Check your own calendar', cost: 4, show: function (s) { return !s.flags.sawOneToOnes; }, effect: function (s) { s.flags.sawOneToOnes = true; }, next: 'calendar' },
          { does: 'Rewrite the case against the role’s criteria', cost: 3, show: function (s) { return s.flags.sawCases && s.flags.sawOneToOnes && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Beatriz', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'beatriz' },
          { does: 'Talk to Simon', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'simon' },
          { does: 'Wait for the panel’s call', next: 'decide' }
        ]
      },

      board: {
        label: 'Leaderboard',
        msgs: [
          { evidence: 'Tickets closed · last 6 months\n  Jake Turner      1,140   ★ top of team\n  …\n  Beatriz Alves      610   (8th of 9)',
            label: 'Leaderboard' },
          { sys: 'Jake closes nearly twice as many. The board doesn’t say which tickets.' }
        ],
        choices: [back()]
      },
      cases: {
        label: 'Case types',
        msgs: [
          { evidence: 'Case mix · last 6 months\n                     escalations   avg time   satisfaction\n  Jake Turner           6%          9 min        4.4\n  Beatriz Alves        80%         38 min        4.8\n  (escalations: lost freight, damaged goods, angry key accounts)',
            label: 'Case mix', note: 'Beatriz handles 80% of the team’s escalations: lost freight, damage, angry key accounts. They take four times longer, and her customers rate her higher than anyone. Jake’s tickets are mostly quick ones.' },
          { sys: 'She has fewer tickets because she takes the hard ones.' }
        ],
        choices: [back()]
      },
      training: {
        label: 'New starters’ feedback',
        msgs: [
          { evidence: 'New-starter feedback · last 5 hires\n  “Who helped you most in your first month?”\n  Beatriz Alves   4 of 5   (“shadowed her escalation calls”,\n                            “she answered every question on chat”)\n  Jake Turner     0 of 5',
            label: 'Feedback', note: 'Four of the last five new starters named Beatriz as the person who helped them most in their first month. None named Jake.' },
          { sys: 'The role description says “coaches newer agents.”' }
        ],
        choices: [back()]
      },
      calendar: {
        label: 'Your calendar',
        msgs: [
          { evidence: 'Your one-to-ones · last 6\n  Beatriz Alves   held 1, cancelled 5\n                  (“floor busy”, “panel prep”, “clash”…)\n  Jake Turner     held 6, cancelled 0\n                  (plus daily chats at your desk)',
            label: 'Calendar', note: 'You held one of six one-to-ones with Beatriz and cancelled five. You held all six with Jake, and talk to him every day.' },
          { sys: 'You know Jake’s work because you see it. You’ve barely seen hers.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'Against the criteria',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You rewrite the case against the role’s three criteria, **handles complex cases, coaches newer agents, customer outcomes**, with evidence for both. Beatriz is stronger on all three. You recommend **Beatriz**, and write down for Jake what would make him the candidate next round: taking escalations and mentoring a new starter.' }],
        choices: [back()]
      },

      beatriz: {
        label: 'Beatriz, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'beatriz', text: 'Hi! Did you need me?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. A message from Beatriz.' },
               { from: 'beatriz', text: 'Sorry to ask. **I heard the senior role is going to Jake.** That’s fine. Is there anything I should have done differently? We haven’t really had a chance to talk.' }];
        },
        ask: 'Beatriz rarely asks for anything.',
        choices: [
          { say: 'Nothing’s decided, and the “haven’t talked” part is on me: I cancelled five of our one-to-ones. Can you tell me what you do on escalations and with new starters, so the panel sees it properly?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('beatriz', 10); }, next: 'beatrizReport' },
          { say: 'Could you raise it with Simon? You know your work best, and it’s better he hears it from you.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('beatriz', -3); }, next: 'hub' },
          { say: 'Jake just closes more tickets. If you can pick up your numbers this quarter, you’ll be in a strong spot next round.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('beatriz', -8); }, next: 'hub' }
        ]
      },
      beatrizReport: {
        label: 'Beatriz, in her words',
        msgs: [
          { from: 'beatriz', text: '**I take the escalations because the new starters freeze on them. I keep a chat open for them all day.** Last month I kept our biggest account after a lost shipment. …Thank you for asking. I’d assumed nobody noticed.' },
          { sys: 'The work that never shows on a leaderboard, from the person doing it.' }
        ],
        choices: [back()]
      },

      simon: {
        label: 'Talk to Simon',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'simon', text: s.flags.pinged ? 'Well? Jake?' : 'So?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'You have Beatriz’s examples open.' });
          return out;
        },
        ask: 'Simon likes Jake too.',
        choices: [
          { say: 'Beatriz, on all three criteria: 80% of our escalations, four of five new starters say she helped most, and the top customer ratings. Jake’s tickets are quick. I nearly missed it by cancelling her one-to-ones.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawCases && s.flags.sawTraining && s.flags.sawOneToOnes && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('simon', s.flags.mateWith ? 6 : 3); }, next: 'simonYes' },
          { say: 'I’m not sure it’s Jake. I want to look at Beatriz’s work properly before I decide, if the panel can wait.', cost: 3,
            show: function (s) { return s.flags.sawCases || s.flags.sawTraining || s.flags.sawOneToOnes; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'Jake. He closes the most tickets, he’s great in meetings, and I see the quality of his work every day.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      simonYes: {
        label: 'Simon, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { sys: 'You show Simon Beatriz’s note about the key account.' } : { sys: 'Simon reads the case mix twice.' },
            { from: 'simon', text: 'I’d have picked Jake too, and I’ve never met Beatriz. …That’s the problem, isn’t it. **Give the panel the evidence.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '2:37 · The panel calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**2:37 pm.** Naomi, from HR, chairing the panel by video.' },
          { from: 'naomi', text: 'Hi. **Who are you putting forward for senior agent, and what’s your evidence?**' }
        ],
        ask: 'The panel is waiting.',
        call: { from: 'naomi', kind: 'video', seconds: 35 },
        choices: [
          { say: 'Beatriz Alves. She takes 80% of escalations with the best satisfaction, and new starters say she helped most. Jake closes more, but simpler tickets. I’d seen less of her work than I should have; that’s fixed.',
            tag: 'fair', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.fair = true; }, next: route },
          { say: 'Beatriz Alves. Her case is in the write-up, set out against each of the role’s criteria.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.fair = true; s.flags.lateFix = true; }, next: route },
          { say: 'Could we postpone to next round? I’m not ready to choose between them, and I don’t want to get it wrong.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawCases || s.flags.sawTraining || s.flags.sawOneToOnes); },
            effect: function (s) { s.flags.deferred = true; }, next: route },
          { say: 'Jake Turner. Top of the leaderboard all year, great with the team, and he’s ready for it.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.favourite = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Simon answers the panel.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.fair = true; else s.flags.favourite = true; }, next: route }
        ]
      },

      endFair: {
        label: 'On the evidence',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'fair'; if (s.flags.mateWith) a.trust('beatriz', 4); },
        msgs: function (s) {
          return [
            { sys: 'Beatriz gets the senior role. Jake is disappointed, then asks to shadow her escalations; he’s the candidate next round. Your one-to-ones with both happen every fortnight.' },
            { from: 'simon', text: (s.flags.mateWith ? 'Beatriz said it was the first time a manager asked her what she does. ' : '') + 'Naomi said yours was the only case with evidence for both candidates.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endDeferred: {
        label: 'Next round',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'deferred'; a.trust('simon', -3); },
        msgs: [
          { sys: 'The role isn’t filled. Nobody is unfairly passed over, but nobody is promoted either, and the escalations keep landing on Beatriz without the title or the pay.' },
          { sys: 'Three months later she has an offer from a competitor.' },
          { from: 'beatriz', text: 'I wasn’t sure anyone had noticed. I’m still not.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endFavourite: {
        label: 'Top of the leaderboard',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'favourite'; a.trust('beatriz', -8); a.trust('simon', -6); },
        msgs: [
          { sys: 'Jake gets the role. Within a month he’s handed escalations he’s never handled; two key accounts complain. Beatriz keeps taking them, unpaid for it.' },
          { sys: 'She resigns in the spring. Her exit interview mentions five cancelled one-to-ones.' },
          { from: 'beatriz', text: 'I asked if there was anything I should have done differently.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Leads’ meeting',
        final: true,
        msgs: [
          { sys: '**A month later.** Simon asks how team leads should make promotion cases from now on.' },
          { from: 'simon', text: '**What do we tell them?**' }
        ],
        ask: 'Simon is writing it down.',
        choices: [
          { say: 'Write each candidate’s evidence against the criteria first. Weigh difficulty and outcomes, not volume. Ask colleagues. Don’t cancel remote one-to-ones first, mine included. And tell whoever isn’t chosen what would change it.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('simon', 4); a.trust('beatriz', 4); }, next: 'END' },
          { say: 'HR reviews every case before the panel. They’re neutral, and they can spot bias that managers can’t see in themselves.', effect: function (s) { s.flags.hrRule = true; }, next: 'END' },
          { say: 'Promote on length of service. It’s clear, it’s fair, and nobody can argue that a favourite was picked.', effect: function (s) { s.flags.tenureRule = true; }, next: 'END' },
          { say: 'Promote from the top of the leaderboard. It’s objective, it rewards output, and everyone can see why.', effect: function (s, a) { s.flags.boardRule = true; a.trust('beatriz', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        fair: { color: '#1f7a4d', title: f.froze ? 'On the evidence, with Simon answering' : f.lateFix ? 'On the evidence, explained late' : 'On the evidence', text: 'You looked at what the work was, not how visible it was, owned the cancelled one-to-ones, and made a case the panel could check.' },
        deferred: { color: '#a86a00', title: 'Next round', text: 'Nobody was wrongly chosen, but the person doing the senior work kept doing it without the role.' },
        favourite: { color: '#b3362f', title: 'Top of the leaderboard', text: 'The person you saw most got the role; the person doing the hardest work left.' }
      };
      var o = outcomes[f.outcome] || outcomes.favourite;

      var ev = (f.sawCases ? 1 : 0) + (f.sawTraining ? 1 : 0) + (f.sawOneToOnes ? 1 : 0);
      if (!ev && f.sawBoard) ev = 1;
      var evNote = [
        'You didn’t look past your first choice.',
        f.sawBoard && !f.sawCases && !f.sawTraining && !f.sawOneToOnes ? 'You checked the leaderboard. It counts tickets, not which ones.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawCases ? 'the case mix' : '', f.sawTraining ? 'the new starters’ feedback' : '', f.sawOneToOnes ? 'your calendar' : ''].filter(Boolean).join(' and ') + '.',
        'What kind of work each does, who they help, and what your own calendar did to what you knew.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Simon it was Jake.' : 'Simon never heard what you found.',
        f.ownedEarly && !told ? 'You owned the one-to-ones at 2:00, but never brought back what you found.' : 'You raised a doubt, without what Simon needed.',
        'You gave Simon the evidence, but not that you’d cancelled her one-to-ones.',
        'You gave Simon the evidence against the criteria, and owned the cancelled one-to-ones.'][su];

      var dp = f.outcome === 'fair' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'deferred' ? 1 : 0;
      var dpNote = [
        'You put forward the person you saw most.',
        'You avoided choosing, and the work stayed unrewarded.',
        f.froze ? 'The case was right, but you hesitated and Simon answered.' : 'You named Beatriz, without giving the panel the evidence.',
        'A recommendation on the criteria, with evidence for both, and a path for Jake.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Beatriz asked what she could have done. You told her to pick up her numbers.' : 'You never asked Beatriz about her work.',
        'You sent Beatriz to your manager.',
        '',
        'You owned the cancelled one-to-ones and asked Beatriz what she does.'][co];

      var tb = f.rules ? 3 : f.hrRule ? 2 : f.tenureRule ? 1 : 0;
      if (f.favourite) tb = Math.min(tb, 1);
      var tbNote = [
        'A leaderboard promotes whoever takes the quick tickets.',
        f.favourite ? 'Today visibility beat the work. Whatever the rule says, that happened.' : 'Length of service doesn’t measure the work either.',
        'HR review helps, but the evidence has to be gathered first, by the manager.',
        'Criteria, evidence for all, the nature of the work, others’ views, protected one-to-ones, and clear feedback.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: cases, coaching, calendar', score: ev, note: evNote },
          { name: 'Speaking up, and owning the one-to-ones', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Beatriz', score: co, note: coNote },
          { name: 'Judging work, not visibility', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '2:00 · “Jake, right?”', you: first, match: !!f.acked,
            expert: '“Let me check. Jake’s the one I see most, and I’ve cancelled most of Beatriz’s one-to-ones.”',
            why: 'Naming your own blind spot is how you start looking past it.' },
          { moment: 'How much, or what?', you: f.sawCases ? 'You looked at the case mix.' : f.sawBoard ? 'You checked the leaderboard.' : 'Neither.', match: !!f.sawCases,
            expert: 'Looked at the case mix: she takes 80% of the escalations.',
            why: 'Volume rewards the easy work. The kind of work tells you who’s doing the senior job already.' },
          { moment: 'Against the criteria', you: f.fixed ? 'You rewrote it against the criteria.' : f.sawOneToOnes ? 'You saw your calendar, but kept the draft.' : 'You didn’t check your calendar.', match: !!f.fixed,
            expert: 'Rewrote the case against the role’s three criteria, with evidence for both.',
            why: 'Writing both cases against the same criteria is what stops a favourite from winning by default.' },
          { moment: 'Beatriz, asking', you: f.mateWith ? 'My fault we haven’t talked; tell me what you do.' : f.mateAlone ? 'Ask Simon.' : f.mateDismissed ? '“Pick up your numbers.”' : 'You didn’t ask.', match: !!f.mateWith,
            expert: 'Owned the cancelled one-to-ones and asked her what she does.',
            why: 'The person doing invisible work is the only one who can describe all of it.' },
          { moment: 'Telling Simon', you: f.mgrEvidence ? 'Beatriz, on the criteria, owned.' : f.mgrPartial ? 'A doubt.' : f.mgrAllGood ? '“Jake. Obvious.”' : 'You didn’t talk to him.', match: !!f.mgrEvidence,
            expert: 'Gave Simon the case mix, the feedback and the calendar, owned it, and had a path for Jake.',
            why: 'Your manager likes Jake too. Evidence is what lets him change his mind without losing face.' },
          { moment: '2:37 · “Your evidence?”', you: f.fair ? (f.lateFix ? 'Beatriz, without the evidence.' : f.froze ? 'You hesitated.' : 'Beatriz, against the criteria.') : f.deferred ? 'Postpone.' : 'Jake, leaderboard.', match: !!(f.fair && !f.lateFix && !f.froze),
            expert: '“Beatriz: escalations, coaching, outcomes. Jake’s path is written down.”',
            why: 'The panel asked for evidence. Give it, for both.' }
        ]
      };
    },

    reflect: [
      'Whose work on your team do you see every day? Whose do you hardly see at all?',
      'Which one-to-ones do you cancel first?',
      'What does your team’s leaderboard count, and what does it miss?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.fair) return 'endFair';
    return f.deferred ? 'endDeferred' : 'endFavourite';
  }
})();
