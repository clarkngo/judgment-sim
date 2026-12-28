/* Scenario: It works on my account.
   Faculty track, scenario 3.
   Access before launch: every lab ran perfectly on the instructor's own paid account, and a
   third of the students can't pay for one.
   Skills: testing labs on the account a student will actually have; reading what students said
   about cost; finding a free path rather than delaying or charging; owning an untested
   assumption; working with the instructional designer who hears from students.
   All people and institutions are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['works-on-my-account'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(14, 37), MATE_AT = T(14, 15), PING = T(14, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'lucia' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'works-on-my-account',
    title: 'It works on my account',
    length: 'about 10 minutes',
    expert: 'lecturer',
    company: 'Eastgate Institute of Technology · School of Computing',
    channel: 'ai-apps-course',
    start: T(14, 0), deadline: CALL, deadlineLabel: 'the dean’s 2:37 call',
    first: 'start', late: 'decide',
    continuity: { prev: 'grades-due-at-noon', prevTitle: 'Grades are due at noon',
      who: { key: 'oksana', home: 'grades-due-at-noon', name: 'Oksana Petrenko', initials: 'OP', color: '#2f7d6d', role: 'Former student grader at Marrow Bay College' },
      cold: { below: 40, text: 'You think about messaging Oksana to say you’ve moved to a new institute. You don’t.' },
      lines: {
        good: 'Heard you’re building a new course. I graduated, and I still use your rubric levels in my new job. Test things the way students will meet them!',
        mixed: 'Heard you’re building a new course. Remember the grading morning: fix it before the deadline, not after.',
        poor: 'Heard you’re building a new course. Amira transferred in the end. Please check things from the student’s side.'
      } },
    rewind: true,
    remember: true,
    case: { at: ['patrick', 'decide'], pieces: [
      { flag: 'sawCost', label: 'Paid key needed: about $35 per student' },
      { flag: 'sawSurvey', label: '31% of students say they can’t pay' },
      { flag: 'sawFree', label: 'Free tier fails at lab 3; you never tested it' }
    ] },

    setting: [
      'You’re a lecturer at **Eastgate Institute of Technology** (fictional). You’ve built a new course, **Building AI Applications**: eight hands-on labs where students call a large language model from their own code.',
      'It’s **Friday, 2:00 pm**. The course opens to **64 students on Monday**. The dean wants to feature it in a newsletter going to applicants on Monday morning.'
    ],
    brief: [
      'You built and tested every lab on **your own paid AI account**. You assumed students would use the free tier, or pay a few dollars. You never ran a lab as a student would.'
    ],

    cast: {
      patrick: { name: 'Patrick Nolan', initials: 'PN', role: 'Program director', color: '#b4572e',
                 history: 'Championed your course to the dean. Generous with praise, allergic to delays.' },
      lucia:   { name: 'Lucia Romero', initials: 'LR', role: 'Instructional designer', color: '#2f7d6d',
                 history: 'Built the course site with you and runs the student pre-course survey. Hears from students before you do.' },
      ruth:    { name: 'Ruth Ellison', initials: 'RE', role: 'Dean (by video)', color: '#6b4fb3', hidden: true,
                 history: 'Wants the school known for hands-on AI. Also chairs the committee on student costs.' }
    },
    trust: { patrick: 55, lucia: 45 },

    objectives: {
      title: 'Teaching practice ideas this touched',
      note: 'General practice in course design and access, at the level of ideas. Details here are simplified and fictional.',
      items: [
        '**Free first:** required work should run on free tiers or school-provided access. Paid tools are optional extras.',
        '**Test as a student:** run every lab on the account, device and limits a student will actually have, not yours.',
        '**Ask about cost early:** a pre-course survey, and costs stated before enrolment, catch problems while they can still be fixed.',
        '**Hidden costs are an equity issue:** a “few dollars” can be a credit card a student doesn’t have.'
      ]
    },

    nodes: {
      start: {
        label: '“Monday, as planned?”',
        msgs: [
          { sys: '**Friday, 2:00 pm.** Your office.' },
          { from: 'patrick', text: 'Big week! The dean’s featuring your course in Monday’s newsletter. **She’ll call at 2:37 to confirm it opens Monday.** All set?' }
        ],
        ask: 'Patrick is waiting.',
        choices: [
          { say: 'I want to run the labs as a student would. I built every one on my paid account, and never tried the free tier.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('patrick', -2); }, next: toHub },
          { say: 'All set. I’ve run every lab start to finish, and they all work. The dean can feature it.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('patrick', 3); }, next: toHub },
          { say: 'Nearly. I’m doing a last pass on the lab instructions so they’re clear, then it’s ready for Monday.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          labs: { from: 'patrick', text: 'Eight for eight. Love it.', ping: false },
          cost: { sys: 'You note the estimate per student.' },
          survey: { sys: 'Twenty students. One in three.' },
          free: { sys: 'Lab 3, on a free account: rate limit.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'patrick', text: '…Okay. Check. But I’d really like Monday to hold.' }];
            if (s.flags.promised) return [{ from: 'patrick', text: 'Brilliant. I’ll tell the dean.' }];
            return [{ from: 'patrick', text: 'Before 2:37.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'lucia', text: 'Okay. I’ll tell them they need a card.' } : { from: 'lucia', text: 'I’ll try to catch Patrick on Monday.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until the dean calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'patrick', text: 'Seven minutes. **Monday?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Run all eight labs end to end', cost: 3, show: function (s) { return !s.flags.sawLabs; }, effect: function (s) { s.flags.sawLabs = true; }, next: 'labs' },
          { does: 'Work out what the labs cost per student', cost: 4, show: function (s) { return !s.flags.sawCost; }, effect: function (s) { s.flags.sawCost = true; }, next: 'cost' },
          { does: 'Read the pre-course survey answers', cost: 4, show: function (s) { return !s.flags.sawSurvey; }, effect: function (s) { s.flags.sawSurvey = true; }, next: 'survey' },
          { does: 'Run the labs on a new free account', cost: 5, show: function (s) { return !s.flags.sawFree; }, effect: function (s) { s.flags.sawFree = true; }, next: 'free' },
          { does: 'Move the labs to free access, with a capped course key', cost: 3, show: function (s) { return s.flags.sawCost && s.flags.sawFree && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Lucia', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'lucia' },
          { does: 'Talk to Patrick', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'patrick' },
          { does: 'Wait for the dean’s call', next: 'decide' }
        ]
      },

      labs: {
        label: 'All eight labs',
        msgs: [
          { evidence: 'Labs 1–8 · run on your account\n  lab 1 hello, model       ✓     lab 5 retrieval          ✓\n  lab 2 prompts            ✓     lab 6 tools              ✓\n  lab 3 batch summaries    ✓     lab 7 evaluation         ✓\n  lab 4 structured output  ✓     lab 8 final project      ✓',
            label: 'Labs' },
          { sys: 'Every lab works, on your account, with your billing and your limits.' }
        ],
        choices: [back()]
      },
      cost: {
        label: 'Cost per student',
        msgs: [
          { evidence: 'Your account · usage while building the labs\n  billed so far                 $41.20\n  estimated per student, term   about $35\n  needs                         a paid key, which needs a credit card\n\n  course listing: “No additional costs.”',
            label: 'Cost', note: 'Running the labs costs about $35 per student over the term, on a paid key that needs a credit card. The course listing says there are no additional costs.' },
          { sys: 'Students enrolled on the basis of “no additional costs”.' }
        ],
        choices: [back()]
      },
      survey: {
        label: 'Pre-course survey',
        msgs: [
          { evidence: 'Pre-course survey · 64 students\n  “Could you pay about $35 for course software?”\n    yes, easily             26\n    yes, with difficulty    18\n    no / no credit card     20   (31%)\n\n  “Anything else?”  “I use the library computers.”  “Is this required?”',
            label: 'Survey', note: 'Twenty of 64 students, nearly a third, say they couldn’t pay about $35 or don’t have a credit card. Others could, with difficulty.' },
          { sys: 'Lucia collected this last week. You hadn’t opened it.' }
        ],
        choices: [back()]
      },
      free: {
        label: 'On a free account',
        msgs: [
          { evidence: 'Labs 1–8 · new free-tier account\n  labs 1–2       ✓\n  lab 3          ✗  rate limit after 20 requests (lab sends 150)\n  labs 4–6       ✓  if lab 3 is changed to 15 items\n  labs 7–8       ✗  need a model the free tier doesn’t include\n\n  the school’s cloud workspace includes a small free model',
            label: 'Free tier', note: 'On a free account, labs 1–2 work; lab 3 hits a rate limit but works with fewer items; labs 4–6 work; labs 7–8 need a model the free tier doesn’t include. The school’s cloud workspace has a small free model.' },
          { sys: 'Most of the course can run free with small changes. Two labs can’t.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'A free path',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You cut lab 3 to 15 items and point labs 1–6 at the free tier or the school’s workspace model. For labs 7–8 you request a **course key paid by the department, capped at $400 for the term**, with a per-student limit. Every lab now works **without a credit card**.' }],
        choices: [back()]
      },

      lucia: {
        label: 'Lucia, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'lucia', text: 'Hey! What do you need?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. A message from Lucia.' },
               { from: 'lucia', text: '**Six students have emailed asking if they need a credit card for this course.** The listing says no extra costs. What do I tell them?' }];
        },
        ask: 'Lucia hears from students first.',
        choices: [
          { say: 'Right now, sadly, yes, and that’s my mistake: I only ever tested on my own paid account. Can you help me check the free path works on the school workspace, and tell those six we’re fixing it?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('lucia', 10); }, next: 'luciaReport' },
          { say: 'Could you raise it with Patrick? You’ve heard from the students directly; it’ll mean more from you than from me.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('lucia', -3); }, next: 'hub' },
          { say: 'It’s only $35, less than a textbook. Most of them will manage, and the labs are worth it for the skills.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('lucia', -8); }, next: 'hub' }
        ]
      },
      luciaReport: {
        label: 'Lucia’s check',
        msgs: [
          { from: 'lucia', text: '**The workspace model runs labs 1–6 on the library computers too.** I’ve told the six we’re making sure nobody needs a card. And thanks for owning it; half of them thought they’d have to drop.' },
          { sys: 'The free path works on the machines students actually use.' }
        ],
        choices: [back()]
      },

      patrick: {
        label: 'Talk to Patrick',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'patrick', text: s.flags.pinged ? 'Well? Monday?' : 'What have you got?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Lucia joins the call.' });
          return out;
        },
        ask: 'Patrick wants Monday to hold.',
        choices: [
          { say: 'Monday can hold, not as it was. The labs need a $35 paid key, the listing says no costs, and 20 students can’t pay. I only tested on my account. Labs 1–6 are free now, and I’ve asked for a capped key.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawCost && s.flags.sawSurvey && s.flags.sawFree && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('patrick', s.flags.mateWith ? 6 : 3); }, next: 'patrickYes' },
          { say: 'There might be a cost problem for some students. Can I check it properly before the dean calls at 2:37?', cost: 3,
            show: function (s) { return s.flags.sawCost || s.flags.sawSurvey || s.flags.sawFree; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'All good for Monday. Every lab runs start to finish, I’ve tested them all, and the materials are ready.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      patrickYes: {
        label: 'Patrick, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'lucia', text: 'Labs 1–6 run on the library computers. I checked.' } : { sys: 'Patrick reads the survey numbers.' },
            { from: 'patrick', text: 'Four hundred dollars is nothing next to twenty students dropping. …I’ll sign the key request. **The dean calls at 2:37. Tell her.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '2:37 · The dean calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**2:37 pm.** The dean, on video.' },
          { from: 'ruth', text: 'Hello! I’m putting your course at the top of Monday’s newsletter: **“hands-on AI, no extra costs.”** **It opens Monday?**' }
        ],
        ask: 'The dean is waiting.',
        call: { from: 'ruth', kind: 'video', seconds: 35 },
        choices: [
          { say: 'Yes, and “no extra costs” is true now; this morning it wasn’t. I’d only tested on my paid account, and a third couldn’t pay. Labs run free now, with a capped department key for the last two.',
            tag: 'free', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.freeLaunch = true; }, next: route },
          { say: 'Yes. I’ve moved the labs to free access this afternoon, so “no extra costs” is true now.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.freeLaunch = true; s.flags.lateFix = true; }, next: route },
          { say: 'Could we delay it two weeks? There’s a cost issue for students, and I want to fix it properly first.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawCost || s.flags.sawSurvey || s.flags.sawFree); },
            effect: function (s) { s.flags.delayed = true; }, next: route },
          { say: 'Yes, it opens Monday. Every lab works, and it’s ready for the newsletter feature.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.paidLaunch = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Patrick answers the dean.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.freeLaunch = true; else s.flags.paidLaunch = true; }, next: route }
        ]
      },

      endFree: {
        label: 'Open to everyone',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'free'; if (s.flags.mateWith) a.trust('lucia', 4); },
        msgs: function (s) {
          return [
            { sys: 'The course opens Monday. All 64 students finish lab 1 in the first week, several on library computers. The department key spends **$212** over the term.' },
            { from: 'patrick', text: (s.flags.mateWith ? 'Lucia’s added a “run it as a student” check to every new course. ' : '') + 'The dean’s using your free-path setup for two other courses.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endDelayed: {
        label: 'Delayed two weeks',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'delayed'; a.trust('patrick', -3); },
        msgs: [
          { sys: 'The course start moves two weeks. The newsletter drops it. Eleven students switch to other courses to keep their timetables.' },
          { sys: 'Nobody was charged. But the fix, when it came, took one afternoon, and it could have been that Friday.' },
          { from: 'lucia', text: 'We could have sorted the free path together before the dean called.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endPaid: {
        label: 'Bring a credit card',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'paid'; a.trust('lucia', -8); a.trust('patrick', -6); },
        msgs: [
          { sys: 'The course opens Monday under “no extra costs”. In week one, students hit the paywall at lab 3. **Fourteen drop the course.** Two put the key on a parent’s card and get a $90 bill from a loop in their code.' },
          { sys: 'A complaint reaches the dean’s committee on student costs, which she chairs. The newsletter’s line is quietly corrected.' },
          { from: 'lucia', text: 'I asked what to tell the six who wrote in.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Curriculum committee',
        final: true,
        msgs: [
          { sys: '**A month later.** The curriculum committee asks how new courses will handle tool costs.' },
          { from: 'patrick', text: '**What do we tell them?**' }
        ],
        ask: 'Patrick is writing it down.',
        choices: [
          { say: 'Required labs run free or on school access. Labs are tested on a new student account before opening, mine included. Any cost is listed before enrolment. And we ask students about cost early.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('patrick', 4); a.trust('lucia', 4); }, next: 'END' },
          { say: 'Courses with paid tools need the dean’s approval. It makes sure someone senior has thought about the cost.', effect: function (s) { s.flags.approvalRule = true; }, next: 'END' },
          { say: 'No AI tools in required labs. Then there’s no cost and no account to set up.', effect: function (s) { s.flags.noToolRule = true; }, next: 'END' },
          { say: 'Students are responsible for their own software, like textbooks. We list it, and they decide.', effect: function (s, a) { s.flags.studentRule = true; a.trust('lucia', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        free: { color: '#1f7a4d', title: f.froze ? 'Open to everyone, with Patrick speaking' : f.lateFix ? 'Open to everyone, explained late' : 'Open to everyone', text: 'You tested as a student, owned your untested assumption, and found a free path so the course opened on time for everyone.' },
        delayed: { color: '#a86a00', title: 'Delayed two weeks', text: 'Nobody was charged, but the course lost students and its launch over a fix that took an afternoon.' },
        paid: { color: '#b3362f', title: 'Bring a credit card', text: 'A course advertised as free hit students with a paywall in week one, and the ones who could least afford it left.' }
      };
      var o = outcomes[f.outcome] || outcomes.paid;

      var ev = (f.sawCost ? 1 : 0) + (f.sawSurvey ? 1 : 0) + (f.sawFree ? 1 : 0);
      if (!ev && f.sawLabs) ev = 1;
      var evNote = [
        'You confirmed the launch without checking anything.',
        f.sawLabs && !f.sawCost && !f.sawSurvey && !f.sawFree ? 'You ran the labs. They worked on your account; whether they’d work on a student’s was the question.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawCost ? 'the cost' : '', f.sawSurvey ? 'the survey' : '', f.sawFree ? 'the free-tier test' : ''].filter(Boolean).join(' and ') + '.',
        'The cost per student, what students said they could pay, and what actually runs for free.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Patrick it was all set.' : 'Patrick never heard what you found.',
        f.ownedEarly && !told ? 'You owned the untested labs at 2:00, but never brought back what you found.' : 'You raised a cost worry, without what Patrick needed.',
        'You gave Patrick the evidence, but not that you’d only tested on your own account.',
        'You gave Patrick the evidence and a free path, and owned the untested assumption.'][su];

      var dp = f.outcome === 'free' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'delayed' ? 1 : 0;
      var dpNote = [
        'The course opened behind a paywall it said it didn’t have.',
        'You delayed the course, without fixing it.',
        f.froze ? 'The plan was right, but you hesitated and Patrick answered.' : 'You fixed it, without the dean hearing why “no extra costs” needed checking.',
        'Open on Monday, free for every student, and the dean told the truth.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Lucia asked what to tell students without credit cards. You said they’d manage.' : 'You never asked the person who hears from students.',
        'You asked Lucia to raise it with Patrick herself.',
        '',
        'You owned it to Lucia and checked the free path with her on student machines.'][co];

      var tb = f.rules ? 3 : f.approvalRule ? 2 : f.noToolRule ? 1 : 0;
      if (f.paidLaunch) tb = Math.min(tb, 1);
      var tbNote = [
        'Making students responsible for software is how a third of them got left out.',
        f.paidLaunch ? 'Today a paywalled course launched as free. Whatever the rules say, that happened.' : 'Banning tools loses the hands-on learning the course exists for.',
        'Dean approval helps, but testing as a student is what catches the problem.',
        'Free first, test as a student, costs stated before enrolment, and surveys read.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: cost, survey and free tier', score: ev, note: evNote },
          { name: 'Speaking up, and owning the testing', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Lucia', score: co, note: coNote },
          { name: 'Access before launch', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '2:00 · “All set?”', you: first, match: !!f.acked,
            expert: '“I want to check as a student would. I’ve only tested on my own paid account.”',
            why: 'The assumption you never tested is the one most likely to fail on Monday.' },
          { moment: 'Your labs, or a student’s?', you: f.sawFree ? 'You tested a free account.' : f.sawLabs ? 'You re-ran your own labs.' : 'Neither.', match: !!f.sawFree,
            expert: 'Ran the labs on a new free account: lab 3 rate-limited, labs 7–8 blocked.',
            why: 'Your account proves the labs work. Only a student’s account proves students can do them.' },
          { moment: 'A free path', you: f.fixed ? 'Free tier, workspace, capped key.' : 'You didn’t make one.', match: !!f.fixed,
            expert: 'Moved labs 1–6 to free access and requested a capped department key for 7–8.',
            why: 'Keeping the course and the date, while removing the cost, is what makes “yes” honest.' },
          { moment: 'Lucia, with six emails', you: f.mateWith ? 'Yes for now, my mistake; help me fix it.' : f.mateAlone ? 'Raise it yourself.' : f.mateDismissed ? '“They’ll manage.”' : 'You didn’t ask.', match: !!f.mateWith,
            expert: 'Owned it to Lucia and tested the free path with her on student machines.',
            why: 'She knew which machines students use, and what they were already worried about.' },
          { moment: 'Telling Patrick', you: f.mgrEvidence ? 'Cost, survey, owned, fixed.' : f.mgrPartial ? 'A worry.' : f.mgrAllGood ? '“All good.”' : 'You didn’t talk to him.', match: !!f.mgrEvidence,
            expert: 'Gave Patrick the cost, the survey and the fix, and owned the testing gap.',
            why: 'A director who hates delays can easily sign a $400 key that keeps the date.' },
          { moment: '2:37 · “No extra costs, opens Monday?”', you: f.freeLaunch ? (f.lateFix ? 'Yes, without the why.' : f.froze ? 'You hesitated.' : 'Yes, and true now; here’s why.') : f.delayed ? 'Delay two weeks.' : 'Yes.', match: !!(f.freeLaunch && !f.lateFix && !f.froze),
            expert: '“Yes, and ‘no extra costs’ is true now. It wasn’t this morning; here’s what changed.”',
            why: 'The dean is about to publish a promise. She needs to know it’s true, and why.' }
        ]
      };
    },

    reflect: [
      'Have you run your course’s work on the account, device and budget a student actually has?',
      'What does your course cost a student that isn’t in the listing?',
      'Who hears from your students before you do?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.freeLaunch) return 'endFree';
    return f.delayed ? 'endDelayed' : 'endPaid';
  }
})();
