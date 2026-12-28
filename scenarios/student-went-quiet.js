/* Scenario: The student who went quiet.
   Faculty track, scenario 5.
   Reaching out early: a dashboard showed an online student as "active" because they kept logging
   in, while they stopped submitting after telling you, by email, that they'd lost their job.
   Skills: looking at submissions, not logins; rereading what a student told you; knowing the
   options and deadlines that protect a student; owning a reply that didn't help; bringing in the
   advisor; giving the student a real option before the deadline, not just sympathy.
   All people and institutions are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['student-went-quiet'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(16, 37), MATE_AT = T(16, 15), PING = T(16, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'ben' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'student-went-quiet',
    title: 'The student who went quiet',
    length: 'about 10 minutes',
    expert: 'lecturer',
    company: 'Northline University · Online programs',
    channel: 'databases-online',
    start: T(16, 0), deadline: CALL, deadlineLabel: 'Jesse’s 4:37 call',
    first: 'start', late: 'decide',
    continuity: { prev: 'certified-by-june', prevTitle: 'Certified by June',
      who: { key: 'farah', home: 'certified-by-june', name: 'Farah Jamil', initials: 'FJ', color: '#2f7d6d', role: 'Credentials specialist at Calloway University' },
      cold: { below: 40, text: 'You think about messaging Farah to say you’re teaching online now. You don’t.' },
      lines: {
        good: 'Heard you’re teaching online now. Harlow’s warehouse cohort starts next month, on your task format. Online, the evidence is what students submit, not whether they log in.',
        mixed: 'Heard you’re teaching online now. From the Harlow call: a no lands better with a way forward attached.',
        poor: 'Heard you’re teaching online now. We’re still repairing things with Harlow. Please check what your systems actually tell you.'
      } },
    rewind: true,
    remember: true,
    case: { at: ['carmen', 'decide'], pieces: [
      { flag: 'sawSubs', label: 'A− for six weeks, then nothing for three' },
      { flag: 'sawEmail', label: 'Jesse lost their job; you replied “keep me posted”' },
      { flag: 'sawPolicy', label: 'Incomplete allowed after half the course' }
    ] },

    setting: [
      'You’re a lecturer teaching **Database Systems** online at **Northline University** (fictional). Most of your 45 students work full-time.',
      'It’s **Thursday, 4:00 pm**. Today at **5:00** is the **last day to withdraw** from a course with a W instead of a grade. Your program director has asked every instructor to check their at-risk students before the deadline.'
    ],
    brief: [
      'Three weeks ago, **Jesse Lindqvist**, one of your strongest students, emailed to say they’d lost their job and were working two shifts. You replied, **“Sorry to hear that! Keep me posted.”** You haven’t heard from them since, and you haven’t written again.'
    ],

    cast: {
      carmen: { name: 'Carmen Ruiz', initials: 'CR', role: 'Program director, online programs', color: '#b4572e',
                history: 'Built the online program and cares about every student in it. Busy, direct, and trusts the dashboard more than she should.' },
      ben:    { name: 'Ben Adeyemi', initials: 'BA', role: 'Academic advisor', color: '#2f7d6d',
                history: 'Advises three hundred online students. Knows the aid rules cold, and is often the last to hear a student is struggling.' },
      jesse:  { name: 'Jesse Lindqvist', initials: 'JL', role: 'Student (by phone)', color: '#6b4fb3', hidden: true,
                history: 'Working two jobs to cover rent. Was top of the class for six weeks. Uses they/them.' }
    },
    trust: { carmen: 55, ben: 45 },

    objectives: {
      title: 'Teaching practice ideas this touched',
      note: 'General practice in online teaching and student support, at the level of ideas. Policies here are simplified and fictional.',
      items: [
        '**Engagement isn’t logins:** missed submissions and silence after a strong start are the signals; a login count can hide both.',
        '**Reply with options, not sympathy alone:** when a student tells you about a crisis, point them to concrete options and a person who can help.',
        '**Know the deadlines that protect students:** withdrawal, incomplete and aid rules can change a student’s whole year.',
        '**Bring in advising early:** instructors see the work; advisors know the options. Students need both, before the deadline.'
      ]
    },

    nodes: {
      start: {
        label: '“Check your at-risk list”',
        msgs: [
          { sys: '**Thursday, 4:00 pm.** Home office, the course dashboard open.' },
          { from: 'carmen', text: 'Hi! Withdrawal deadline is **5:00 today**. The dashboard shows everyone in your course as active, so you’re probably fine. Anything I should know?' }
        ],
        ask: 'Carmen is waiting.',
        choices: [
          { say: 'I want to check submissions, not the dashboard. Jesse told me they’d lost their job, I said “keep me posted”, and never followed up.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('carmen', -2); }, next: toHub },
          { say: 'All fine. The dashboard shows everyone active, and I haven’t had any withdrawal requests. My students usually tell me if something’s wrong.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('carmen', 3); }, next: toHub },
          { say: 'I’ll look through the class list and the dashboard again before five, and make sure nobody needs a form.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          dash: { from: 'carmen', text: 'All green. Good.', ping: false },
          subs: { sys: 'Three missing. Three weeks.' },
          email: { sys: 'Your reply. Four words.' },
          policy: { sys: 'Six of ten weeks done. Eligible.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'carmen', text: '…Oh. Okay. Check, and tell me what they need.' }];
            if (s.flags.promised) return [{ from: 'carmen', text: 'Great, one less to worry about.' }];
            return [{ from: 'carmen', text: 'Before five.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'ben', text: 'Okay. I’ll leave it with you.' } : { from: 'ben', text: 'I’ll try to reach Carmen, but she’s in back-to-back meetings.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (60 - (s.t - T(16, 0))) + ' minutes until the withdrawal deadline.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'carmen', text: 'Half an hour. **Anyone at risk?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Check the course dashboard’s activity view', cost: 3, show: function (s) { return !s.flags.sawDash; }, effect: function (s) { s.flags.sawDash = true; }, next: 'dash' },
          { does: 'Open Jesse’s submissions in the gradebook', cost: 4, show: function (s) { return !s.flags.sawSubs; }, effect: function (s) { s.flags.sawSubs = true; }, next: 'subs' },
          { does: 'Reread Jesse’s email and your reply', cost: 4, show: function (s) { return !s.flags.sawEmail; }, effect: function (s) { s.flags.sawEmail = true; }, next: 'email' },
          { does: 'Read the withdrawal, incomplete and aid rules', cost: 5, show: function (s) { return !s.flags.sawPolicy; }, effect: function (s) { s.flags.sawPolicy = true; }, next: 'policy' },
          { does: 'Write up an incomplete plan for Jesse, and email them', cost: 3, show: function (s) { return s.flags.sawSubs && s.flags.sawPolicy && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Ben, the advisor', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'ben' },
          { does: 'Talk to Carmen', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'carmen' },
          { does: 'Wait', next: 'decide' }
        ]
      },

      dash: {
        label: 'Dashboard',
        msgs: [
          { evidence: 'Course dashboard · Database Systems · activity\n  students            45\n  status: active      45   (logged in within 7 days)\n  status: at risk      0\n\n  Lindqvist, J.       active · last login 2 days ago',
            label: 'Dashboard' },
          { sys: 'The dashboard counts logins. Jesse logged in two days ago.' }
        ],
        choices: [back()]
      },
      subs: {
        label: 'Jesse’s submissions',
        msgs: [
          { evidence: 'Gradebook · Lindqvist, J.\n  weeks 1–6    all submitted    average 91% (A−)\n  week 7       missing\n  week 8       missing\n  week 9       missing\n  current grade, if nothing else is submitted:  F\n\n  logins weeks 7–9: 9, each under 3 minutes',
            label: 'Submissions', note: 'Jesse submitted everything for six weeks with an A− average, then nothing for three weeks. They’ve logged in nine times since, each for under three minutes. As things stand, they’ll fail.' },
          { sys: 'Short logins, nothing submitted. Checking in, and leaving.' }
        ],
        choices: [back()]
      },
      email: {
        label: 'The email',
        msgs: [
          { evidence: 'From: Jesse Lindqvist · 3 weeks ago\n  “Hi, I lost my job last week and I’m picking up two shifts to\n   cover rent. I really want to finish this course. I’ll try to\n   catch up but I might fall behind for a bit. Sorry.”\n\nYour reply:\n  “Sorry to hear that! Keep me posted.”',
            label: 'Email', note: 'Three weeks ago Jesse told you they’d lost their job, were working two shifts, and really wanted to finish. Your reply offered sympathy, but no options, deadlines or referral.' },
          { sys: 'They asked for nothing, and you offered nothing.' }
        ],
        choices: [back()]
      },
      policy: {
        label: 'The rules',
        msgs: [
          { evidence: 'Withdrawal, incomplete and financial aid\n  withdraw by 5 pm today       W on the transcript; no grade-point effect\n                               but counts as credits not completed for aid\n  after today                  final grade stands\n  incomplete (“I”)             instructor and director agree; at least half\n                               of the course completed; written plan to finish\n                               within 12 weeks\n  aid: an F, or too many Ws, can put aid under review',
            label: 'Rules', note: 'Withdrawing by 5 pm gives a W but still counts against aid progress. An incomplete is allowed if the student has done at least half the course, with a plan to finish within 12 weeks. Jesse has done six of ten weeks.' },
          { sys: 'An incomplete keeps Jesse’s A− work and gives them time.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'An incomplete plan',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You write a plan: an **incomplete**, with the last four weeks’ work due over **ten weeks**, one assignment a fortnight, built around their shifts. You email Jesse: **“I should have written sooner. Before you decide anything today, can we talk? There’s an option that keeps your work.”**' }],
        choices: [back()]
      },

      ben: {
        label: 'Ben, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'ben', text: 'Hi. What’s up?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. A message from Ben.' },
               { from: 'ben', text: 'Quick one: **Jesse Lindqvist’s aid has been flagged for review**, and they just booked a call with me tomorrow. Too late for the deadline. Is Jesse in your course doing okay?' }];
        },
        ask: 'Ben knows the options.',
        choices: [
          { say: 'No, and I should have said sooner. They lost their job and stopped submitting; I only said “keep me posted”. Six weeks at A−. Can you help me offer an incomplete and find aid?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('ben', 10); }, next: 'benReport' },
          { say: 'Could you raise it with Carmen? You know the options for students far better than I do, and she’ll listen to advising.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('ben', -3); }, next: 'hub' },
          { say: 'They log in regularly, so they’re probably keeping up as best they can. I don’t want to pry into their personal life.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('ben', -8); }, next: 'hub' }
        ]
      },
      benReport: {
        label: 'Ben’s options',
        msgs: [
          { from: 'ben', text: '**An incomplete protects their aid far better than a W or an F.** And there’s an emergency grant for students who’ve lost income: up to $1,500, decided within a week. I’ll start it now. Thanks for telling me; I only see these after the deadline.' },
          { sys: 'An option that keeps Jesse’s work and aid, and money to make it possible.' }
        ],
        choices: [back()]
      },

      carmen: {
        label: 'Talk to Carmen',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'carmen', text: s.flags.pinged ? 'Well? Anyone?' : 'What have you got?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Ben joins the call.' });
          return out;
        },
        ask: 'Carmen approves incompletes.',
        choices: [
          { say: 'One student the dashboard can’t see. Jesse was A− for six weeks, lost their job, and hasn’t submitted in three. They told me and I only said “keep me posted”. They qualify for an incomplete; can you approve it?',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawSubs && s.flags.sawEmail && s.flags.sawPolicy && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('carmen', s.flags.mateWith ? 6 : 3); }, next: 'carmenYes' },
          { say: 'I think one student might be struggling, though the dashboard says otherwise. Can I look into it and come back before five?', cost: 3,
            show: function (s) { return s.flags.sawSubs || s.flags.sawEmail || s.flags.sawPolicy; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'No one at risk. Everyone’s logging in regularly, and nobody has asked me about withdrawing this term.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      carmenYes: {
        label: 'Carmen, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'ben', text: 'And I’ve started an emergency grant. It should land next week.' } : { sys: 'Carmen reads Jesse’s gradebook and the email.' },
            { from: 'carmen', text: 'Approved. And I need to stop trusting that dashboard. …**If Jesse calls, offer it; I’ll stay on the line.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '4:37 · Jesse calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: function (s) {
          return [
            { sys: '**4:37 pm.** Your phone rings: Jesse.' },
            { from: 'jesse', text: (s.flags.fixed ? 'Hi, I got your email. ' : 'Hi, sorry, I saw the deadline. ') + 'I’m failing, aren’t I? **Should I just withdraw before five?**' }
          ];
        },
        ask: 'Jesse is waiting.',
        call: { from: 'jesse', kind: 'voice', seconds: 35 },
        choices: [
          { say: 'Please don’t withdraw. Your six weeks of A− work count. Carmen approved an incomplete: four weeks’ work over ten, around your shifts, and Ben’s arranging a grant. And I’m sorry I didn’t write back properly.',
            tag: 'options', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.incomplete = true; }, next: route },
          { say: 'You could take an incomplete instead of withdrawing, and finish later. I’ll ask the director about it today.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.incomplete = true; s.flags.lateFix = true; }, next: route },
          { say: 'Withdrawing is probably the safest thing for now. It protects your record, and you can come back next term.',
            show: function (s) { return !s.flags.mgrEvidence && (s.flags.sawSubs || s.flags.sawEmail || s.flags.sawPolicy); },
            effect: function (s) { s.flags.withdrew = true; }, next: route },
          { say: 'Don’t worry, just keep trying. You’ve done great work all term, and you’ll catch up. You’ll be fine.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.failed = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.incomplete = true; else s.flags.failed = true; }, next: route }
        ]
      },

      endIncomplete: {
        label: 'Six weeks, kept',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'incomplete'; if (s.flags.mateWith) a.trust('ben', 4); },
        msgs: function (s) {
          return [
            { sys: (s.flags.froze ? 'Carmen, still on the line, explains the incomplete while you find your words. ' : '') + 'Jesse takes the incomplete. ' + (s.flags.mateWith ? 'The emergency grant covers a month’s rent, so they drop one shift. ' : '') + 'They submit every fortnight and finish with a **B+**. The next term, they enrol again.' },
            { from: 'carmen', text: 'We’re adding “missed two submissions” to the at-risk flag. Logins alone told us nothing.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endWithdrew: {
        label: 'Withdrawn',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'withdrew'; a.trust('carmen', -3); },
        msgs: [
          { sys: 'Jesse withdraws at 4:52. Six weeks of A− work become a W. The W counts against their aid progress; with one more, their aid would be suspended.' },
          { sys: 'They don’t enrol the next term. An incomplete would have kept the work, and the aid.' },
          { from: 'ben', text: 'I could have told you about the incomplete, and the emergency grant. Before five.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endFailed: {
        label: 'Past the deadline',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'failed'; a.trust('ben', -8); a.trust('carmen', -6); },
        msgs: [
          { sys: 'Jesse stays enrolled, with nothing changed. The deadline passes. They can’t catch up around two jobs, and the term ends with an **F**.' },
          { sys: 'The F puts Jesse’s financial aid under review. They leave the program. Their last email to you is a short thank-you.' },
          { from: 'ben', text: 'I asked if Jesse was doing okay.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Program review',
        final: true,
        msgs: [
          { sys: '**A month later.** The online programs team asks how at-risk students will be caught earlier.' },
          { from: 'carmen', text: '**What do we tell them?**' }
        ],
        ask: 'Carmen is writing it down.',
        choices: [
          { say: 'Watch submissions weekly, not logins; two missed after a good start means we reach out. A student in crisis gets their options and an advisor within two days, mine included. Advisors hear before deadlines.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('carmen', 4); a.trust('ben', 4); }, next: 'END' },
          { say: 'Ben emails every student before the withdrawal deadline, so nobody misses it. Advising is the expert.', effect: function (s) { s.flags.emailRule = true; }, next: 'END' },
          { say: 'Extend the withdrawal deadline by two weeks. More time gives struggling students more room to decide.', effect: function (s) { s.flags.extendRule = true; }, next: 'END' },
          { say: 'The dashboard is the at-risk list. That’s what it’s for, and it saves instructors guessing about who needs help.', effect: function (s, a) { s.flags.dashRule = true; a.trust('ben', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        incomplete: { color: '#1f7a4d', title: f.froze ? 'Six weeks, kept, with Carmen speaking' : f.lateFix ? 'Six weeks, kept, offered late' : 'Six weeks, kept', text: 'You looked past the dashboard, owned the reply that didn’t help, and got Jesse a real option before the deadline.' },
        withdrew: { color: '#a86a00', title: 'Withdrawn', text: 'A W was safer than an F, but it threw away six weeks of strong work when a better option existed.' },
        failed: { color: '#b3362f', title: 'Past the deadline', text: 'A student who asked for help, and kept logging in, failed out because nobody offered them options in time.' }
      };
      var o = outcomes[f.outcome] || outcomes.failed;

      var ev = (f.sawSubs ? 1 : 0) + (f.sawEmail ? 1 : 0) + (f.sawPolicy ? 1 : 0);
      if (!ev && f.sawDash) ev = 1;
      var evNote = [
        'You didn’t check on anyone.',
        f.sawDash && !f.sawSubs && !f.sawEmail && !f.sawPolicy ? 'You checked the dashboard. It counted logins; whether Jesse was working was the question.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawSubs ? 'the missing submissions' : '', f.sawEmail ? 'Jesse’s email' : '', f.sawPolicy ? 'the incomplete rule' : ''].filter(Boolean).join(' and ') + '.',
        'The missing work, what Jesse told you, and the rule that could protect them.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Carmen no one was at risk.' : 'Carmen never heard about Jesse.',
        f.ownedEarly && !told ? 'You owned your reply at 4:00, but never brought Carmen a plan.' : 'You raised a worry, without what Carmen needed to act.',
        'You gave Carmen the evidence and a plan, but not your part in it.',
        'You gave Carmen the evidence and a plan to approve, and owned your reply.'][su];

      var dp = f.outcome === 'incomplete' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'withdrew' ? 1 : 0;
      var dpNote = [
        'Jesse passed the deadline with no option.',
        'You steered Jesse to the safest-sounding option, not the best one.',
        f.froze ? 'The option was there, but you hesitated and Carmen explained it.' : 'You offered an incomplete, without it being approved or Jesse knowing it was certain.',
        'An approved incomplete, with a plan and support, offered before five.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Ben asked if Jesse was okay. You said they logged in regularly.' : 'You never told the advisor.',
        'You asked Ben to reach Carmen himself.',
        '',
        'You told Ben the whole story and worked out the incomplete and the grant with him.'][co];

      var tb = f.rules ? 3 : f.emailRule ? 2 : f.extendRule ? 1 : 0;
      if (f.failed) tb = Math.min(tb, 1);
      var tbNote = [
        'Treating the dashboard as the at-risk list is how Jesse looked fine.',
        f.failed ? 'Today a student who asked for help failed out. Whatever the rules say, that happened.' : 'A later deadline helps a little, but nobody was looking.',
        'An email from advising helps, but instructors see the warning signs first.',
        'Submissions not logins, options and referral within days, advisors told, and students told in time.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: work, email and rules', score: ev, note: evNote },
          { name: 'Speaking up, and owning your reply', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Ben', score: co, note: coNote },
          { name: 'Reaching out early', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '4:00 · “You’re probably fine”', you: first, match: !!f.acked,
            expert: '“I want to check submissions, not the dashboard. Jesse told me they lost their job, and I only said ‘keep me posted’.”',
            why: 'You already knew who was at risk. Saying so is the start of helping them.' },
          { moment: 'Dashboard or gradebook?', you: f.sawSubs ? 'You opened the gradebook.' : f.sawDash ? 'You checked the dashboard.' : 'Neither.', match: !!f.sawSubs,
            expert: 'Opened Jesse’s submissions: A− for six weeks, then three missing.',
            why: 'A login isn’t engagement. Submissions are.' },
          { moment: 'A real option', you: f.fixed ? 'You wrote an incomplete plan.' : f.sawPolicy ? 'You read the rules, but made no plan.' : 'You didn’t check the rules.', match: !!f.fixed,
            expert: 'Read the incomplete rule, wrote a ten-week plan, and emailed Jesse.',
            why: 'An option with a plan is what turns sympathy into help.' },
          { moment: 'Ben, asking about Jesse', you: f.mateWith ? 'No; the whole story; help me.' : f.mateAlone ? 'Raise it yourself.' : f.mateDismissed ? '“They log in.”' : 'You didn’t tell him.', match: !!f.mateWith,
            expert: 'Told Ben everything and worked out the incomplete and a grant with him.',
            why: 'Advisors know what instructors don’t: aid rules, and where emergency money is.' },
          { moment: 'Telling Carmen', you: f.mgrEvidence ? 'Jesse, the evidence, owned, a plan.' : f.mgrPartial ? 'A worry.' : f.mgrAllGood ? '“No one.”' : 'You didn’t talk to her.', match: !!f.mgrEvidence,
            expert: 'Gave Carmen the gradebook, the email and an incomplete plan to approve, and owned your reply.',
            why: 'An approval needs a plan in front of it, before the deadline.' },
          { moment: '4:37 · “Should I just withdraw?”', you: f.incomplete ? (f.lateFix ? 'An incomplete, maybe.' : f.froze ? 'You hesitated.' : 'Don’t; here’s an approved incomplete; I’m sorry.') : f.withdrew ? 'Withdraw.' : '“You’ll be fine.”', match: !!(f.incomplete && !f.lateFix && !f.froze),
            expert: '“Please don’t withdraw. Your six weeks count; here’s an approved incomplete, and help with money. I’m sorry I didn’t write sooner.”',
            why: 'A certain option, real support, and an apology: everything a student in crisis needs to keep going.' }
        ]
      };
    },

    reflect: [
      'Which of your students has gone quiet after a good start?',
      'When a student tells you about a crisis, what do you send back?',
      'Do you know your institution’s withdrawal, incomplete and emergency-aid options well enough to offer them?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.incomplete) return 'endIncomplete';
    return f.withdrew ? 'endWithdrew' : 'endFailed';
  }
})();
