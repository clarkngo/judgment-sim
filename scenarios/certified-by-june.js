/* Scenario: Certified by June.
   Faculty track, scenario 4.
   Assessment that proves: a certificate that says "competent" needs an assessment behind it,
   and the promise that it would be was made by you, on a sales call.
   Skills: reading what a contract actually promises; checking what the course can evidence;
   finding out what the employer really needs; owning an over-promise; working with the
   assessment specialist; offering a credential that proves something instead of refusing.
   All people and organisations are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['certified-by-june'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(14, 37), MATE_AT = T(14, 15), PING = T(14, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'farah' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'certified-by-june',
    title: 'Certified by June',
    length: 'about 10 minutes',
    expert: 'lecturer',
    company: 'Calloway University · Professional education',
    channel: 'harlow-partnership',
    start: T(14, 0), deadline: CALL, deadlineLabel: 'Diane’s 2:37 call',
    first: 'start', late: 'decide',
    continuity: { prev: 'works-on-my-account', prevTitle: 'It works on my account',
      who: { key: 'lucia', home: 'works-on-my-account', name: 'Lucia Romero', initials: 'LR', color: '#2f7d6d', role: 'Instructional designer at Eastgate Institute' },
      cold: { below: 40, text: 'You think about messaging Lucia to say you’ve moved to a new university. You don’t.' },
      lines: {
        good: 'Heard you’re doing employer training now! Every course here gets the “run it as a student” check, thanks to you. Same idea: check what you’re promising against what the course can show.',
        mixed: 'Heard you’re doing employer training now. From the launch week: a delay isn’t a fix. Bring the fix.',
        poor: 'Heard you’re doing employer training now. We lost fourteen students that term. Please read the fine print before anyone signs.'
      } },
    rewind: true,
    remember: true,
    case: { at: ['owen', 'decide'], pieces: [
      { flag: 'sawContract', label: 'Contract: “certificate verifying competence”' },
      { flag: 'sawAssess', label: 'The course has no assessment; policy needs one' },
      { flag: 'sawNeed', label: 'Harlow needs proof for its insurer' }
    ] },

    setting: [
      'You’re a lecturer at **Calloway University** (fictional) who also teaches in its professional education unit. You designed an eight-session course, **AI at Work**, for employers’ staff.',
      'It’s **Wednesday, 2:00 pm**. **Harlow Freight** (fictional), a regional logistics company, plans to send **200 dispatchers** through it, all **“certified in AI” by June**. Their head of learning signs the contract at **3:00**.'
    ],
    brief: [
      'On the sales call last month, Harlow asked whether staff would be certified. You said, **“Of course, we can certify them.”** You were thinking of a completion certificate. You didn’t check what the university allows a certificate to say.'
    ],

    cast: {
      owen:  { name: 'Owen Pryce', initials: 'OP', role: 'Associate dean, partnerships', color: '#b4572e',
               history: 'Brought Harlow in. Needs this contract for the unit’s budget, and trusts you on anything academic.' },
      farah: { name: 'Farah Jamil', initials: 'FJ', role: 'Assessment and credentials specialist', color: '#2f7d6d',
               history: 'Signs off every credential the university issues. Precise, helpful, and firm about what a certificate may claim.' },
      diane: { name: 'Diane Kowalski', initials: 'DK', role: 'Head of learning, Harlow Freight (by video)', color: '#6b4fb3', hidden: true,
               history: 'Has to show her leadership, and their insurer, that staff can use AI safely.' }
    },
    trust: { owen: 55, farah: 45 },

    objectives: {
      title: 'Teaching practice ideas this touched',
      note: 'General practice in credential and assessment design, at the level of ideas. Details here are simplified and fictional.',
      items: [
        '**Content teaches, assessment proves:** a credential that says “competent” needs a task that shows competence, not attendance.',
        '**Assess the real job:** the best tasks come from the work people actually do, written with their supervisors.',
        '**Separate participation from competence:** both are worth recognising, but they are different certificates.',
        '**Check before you promise:** what a credential can claim is set by policy and evidence, not by a sales conversation.'
      ]
    },

    nodes: {
      start: {
        label: '“Signing at three”',
        msgs: [
          { sys: '**Wednesday, 2:00 pm.** The partnerships office.' },
          { from: 'owen', text: 'Harlow signs at three: 200 dispatchers, **certified in AI by June.** Diane will call at 2:37 for a last check. The academic side is all yours. Good to go?' }
        ],
        ask: 'Owen is waiting.',
        choices: [
          { say: 'I want to check what the certificate claims. On the sales call I said “of course we can certify them” without checking what we’re allowed to say.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('owen', -2); }, next: toHub },
          { say: 'Good to go. The course is built, it’s been through review, and everyone who finishes gets a certificate. That’s what Harlow asked for on the call.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('owen', 3); }, next: toHub },
          { say: 'I’ll go through the contract and the course plan once more before Diane calls, so there are no surprises on the academic side.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          content: { from: 'owen', text: 'Eight sessions, all reviewed. Great.', ping: false },
          contract: { sys: '“Verifying competence.”' },
          assess: { sys: 'Attendance only.' },
          need: { sys: 'What they need is proof, not a certificate.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'owen', text: '…Okay. Check it. I need this to sign today if it possibly can.' }];
            if (s.flags.promised) return [{ from: 'owen', text: 'Perfect. I’ll tell Diane.' }];
            return [{ from: 'owen', text: 'Before 2:37.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'farah', text: 'All right. I’ll raise it when the certificate request reaches me.' } : { from: 'farah', text: 'I’ll try to catch Owen after the signing.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until Diane calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'owen', text: 'Seven minutes. **Can we sign?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Check the course content is complete and reviewed', cost: 3, show: function (s) { return !s.flags.sawContent; }, effect: function (s) { s.flags.sawContent = true; }, next: 'content' },
          { does: 'Read the certificate clause in the contract', cost: 4, show: function (s) { return !s.flags.sawContract; }, effect: function (s) { s.flags.sawContract = true; }, next: 'contract' },
          { does: 'Check how the course is assessed, and the policy', cost: 5, show: function (s) { return !s.flags.sawAssess; }, effect: function (s) { s.flags.sawAssess = true; }, next: 'assess' },
          { does: 'Reread Harlow’s brief: what they need', cost: 4, show: function (s) { return !s.flags.sawNeed; }, effect: function (s) { s.flags.sawNeed = true; }, next: 'need' },
          { does: 'Draft a performance task and a two-certificate offer', cost: 3, show: function (s) { return s.flags.sawAssess && s.flags.sawNeed && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Farah', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'farah' },
          { does: 'Talk to Owen', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'owen' },
          { does: 'Wait for Diane’s call', next: 'decide' }
        ]
      },

      content: {
        label: 'Course content',
        msgs: [
          { evidence: 'AI at Work · 8 sessions\n  content complete             ✓\n  peer-reviewed                ✓  (two colleagues, last month)\n  materials accessible         ✓\n  learner feedback (pilot)     4.6 / 5',
            label: 'Content' },
          { sys: 'The course is good, and learners like it. Nothing here says what the certificate can claim.' }
        ],
        choices: [back()]
      },
      contract: {
        label: 'The contract',
        msgs: [
          { evidence: 'Draft agreement · Calloway University ↔ Harlow Freight\n  clause 4.2  “Each participant who completes the programme will\n               receive a University certificate verifying their\n               competence in the safe use of AI tools at work.”\n  clause 4.3  “Certificates to be issued by 30 June.”',
            label: 'Contract', note: 'The draft contract promises a university certificate “verifying competence in the safe use of AI tools” for everyone who completes the programme, by 30 June.' },
          { sys: 'Completion, and competence, in one sentence.' }
        ],
        choices: [back()]
      },
      assess: {
        label: 'Assessment and policy',
        msgs: [
          { evidence: 'AI at Work · how completion is recorded\n  attendance at 6 of 8 sessions     → “complete”\n  graded tasks                       none\n\nUniversity credentials policy, section 2\n  “A certificate may state that a learner is competent only where\n   competence has been assessed against stated outcomes.\n   Otherwise, a certificate of participation is issued.”',
            label: 'Assessment', note: 'The course records completion by attendance, with no graded tasks. University policy says a certificate can only claim competence if competence was assessed; otherwise it’s a certificate of participation.' },
          { sys: 'As written, the university can’t issue what the contract promises.' }
        ],
        choices: [back()]
      },
      need: {
        label: 'Harlow’s brief',
        msgs: [
          { evidence: 'Harlow Freight · training brief (from the first meeting)\n  “Dispatchers use AI to draft route-exception notes to drivers.\n   We need to show leadership, and our insurer, that staff can do\n   this safely: no customer data in public tools, and every\n   AI draft checked before it’s sent.”',
            label: 'Brief', note: 'Harlow’s own brief says what they need: proof, for leadership and their insurer, that dispatchers can use AI safely on a specific task: drafting route-exception notes without leaking customer data, and checking each draft.' },
          { sys: 'An insurer will ask how competence was shown. Attendance won’t answer that.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'A task, and two certificates',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You draft a **30-minute performance task**: each dispatcher drafts three real route-exception notes with AI, using anonymised data, and marks what they checked. A rubric is reviewed by **two Harlow supervisors**. Everyone who attends gets a **certificate of participation**; those who pass the task get a **certificate of competence**. Pilot in April, both certificates by **30 June**.' }],
        choices: [back()]
      },

      farah: {
        label: 'Farah, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'farah', text: 'Hi. What do you need?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. A message from Farah.' },
               { from: 'farah', text: 'Owen sent me the Harlow draft for a glance. **Clause 4.2 says “verifying competence”.** What’s the assessment? I can’t sign off a competence certificate for attendance.' }];
        },
        ask: 'Farah signs off every credential.',
        choices: [
          { say: 'There isn’t one yet, and the wording is my doing: I told them “of course we can certify them” on the sales call. Can you help me design a short assessment that meets policy and still gets them certified by June?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('farah', 10); }, next: 'farahReport' },
          { say: 'Could you raise it with Owen? You own the policy, and he’ll take it more seriously from you than from me. I’m too close to the sale.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('farah', -3); }, next: 'hub' },
          { say: 'It’s just wording. If they finish a course this practical, they’ve shown they can do it. Completion is competence, really, and Harlow will be happy.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('farah', -8); }, next: 'hub' }
        ]
      },
      farahReport: {
        label: 'Farah’s advice',
        msgs: [
          { from: 'farah', text: '**A short performance task on their real work, with a rubric their supervisors review, meets policy.** Pilot it in April and June is fine. Change 4.2 to two certificates, participation and competence, and I’ll sign both. Thanks for telling me where the wording came from.' },
          { sys: 'A credential the university can stand behind, on the partner’s timeline.' }
        ],
        choices: [back()]
      },

      owen: {
        label: 'Talk to Owen',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'owen', text: s.flags.pinged ? 'Well? Can we sign?' : 'What have you got?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Farah joins the call.' });
          return out;
        },
        ask: 'Owen needs this contract.',
        choices: [
          { say: 'We can sign today with one change. Clause 4.2 promises competence, but there’s no assessment, so policy won’t allow it; that promise was mine. A 30-minute task on real route notes fixes it, with two certificates by June.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawContract && s.flags.sawAssess && s.flags.sawNeed && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('owen', s.flags.mateWith ? 6 : 3); }, next: 'owenYes' },
          { say: 'I’m worried about the certificate wording in the contract. Can we take another look before Harlow signs?', cost: 3,
            show: function (s) { return s.flags.sawContract || s.flags.sawAssess || s.flags.sawNeed; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'We’re good to sign. The course is ready, everyone who finishes gets a certificate, and Harlow’s been waiting long enough.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      owenYes: {
        label: 'Owen, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'farah', text: 'With that change, I’ll sign both certificates.' } : { sys: 'Owen reads clause 4.2 and the policy side by side.' },
            { from: 'owen', text: 'A competence certificate their insurer will accept is a better product anyway. …**Diane calls at 2:37. Walk her through it.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '2:37 · Diane calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**2:37 pm.** Diane, on video, the contract open.' },
          { from: 'diane', text: 'Hi! Last check before I sign: **all 200 certified in AI by June, as we discussed?**' }
        ],
        ask: 'Diane is waiting.',
        choices: [
          { say: 'Better, but I need to correct what I said on the call. Attending earns participation. For competence your insurer can rely on, each dispatcher does a 30-minute task your supervisors review. Both by June.',
            tag: 'proves', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.proves = true; }, next: route },
          { say: 'Yes, with a short assessment added on real work, so the certificate can honestly say “competent”.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.proves = true; s.flags.lateFix = true; }, next: route },
          { say: 'I’m afraid we can’t certify competence. Our policy doesn’t allow it for this course, so it would have to be a completion certificate.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawContract || s.flags.sawAssess || s.flags.sawNeed); },
            effect: function (s) { s.flags.refused = true; }, next: route },
          { say: 'Yes, all 200 certified by June. The course is ready, and everyone who finishes will get their certificate.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.signed = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Owen answers Diane.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.proves = true; else s.flags.signed = true; }, next: route }
        ],
        call: { from: 'diane', kind: 'video', seconds: 35 }
      },

      endProves: {
        label: 'Two certificates',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'proves'; if (s.flags.mateWith) a.trust('farah', 4); },
        msgs: function (s) {
          return [
            { sys: 'Diane signs with the amended clause. By June, all 200 dispatchers have a participation certificate, and **171 pass** the task for the competence certificate; the rest retake it in July. Harlow’s insurer accepts the competence certificate as evidence of training.' },
            { from: 'owen', text: (s.flags.mateWith ? 'Farah’s turning your task format into a template for every partner course. ' : '') + 'Harlow has asked us to do the same for their warehouse staff.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endRefused: {
        label: 'No, and no offer',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'refused'; a.trust('owen', -3); },
        msgs: [
          { sys: 'Diane doesn’t sign. She asks for time to “look at other options”, and a month later signs with a training company that offers certificates for attendance.' },
          { sys: 'The university promised nothing it couldn’t keep. It also lost a partner it could have served better than anyone.' },
          { from: 'farah', text: 'A short assessment would have done it. You only needed to ask me.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endSigned: {
        label: 'Two hundred certificates',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'signed'; a.trust('farah', -8); a.trust('owen', -6); },
        msgs: [
          { sys: 'Diane signs. In June, Farah refuses to issue competence certificates for attendance. The university issues participation certificates instead, two weeks late, and Harlow calls it a breach.' },
          { sys: 'In the autumn, Harlow’s insurer asks how competence was assessed. There’s no answer. Harlow ends the partnership, and the story goes round its industry group.' },
          { from: 'farah', text: 'I asked what the assessment was.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Partnerships review',
        final: true,
        msgs: [
          { sys: '**A month later.** The provost asks how partner credentials will be handled.' },
          { from: 'owen', text: '**What do we tell them?**' }
        ],
        ask: 'Owen is writing it down.',
        choices: [
          { say: 'We only promise what an assessment can prove, using the partner’s real work. Participation and competence are separate certificates. And credential promises from sales calls go past Farah first, mine included.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('owen', 4); a.trust('farah', 4); }, next: 'END' },
          { say: 'Farah reviews every partner contract before it’s signed. She knows the policy, and one check at the end catches everything.', effect: function (s) { s.flags.reviewRule = true; }, next: 'END' },
          { say: 'Never offer certificates to partners. It’s not worth the risk; we sell the training and let them recognise it how they like.', effect: function (s) { s.flags.noCertRule = true; }, next: 'END' },
          { say: 'Completion certificates can say whatever the partner needs. They’re only completion certificates, after all.', effect: function (s, a) { s.flags.anyRule = true; a.trust('farah', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        proves: { color: '#1f7a4d', title: f.froze ? 'Two certificates, with Owen speaking' : f.lateFix ? 'Two certificates, explained late' : 'Two certificates', text: 'You caught the over-promise, owned it, and turned it into a credential that proves something, on the partner’s timeline.' },
        refused: { color: '#a86a00', title: 'No, and no offer', text: 'Nothing false was promised, but the partner left for a weaker offer because yours had nothing in its place.' },
        signed: { color: '#b3362f', title: 'Two hundred certificates', text: 'A contract promised what policy wouldn’t allow and no assessment could show, and the partnership broke on it.' }
      };
      var o = outcomes[f.outcome] || outcomes.signed;

      var ev = (f.sawContract ? 1 : 0) + (f.sawAssess ? 1 : 0) + (f.sawNeed ? 1 : 0);
      if (!ev && f.sawContent) ev = 1;
      var evNote = [
        'You confirmed the contract without checking anything.',
        f.sawContent && !f.sawContract && !f.sawAssess && !f.sawNeed ? 'You checked the content. It was good; what the certificate claimed was the question.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawContract ? 'the contract clause' : '', f.sawAssess ? 'the missing assessment' : '', f.sawNeed ? 'what Harlow needs' : ''].filter(Boolean).join(' and ') + '.',
        'The contract’s promise, the missing assessment and policy, and what Harlow actually needs.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Owen you were good to sign.' : 'Owen never heard what you found.',
        f.ownedEarly && !told ? 'You owned the sales-call promise at 2:00, but never brought back what you found.' : 'You raised a worry, without what Owen needed.',
        'You gave Owen the evidence, but not that the promise was yours.',
        'You gave Owen the evidence and a better offer, and owned the promise.'][su];

      var dp = f.outcome === 'proves' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'refused' ? 1 : 0;
      var dpNote = [
        'The contract promised a certificate nobody could issue.',
        'You said no, without anything to offer instead.',
        f.froze ? 'The offer was right, but you hesitated and Owen answered.' : 'You added an assessment, without correcting your own promise first.',
        'Signed today, with a credential that proves something, and your promise corrected.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Farah asked what the assessment was. You said completion was competence.' : 'You never asked the person who signs off credentials.',
        'You asked Farah to raise it with Owen herself.',
        '',
        'You owned the promise to Farah and designed the assessment with her.'][co];

      var tb = f.rules ? 3 : f.reviewRule ? 2 : f.noCertRule ? 1 : 0;
      if (f.signed) tb = Math.min(tb, 1);
      var tbNote = [
        'Letting certificates say what partners want is how this one said “competent” about attendance.',
        f.signed ? 'Today a contract promised competence without an assessment. Whatever the rules say, that happened.' : 'Refusing certificates loses what partners value most.',
        'A contract review helps, but the promise should be checked before it reaches a contract.',
        'Credentials only for what’s assessed, real-work tasks, two certificate types, and promises checked.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: contract, assessment and need', score: ev, note: evNote },
          { name: 'Speaking up, and owning the promise', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Farah', score: co, note: coNote },
          { name: 'Assessment that proves', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '2:00 · “Good to go?”', you: first, match: !!f.acked,
            expert: '“I want to check what the certificate claims. I told them ‘of course we can certify them’ without checking.”',
            why: 'If the promise started with you, you’re the one who can explain what you meant.' },
          { moment: 'Content or claim?', you: f.sawContract ? 'You read the clause.' : f.sawContent ? 'You checked the content.' : 'Neither.', match: !!f.sawContract,
            expert: 'Read clause 4.2: a certificate “verifying competence”.',
            why: 'A good course can still sit under a promise it can’t support.' },
          { moment: 'Something that proves', you: f.fixed ? 'A task, and two certificates.' : 'You didn’t design one.', match: !!f.fixed,
            expert: 'Drafted a short performance task on their real work, and two certificates.',
            why: 'Turning “we can’t” into “here’s how” is what keeps the partner, and the university’s name.' },
          { moment: 'Farah, asking about 4.2', you: f.mateWith ? 'None yet, my wording; help me.' : f.mateAlone ? 'Raise it yourself.' : f.mateDismissed ? '“Completion is competence.”' : 'You didn’t ask.', match: !!f.mateWith,
            expert: 'Owned the wording to Farah and designed the assessment with her.',
            why: 'The person who signs credentials knows exactly what would satisfy policy.' },
          { moment: 'Telling Owen', you: f.mgrEvidence ? 'Sign today, one change, owned.' : f.mgrPartial ? 'A worry.' : f.mgrAllGood ? '“Good to sign.”' : 'You didn’t talk to him.', match: !!f.mgrEvidence,
            expert: 'Gave Owen the clause, the policy and Harlow’s need, with a ready fix, and owned the promise.',
            why: 'A dean who needs the contract can back a change that keeps it.' },
          { moment: '2:37 · “All 200 certified by June?”', you: f.proves ? (f.lateFix ? 'Yes, plus an assessment.' : f.froze ? 'You hesitated.' : 'Better: two certificates; correcting my promise.') : f.refused ? 'We can’t.' : 'Yes.', match: !!(f.proves && !f.lateFix && !f.froze),
            expert: '“I need to correct what I said. Participation for everyone, competence for those who pass a task your supervisors review, both by June.”',
            why: 'Correcting your own promise, with a better one, is what earns the partner’s trust.' }
        ]
      };
    },

    reflect: [
      'What do the certificates you issue actually prove?',
      'Have you promised something on a call that you haven’t checked since?',
      'What would an employer’s insurer, or a regulator, ask about your credential?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.proves) return 'endProves';
    return f.refused ? 'endRefused' : 'endSigned';
  }
})();
