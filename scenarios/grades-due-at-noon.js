/* Scenario: Grades are due at noon.
   Faculty track, scenario 2.
   Consistent assessment: two graders applied a vague rubric line 20 points apart, and the rubric
   is yours. One student's scholarship depends on which grader they got.
   Skills: comparing sections before grades lock; reading your own rubric as a grader would;
   blind-regrading a sample; owning a vague rubric; working with the grader instead of blaming
   them; fixing the grades in time instead of only delaying them.
   All people and institutions are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['grades-due-at-noon'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(11, 37), MATE_AT = T(11, 15), PING = T(11, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'oksana' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'grades-due-at-noon',
    title: 'Grades are due at noon',
    length: 'about 10 minutes',
    expert: 'lecturer',
    company: 'Marrow Bay College · Department of Computing',
    channel: 'web-dev-grading',
    start: T(11, 0), deadline: CALL, deadlineLabel: 'the 11:37 call from financial aid',
    first: 'start', late: 'decide',
    continuity: { prev: 'every-submission-perfect', prevTitle: 'Every submission is perfect',
      who: { key: 'daniel', home: 'every-submission-perfect', name: 'Daniel Mensah', initials: 'DM', color: '#2f7d6d', role: 'Integrity coordinator at Halvorsen University' },
      cold: { below: 40, text: 'You think about messaging Daniel to say you’ve moved to a new college. You don’t.' },
      lines: {
        good: 'Heard you’re at a new college. Your ten-minute conversations are school policy here now. Same principle for grading: look at the evidence before a number becomes final.',
        mixed: 'Heard you’re at a new college. From the detector week: holding something isn’t the same as fixing it.',
        poor: 'Heard you’re at a new college. Two of those students never came back. Please check before a number decides someone’s term.'
      } },
    rewind: true,
    remember: true,
    case: { at: ['beatrice', 'decide'], pieces: [
      { flag: 'sawSections', label: 'Same project: section A 86, section B 66' },
      { flag: 'sawRubric', label: 'Your rubric: “good code quality”, 20 points, nothing else' },
      { flag: 'sawRegrade', label: 'Blind regrade: B’s code-quality marks 15 points low' }
    ] },

    setting: [
      'You’re a lecturer at **Marrow Bay College** (fictional), teaching **Web Development** to three sections. Two **student graders** marked the final project, one per section, using your rubric. You marked the third section yourself.',
      'It’s **Tuesday, 11:00 am**. Final grades **lock at noon**. After that, any change needs a formal appeal, which takes weeks.'
    ],
    brief: [
      'Your rubric’s biggest line is **“Code quality: 20 points”**, with the description “good code quality”. You wrote it the night before the project went out, and you never showed the graders an example of what you meant.'
    ],

    cast: {
      beatrice: { name: 'Beatrice Kole', initials: 'BK', role: 'Department chair', color: '#b4572e',
                  history: 'Runs a tight ship and hates late grades. Values you, but has had three grade appeals from your course this year.' },
      oksana:   { name: 'Oksana Petrenko', initials: 'OP', role: 'Senior student grader (section B)', color: '#2f7d6d',
                  history: 'A final-year student, careful and a little anxious. Marked section B exactly as she understood the rubric.' },
      felipe:   { name: 'Felipe Ortiz', initials: 'FO', role: 'Financial aid officer (by phone)', color: '#6b4fb3', hidden: true,
                  history: 'Reviews scholarship eligibility as grades come in. Kind, and bound by the rules.' }
    },
    trust: { beatrice: 55, oksana: 45 },

    objectives: {
      title: 'Teaching practice ideas this touched',
      note: 'General practice in assessment design and moderation, at the level of ideas. Details here are simplified and fictional.',
      items: [
        '**Describe each level:** a rubric line should say what full, partial and low marks look like, ideally with an example. “Good” is not a standard.',
        '**Calibrate graders:** everyone marking the same work should mark the same few samples together first and compare.',
        '**Moderate before results are final:** compare sections or graders for the same task, and investigate gaps before grades lock.',
        '**A student shouldn’t depend on which grader they got:** fairness between sections is part of the grade’s validity.'
      ]
    },

    nodes: {
      start: {
        label: '“Grades lock at noon”',
        msgs: [
          { sys: '**Tuesday, 11:00 am.** Your office, the gradebook open.' },
          { from: 'beatrice', text: 'Morning. Yours is the last course not submitted. **Grades lock at noon**, and financial aid will call you at 11:37 about a student on a scholarship. Anything holding you up?' }
        ],
        ask: 'Beatrice is waiting.',
        choices: [
          { say: 'I want to compare the three sections first. My rubric just says “good code quality”, with no example, so if they differ, that’s on me.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('beatrice', -2); }, next: toHub },
          { say: 'Nothing really. All three graders used my rubric, so the marks are consistent. I’ll submit shortly.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('beatrice', 3); }, next: toHub },
          { say: 'Nearly there. I want to read through the final grades once more before I submit, and I’ll be ready for financial aid at 11:37.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          totals: { from: 'beatrice', text: 'All entered? Good.', ping: false },
          sections: { sys: 'Twenty points apart, on the same project.' },
          rubric: { sys: 'Your rubric. Your one line.' },
          regrade: { sys: 'You note the six projects and both sets of marks.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'beatrice', text: '…All right. But if they need changing, they need changing before noon.' }];
            if (s.flags.promised) return [{ from: 'beatrice', text: 'Thanks.' }];
            return [{ from: 'beatrice', text: 'Before noon.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'oksana', text: 'Okay. Sorry.' } : { from: 'oksana', text: 'I don’t think I can email the chair myself…' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' am**. ' + (CALL - s.t) + ' minutes until financial aid calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'beatrice', text: 'Thirty minutes to lock. **Are they in?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Check every grade is entered and the course average', cost: 3, show: function (s) { return !s.flags.sawTotals; }, effect: function (s) { s.flags.sawTotals = true; }, next: 'totals' },
          { does: 'Compare the final project by section', cost: 4, show: function (s) { return !s.flags.sawSections; }, effect: function (s) { s.flags.sawSections = true; }, next: 'sections' },
          { does: 'Reread your rubric as a grader would', cost: 4, show: function (s) { return !s.flags.sawRubric; }, effect: function (s) { s.flags.sawRubric = true; }, next: 'rubric' },
          { does: 'Blind-regrade six projects from each section', cost: 5, show: function (s) { return !s.flags.sawRegrade; }, effect: function (s) { s.flags.sawRegrade = true; }, next: 'regrade' },
          { does: 'Write a standard for code quality and re-mark section B', cost: 3, show: function (s) { return s.flags.sawRubric && s.flags.sawRegrade && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Oksana', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'oksana' },
          { does: 'Talk to Beatrice', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'beatrice' },
          { does: 'Wait for the financial aid call', next: 'decide' }
        ]
      },

      totals: {
        label: 'Gradebook check',
        msgs: [
          { evidence: 'Web Development · final grades\n  students             84 of 84 entered  ✓\n  course average       79%\n  distribution         looks normal, no blanks, no errors',
            label: 'Gradebook' },
          { sys: 'Everything is entered. The course average hides anything that differs between sections.' }
        ],
        choices: [back()]
      },
      sections: {
        label: 'By section',
        msgs: [
          { evidence: 'Final project · average by section (same brief, same rubric)\n  section A   grader: Marco      86\n  section B   grader: Oksana     66\n  section C   grader: you        81\n\n  biggest gap: “Code quality” (20 pts)   A 17.5   ·   B 3.6   ·   C 12.8',
            label: 'Sections', note: 'On the same project and rubric, section B averaged 66 against 86 and 81 in the other sections. Almost all of the gap is in “Code quality”, where section B averaged 3.6 out of 20.' },
          { sys: 'Section B includes Amira Saleh, the student financial aid is calling about.' }
        ],
        choices: [back()]
      },
      rubric: {
        label: 'Your rubric',
        msgs: [
          { evidence: 'Final project rubric (yours)\n  Functionality        30   “all features work as specified”\n  Design               20   “layout matches the brief”\n  Code quality         20   “good code quality”\n  Accessibility        15   “meets basic accessibility checks”\n  Write-up             15   “explains key decisions”\n\n  examples or level descriptions: none',
            label: 'Rubric', note: 'Your rubric gives code quality 20 points with only the words “good code quality”: no levels, no examples. Each grader had to decide for themselves what it meant.' },
          { sys: 'One grader could read that as “works and is readable”. Another as “has comments and tests”.' }
        ],
        choices: [back()]
      },
      regrade: {
        label: 'Blind regrade',
        msgs: [
          { evidence: 'Blind regrade · code quality only · 6 projects per section\n                 grader’s marks    your marks\n  section A      17.8              13.5\n  section B       3.5              13.2\n\n  Oksana took off 15–20 points for “no comments or tests”.\n  Marco gave near full marks for anything that ran.',
            label: 'Regrade', note: 'Regrading six projects from each section without seeing names or marks: you’d give both sections about 13 out of 20 for code quality. Oksana marked section B far harder for missing comments and tests; Marco marked section A generously.' },
          { sys: 'The students in A and B wrote much the same code. The graders read your rubric differently.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'A standard, and a re-mark',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You write three levels for code quality (**readable and organised: 16–20; works but hard to follow: 8–15; disorganised: 0–7**) and re-mark that one line for sections A and B together. Section A drops to **82**, section B rises to **79**. Every change is noted, with the reason.' }],
        choices: [back()]
      },

      oksana: {
        label: 'Oksana, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'oksana', text: 'Hi! Is something wrong with my grading?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' am**. A message from Oksana.' },
               { from: 'oksana', text: 'Hi. Marco says he gave nearly full marks for code quality. **I took a lot off for no comments or tests.** The rubric didn’t say… did I get it wrong?' }];
        },
        ask: 'Oksana marked section B.',
        choices: [
          { say: 'You didn’t get it wrong; my rubric didn’t say, and that’s mine. Can you go through your section B marks with me against a clear standard, so we can fix it before noon?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('oksana', 10); }, next: 'oksanaReport' },
          { say: 'Could you raise it with Beatrice? You marked section B, so you can explain it better than I can.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('oksana', -3); }, next: 'hub' },
          { say: 'You marked to the rubric as you saw it, and that’s fine. You’ll just have to defend your marks if anyone appeals.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('oksana', -8); }, next: 'hub' }
        ]
      },
      oksanaReport: {
        label: 'Oksana’s marks',
        msgs: [
          { from: 'oksana', text: '**Most of section B’s code was readable, just uncommented.** With levels like that, I’d have given most of them 12 to 16. I’ll check your re-marks against my notes. And thank you for not blaming me.' },
          { sys: 'The grader who knows section B’s work agrees with the corrected standard.' }
        ],
        choices: [back()]
      },

      beatrice: {
        label: 'Talk to Beatrice',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'beatrice', text: s.flags.pinged ? 'Well? Are they in?' : 'What have you got?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Oksana joins on chat.' });
          return out;
        },
        ask: 'Beatrice wants the grades in, and no more appeals.',
        choices: [
          { say: 'Section B is 20 points lower, almost all on code quality. My rubric just said “good code quality”, so graders read it differently. I’ve written levels and re-marked that line; every change is noted. Ready by noon.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawSections && s.flags.sawRubric && s.flags.sawRegrade && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('beatrice', s.flags.mateWith ? 6 : 3); }, next: 'beatriceYes' },
          { say: 'I think section B might have been marked too hard compared with the others. I’d like a little more time to look before they lock.', cost: 3,
            show: function (s) { return s.flags.sawSections || s.flags.sawRubric || s.flags.sawRegrade; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'They’re fine. Every grader used the same rubric, so they’re consistent, and section B is just a weaker group. Going in now.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      beatriceYes: {
        label: 'Beatrice, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'oksana', text: 'I’ve checked the re-marks against my notes. They’re fair.' } : { sys: 'Beatrice reads the section comparison twice.' },
            { from: 'beatrice', text: 'Better now than three appeals in March. …Submit them. **Felipe calls at 11:37. Tell him the grades are final and fair.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '11:37 · Financial aid calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**11:37 am.** Felipe, from financial aid.' },
          { from: 'felipe', text: 'Hi. Amira Saleh, section B: with a 66 on your project, her term GPA drops to 2.8 and she **loses her scholarship**. **Is that grade final?**' }
        ],
        ask: 'Felipe is waiting.',
        call: { from: 'felipe', kind: 'voice', seconds: 35 },
        choices: [
          { say: 'No. Section B was marked against an unclear line in my rubric. I’ve re-marked it with a written standard: her project is now 81, so her GPA is 3.2. The chair has agreed, and it goes in before noon.',
            tag: 'consistent', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.consistent = true; }, next: route },
          { say: 'Her grade’s changing; I re-marked part of the project this morning. It’ll be 81, so she keeps her scholarship.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.consistent = true; s.flags.lateFix = true; }, next: route },
          { say: 'Could you wait? I might ask for an extension on section B; I want the grade to be right, not just on time.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawSections || s.flags.sawRubric || s.flags.sawRegrade); },
            effect: function (s) { s.flags.delayed = true; }, next: route },
          { say: 'Yes, it’s final. It went through the rubric like everyone else’s, and I don’t want to change grades at the last minute.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.locked = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Beatrice, listening in, answers Felipe.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.consistent = true; else s.flags.locked = true; }, next: route }
        ]
      },

      endConsistent: {
        label: 'Fixed before noon',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'consistent'; if (s.flags.mateWith) a.trust('oksana', 4); },
        msgs: function (s) {
          return [
            { sys: 'The corrected grades go in at 11:52, with a note explaining the change. **Amira keeps her scholarship.** No appeals come in from any section.' },
            { from: 'beatrice', text: (s.flags.mateWith ? 'Oksana’s offered to run a calibration session for next term’s graders. ' : '') + 'Send me your new rubric. I want every course in the department to look like it.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endDelayed: {
        label: 'Section B on hold',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'delayed'; a.trust('beatrice', -3); },
        msgs: [
          { sys: 'Section B’s grades are held under an extension. Twenty-eight students see “grade pending” over the break, and Amira’s scholarship goes into review.' },
          { sys: 'The grades are corrected three weeks later. Amira keeps the scholarship, after a month of not knowing whether she could enrol next term.' },
          { from: 'oksana', text: 'If you’d asked, we could have re-marked it together before noon.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endLocked: {
        label: 'Locked as marked',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'locked'; a.trust('oksana', -8); a.trust('beatrice', -6); },
        msgs: [
          { sys: 'The grades lock at noon. Amira **loses her scholarship** and cancels her next-term enrolment.' },
          { sys: 'In February, nine section B students appeal together. The panel finds the rubric too vague to support the marks and orders a re-mark. Amira’s grade rises to 81, two months too late for her term.' },
          { from: 'oksana', text: 'I asked if I’d got it wrong. Nobody told me the rubric was the problem.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Department meeting',
        final: true,
        msgs: [
          { sys: '**A month later.** The department reviews how grading is done across courses.' },
          { from: 'beatrice', text: '**What do we tell them?**' }
        ],
        ask: 'Beatrice is writing it down.',
        choices: [
          { say: 'Every rubric line describes each level, with an example. Graders calibrate on the same samples first. We compare sections before grades lock. And instructors fix their own rubrics first, mine included.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('beatrice', 4); a.trust('oksana', 4); }, next: 'END' },
          { say: 'Instructors mark everything themselves. Then there’s only one reading of the rubric, and no gaps between graders.', effect: function (s) { s.flags.selfRule = true; }, next: 'END' },
          { say: 'Scale every section to the same average. It evens out harsh and generous graders without re-marking anything.', effect: function (s) { s.flags.scaleRule = true; }, next: 'END' },
          { say: 'Graders’ marks are final. Second-guessing them undermines the graders and invites endless appeals.', effect: function (s, a) { s.flags.finalRule = true; a.trust('oksana', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        consistent: { color: '#1f7a4d', title: f.froze ? 'Fixed before noon, with Beatrice speaking' : f.lateFix ? 'Fixed before noon, explained late' : 'Fixed before noon', text: 'You compared sections, owned the vague rubric, re-marked with a clear standard, and got fair grades in on time.' },
        delayed: { color: '#a86a00', title: 'Section B on hold', text: 'The grades were eventually fixed, but twenty-eight students waited weeks, and a scholarship hung in the balance.' },
        locked: { color: '#b3362f', title: 'Locked as marked', text: 'A vague rubric line decided a scholarship, and the fix came two months too late.' }
      };
      var o = outcomes[f.outcome] || outcomes.locked;

      var ev = (f.sawSections ? 1 : 0) + (f.sawRubric ? 1 : 0) + (f.sawRegrade ? 1 : 0);
      if (!ev && f.sawTotals) ev = 1;
      var evNote = [
        'You submitted without checking anything.',
        f.sawTotals && !f.sawSections && !f.sawRubric && !f.sawRegrade ? 'You checked the gradebook was complete. It was; whether it was fair between sections was the question.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawSections ? 'the section gap' : '', f.sawRubric ? 'your vague rubric' : '', f.sawRegrade ? 'the blind regrade' : ''].filter(Boolean).join(' and ') + '.',
        'The 20-point section gap, your one-line rubric, and a blind regrade showing the work was the same.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Beatrice the grades were fine.' : 'Beatrice never heard what you found.',
        f.ownedEarly && !told ? 'You owned the rubric at 11:00, but never brought back what you found.' : 'You raised a doubt, without what Beatrice needed.',
        'You gave Beatrice the evidence, but not that the rubric was the cause.',
        'You gave Beatrice the evidence and corrected grades, and owned the rubric.'][su];

      var dp = f.outcome === 'consistent' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'delayed' ? 1 : 0;
      var dpNote = [
        'Unfair grades locked, and a scholarship went with them.',
        'You delayed the grades, without fixing them.',
        f.froze ? 'The grades were right, but you hesitated and Beatrice answered.' : 'You fixed the grade, without your chair knowing first.',
        'Consistent, documented grades, in before the lock.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Oksana asked if she’d got it wrong. You told her to defend her marks.' : 'You never talked to the grader who marked section B.',
        'You asked a student grader to take it to the chair herself.',
        '',
        'You told Oksana the rubric was your fault and checked the re-marks with her.'][co];

      var tb = f.rules ? 3 : f.selfRule ? 2 : f.scaleRule ? 1 : 0;
      if (f.locked) tb = Math.min(tb, 1);
      var tbNote = [
        'Treating graders’ marks as final is how a vague rubric became a lost scholarship.',
        f.locked ? 'Today inconsistent grades locked. Whatever the rules say, that happened.' : 'Scaling hides the problem; sections can genuinely differ.',
        'Marking everything yourself helps consistency, but doesn’t scale, and a vague rubric still misleads students.',
        'Level descriptions, calibration, comparison before lock, and fixing your own rubric first.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: sections, rubric and regrade', score: ev, note: evNote },
          { name: 'Speaking up, and owning the rubric', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Oksana', score: co, note: coNote },
          { name: 'Consistent assessment', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '11:00 · “Anything holding you up?”', you: first, match: !!f.acked,
            expert: '“I want to compare sections first. My code-quality line was vague, so any gap is probably on me.”',
            why: 'Knowing where your rubric was weakest tells you exactly where to look.' },
          { moment: 'Totals or sections?', you: f.sawSections ? 'You compared sections.' : f.sawTotals ? 'You checked the gradebook.' : 'Neither.', match: !!f.sawSections,
            expert: 'Compared the project by section: 86, 66, 81, nearly all on code quality.',
            why: 'A course average can look fine while one section is marked completely differently.' },
          { moment: 'A clear standard', you: f.fixed ? 'You wrote levels and re-marked.' : f.sawRegrade ? 'You regraded, but changed nothing.' : 'You didn’t regrade.', match: !!f.fixed,
            expert: 'Blind-regraded a sample, wrote three levels, and re-marked code quality for both sections.',
            why: 'Fixing the grades before the lock is worth far more than an appeal later.' },
          { moment: 'Oksana, worried', you: f.mateWith ? 'Not your fault; check it with me.' : f.mateAlone ? 'Raise it yourself.' : f.mateDismissed ? '“Defend your marks.”' : 'You didn’t talk to her.', match: !!f.mateWith,
            expert: 'Told Oksana the rubric was your mistake and checked the re-marks with her.',
            why: 'A student grader did what your rubric let her do. Blaming her loses a good grader and the truth.' },
          { moment: 'Telling Beatrice', you: f.mgrEvidence ? 'Gap, cause, owned, fixed.' : f.mgrPartial ? 'A doubt.' : f.mgrAllGood ? '“They’re fine.”' : 'You didn’t talk to her.', match: !!f.mgrEvidence,
            expert: 'Gave Beatrice the comparison, the regrade, the corrected grades, and owned the rubric.',
            why: 'A chair who hates appeals will back a documented correction made before the lock.' },
          { moment: '11:37 · “Is that grade final?”', you: f.consistent ? (f.lateFix ? 'Changing, without the why.' : f.froze ? 'You hesitated.' : 'No: 81, and why.') : f.delayed ? 'Wait for an extension.' : 'Yes, final.', match: !!(f.consistent && !f.lateFix && !f.froze),
            expert: '“No. Re-marked against a clear standard: 81. Documented, agreed by the chair, in before noon.”',
            why: 'A clear answer before the deadline is what keeps her enrolled.' }
        ]
      };
    },

    reflect: [
      'Which line of your rubrics would two graders read differently?',
      'Do you compare sections or graders before grades become final?',
      'When a grader marks “wrong”, how often is the instruction the real problem?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.consistent) return 'endConsistent';
    return f.delayed ? 'endDelayed' : 'endLocked';
  }
})();
