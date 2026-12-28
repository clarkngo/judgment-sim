/* Scenario: Who pressed send?
   First-time manager track, scenario 5.
   Owning the team's mistake: 300 customers got the wrong flight times this morning. The send log
   names a coordinator; the template change that caused it was approved by the manager, untested,
   and the manager told the team to skip the test send because they were late. The CEO wants a name.
   Skills: looking past who pressed the button to how it happened; finding who is affected first;
   owning your part in public; standing with the person who pressed send; fixing the customers'
   problem before the blame question; a blameless review that changes the process.
   All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['who-pressed-send'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(11, 37), MATE_AT = T(11, 15), PING = T(11, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'danny' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'who-pressed-send',
    title: 'Who pressed send?',
    length: 'about 10 minutes',
    expert: 'manager',
    company: 'Bellbrook Travel · Customer communications',
    channel: 'customer-comms',
    start: T(11, 0), deadline: CALL, deadlineLabel: 'the CEO’s 11:37 call',
    first: 'start', late: 'decide',
    rewind: true,
    remember: true,
    continuity: { prev: 'told-in-confidence', prevTitle: 'Told in confidence',
      who: { key: 'esme', home: 'told-in-confidence', name: 'Esme Thornton', initials: 'ET', color: '#2f7d6d', role: 'HR adviser at Greenhollow Housing Association' },
      cold: { below: 40, text: 'You think about messaging Esme to say you’ve moved to Bellbrook. You don’t.' },
      lines: {
        good: 'Heard you’re at Bellbrook now. I still use how you handled Kemi’s concern in our manager training. When something goes wrong there, look for the process before the person.',
        mixed: 'Heard you’re at Bellbrook now. Kemi’s okay. Next time, think about the person’s week as well as the process.',
        poor: 'Heard you’re at Bellbrook now. The grievance is still open. Please bring things to HR the same day.'
      } },
    case: { at: ['ingrid', 'decide'], pieces: [
      { flag: 'sawTemplate', label: 'Your template change switched times to UTC, untested' },
      { flag: 'sawChat', label: 'You told the team to skip the test send' },
      { flag: 'sawImpact', label: '41 of the 300 fly in the next 48 hours' }
    ] },

    setting: [
      'Five months ago you became lead of the five-person **customer communications team** at **Bellbrook Travel** (fictional), which sends booking emails and flight updates.',
      'It’s **Wednesday, 11:00 am**. At 9:10 an update email went to **300 customers** showing the **wrong flight times**. Complaints are coming in. The CEO, Robert, calls at **11:37** and has asked your manager for **“the name of whoever pressed send.”**'
    ],
    brief: [
      'Last Thursday you **approved a change** to the email template without asking for a test. This morning the update was late, and at 8:55 you posted in the team chat: **“Just send it, skip the test send, we’re behind.”**'
    ],

    cast: {
      ingrid: { name: 'Ingrid Solberg', initials: 'IS', role: 'Head of customer operations (your manager)', color: '#b4572e',
                history: 'Fair, but under pressure from the CEO. Wants an answer before 11:37.' },
      danny:  { name: 'Danny Quinlan', initials: 'DQ', role: 'Communications coordinator (your report)', color: '#2f7d6d',
                history: 'Ten months in. Pressed send at 9:10, as you’d asked.' },
      robert: { name: 'Robert Vane', initials: 'RV', role: 'Chief executive (by video)', color: '#6b4fb3', hidden: true,
                history: 'Has three complaints in his own inbox and a board meeting this afternoon.' }
    },
    trust: { ingrid: 55, danny: 45 },

    objectives: {
      title: 'Management ideas this touched',
      note: 'General practice in leading a team, at the level of ideas.',
      items: [
        '**Fix the customers’ problem first.** Before anyone asks who, find out who is affected and how soon, and put it right for them.',
        '**The person who pressed the button is rarely the cause.** Mistakes usually come through a process: an untested change, a skipped check, pressure from above. Look for those before a name.',
        '**A manager owns the team’s mistakes in public.** Credit goes to the team by name; blame for the team comes to the manager. People take risks, and report problems, only when they know which way that runs.',
        '**Review without blame, then change something.** A blameless review asks what made the mistake easy and what would make it hard next time.'
      ]
    },

    nodes: {
      start: {
        label: '“I need a name”',
        msgs: [
          { sys: '**Wednesday, 11:00 am.** The complaints count keeps going up.' },
          { from: 'ingrid', text: 'Robert calls at 11:37. **He wants to know who sent it.** What do I tell him?' }
        ],
        ask: 'Ingrid is waiting.',
        choices: [
          { say: 'Tell him it’s mine. I approved the template change untested, and this morning I told the team to skip the test send.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('ingrid', -2); }, next: toHub },
          { say: 'I’ll check the send log and the template history, and get you a clear answer on who sent it before Robert calls.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('ingrid', 3); }, next: toHub },
          { say: 'Let me look into what happened first. I don’t want anyone named until we know the facts.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          log: { from: 'ingrid', text: 'So it was Danny.', ping: false },
          template: { sys: 'Approved by you. Not tested.' },
          chat: { sys: '“Skip the test send.” Your words.' },
          impact: { sys: 'Forty-one people fly in the next two days.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'ingrid', text: '…Okay. Find out, fast.' }];
            if (s.flags.promised) return [{ from: 'ingrid', text: 'Thanks. He’ll want it.' }];
            return [{ from: 'ingrid', text: 'Before 11:37.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'danny', text: 'Right. I understand.' } : { from: 'danny', text: 'I… really don’t want to go to Ingrid on my own.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' am**. ' + (CALL - s.t) + ' minutes until Robert calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'ingrid', text: 'Seven minutes. **Name?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Pull up the send log', cost: 2, show: function (s) { return !s.flags.sawLog; }, effect: function (s) { s.flags.sawLog = true; }, next: 'log' },
          { does: 'Check what changed in the template', cost: 4, show: function (s) { return !s.flags.sawTemplate; }, effect: function (s) { s.flags.sawTemplate = true; }, next: 'template' },
          { does: 'Reread this morning’s team chat', cost: 3, show: function (s) { return !s.flags.sawChat; }, effect: function (s) { s.flags.sawChat = true; }, next: 'chat' },
          { does: 'Find out who’s travelling soonest', cost: 5, show: function (s) { return !s.flags.sawImpact; }, effect: function (s) { s.flags.sawImpact = true; }, next: 'impact' },
          { does: 'Send a correction and call the travellers', cost: 3, show: function (s) { return s.flags.sawTemplate && s.flags.sawImpact && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Danny', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'danny' },
          { does: 'Talk to Ingrid', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'ingrid' },
          { does: 'Wait for Robert’s call', next: 'decide' }
        ]
      },

      log: {
        label: 'Send log',
        msgs: [
          { evidence: 'Email send log · today\n  09:10  “Your updated flight times”  300 recipients\n         sent by: Danny Quinlan',
            label: 'Send log' },
          { sys: 'There’s the name. The log doesn’t say why it went wrong.' }
        ],
        choices: [back()]
      },
      template: {
        label: 'Template change',
        msgs: [
          { evidence: 'Template history · “Flight update”\n  last Thursday  departure time field changed from local time\n                 to UTC (to fix a bug in another email)\n                 approved by: you   test send: none requested\n  effect: every time shows in UTC, with no “UTC” label,\n          1 to 8 hours off the local time',
            label: 'Template', note: 'Last Thursday you approved a change that made the template show departure times in UTC instead of local time, with no label, so every time is one to eight hours off. No test send was requested.' },
          { sys: 'The email was wrong before anyone pressed send.' }
        ],
        choices: [back()]
      },
      chat: {
        label: 'This morning’s chat',
        msgs: [
          { evidence: 'Team chat · this morning\n  08:52  Danny: update’s ready. doing the test send to us first?\n  08:55  You:   just send it, skip the test send, we’re behind\n  09:10  Danny: sent ✅',
            label: 'Chat', note: 'At 8:52 Danny asked whether to do the usual test send. At 8:55 you told him to skip it because you were behind. He sent at 9:10.' },
          { sys: 'He asked to check. You said no.' }
        ],
        choices: [back()]
      },
      impact: {
        label: 'Who’s affected',
        msgs: [
          { evidence: 'Recipients of the 09:10 email · 300 customers\n  flying in the next 48 hours      41\n    of those, shown a time later than the real one   29\n    (they could arrive after check-in closes)\n  flying later                     259',
            label: 'Impact', note: 'Of the 300 customers, 41 fly in the next 48 hours. 29 of those were shown a time later than their real departure and could miss check-in.' },
          { sys: 'Twenty-nine people might miss a flight. That’s the first problem, not the name.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'Correction first',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You revert the template and send a **test to the team**, then a **correction to all 300** with an apology. The team splits the **41 travelling soonest** and starts phoning them, the 29 at risk first. It’s done by noon.' }],
        choices: [back()]
      },

      danny: {
        label: 'Danny, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'danny', text: 'Hi. Is it about the email?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' am**. A message from Danny.' },
               { from: 'danny', text: '**I’ve heard the CEO wants the name of whoever sent it. That’s me.** I’m so sorry. Should I go and tell Ingrid myself?' }];
        },
        ask: 'Danny pressed send.',
        choices: [
          { say: 'You’ve nothing to apologise for: you asked for the test send and I said skip it, after approving the change untested. That’s mine, and I’ll say so. Can you help me send a correction and call the soonest flyers?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('danny', 10); }, next: 'dannyReport' },
          { say: 'Could you go and explain it to Ingrid? You were there when it went out, so you can tell her exactly what happened.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('danny', -3); }, next: 'hub' },
          { say: 'You did press send, but don’t worry. Let’s see what Ingrid says, and I’ll back you up.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('danny', -8); }, next: 'hub' }
        ]
      },
      dannyReport: {
        label: 'Danny, on the fix',
        msgs: [
          { from: 'danny', text: '**I can have the reverted template tested in five minutes, and I’ve sorted the 41 by departure time so we call the earliest first.** …I thought I was going to lose my job this morning. Thank you.' },
          { sys: 'The person who pressed send is fixing it with you, not hiding from it.' }
        ],
        choices: [back()]
      },

      ingrid: {
        label: 'Talk to Ingrid',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'ingrid', text: s.flags.pinged ? 'Well? Name?' : 'What happened?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Danny joins, with the call list.' });
          return out;
        },
        ask: 'Ingrid has the CEO above her.',
        choices: [
          { say: 'The name is mine. I approved a UTC template change untested, and told Danny to skip the test send. Travellers were shown the wrong times. The correction’s going out and we’re phoning the 41 flying soonest.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawTemplate && s.flags.sawChat && s.flags.sawImpact && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('ingrid', s.flags.mateWith ? 6 : 3); }, next: 'ingridYes' },
          { say: 'It’s more complicated than one person. Can I explain the whole thing to you properly before Robert calls?', cost: 3,
            show: function (s) { return s.flags.sawTemplate || s.flags.sawChat || s.flags.sawImpact; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'It was Danny. The log shows he pressed send at 8:56. I’ll talk to him and make sure he’s more careful.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      ingridYes: {
        label: 'Ingrid, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'danny', text: 'First twelve called. Two would have missed check-in.' } : { sys: 'Ingrid reads the chat at 8:55, twice.' },
            { from: 'ingrid', text: 'He’s going to want a name. …Fine. It’s yours, and you’ve fixed it. **Tell him yourself at 11:37.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '11:37 · The CEO calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**11:37 am.** Robert, on video, with Ingrid.' },
          { from: 'robert', text: 'I’ve had three complaints in my own inbox. **Who pressed send?**' }
        ],
        ask: 'Robert is waiting.',
        call: { from: 'robert', kind: 'video', seconds: 35 },
        choices: [
          { say: 'I’m responsible. I approved the change untested and told the team to skip the test send. The correction’s gone to all 300, and we’re phoning the 41 flying soonest. Test sends are now required.',
            tag: 'owned', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.ownedIt = true; }, next: route },
          { say: 'A correction’s gone out to everyone. It was a process problem, not a person; I’ll send you the full details today.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.ownedIt = true; s.flags.lateFix = true; }, next: route },
          { say: 'I’d rather not name anyone until we’ve looked into it properly. It wouldn’t be fair to the team.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawTemplate || s.flags.sawChat || s.flags.sawImpact); },
            effect: function (s) { s.flags.stalled = true; }, next: route },
          { say: 'Danny Quinlan sent it. The log is clear, and I’ll handle it with him directly today.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.named = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Ingrid answers Robert.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.ownedIt = true; else s.flags.named = true; }, next: route }
        ]
      },

      endOwned: {
        label: 'Mine to answer for',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'owned'; if (s.flags.mateWith) a.trust('danny', 4); },
        msgs: function (s) {
          return [
            { sys: 'Every affected customer has a correction by noon; all 41 travellers are reached, and nobody misses a flight. The blameless review makes test sends required for every template change.' },
            { from: 'ingrid', text: (s.flags.mateWith ? 'Danny’s written the new test checklist. ' : '') + 'Robert told the board it was handled. He also said he’d rather have a manager who says “mine” than a name.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endStalled: {
        label: 'No name, no fix',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'stalled'; a.trust('ingrid', -3); },
        msgs: [
          { sys: 'You protect Danny, but nothing reaches customers until the afternoon. Three travellers miss check-in and have to be rebooked at Bellbrook’s cost.' },
          { sys: 'Refusing a name wasn’t wrong. Leaving the customers until after the argument was.' },
          { from: 'danny', text: 'We could have been calling people while we waited for Robert.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endNamed: {
        label: 'A name for the board',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'named'; a.trust('danny', -8); a.trust('ingrid', -6); },
        msgs: [
          { sys: 'Danny’s name goes to the board. He gets a formal warning. Nothing about the untested template or the skipped test send comes out, so nothing changes.' },
          { sys: 'Two months later another template change goes out untested. Nobody on the team mentions it this time; they’ve seen what happens to the person who presses send.' },
          { from: 'danny', text: 'I asked to do the test send.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Blameless review',
        final: true,
        msgs: [
          { sys: '**A month later.** Ingrid asks what the review should change.' },
          { from: 'ingrid', text: '**What do we put in place?**' }
        ],
        ask: 'Ingrid is writing it down.',
        choices: [
          { say: 'Customers first, before anyone asks who. Every change gets a test send no manager can waive, me included. Reviews look at process, not the button-presser. Blame goes to the lead; credit to the team.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('ingrid', 4); a.trust('danny', 4); }, next: 'END' },
          { say: 'Two people must approve every send. One to check the content, one to press the button.', effect: function (s) { s.flags.twoRule = true; }, next: 'END' },
          { say: 'Slow down: no sends before 10 am, so nobody is rushing first thing in the morning to hit a deadline.', effect: function (s) { s.flags.slowRule = true; }, next: 'END' },
          { say: 'Whoever presses send is accountable. It makes people stop and check before they act.', effect: function (s, a) { s.flags.blameRule = true; a.trust('danny', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        owned: { color: '#1f7a4d', title: f.froze ? 'Mine to answer for, with Ingrid speaking' : f.lateFix ? 'Mine to answer for, explained late' : 'Mine to answer for', text: 'You fixed it for the customers first, found how it really happened, stood with the person who pressed send, and owned your part to the CEO.' },
        stalled: { color: '#a86a00', title: 'No name, no fix', text: 'You protected your team member, but the customers waited while the argument went on.' },
        named: { color: '#b3362f', title: 'A name for the board', text: 'The person who asked to test it took the blame, and the process that caused it stayed the same.' }
      };
      var o = outcomes[f.outcome] || outcomes.named;

      var ev = (f.sawTemplate ? 1 : 0) + (f.sawChat ? 1 : 0) + (f.sawImpact ? 1 : 0);
      if (!ev && f.sawLog) ev = 1;
      var evNote = [
        'You didn’t look at how it happened.',
        f.sawLog && !f.sawTemplate && !f.sawChat && !f.sawImpact ? 'You pulled the send log. It tells you who, not why.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawTemplate ? 'the template change' : '', f.sawChat ? 'the skipped test' : '', f.sawImpact ? 'who was affected' : ''].filter(Boolean).join(' and ') + '.',
        'The untested change, the skipped test send, and the customers at risk.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You gave Ingrid Danny’s name.' : 'Ingrid never heard what happened.',
        f.ownedEarly && !told ? 'You owned it at 11:00, but never brought back the facts or the fix.' : '“More complicated” doesn’t give your manager anything to say.',
        'You gave Ingrid the facts, but not your own part.',
        'You gave Ingrid the facts, the fix and a review, and owned your part.'][su];

      var dp = f.outcome === 'owned' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'stalled' ? 1 : 0;
      var dpNote = [
        'You gave the CEO a name, and nothing changed.',
        'You refused a name, but the customers waited.',
        f.froze ? 'You’d owned it, but hesitated and Ingrid spoke.' : 'You fixed it, without owning it to the CEO.',
        'Customers fixed first, your part owned, and a review that changes the process.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Danny apologised. You reminded him he pressed send.' : 'You never spoke to Danny.',
        'You sent Danny to explain it to Ingrid alone.',
        '',
        'You told Danny it was yours to answer for, and fixed it with him.'][co];

      var tb = f.rules ? 3 : f.twoRule ? 2 : f.slowRule ? 1 : 0;
      if (f.named) tb = Math.min(tb, 1);
      var tbNote = [
        'Blaming whoever presses send teaches people to stop pressing, and stop telling you.',
        f.named ? 'Today the person who asked to test it took the blame. Whatever the rule says, that happened.' : 'A time rule doesn’t touch the skipped test or the pressure.',
        'Two approvers help, but a manager could still waive the test.',
        'Customers first, tests nobody can waive, reviews about process, blame up and credit down.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: change, chat, customers', score: ev, note: evNote },
          { name: 'Speaking up, and owning your part', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Danny', score: co, note: coNote },
          { name: 'Owning the team’s mistake', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '11:00 · “Who sent it?”', you: first, match: !!f.acked,
            expert: '“It’s mine to answer for. I approved the change untested and told them to skip the test.”',
            why: 'The question was who; the honest answer starts with the manager.' },
          { moment: 'Log or change?', you: f.sawTemplate ? 'You checked the template change.' : f.sawLog ? 'You pulled the send log.' : 'Neither.', match: !!f.sawTemplate,
            expert: 'Checked the template: your untested change put every time in UTC.',
            why: 'The log tells you who pressed the button. The change tells you why it was wrong before they did.' },
          { moment: 'Customers first', you: f.fixed ? 'You sent a correction and called the travellers.' : f.sawImpact ? 'You saw who was at risk, but didn’t act.' : 'You didn’t check who was affected.', match: !!f.fixed,
            expert: 'Sent the correction and phoned the 41 flying soonest, at-risk first.',
            why: 'Twenty-nine people could miss a flight. That matters more than any name.' },
          { moment: 'Danny, apologising', you: f.mateWith ? 'Not yours; mine; fix it with me.' : f.mateAlone ? 'Go and explain to Ingrid.' : f.mateDismissed ? '“You did press send.”' : 'You didn’t talk to him.', match: !!f.mateWith,
            expert: 'Told Danny it was yours to answer for, and fixed it with him.',
            why: 'He asked to test it. What you say to him now decides whether anyone asks next time.' },
          { moment: 'Telling Ingrid', you: f.mgrEvidence ? 'The name is mine; the facts, the fix.' : f.mgrPartial ? '“More complicated.”' : f.mgrAllGood ? '“It was Danny.”' : 'You didn’t talk to her.', match: !!f.mgrEvidence,
            expert: 'Gave Ingrid the change, the chat and the fix, and said the name is yours.',
            why: 'Ingrid has to answer the CEO. You gave her an answer she can defend.' },
          { moment: '11:37 · “Who pressed send?”', you: f.ownedIt ? (f.lateFix ? 'A process problem, without owning it.' : f.froze ? 'You hesitated.' : 'I’m responsible; here’s the fix and the review.') : f.stalled ? 'No name yet.' : '“Danny.”', match: !!(f.ownedIt && !f.lateFix && !f.froze),
            expert: '“I’m responsible. Customers are fixed, and the review will make test sends required.”',
            why: 'Blame up, credit down, and a change so it can’t happen this way again.' }
        ]
      };
    },

    reflect: [
      'When something went wrong on your team, did you look for a name or a cause?',
      'What check have you told your team to skip because you were behind?',
      'If your boss asked “who did this?”, whose name would you give?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.ownedIt) return 'endOwned';
    return f.stalled ? 'endStalled' : 'endNamed';
  }
})();
