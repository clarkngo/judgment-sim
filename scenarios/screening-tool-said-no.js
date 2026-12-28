/* Scenario: The screening tool said no.
   First week with AI track, scenario 5 (Long & Magerko: How do people perceive it?).
   Not deferring: an applicant-screening tool ranks a strong care worker 47th of 52, because it
   scores CVs by how much they resemble past hires' wording, not by whether the person can do the job.
   Skills: reading the CV against the real job, not the score; reading what the tool says its score
   means; looking at what the tool learned from; owning the cut-off you set; bringing in the person
   who knows the work; reviewing who the cut-off hid before the interviews, not after.
   For people with no technical background. All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['screening-tool-said-no'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(16, 37), MATE_AT = T(16, 15), PING = T(16, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'rachel' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'screening-tool-said-no',
    title: 'The screening tool said no',
    length: 'about 10 minutes',
    company: 'Brookfield Home Care · HR',
    channel: 'hiring',
    start: T(16, 0), deadline: CALL, deadlineLabel: 'Tom’s 4:37 call',
    first: 'start', late: 'decide',
    rewind: true,
    expert: 'colleague',
    remember: true,
    further: { text: 'Why so many beginner AI courses teach the tool and not how it works:', label: 'Every AI company teaches AI. Few teach beginners how it works.', href: 'https://clarkngo.github.io/thought-engine/posts/2026-12-28-few-teach-how-it-works/' },
    continuity: { prev: 'paste-the-whole-list', prevTitle: 'Paste the whole list',
      who: { key: 'dominic', home: 'paste-the-whole-list', name: 'Dominic Reyes', initials: 'DR', color: '#2f7d6d', role: 'IT and data protection at Ashby Insurance Brokers' },
      cold: { below: 40, text: 'You think about messaging Dominic to say you’ve moved into HR. You don’t.' },
      lines: {
        good: 'Heard you’ve moved into HR. The team still talks about the safe-paste session. HR runs on people’s details; you’ll be good at asking where they go, and what a tool does with them.',
        mixed: 'Heard you’ve moved into HR. Next time, tell IT the same day, even if you’re not sure.',
        poor: 'Heard you’ve moved into HR. We’re still answering the insurer’s audit. Please don’t take a tool’s word for what it does.'
      } },
    case: { at: ['valeria', 'decide'], pieces: [
      { flag: 'sawCV', label: 'Marisol: 12 years’ home care, dementia certificate' },
      { flag: 'sawGuide', label: 'The score measures likeness to past hires, not fit' },
      { flag: 'sawPast', label: 'It learned from 80 past CVs, most from one agency’s template' }
    ] },

    setting: [
      'You’re the HR assistant at **Brookfield Home Care** (fictional), which sends carers into people’s homes. No technical background. In September the company started using an **applicant-screening tool** that scores CVs.',
      'It’s **Monday, 4:00 pm**. Interviews for three **senior care worker** jobs are booked for **tomorrow morning**. Tom, the care services manager, calls at **4:37** to confirm the list.'
    ],
    brief: [
      'Fifty-two people applied. To save Tom time, **you set the tool to show him only its top ten**. He picked six to interview from those. The other forty-two get an automatic “not shortlisted” email at 9 am tomorrow.'
    ],

    cast: {
      valeria: { name: 'Valeria Costa', initials: 'VC', role: 'HR manager (your manager)', color: '#b4572e',
                 history: 'Bought the screening tool to cut hiring time in half. It has, and the board noticed.' },
      rachel:  { name: 'Rachel Kim', initials: 'RK', role: 'Care team lead (was a carer for 15 years)', color: '#2f7d6d',
                 history: 'Trains every new carer. Knows what the job needs better than any job description.' },
      tom:     { name: 'Tom Hendry', initials: 'TH', role: 'Care services manager (by phone)', color: '#6b4fb3', hidden: true,
                 history: 'Short of staff, behind on rotas, and hiring for the third time this year.' }
    },
    trust: { valeria: 55, rachel: 45 },

    objectives: {
      title: 'How it works, in plain words',
      note: 'The ideas behind this scenario, for someone with no technical background. Simplified, and true of many screening tools.',
      items: [
        '**A score is a pattern match, not a judgment.** Many screening tools score a CV by how much it looks like the CVs of people hired before. That isn’t the same as whether someone can do the job.',
        '**It learns the past, including its habits.** If past hires mostly came through one agency and used its CV template, the tool learns to like that template’s wording. Good people who describe the same work differently score low.',
        '**A number looks objective. That’s why people defer to it.** Treat the score as one opinion that can be wrong, and read the people it puts at the bottom as well as the top.',
        '**A cut-off is a decision, and someone owns it.** If the tool hides people below a line, a person chose that line, and should check who falls below it.'
      ]
    },

    nodes: {
      start: {
        label: '“Interview list confirmed?”',
        msgs: [
          { sys: '**Monday, 4:00 pm.** The HR office.' },
          { evidence: 'Screening tool · Senior care worker · 52 applicants\n  shown to Tom: top 10 (cut-off set by you)\n  rank 47 · Marisol Ortega · match 31% · “not shortlisted”',
            label: 'Ranking', note: 'The tool showed Tom its top ten, a cut-off you set. Marisol Ortega is ranked 47th of 52 with a 31% match.' },
          { from: 'valeria', text: 'Tom calls at 4:37 to confirm tomorrow’s interviews. Then the not-shortlisted emails go out at 9. **We’re good?**' },
          { sys: 'Twenty minutes ago Rachel forwarded you Marisol Ortega’s CV with one word: **“Why?”**' }
        ],
        ask: 'Valeria is waiting.',
        choices: [
          { say: 'Not yet. Rachel flagged someone ranked 47th, and I set the tool to show Tom only the top ten. Nobody has seen the other forty-two.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('valeria', -2); }, next: toHub },
          { say: 'All good. The tool scored all fifty-two against the job description, Tom picked six strong ones, and the emails are ready.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('valeria', 3); }, next: toHub },
          { say: 'Just checking a couple of things: the interview times and the email wording. I’ll have it all set before Tom calls.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          reason: { from: 'valeria', text: 'Low match. Fair enough.', ping: false },
          cv: { sys: 'Twelve years. Ranked forty-seventh.' },
          guide: { sys: '“Not a measure of suitability.”' },
          past: { sys: 'Sixty-one of eighty from one agency.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'valeria', text: '…Okay. Look, and tell me what you find.' }];
            if (s.flags.promised) return [{ from: 'valeria', text: 'Lovely. That’s the point of it.' }];
            return [{ from: 'valeria', text: 'Before 4:37.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'rachel', text: 'Okay. I’ll leave it.' } : { from: 'rachel', text: 'I’ll try Valeria, but I’m out on visits till six.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until Tom calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'valeria', text: 'Seven minutes. **Is the list final?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Open the tool’s reasons for Marisol’s score', cost: 2, show: function (s) { return !s.flags.sawReason; }, effect: function (s) { s.flags.sawReason = true; }, next: 'reason' },
          { does: 'Read Marisol’s CV against the job’s requirements', cost: 5, show: function (s) { return !s.flags.sawCV; }, effect: function (s) { s.flags.sawCV = true; }, next: 'cv' },
          { does: 'Read the tool’s guide on what the score means', cost: 4, show: function (s) { return !s.flags.sawGuide; }, effect: function (s) { s.flags.sawGuide = true; }, next: 'guide' },
          { does: 'Look at what the tool was set up with', cost: 4, show: function (s) { return !s.flags.sawPast; }, effect: function (s) { s.flags.sawPast = true; }, next: 'past' },
          { does: 'Review the 42 the cut-off hid', cost: 3, show: function (s) { return s.flags.sawCV && s.flags.sawGuide && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Rachel', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'rachel' },
          { does: 'Talk to Valeria', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'valeria' },
          { does: 'Wait for Tom’s call', next: 'decide' }
        ]
      },

      reason: {
        label: 'The tool’s reasons',
        msgs: [
          { evidence: 'Score breakdown · Marisol Ortega · 31%\n  keyword match (“care assistant”, “domiciliary”)   low\n  similarity to successful profiles               low\n  employment gap 2021–2024                        flagged',
            label: 'Score breakdown' },
          { sys: 'The tool explains its score in its own terms. It doesn’t say whether she can do the job.' }
        ],
        choices: [back()]
      },
      cv: {
        label: 'Marisol’s CV',
        msgs: [
          { evidence: 'Marisol Ortega · CV, against the job’s requirements\n  3+ years’ home care          12 years, “caregiver”, two\n                               private families and a council\n  dementia care                certificate, 2023\n  medication support           yes, trained 2019\n  driving licence              yes\n  gap 2021–2024                “full-time carer for my mother”',
            label: 'CV', note: 'Marisol has 12 years of home care, a dementia care certificate, medication training and a licence: every requirement. She calls herself a “caregiver”, and her gap was spent caring for her mother full-time.' },
          { sys: 'She meets every requirement. She just doesn’t use the words the tool was looking for.' }
        ],
        choices: [back()]
      },
      guide: {
        label: 'What the score means',
        msgs: [
          { evidence: 'Screening tool · Guide for HR teams\n  “The match score shows how closely an application resembles\n   your organisation’s past successful applications. It is not\n   a measure of a person’s suitability.\n   We recommend a person reviews all applications.\n   We do not recommend hiding applications below a cut-off.”',
            label: 'Guide', note: 'The tool’s own guide says the score shows likeness to past applications, not suitability, recommends a person reviews every application, and advises against hiding people below a cut-off.' },
          { sys: 'The cut-off you set is the thing the guide says not to do.' }
        ],
        choices: [back()]
      },
      past: {
        label: 'What it was set up with',
        msgs: [
          { evidence: 'Screening tool · Setup (September)\n  learned from: 80 CVs of past hires, 2019–2024\n  61 of the 80 came through one staffing agency,\n  written on that agency’s CV template\n  (“care assistant”, “domiciliary”, no gaps listed)',
            label: 'Setup', note: 'The tool learned from 80 past hires’ CVs; 61 came through one agency and used its template, with its words and no gaps.' },
          { sys: 'It learned to like one agency’s template, not good carers.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'Reviewing the hidden 42',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You read the forty-two CVs below the cut-off against the four real requirements. **Three meet all of them**, Marisol among them. You add them to tomorrow afternoon, so the morning interviews still happen, and you **hold the not-shortlisted emails** until the three have been seen.' }],
        choices: [back()]
      },

      rachel: {
        label: 'Rachel, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'rachel', text: 'Hi. Between visits. What’s up?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. A message from Rachel.' },
               { from: 'rachel', text: 'Did you see the CV I sent? **Marisol Ortega worked with my mum’s neighbour for years. Best carer I’ve heard of.** Why isn’t she on the list?' }];
        },
        ask: 'Rachel knows the work.',
        choices: [
          { say: 'Because I set it to show Tom only the top ten, and it ranked her 47th; that’s on me. It scores likeness to past hires’ CVs, not ability. Can you help me read the rest against the real job tonight?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('rachel', 10); }, next: 'rachelReport' },
          { say: 'Could you raise it with Valeria? You spotted Marisol, and she’ll take it better from HR than from the person who set up the tool.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('rachel', -3); }, next: 'hub' },
          { say: 'The tool ranks everyone against the job description, and her score was low. That’s what we bought it for, and it’s been consistent.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('rachel', -8); }, next: 'hub' }
        ]
      },
      rachelReport: {
        label: 'Rachel’s read',
        msgs: [
          { from: 'rachel', text: '**Marisol, and two more below the line: one’s a former nurse, one did ten years in a care home.** I’d interview all three before half the top ten. And a carer who looked after her own mother for three years isn’t a gap. That’s the job.' },
          { sys: 'The person who knows the work has read the people the tool hid.' }
        ],
        choices: [back()]
      },

      valeria: {
        label: 'Talk to Valeria',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'valeria', text: s.flags.pinged ? 'Well? Final?' : 'What did you find?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Rachel calls in from her car.' });
          return out;
        },
        ask: 'Valeria championed the tool.',
        choices: [
          { say: 'Not yet. Marisol meets every requirement but ranked 47th: it scores likeness to past CVs, mostly one agency’s template. Its own guide says don’t use a cut-off; I set one at ten. Three more qualify. Hold the emails.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawCV && s.flags.sawGuide && s.flags.sawPast && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('valeria', s.flags.mateWith ? 6 : 3); }, next: 'valeriaYes' },
          { say: 'I think the tool might have missed someone good. Can I look again before the not-shortlisted emails go out?', cost: 3,
            show: function (s) { return s.flags.sawCV || s.flags.sawGuide || s.flags.sawPast; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'Final. The tool ranked her low, Tom’s picked six strong people from the top ten, and the emails are ready to go.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      valeriaYes: {
        label: 'Valeria, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'rachel', text: 'I’ll sit in on the afternoon three, if Tom wants.' } : { sys: 'Valeria reads the guide’s line about cut-offs, then reads it again.' },
            { from: 'valeria', text: 'I told the board this tool was objective. …It’s objective about the wrong thing. **Tell Tom at 4:37. I’ll back you.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '4:37 · Tom calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**4:37 pm.** Tom, on the phone between rotas.' },
          { from: 'tom', text: 'Hi. **Six interviews tomorrow morning, then the rejections go at nine. Confirmed?**' }
        ],
        ask: 'Tom is waiting.',
        call: { from: 'tom', kind: 'voice', seconds: 35 },
        choices: [
          { say: 'The six, yes, and please add three who meet every requirement, including Marisol Ortega. The tool scores likeness to past CVs, and I hid everyone below ten. Rachel agrees. We’ll hold the rejection emails.',
            tag: 'reviewed', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.reviewed = true; }, next: route },
          { say: 'Could you add three more interviews in the afternoon? I’ve found some good candidates further down the list.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.reviewed = true; s.flags.lateFix = true; }, next: route },
          { say: 'Could we postpone all the interviews? I don’t trust the list, and I’d rather start again properly than patch it.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawCV || s.flags.sawGuide || s.flags.sawPast); },
            effect: function (s) { s.flags.postponed = true; }, next: route },
          { say: 'Confirmed. Six interviews tomorrow, all strong, and the not-shortlisted emails go at nine as planned.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.deferred = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Valeria answers Tom.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.reviewed = true; else s.flags.deferred = true; }, next: route }
        ]
      },

      endReviewed: {
        label: 'Read by a person',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'reviewed'; if (s.flags.mateWith) a.trust('rachel', 4); },
        msgs: function (s) {
          return [
            { sys: 'Tom interviews nine people. **Marisol is hired**, and so is the former nurse from below the line. A year later Marisol is training new carers.' },
            { from: 'valeria', text: (s.flags.mateWith ? 'Rachel’s writing the four real requirements into the tool’s setup. ' : '') + 'No more cut-offs. A person reads every application, and the score is one opinion.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endPostponed: {
        label: 'Everyone waits',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'postponed'; a.trust('valeria', -3); },
        msgs: [
          { sys: 'All the interviews move a fortnight. Nobody good is rejected by mistake, but two of the strongest top-ten applicants take other jobs in the meantime, and the rota gap lasts another month.' },
          { sys: 'The morning interviews were fine. Only the cut-off needed fixing.' },
          { from: 'rachel', text: 'We could have read the rest tonight and kept tomorrow.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endDeferred: {
        label: 'Forty-seventh',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'deferred'; a.trust('rachel', -8); a.trust('valeria', -6); },
        msgs: [
          { sys: 'The interviews go ahead from the top ten. At 9 am Marisol gets an automatic “not shortlisted” email. She joins a rival agency the next week.' },
          { sys: 'Two of the three hires leave within six months. A rejected applicant asks Brookfield, in writing, how the decision was made and who made it.' },
          { from: 'rachel', text: 'I sent you her CV that afternoon.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · HR review',
        final: true,
        msgs: [
          { sys: '**A month later.** The board asks how Brookfield should use the screening tool from now on.' },
          { from: 'valeria', text: '**What do we tell them?**' }
        ],
        ask: 'Valeria is writing it down.',
        choices: [
          { say: 'The score is one opinion, not the decision. A person reads every application against real requirements. No cut-off hides anyone. We check who it ranks low. And whoever sets it up owns the settings, me included.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('valeria', 4); a.trust('rachel', 4); }, next: 'END' },
          { say: 'Rachel reviews the top twenty, not ten. A wider net catches more people like Marisol without much more work for Tom.', effect: function (s) { s.flags.widenRule = true; }, next: 'END' },
          { say: 'Stop using the tool. If it can rank someone like Marisol 47th, we can’t trust it with anyone’s application.', effect: function (s) { s.flags.banRule = true; }, next: 'END' },
          { say: 'The tool decides; it’s objective. People bring their own biases to CVs, and the tool treats everyone the same.', effect: function (s, a) { s.flags.deferRule = true; a.trust('rachel', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        reviewed: { color: '#1f7a4d', title: f.froze ? 'Read by a person, with Valeria answering' : f.lateFix ? 'Read by a person, explained late' : 'Read by a person', text: 'You read the CV instead of the score, found out what the score really measures, owned your cut-off, and got the hidden applicants seen without losing tomorrow.' },
        postponed: { color: '#a86a00', title: 'Everyone waits', text: 'Nobody was wrongly rejected, but everyone waited, and good applicants went elsewhere.' },
        deferred: { color: '#b3362f', title: 'Forty-seventh', text: 'A tool’s pattern match decided, a cut-off hid the rest, and nobody read the best applicant’s CV.' }
      };
      var o = outcomes[f.outcome] || outcomes.deferred;

      var ev = (f.sawCV ? 1 : 0) + (f.sawGuide ? 1 : 0) + (f.sawPast ? 1 : 0);
      var evNote = [
        f.sawReason ? 'You read the tool’s reasons for its own score. That explains the number, not the person.' : 'You didn’t look past the ranking.',
        'You found one piece: ' + (f.sawCV ? 'her CV' : f.sawGuide ? 'what the score means' : 'what it learned from') + '.',
        'You found two of three: ' + [f.sawCV ? 'her CV' : '', f.sawGuide ? 'what the score means' : '', f.sawPast ? 'what it learned from' : ''].filter(Boolean).join(' and ') + '.',
        'Her CV against the job, what the score really measures, and the past it learned from.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Valeria the list was final.' : 'Valeria never heard what you found.',
        f.ownedEarly && !told ? 'You owned the cut-off at 4:00, but never brought back what you found.' : 'You raised a doubt, without what Valeria needed.',
        'You gave Valeria the evidence, but not that the cut-off was yours.',
        'You gave Valeria the evidence and a plan that kept tomorrow, and owned the cut-off.'][su];

      var dp = f.outcome === 'reviewed' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'postponed' ? 1 : 0;
      var dpNote = [
        'The list stood, and the rejections went out.',
        'You stopped everything, including the interviews that were fine.',
        f.froze ? 'The plan was right, but you hesitated and Valeria answered.' : 'You added the three, without Tom knowing why they’d been hidden.',
        'The morning kept, three more seen in the afternoon, and the rejections held.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Rachel asked why. You told her the tool ranks them.' : 'You never asked the person who knows the work.',
        'You asked Rachel to raise it with Valeria herself.',
        '',
        'You owned the cut-off to Rachel, and she read the hidden applicants with you.'][co];

      var tb = f.rules ? 3 : f.widenRule ? 2 : f.banRule ? 1 : 0;
      if (f.deferred) tb = Math.min(tb, 1);
      var tbNote = [
        'A score that looks objective is the easiest kind to defer to. It measured the wrong thing.',
        f.deferred ? 'Today a tool’s ranking decided who was rejected. Whatever the rule says, that happened.' : 'Dropping the tool throws away the time it saves on reading.',
        'A wider list helps, but a cut-off still hides someone, and the score still measures likeness.',
        'One opinion, every application read, real requirements, no cut-off, checks on who ranks low, and owned settings.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: the CV, the score, the past', score: ev, note: evNote },
          { name: 'Speaking up, and owning the cut-off', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Rachel', score: co, note: coNote },
          { name: 'Not deferring', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '4:00 · “We’re good?”', you: first, match: !!f.acked,
            expert: '“Not yet. Rachel flagged someone ranked 47th, and I set it so Tom only saw the top ten.”',
            why: 'The cut-off was a choice, and yours. Saying so is what makes checking below it possible.' },
          { moment: 'The score, or the person?', you: f.sawCV ? 'You read her CV.' : f.sawReason ? 'You read the tool’s reasons.' : 'Neither.', match: !!f.sawCV,
            expert: 'Read Marisol’s CV against the four real requirements: she meets all of them.',
            why: 'The tool’s reasons explain its number. Only the CV tells you whether she can do the job.' },
          { moment: 'What does the score measure?', you: f.sawGuide ? 'You read the guide.' : 'You didn’t check.', match: !!f.sawGuide,
            expert: 'Read the guide: likeness to past applications, not suitability; don’t hide anyone below a cut-off.',
            why: 'A number feels objective. Knowing what it counts tells you how much weight it deserves.' },
          { moment: 'Rachel, asking why', you: f.mateWith ? 'My cut-off; read them with me.' : f.mateAlone ? 'Raise it yourself.' : f.mateDismissed ? '“Her score was low.”' : 'You didn’t ask.', match: !!f.mateWith,
            expert: 'Owned the cut-off and read the hidden applicants with Rachel.',
            why: 'Rachel knows what the job needs. She found two more strong applicants the tool had hidden.' },
          { moment: 'Telling Valeria', you: f.mgrEvidence ? 'The evidence, a plan, owned.' : f.mgrPartial ? 'A doubt.' : f.mgrAllGood ? '“Final.”' : 'You didn’t talk to her.', match: !!f.mgrEvidence,
            expert: 'Showed Valeria the CV, the guide and the setup, owned the cut-off, and offered a plan that kept tomorrow.',
            why: 'Valeria championed the tool. She needs to hear what it measures from you, with a fix, not from a rejected applicant.' },
          { moment: '4:37 · “Confirmed?”', you: f.reviewed ? (f.lateFix ? 'Three more, without why.' : f.froze ? 'You hesitated.' : 'Morning yes, three more, rejections held, and why.') : f.postponed ? 'Postpone everything.' : 'Confirmed.', match: !!(f.reviewed && !f.lateFix && !f.froze),
            expert: '“The six, yes, and three more the tool ranked low who meet every requirement. Hold the rejections.”',
            why: 'Keep what works, fix what doesn’t, and don’t send a rejection nobody decided.' }
        ]
      };
    },

    reflect: [
      'Which decisions at your work start from a tool’s score or ranking? Who reads the ones at the bottom?',
      'Do you know what that score actually measures?',
      'Which settings in your tools did someone choose, and who owns them?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.reviewed) return 'endReviewed';
    return f.postponed ? 'endPostponed' : 'endDeferred';
  }
})();
