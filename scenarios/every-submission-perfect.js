/* Scenario: Every submission is perfect.
   Faculty track, scenario 1.
   Fair evidence: an AI-detector score isn't proof of misconduct, and an assignment a chatbot can
   finish in a minute, with no stated AI policy, is partly the instructor's problem.
   Skills: reading what a detection tool says about its own limits; looking at process evidence
   (drafts over time) rather than a single score; owning an assignment design gap; working with
   the integrity coordinator; offering a fair process instead of either filing or dropping cases.
   All people and institutions are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['every-submission-perfect'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(16, 37), MATE_AT = T(16, 15), PING = T(16, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'daniel' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'every-submission-perfect',
    title: 'Every submission is perfect',
    length: 'about 10 minutes',
    expert: 'lecturer',
    company: 'Halvorsen University · School of Computing',
    channel: 'intro-programming',
    start: T(16, 0), deadline: CALL, deadlineLabel: 'the dean’s 4:37 call',
    first: 'start', late: 'decide',
    rewind: true,
    remember: true,
    case: { at: ['ines', 'decide'], pieces: [
      { flag: 'sawTool', label: 'Detector: not for use alone; misfires on non-native writers' },
      { flag: 'sawTask', label: 'Your assignment: done by a chatbot in 40 seconds' },
      { flag: 'sawDrafts', label: '11 of 14 wrote it over days, with fixes' }
    ] },

    setting: [
      'You’re a lecturer in your second year at **Halvorsen University** (fictional), teaching **Introduction to Programming** to 120 students, many of them international.',
      'It’s **Thursday, 4:00 pm**. The university’s new **AI-detection tool** has flagged **14 students** on last week’s take-home assignment as “likely AI-generated”. Your program director wants all 14 **reported to the dean for misconduct by 5:00**.'
    ],
    brief: [
      'You reused last year’s take-home assignment without changing it. You never tested it against a chatbot, and your syllabus doesn’t say what AI use is or isn’t allowed on take-homes.'
    ],

    cast: {
      ines:   { name: 'Ines Varga', initials: 'IV', role: 'Program director', color: '#b4572e',
                history: 'Hired you and backs you. Under pressure from the dean to “take AI cheating seriously” after a bad term last year.' },
      daniel: { name: 'Daniel Mensah', initials: 'DM', role: 'Academic integrity coordinator', color: '#2f7d6d',
                history: 'Runs the integrity process for the whole university. Fair, methodical, and wary of cases built on a single number.' },
      margaret: { name: 'Margaret Holt', initials: 'MH', role: 'Dean (by video)', color: '#6b4fb3', hidden: true,
                history: 'Wants a firm, visible response to AI misuse. Has never had a case from your course.' }
    },
    trust: { ines: 55, daniel: 45 },

    objectives: {
      title: 'Teaching practice ideas this touched',
      note: 'General practice in assessment and academic integrity, at the level of ideas. Details here are simplified and fictional.',
      items: [
        '**A score isn’t a finding:** AI-detection scores are probabilities with known false positives. They can start a conversation, never end one.',
        '**Look at the process:** drafts, version history and a short conversation about the work are much stronger evidence than a score on the final text.',
        '**Say what’s allowed:** students can’t follow an AI policy nobody wrote down. Every assignment should say what AI use is allowed.',
        '**Design for the tools that exist:** a take-home a chatbot can finish in a minute tests the chatbot, not the student.'
      ]
    },

    nodes: {
      start: {
        label: '“Fourteen reports by five”',
        msgs: [
          { sys: '**Thursday, 4:00 pm.** Your office, the flagged list open.' },
          { from: 'ines', text: 'I’ve seen the detector results. **Fourteen.** The dean wants a firm line this term; let’s get the reports to her by five. She’ll call at 4:37 to confirm. Anything I should know?' }
        ],
        ask: 'Ines is waiting.',
        choices: [
          { say: 'I’ll check what the detector can tell us first. I reused that assignment without testing it on a chatbot, and my syllabus has no AI policy.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('ines', -2); }, next: toHub },
          { say: 'Fourteen flagged out of forty is a lot, and the work really is suspiciously polished. I’ll write the reports up so they’re with the dean by five.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('ines', 3); }, next: toHub },
          { say: 'I’ll go through all fourteen submissions myself before anything goes to the dean, so the reports are solid when she calls.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          similarity: { from: 'ines', text: 'No copying, then. Just AI.', ping: false },
          tool: { sys: 'Nine of the fourteen are international students.' },
          task: { sys: 'Forty seconds. Full marks.' },
          drafts: { sys: 'You note the three single-paste submissions.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'ines', text: '…Okay. Check it. But I need something to tell the dean.' }];
            if (s.flags.promised) return [{ from: 'ines', text: 'Thanks. I’ll tell her they’re coming.' }];
            return [{ from: 'ines', text: 'Before 4:37.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'daniel', text: 'Understood. I’ll review them as they come in.' } : { from: 'daniel', text: 'I’ll mention it to Ines next week.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until the dean calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'ines', text: 'Seven minutes. **Are the reports ready?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Run the usual plagiarism similarity check', cost: 3, show: function (s) { return !s.flags.sawSim; }, effect: function (s) { s.flags.sawSim = true; }, next: 'similarity' },
          { does: 'Read the detector’s own guidance on its scores', cost: 5, show: function (s) { return !s.flags.sawTool; }, effect: function (s) { s.flags.sawTool = true; }, next: 'tool' },
          { does: 'Paste your assignment into a chatbot', cost: 4, show: function (s) { return !s.flags.sawTask; }, effect: function (s) { s.flags.sawTask = true; }, next: 'task' },
          { does: 'Open the 14 students’ version histories', cost: 4, show: function (s) { return !s.flags.sawDrafts; }, effect: function (s) { s.flags.sawDrafts = true; }, next: 'drafts' },
          { does: 'Set up short conversations, and write the AI policy', cost: 3, show: function (s) { return s.flags.sawTool && s.flags.sawDrafts && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Daniel, the integrity coordinator', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'daniel' },
          { does: 'Talk to Ines', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'ines' },
          { does: 'Wait for the dean’s call', next: 'decide' }
        ]
      },

      similarity: {
        label: 'Similarity check',
        msgs: [
          { evidence: 'Plagiarism similarity check · 14 flagged submissions\n  highest match to another student   6%\n  highest match to web sources       9%\n  result                             no copying found  ✓',
            label: 'Similarity' },
          { sys: 'None of the fourteen copied from each other or the web. That doesn’t answer the AI question either way.' }
        ],
        choices: [back()]
      },
      tool: {
        label: 'The detector’s guidance',
        msgs: [
          { evidence: 'AI-detection tool · guidance for instructors\n  “Scores are probabilities, not proof. Do not use as the sole basis\n   for a misconduct decision.”\n  “False positives are more frequent for writers whose first language\n   is not English, and for short or formulaic code.”\n\nYour 14 flagged students:  9 are international students',
            label: 'Detector', note: 'The detector’s own guidance says its scores are not proof, must not be the only basis for a misconduct case, and misfire more often for non-native English writers and formulaic code. Nine of the fourteen flagged students are international students.' },
          { sys: 'Short, formulaic code is exactly what an intro assignment produces.' }
        ],
        choices: [back()]
      },
      task: {
        label: 'Your assignment, in a chatbot',
        msgs: [
          { evidence: 'Assignment 4 · pasted into a free chatbot\n  time to a complete answer    40 seconds\n  your rubric, applied         100 / 100\n\nSyllabus, section “Academic integrity”\n  (no mention of AI tools, for take-home or in-class work)',
            label: 'Assignment', note: 'A free chatbot completes your assignment in 40 seconds for full marks, and your syllabus says nothing about whether AI tools are allowed.' },
          { sys: 'Even students who used AI may not have known they weren’t allowed to.' }
        ],
        choices: [back()]
      },
      drafts: {
        label: 'Version histories',
        msgs: [
          { evidence: 'Version histories · 14 flagged submissions\n  written over 2–6 days, with errors fixed along the way   11\n  pasted in one go, a few minutes before the deadline       3\n\n  e.g. student 7: 23 saves over 4 days, two failed test runs, a comment\n  “fixed the off-by-one, finally”',
            label: 'Drafts', note: 'Eleven of the fourteen built their code over several days, with mistakes and fixes along the way. Three pasted their whole answer in one go just before the deadline.' },
          { sys: 'Most of the flagged work looks like a student learning, not a chatbot answering.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'A fair process',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You invite each of the 14 to a **ten-minute conversation** next week: walk through your code, change one line. The three single-paste submissions go first. You add an **AI-use statement** to every remaining assignment, and swap next week’s take-home for one built on each student’s own earlier code.' }],
        choices: [back()]
      },

      daniel: {
        label: 'Daniel, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'daniel', text: 'Hi. What can I do for you?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. A message from Daniel.' },
               { from: 'daniel', text: 'I hear fourteen cases may be coming from your course today. **What’s the evidence beyond the detector score?** I can’t take a case on that alone.' }];
        },
        ask: 'Daniel runs the integrity process.',
        choices: [
          { say: 'Not much yet, and part of it is mine: a chatbot does the assignment in seconds and I never set an AI policy. Most have days of drafts. Can you help me set up a fair process instead?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('daniel', 10); }, next: 'danielReport' },
          { say: 'Could you raise it with Ines? You see more of these cases than anyone, and she’ll listen to the integrity office more than to one instructor.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('daniel', -3); }, next: 'hub' },
          { say: 'The detector flagged them, and the work is far more polished than their in-class work. That’s the evidence we have.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('daniel', -8); }, next: 'hub' }
        ]
      },
      danielReport: {
        label: 'Daniel’s advice',
        msgs: [
          { from: 'daniel', text: '**A short conversation about their own code is the best evidence we have.** Most students who wrote it can explain it in a minute. If any can’t, that’s a case I can take. And thank you for saying the policy gap is yours; it matters for how any case is judged.' },
          { sys: 'A fair route, and someone who owns the process backing it.' }
        ],
        choices: [back()]
      },

      ines: {
        label: 'Talk to Ines',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'ines', text: s.flags.pinged ? 'Well? Fourteen?' : 'What have you got?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Daniel joins the call.' });
          return out;
        },
        ask: 'Ines needs something to tell the dean.',
        choices: [
          { say: 'Not fourteen reports. The detector says its scores aren’t proof and misfire on non-native writers: nine of the fourteen. Eleven have days of drafts. And my assignment had no AI policy. I’ve set up conversations instead.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawTool && s.flags.sawTask && s.flags.sawDrafts && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('ines', s.flags.mateWith ? 6 : 3); }, next: 'inesYes' },
          { say: 'I’m not sure all fourteen cheated. Some of them are strong students, and I’d like more time before anything goes to the dean.', cost: 3,
            show: function (s) { return s.flags.sawTool || s.flags.sawTask || s.flags.sawDrafts; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'The reports are ready. The detector scores are attached, and the dean will have them by five as she asked.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      inesYes: {
        label: 'Ines, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'daniel', text: 'I wouldn’t accept these fourteen on the score alone anyway. Conversations first.' } : { sys: 'Ines reads the detector guidance twice.' },
            { from: 'ines', text: 'So the firm line is a fair process, not a number. …I can say that. **The dean calls at 4:37. You explain it; I’ll back you.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '4:37 · The dean calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**4:37 pm.** The dean, on video.' },
          { from: 'margaret', text: 'Hello. I understand the detector flagged fourteen in your course. **Can I expect fourteen reports by five?**' }
        ],
        ask: 'The dean is waiting.',
        call: { from: 'margaret', kind: 'video', seconds: 35 },
        choices: [
          { say: 'Not today. The detector says it can’t be the only evidence, and nine are non-native writers. Eleven show days of drafts. We’re talking to each student next week. And I’ve fixed my part: the assignment and policy.',
            tag: 'fair', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.fair = true; }, next: route },
          { say: 'I’d like to talk to each student about their work before reporting anyone. That’s set up for next week, and I’ll tell you what comes of it.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.fair = true; s.flags.lateFix = true; }, next: route },
          { say: 'Could we hold the reports for now? I’m not sure about them, and a report is hard to take back once it’s filed.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawTool || s.flags.sawTask || s.flags.sawDrafts); },
            effect: function (s) { s.flags.held = true; }, next: route },
          { say: 'Yes, all fourteen by five. The detector results are clear, the work is far beyond their class work, and the dean wanted a firm line this term.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.filed = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Ines answers the dean.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.fair = true; else s.flags.filed = true; }, next: route }
        ]
      },

      endFair: {
        label: 'Fourteen conversations',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'fair'; if (s.flags.mateWith) a.trust('daniel', 4); },
        msgs: function (s) {
          return [
            { sys: 'Next week, **eleven** students walk you through their code without hesitation. **Two** say they used a chatbot, not knowing it wasn’t allowed; under the new policy they redo the work. **One** can’t explain a line of it, and Daniel takes that case properly.' },
            { from: 'ines', text: (s.flags.mateWith ? 'Daniel wants your conversation format for the whole school. ' : '') + 'The dean called it the firmest line she’s seen: one real case, instead of fourteen we’d have lost.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endHeld: {
        label: 'Held, in limbo',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'held'; a.trust('ines', -3); },
        msgs: [
          { sys: 'The dean agrees to hold the reports, and asks for a plan by Monday. Nobody tells the fourteen students anything. Word gets round that they’re “under investigation”.' },
          { sys: 'Two weeks later the cases are quietly dropped. Several of the fourteen stop coming to class, and the AI policy still isn’t written.' },
          { from: 'daniel', text: 'If you’d asked me, we could have talked to them that week.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endFiled: {
        label: 'Fourteen reports',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'filed'; a.trust('daniel', -8); a.trust('ines', -6); },
        msgs: [
          { sys: 'Fourteen misconduct reports go to the dean at five. Two international students’ scholarships are suspended pending hearings.' },
          { sys: 'Over the next six weeks, the hearings clear **twelve** of the fourteen, after reviewing their drafts. The panel notes the course had no AI policy. Two students transfer out at the end of term.' },
          { from: 'daniel', text: 'I asked what the evidence was beyond the score.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Faculty meeting',
        final: true,
        msgs: [
          { sys: '**A month later.** The school asks each program how it will handle suspected AI misuse.' },
          { from: 'ines', text: '**What do we tell them?**' }
        ],
        ask: 'Ines is writing it down.',
        choices: [
          { say: 'A detector score only starts a conversation. We look at drafts and talk to the student before reporting anything. Every assignment says what AI use is allowed, and we test take-homes on a chatbot, mine first.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('ines', 4); a.trust('daniel', 4); }, next: 'END' },
          { say: 'Only report students the detector scores above 90%. A high bar means we only act when we’re really sure.', effect: function (s) { s.flags.thresholdRule = true; }, next: 'END' },
          { say: 'Move every assessment to in-class exams. If we can see them working, there’s nothing to argue about.', effect: function (s) { s.flags.examRule = true; }, next: 'END' },
          { say: 'Report everyone the detector flags, and let the integrity process sort it out. It’s fairer if nobody gets special treatment.', effect: function (s, a) { s.flags.reportRule = true; a.trust('daniel', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        fair: { color: '#1f7a4d', title: f.froze ? 'Fourteen conversations, with Ines speaking' : f.lateFix ? 'Fourteen conversations, explained late' : 'Fourteen conversations', text: 'You looked past the score to the evidence, owned the assignment and policy gap, and gave the dean a firm, fair process.' },
        held: { color: '#a86a00', title: 'Held, in limbo', text: 'No one was wrongly reported today, but fourteen students were left under a cloud with no process and no explanation.' },
        filed: { color: '#b3362f', title: 'Fourteen reports', text: 'A detector score became fourteen misconduct cases, twelve of them wrong, and fell hardest on the students it was known to misjudge.' }
      };
      var o = outcomes[f.outcome] || outcomes.filed;

      var ev = (f.sawTool ? 1 : 0) + (f.sawTask ? 1 : 0) + (f.sawDrafts ? 1 : 0);
      if (!ev && f.sawSim) ev = 1;
      var evNote = [
        'You agreed to report without checking anything.',
        f.sawSim && !f.sawTool && !f.sawTask && !f.sawDrafts ? 'You ran the similarity check. It found no copying; whether the score meant anything was the question.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawTool ? 'the detector’s limits' : '', f.sawTask ? 'your assignment in a chatbot' : '', f.sawDrafts ? 'the drafts' : ''].filter(Boolean).join(' and ') + '.',
        'The detector’s own limits, your assignment’s weakness, and the drafts that show students working.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Ines the reports were ready.' : 'Ines never heard what you found.',
        f.ownedEarly && !told ? 'You owned the assignment at 4:00, but never brought back what you found.' : 'You raised a doubt, without what Ines needed.',
        'You gave Ines the evidence, but not your part in it.',
        'You gave Ines the evidence and a fair process, and owned the assignment and policy gap.'][su];

      var dp = f.outcome === 'fair' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'held' ? 1 : 0;
      var dpNote = [
        'Fourteen reports went to the dean on a score.',
        'You held the reports, without a process to replace them.',
        f.froze ? 'The plan was right, but you hesitated and Ines answered.' : 'You offered conversations, without the reasons or Ines knowing first.',
        'No reports today, a fair process next week, and your own part fixed.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Daniel asked for evidence beyond the score. You said the score was the evidence.' : 'You never asked the person who runs the integrity process.',
        'You asked Daniel to raise it with Ines himself.',
        '',
        'You told Daniel your part and built a fair process with him.'][co];

      var tb = f.rules ? 3 : f.examRule ? 2 : f.thresholdRule ? 1 : 0;
      if (f.filed) tb = Math.min(tb, 1);
      var tbNote = [
        'Reporting every flag is how twelve students were wrongly accused.',
        f.filed ? 'Today a score became fourteen cases. Whatever the rules say, that happened.' : 'A higher threshold is still a score deciding a case.',
        'In-class exams avoid the problem, but lose what take-home work teaches.',
        'Scores start conversations, drafts and talking decide, policies are written, and assignments are tested.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: tool limits, task and drafts', score: ev, note: evNote },
          { name: 'Speaking up, and owning the assignment', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Daniel', score: co, note: coNote },
          { name: 'Fair evidence', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '4:00 · “Fourteen reports by five”', you: first, match: !!f.acked,
            expert: '“I’ll check what the detector can tell us first. And I reused that assignment untested, with no AI policy.”',
            why: 'If the assignment and the rules were unclear, students shouldn’t carry all of the blame.' },
          { moment: 'Similarity or the detector’s limits?', you: f.sawTool ? 'You read the detector’s guidance.' : f.sawSim ? 'You ran the similarity check.' : 'Neither.', match: !!f.sawTool,
            expert: 'Read the guidance: not proof, not to be used alone, more false positives for non-native writers.',
            why: 'A tool’s own documentation is the quickest way to learn what its output can’t tell you.' },
          { moment: 'A fair process', you: f.fixed ? 'Conversations, and a policy.' : f.sawDrafts ? 'You saw the drafts, but set nothing up.' : 'You didn’t look at the drafts.', match: !!f.fixed,
            expert: 'Read the version histories, then set up ten-minute conversations and wrote the AI policy.',
            why: 'Replacing a bad process with a fair one is what makes “not today” acceptable.' },
          { moment: 'Daniel, asking for evidence', you: f.mateWith ? 'Not much yet; it’s partly mine; help me.' : f.mateAlone ? 'Raise it yourself.' : f.mateDismissed ? '“The score is the evidence.”' : 'You didn’t ask.', match: !!f.mateWith,
            expert: 'Told Daniel your part and asked him to help design a fair process.',
            why: 'The person who runs integrity cases knows what will hold up, and what won’t.' },
          { moment: 'Telling Ines', you: f.mgrEvidence ? 'Evidence, owned, and a process.' : f.mgrPartial ? 'A doubt.' : f.mgrAllGood ? '“They’re ready.”' : 'You didn’t talk to her.', match: !!f.mgrEvidence,
            expert: 'Gave Ines the tool’s limits, the drafts and your own part, with conversations already set up.',
            why: 'A director under pressure can back a firm, fair process. She can’t back “I’m not sure”.' },
          { moment: '4:37 · “Fourteen reports by five?”', you: f.fair ? (f.lateFix ? 'Conversations, without the why.' : f.froze ? 'You hesitated.' : 'Not today; here’s the fair process.') : f.held ? 'Hold them.' : 'Yes, fourteen.', match: !!(f.fair && !f.lateFix && !f.froze),
            expert: '“Not today. The score isn’t evidence on its own. We’ll talk to each student next week, and real cases will follow.”',
            why: 'Firm on misconduct, fair to students, and honest about your own part.' }
        ]
      };
    },

    reflect: [
      'Which of your assignments have you tested against a chatbot?',
      'Does every assessment you set say what AI use is allowed?',
      'When a tool flags someone, what other evidence do you look for before acting?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.fair) return 'endFair';
    return f.held ? 'endHeld' : 'endFiled';
  }
})();
