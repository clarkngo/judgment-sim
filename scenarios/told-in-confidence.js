/* Scenario: Told in confidence.
   First-time manager track, scenario 4.
   Handling a concern properly: a team member tells her new manager about repeated comments from a
   senior colleague, asks for it to stay secret, and is due to start on his project tomorrow. The
   manager once told the team he's "just blunt".
   Skills: writing down what you were told; knowing the policy (you can't promise total secrecy);
   owning what you said before; bringing in HR; an interim arrangement that doesn't disadvantage
   the person who spoke up; telling her honestly what happens next.
   Nothing graphic: the lesson is the process and the care. Policies differ by employer and
   country. All people and organisations are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['told-in-confidence'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(13, 37), MATE_AT = T(13, 15), PING = T(13, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'esme' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'told-in-confidence',
    title: 'Told in confidence',
    length: 'about 10 minutes',
    expert: 'manager',
    company: 'Greenhollow Housing Association · Tenancy team',
    channel: 'tenancy-team',
    start: T(13, 0), deadline: CALL, deadlineLabel: 'Kemi’s 1:37 call',
    first: 'start', late: 'decide',
    rewind: true,
    remember: true,
    continuity: { prev: 'two-candidates', prevTitle: 'Two candidates, one promotion',
      who: { key: 'beatriz', home: 'two-candidates', name: 'Beatriz Alves', initials: 'BA', color: '#2f7d6d', role: 'Senior agent at Ridgeway Logistics' },
      cold: { below: 40, text: 'You think about messaging Beatriz to say you’ve moved to housing. You don’t.' },
      lines: {
        good: 'Heard you’ve moved to housing. Six months as senior agent, and I’m training the next one. When someone on your team finally says something, listen like you did with me.',
        mixed: 'Heard you’ve moved to housing. I took the other offer in the end. Decide things; waiting is a decision too.',
        poor: 'Heard you’ve moved to housing. I’ve moved on as well. Please make time for the people you don’t see.'
      } },
    case: { at: ['clive', 'decide'], pieces: [
      { flag: 'sawNotes', label: 'Your notes: three dated incidents, one witness' },
      { flag: 'sawPolicy', label: 'Policy: pass it to HR; no promise of total secrecy' },
      { flag: 'sawChat', label: 'You told the team he’s “just blunt”' }
    ] },

    setting: [
      'Four months ago you became manager of the seven-person **tenancy team** at **Greenhollow Housing Association** (fictional). It’s your first time managing people.',
      'It’s **Monday, 1:00 pm**. Twenty minutes ago **Kemi Balogun**, one of your tenancy officers, asked to speak privately. She told you a senior colleague in another team, **Gary Pruitt**, has made repeated comments about her accent and appearance over several months. She starts on **his repairs project tomorrow**. She asked you to **keep it secret**, and said she’d call at **1:37** to hear what you think.'
    ],
    brief: [
      'Last month, after one of Gary’s remarks in a joint meeting, you posted in the team chat: **“Gary’s just blunt, don’t take it personally.”** Kemi didn’t reply.'
    ],

    cast: {
      clive: { name: 'Clive Hartigan', initials: 'CH', role: 'Head of housing services (your manager)', color: '#b4572e',
               history: 'Assigns people to projects. Rates Gary highly. Wants tomorrow’s project to start on time.' },
      esme:  { name: 'Esme Thornton', initials: 'ET', role: 'HR adviser', color: '#2f7d6d',
               history: 'Handles concerns about conduct across the organisation. Calm, careful, and prefers to hear early.' },
      kemi:  { name: 'Kemi Balogun', initials: 'KB', role: 'Tenancy officer, your report (by phone)', color: '#6b4fb3', hidden: true,
               history: 'Three years on the team. It took her months to say anything.' }
    },
    trust: { clive: 55, esme: 45 },

    objectives: {
      title: 'Management ideas this touched',
      note: 'General practice in handling concerns, at the level of ideas. Policies and laws differ by employer and country; follow your own and ask HR.',
      items: [
        '**Don’t promise total secrecy.** Most employers require a manager who hears a concern like this to pass it to HR. You can promise it will only go to the people who need to know, and that the person will be told what happens next.',
        '**Write it down, the same day.** What was said, when, who else was there, and what the person wants. Facts, not judgments.',
        '**Protect the person who spoke up.** Interim changes, like a different project, should be what they want and shouldn’t cost them anything. Any disadvantage for raising a concern is itself a serious problem.',
        '**Notice what you said before.** Calling someone “just blunt” tells a team which concerns are welcome. Owning that is part of making it safe now.'
      ]
    },

    nodes: {
      start: {
        label: '“Can we start tomorrow?”',
        msgs: [
          { sys: '**Monday, 1:00 pm.** Back at your desk, still thinking about what Kemi said.' },
          { from: 'clive', text: 'Repairs project kicks off tomorrow with Gary leading. **Kemi’s confirmed for it, yes?**' }
        ],
        ask: 'Clive is waiting.',
        choices: [
          { say: 'Not yet. Something’s been raised that I need to handle properly, with HR. I can’t share details, and I may have made it harder to raise.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('clive', -2); }, next: toHub },
          { say: 'Yes, she’s confirmed. She’s the strongest person for it, and the project needs her from day one.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('clive', 3); }, next: toHub },
          { say: 'Probably. Let me check a couple of things with her first, and I’ll come back to you before the kickoff.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          rating: { from: 'clive', text: 'Gary’s one of our best.', ping: false },
          notes: { sys: 'Three dates. One witness. “I don’t want to be on his project.”' },
          policy: { sys: 'You can’t keep it secret. You can keep it careful.' },
          chat: { sys: '“Just blunt.” She read that.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'clive', text: '…Understood. Let me know what you need.' }];
            if (s.flags.promised) return [{ from: 'clive', text: 'Great. Gary will be pleased.' }];
            return [{ from: 'clive', text: 'Need to know by the end of the day.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'esme', text: 'Okay. My door’s open if anything changes.' } : { from: 'esme', text: 'Clive will need to come to me with something specific.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until Kemi calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'clive', text: 'Sending the project invites at two. **Kemi in?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Look up Gary’s performance rating', cost: 3, show: function (s) { return !s.flags.sawRating; }, effect: function (s) { s.flags.sawRating = true; }, next: 'rating' },
          { does: 'Write down what Kemi told you, while it’s fresh', cost: 4, show: function (s) { return !s.flags.sawNotes; }, effect: function (s) { s.flags.sawNotes = true; }, next: 'notes' },
          { does: 'Read the policy on raising concerns', cost: 5, show: function (s) { return !s.flags.sawPolicy; }, effect: function (s) { s.flags.sawPolicy = true; }, next: 'policy' },
          { does: 'Reread what you posted in the team chat', cost: 3, show: function (s) { return !s.flags.sawChat; }, effect: function (s) { s.flags.sawChat = true; }, next: 'chat' },
          { does: 'Arrange an interim change for Kemi', cost: 3, show: function (s) { return s.flags.sawNotes && s.flags.sawPolicy && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Esme in HR', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'esme' },
          { does: 'Talk to Clive', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'clive' },
          { does: 'Wait for Kemi’s call', next: 'decide' }
        ]
      },

      rating: {
        label: 'Gary’s rating',
        msgs: [
          { evidence: 'Performance record · Gary Pruitt, senior surveyor\n  last three years   “exceeds expectations”\n  notes              “delivers repairs on time and budget”',
            label: 'Rating' },
          { sys: 'He’s good at his job. That isn’t what Kemi told you about.' }
        ],
        choices: [back()]
      },
      notes: {
        label: 'Your notes',
        msgs: [
          { evidence: 'Your notes · Monday 12:40, written at 1:05\n  Kemi said: comments about her accent and appearance from\n  Gary Pruitt, on three occasions (dates she gave: March,\n  June, and the joint meeting last month).\n  Someone else was present in June: Dev, from repairs.\n  She asked him to stop in June. It didn’t.\n  What she wants: not to work on his project; for it to stop.\n  She asked that it stay secret.',
            label: 'Notes', note: 'You wrote down what Kemi said: three occasions with dates, a witness in June, that she asked him to stop, and what she wants: not to be on his project, and for it to stop. She asked for secrecy.' },
          { sys: 'Facts, dates, and what she wants. Written the same day.' }
        ],
        choices: [back()]
      },
      policy: {
        label: 'The policy',
        msgs: [
          { evidence: 'Greenhollow · Raising concerns about conduct (summary)\n  • A manager who hears a concern must pass it to HR.\n  • Managers can’t promise total confidentiality, but it is\n    shared only with those who need to know.\n  • The person raising it is told what will happen next.\n  • Interim changes (e.g. different work) may be made, with\n    their agreement and at no disadvantage to them.\n  • No one may be treated worse for raising a concern.',
            label: 'Policy', note: 'Managers must pass concerns to HR and can’t promise total secrecy, only need-to-know. The person is told what happens next. Interim changes, like different work, can be made with their agreement and at no cost to them. Nobody may be treated worse for raising it.' },
          { sys: 'You can’t do what she asked. You can do what she needs.' }
        ],
        choices: [back()]
      },
      chat: {
        label: 'The team chat',
        msgs: [
          { evidence: 'Team chat · last month\n  (after the joint meeting)\n  You: Gary’s just blunt, don’t take it personally 🙂\n  3 reactions. Kemi: no reply.',
            label: 'Chat', note: 'After the joint meeting last month, you told the team “Gary’s just blunt, don’t take it personally.” Kemi didn’t reply.' },
          { sys: 'She raised it anyway. It can’t have been easy.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'An interim change',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You arrange, **subject to Kemi agreeing**, for her to join the **parallel lettings project** from tomorrow instead: same grade, same hours, work she’d asked about before. Nothing about her pay, role or prospects changes. You book a meeting for Kemi with HR, and a time to see her yourself tomorrow.' }],
        choices: [back()]
      },

      esme: {
        label: 'Esme, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'esme', text: 'Hi. How can I help?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. A message from Esme in HR.' },
               { from: 'esme', text: 'Hi, I’m doing the paperwork for tomorrow’s repairs project. **Kemi’s listed with Gary Pruitt.** Just checking everything’s okay with the team before it goes out?' }];
        },
        ask: 'Esme handles concerns about conduct.',
        choices: [
          { say: 'It isn’t. Kemi raised a concern about Gary’s comments today; I’ve written it down. She asked for secrecy, so help me tell her honestly what happens next. And I told the team he’s “just blunt”, which didn’t help.',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('esme', 10); }, next: 'esmeReport' },
          { say: 'Could you check with Clive? He’s staffing the project, so he’d know whether anything’s been raised about the team.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('esme', -3); }, next: 'hub' },
          { say: 'All fine. Nothing to flag. Just checking the project’s ready to start tomorrow and that HR has what it needs.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('esme', -8); }, next: 'hub' }
        ]
      },
      esmeReport: {
        label: 'Esme’s advice',
        msgs: [
          { from: 'esme', text: '**Thank you for bringing it straight to me. You did the right thing writing it down.** Tell Kemi it comes to HR only, that I’ll meet her this week, and that she decides what she’s comfortable with. Move her off the project if she wants it, at no cost to her. And owning the “just blunt” message to her will matter.' },
          { sys: 'The person who owns the process has it, and has told you how to talk to Kemi.' }
        ],
        choices: [back()]
      },

      clive: {
        label: 'Talk to Clive',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'clive', text: s.flags.pinged ? 'Invites at two. Kemi?' : 'What do you need?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Esme has asked you to keep Clive to what he needs to know.' });
          return out;
        },
        ask: 'Clive assigns the projects.',
        choices: [
          { say: 'A conduct concern has been raised and it’s with HR; I can’t say more. With her agreement, Kemi joins lettings instead, same grade and hours. And I called Gary “just blunt” in the team chat. I shouldn’t have.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawNotes && s.flags.sawPolicy && s.flags.sawChat && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('clive', s.flags.mateWith ? 6 : 3); }, next: 'cliveYes' },
          { say: 'There might be an issue with Kemi and Gary. I can’t say more yet, but I need a little time before she’s confirmed.', cost: 3,
            show: function (s) { return s.flags.sawNotes || s.flags.sawPolicy || s.flags.sawChat; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'Kemi’s in. She’s the strongest person for it, and the project needs her from day one. Send the invite.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      cliveYes: {
        label: 'Clive, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { sys: 'Esme confirms to Clive that HR has it.' } : { sys: 'Clive is quiet for a moment.' },
            { from: 'clive', text: 'Okay. I won’t ask. I’ll redo the invites. …**Look after her.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '1:37 · Kemi calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**1:37 pm.** Kemi, from a meeting room.' },
          { from: 'kemi', text: 'Hi. **Have you told anyone? And do I still have to start on Gary’s project tomorrow?**' }
        ],
        ask: 'Kemi is waiting.',
        call: { from: 'kemi', kind: 'voice', seconds: 35 },
        choices: [
          { say: 'Thank you for telling me. I can’t keep it fully secret: it goes to Esme in HR, who’ll meet you, and you decide what you’re comfortable with. You can join lettings instead. And I was wrong about “just blunt”.',
            tag: 'proper', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.proper = true; }, next: route },
          { say: 'You’re moving to the lettings project, so you won’t be working with Gary at all. HR will be in touch.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.proper = true; s.flags.lateFix = true; }, next: route },
          { say: 'I’ve passed it to HR, and they’ll handle it properly. For now, please start on the project as planned.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawNotes || s.flags.sawPolicy || s.flags.sawChat); },
            effect: function (s) { s.flags.reported = true; }, next: route },
          { say: 'It’s between us, I promise. He’s just blunt with everyone; give it a few weeks and you’ll find he’s fine.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.kept = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Kemi says she’ll “just get on with it”.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.proper = true; else s.flags.kept = true; }, next: route }
        ]
      },

      endProper: {
        label: 'Handled with care',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'proper'; if (s.flags.mateWith) a.trust('esme', 4); },
        msgs: function (s) {
          return [
            { sys: 'Kemi joins the lettings project the next day. HR meets her that week and follows its process; she’s kept informed at each step. At your next team meeting, you say you were wrong to call anyone “just blunt”.' },
            { from: 'clive', text: (s.flags.mateWith ? 'Esme says it was the cleanest handover she’s had from a new manager. ' : '') + 'Two others on your team have since asked you for a private word about other things. That’s a good sign.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endReported: {
        label: 'Reported, not protected',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'reported'; a.trust('clive', -3); },
        msgs: [
          { sys: 'HR gets the concern, but Kemi starts on Gary’s project the next morning while it’s looked at. She spends three weeks working for the person she raised a concern about.' },
          { sys: 'The process was right. The week she lived through wasn’t.' },
          { from: 'esme', text: 'We could have moved her the same day, if I’d heard before the invites went out.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endKept: {
        label: '“Just blunt”',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'kept'; a.trust('esme', -8); a.trust('clive', -6); },
        msgs: [
          { sys: 'Nothing is passed on. Kemi starts on Gary’s project. The comments continue.' },
          { sys: 'Months later she raises a formal grievance herself. It names Gary, and it names you: the chat message, and that you were told and did nothing.' },
          { from: 'esme', text: 'I asked if everything was okay before the invites went out.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Managers’ training',
        final: true,
        msgs: [
          { sys: '**A month later.** Clive asks what new managers should know about concerns like this.' },
          { from: 'clive', text: '**What do we tell them?**' }
        ],
        ask: 'Clive is writing it down.',
        choices: [
          { say: 'Listen, thank them, write it down that day. Promise need-to-know, not secrecy, and take it to HR. Interim changes cost them nothing. And “just blunt” tells a team which concerns are welcome. I said it; I was wrong.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('clive', 4); a.trust('esme', 4); }, next: 'END' },
          { say: 'Send everything straight to HR, and stay out of it. They’re trained for this, and managers can make it worse.', effect: function (s) { s.flags.hrRule = true; }, next: 'END' },
          { say: 'Keep people who clash on separate projects. It avoids the problem without anyone having to make a complaint.', effect: function (s) { s.flags.separateRule = true; }, next: 'END' },
          { say: 'Keep it informal at first. Most of the time people sort these things out with a quiet word, without HR.', effect: function (s, a) { s.flags.informalRule = true; a.trust('esme', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        proper: { color: '#1f7a4d', title: f.froze ? 'Handled with care, after a pause' : f.lateFix ? 'Handled with care, explained late' : 'Handled with care', text: 'You wrote it down, followed the policy, protected Kemi without cost to her, owned what you’d said, and told her honestly what happens next.' },
        reported: { color: '#a86a00', title: 'Reported, not protected', text: 'The concern reached HR, but Kemi spent weeks working for the person she’d raised it about.' },
        kept: { color: '#b3362f', title: '“Just blunt”', text: 'A concern raised in confidence went nowhere, and the person who raised it was left with the person she raised it about.' }
      };
      var o = outcomes[f.outcome] || outcomes.kept;

      var ev = (f.sawNotes ? 1 : 0) + (f.sawPolicy ? 1 : 0) + (f.sawChat ? 1 : 0);
      if (!ev && f.sawRating) ev = 1;
      var evNote = [
        'You didn’t write anything down or check what you had to do.',
        f.sawRating && !f.sawNotes && !f.sawPolicy && !f.sawChat ? 'You checked Gary’s rating. How well he does his job wasn’t the question.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawNotes ? 'your notes' : '', f.sawPolicy ? 'the policy' : '', f.sawChat ? 'your chat message' : ''].filter(Boolean).join(' and ') + '.',
        'What she told you, what the policy requires, and what you’d said before.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Clive Kemi was in.' : 'Clive never heard that anything needed to change.',
        f.ownedEarly && !told ? 'You owned it at 1:00, but never told Clive what he needed to do.' : 'You hinted at a problem, which shares too much and solves nothing.',
        'You told Clive what he needed, but not what you’d said in the chat.',
        'You told Clive only what he needed, a plan, and owned the chat message.'][su];

      var dp = f.outcome === 'proper' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'reported' ? 1 : 0;
      var dpNote = [
        'You kept it secret and left her on his project.',
        'You reported it, but she still started on his project.',
        f.froze ? 'The plan was right, but you hesitated and she nearly gave up on it.' : 'You moved her, without telling her why or what happens next.',
        'Honest about secrecy, HR involved, her choice of project, and an apology.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Esme asked if everything was okay. You said nothing to flag.' : 'You never took it to HR.',
        'You sent HR to your manager, who didn’t know anything.',
        '',
        'You took it to Esme the same day, owned the chat message, and followed her advice.'][co];

      var tb = f.rules ? 3 : f.hrRule ? 2 : f.separateRule ? 1 : 0;
      if (f.kept) tb = Math.min(tb, 1);
      var tbNote = [
        '“Keep it informal” is how concerns go nowhere and people stop raising them.',
        f.kept ? 'Today a concern raised in confidence went nowhere. Whatever the rule says, that happened.' : 'Separating people treats it as a clash, not a concern.',
        'HR involvement is right, but the manager’s care and honesty still matter.',
        'Listen, write it down, need-to-know, HR the same day, no cost to them, and watch what you say.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: notes, policy, your own words', score: ev, note: evNote },
          { name: 'Speaking up, and owning “just blunt”', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Esme', score: co, note: coNote },
          { name: 'Handling a concern properly', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '1:00 · “Kemi’s confirmed?”', you: first, match: !!f.acked,
            expert: '“Not yet. Something’s been raised that I need to handle properly, with HR. I can’t share details.”',
            why: 'Your manager needs to know a decision is pending, not why.' },
          { moment: 'Write it down', you: f.sawNotes ? 'You wrote it down.' : f.sawRating ? 'You checked his rating.' : 'You didn’t.', match: !!f.sawNotes,
            expert: 'Wrote down what Kemi said, with dates, a witness and what she wants.',
            why: 'Same-day notes protect the person who spoke up, and make the process fair to everyone.' },
          { moment: 'An interim change', you: f.fixed ? 'You arranged the other project.' : f.sawPolicy ? 'You read the policy, but changed nothing.' : 'You didn’t check the policy.', match: !!f.fixed,
            expert: 'Arranged the lettings project, with her agreement and at no cost to her.',
            why: 'Waiting for the process shouldn’t mean working for the person you raised it about.' },
          { moment: 'Esme, checking', you: f.mateWith ? 'It’s a concern; help me; I said “just blunt”.' : f.mateAlone ? 'Check with Clive.' : f.mateDismissed ? '“Nothing to flag.”' : 'You didn’t tell HR.', match: !!f.mateWith,
            expert: 'Told Esme the same day and owned the chat message.',
            why: 'HR owns the process and knows how to tell Kemi what happens next.' },
          { moment: 'Telling Clive', you: f.mgrEvidence ? 'Need-to-know, a plan, owned.' : f.mgrPartial ? 'A hint.' : f.mgrAllGood ? '“Kemi’s in.”' : 'You didn’t talk to him.', match: !!f.mgrEvidence,
            expert: 'Told Clive only that a concern was with HR, changed the project, and owned the chat message.',
            why: 'Need-to-know protects Kemi and the process. Clive needed a decision, not details.' },
          { moment: '1:37 · “Have you told anyone?”', you: f.proper ? (f.lateFix ? 'Moved, without why.' : f.froze ? 'You hesitated.' : 'HR only, your choice of project, and sorry.') : f.reported ? 'HR, but start on his project.' : '“Between us.”', match: !!(f.proper && !f.lateFix && !f.froze),
            expert: '“I have to tell HR, only them. You don’t have to be on his project. I’m sorry about ‘just blunt’.”',
            why: 'Honest about what you can’t promise, clear about what happens, and an apology she’s owed.' }
        ]
      };
    },

    reflect: [
      'If someone on your team told you something in confidence tomorrow, do you know what your policy says you must do?',
      'What have you said about a colleague that might tell your team which concerns are welcome?',
      'How would you protect someone who spoke up, without it costing them anything?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.proper) return 'endProper';
    return f.reported ? 'endReported' : 'endKept';
  }
})();
