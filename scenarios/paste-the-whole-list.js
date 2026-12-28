/* Scenario: Paste the whole list.
   First week with AI track, scenario 4 (Long & Magerko: How should AI be used?).
   What goes into the box: a teammate pasted 412 clients' names, addresses, policy numbers and
   private notes into a free chat tool to write a mailing. What you type into a free AI tool can be
   stored, reviewed by people and used to improve it, depending on the plan.
   Skills: seeing what was actually pasted; reading the tool's data terms; knowing the company's
   approved tool and reporting rule; owning the trick you taught; bringing in the person who owns
   data protection; getting the mailing out safely instead of all-or-nothing.
   For people with no technical background. All people and companies are fictional.
   No real product or its terms are described. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['paste-the-whole-list'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(13, 37), MATE_AT = T(13, 15), PING = T(13, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'dominic' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'paste-the-whole-list',
    title: 'Paste the whole list',
    length: 'about 10 minutes',
    company: 'Ashby Insurance Brokers · Office',
    channel: 'client-services',
    start: T(13, 0), deadline: CALL, deadlineLabel: 'Lily’s 1:37 call',
    first: 'start', late: 'decide',
    rewind: true,
    expert: 'colleague',
    remember: true,
    further: { text: 'Why so many beginner AI courses teach the tool and not how it works:', label: 'Every AI company teaches AI. Few teach beginners how it works.', href: 'https://clarkngo.github.io/thought-engine/posts/2026-12-28-few-teach-how-it-works/' },
    continuity: { prev: 'demo-was-magic', prevTitle: 'The demo was magic',
      who: { key: 'joy', home: 'demo-was-magic', name: 'Joy Mwangi', initials: 'JM', color: '#2f7d6d', role: 'Head receptionist at Fernhill Veterinary Group' },
      cold: { below: 40, text: 'You think about messaging Joy to say you’ve started a new job. You don’t.' },
      lines: {
        good: 'Heard you’ve started a new job. The pilot’s going well; I get home on time now. Whatever they hand you, ask what happens to the people on the other end.',
        mixed: 'Heard you’ve started a new job. We’re still answering the evening calls by hand. Next time, find a yes that’s safe.',
        poor: 'Heard you’ve started a new job. I’m still calling back the after-hours callers. Please ask before you trust a tool with people.'
      } },
    case: { at: ['priya', 'decide'], pieces: [
      { flag: 'sawPaste', label: '412 clients: addresses, policy numbers, private notes' },
      { flag: 'sawTerms', label: 'Free plan: chats kept, may be read and used to improve it' },
      { flag: 'sawPolicy', label: 'Client data only in the approved tool; report within 24 h' }
    ] },

    setting: [
      'You’re the office coordinator at **Ashby Insurance Brokers** (fictional), a small firm with 900 clients. No technical background. Last month you showed the team how a **free chat assistant** can write a mailing from a pasted list.',
      'It’s **Wednesday, 1:00 pm**. A renewal-reminder mailing goes out **this afternoon**. Lily, the marketing assistant, is preparing it, and will call at **1:37** to check before she sends it.'
    ],
    brief: [
      'At last month’s team lunch you showed everyone **“the trick”**: paste a list into the free chat tool and ask it to write personal letters. You used **twelve made-up names**. You didn’t mention what kind of list was safe to paste.'
    ],

    cast: {
      priya:   { name: 'Priya Nair', initials: 'PN', role: 'Office manager (your manager)', color: '#b4572e',
                 history: 'Liked the trick. Wants the renewal mailing out today; renewals are the firm’s income.' },
      dominic: { name: 'Dominic Reyes', initials: 'DR', role: 'IT and data protection (contractor, two days a week)', color: '#2f7d6d',
                 history: 'Set up the firm’s approved business assistant last year. Patient, and tired of people not using it.' },
      lily:    { name: 'Lily Chen', initials: 'LC', role: 'Marketing assistant (by phone)', color: '#6b4fb3', hidden: true,
                 history: 'Three months in, keen, and did exactly what you showed the team.' }
    },
    trust: { priya: 55, dominic: 45 },

    objectives: {
      title: 'How it works, in plain words',
      note: 'The ideas behind this scenario, for someone with no technical background. Simplified; terms differ between products and plans, so read the ones you use.',
      items: [
        '**What you paste leaves your building.** A chat assistant runs on the company’s computers, not yours. Your text is sent there, and may be stored for a while.',
        '**Free and paid plans often treat it differently.** On many free plans, conversations can be kept, read by staff for safety and quality, or used to improve the product. Business plans usually promise not to. The plan’s data terms say which.',
        '**Asking the assistant to forget isn’t deleting.** It can say “I don’t keep your data” and be wrong about its own settings. Deleting is done in the settings or by the company, and some copies may be kept anyway.',
        '**Paste the least you need.** To write a letter it needs the wording, not the client. Names can be merged in afterwards by your mail program, in a tool your company has approved.'
      ]
    },

    nodes: {
      start: {
        label: '“Mailing’s nearly done”',
        msgs: [
          { sys: '**Wednesday, 1:00 pm.** The office.' },
          { from: 'priya', text: 'Lily’s doing the renewal mailing with your chat trick. **412 letters, all personalised, in an hour!** She’ll call you at 1:37 before she sends. All fine?' }
        ],
        ask: 'Priya is waiting.',
        choices: [
          { say: 'I want to check what she pasted first. When I showed the trick I never said what was safe to paste, so that’s partly on me.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('priya', -2); }, next: toHub },
          { say: 'All fine. It’s the same tool we’ve all been using since the lunch, and Lily said the letters read beautifully. Great time saver.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('priya', 3); }, next: toHub },
          { say: 'I’ll have a look at a few of the letters before she sends, so nothing goes out with a wrong name or an odd sentence.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          askBot: { from: 'priya', text: 'There. It doesn’t keep anything.', ping: false },
          paste: { sys: 'Four hundred and twelve clients. With notes.' },
          terms: { sys: '“May be reviewed.” “May be used.”' },
          policy: { sys: 'Twenty-four hours to report it.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'priya', text: '…Oh. Check, and tell me.' }];
            if (s.flags.promised) return [{ from: 'priya', text: 'Brilliant. Saves us a whole day.' }];
            return [{ from: 'priya', text: 'Before 1:37.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'dominic', text: 'Okay. Noted.' } : { from: 'dominic', text: 'I’ll try Priya, but I’m on another client’s site today.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until Lily calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'priya', text: 'Seven minutes. **Can Lily send?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Ask the chat tool whether it keeps what’s pasted', cost: 2, show: function (s) { return !s.flags.askedBot; }, effect: function (s) { s.flags.askedBot = true; }, next: 'askBot' },
          { does: 'Look at what Lily pasted in', cost: 4, show: function (s) { return !s.flags.sawPaste; }, effect: function (s) { s.flags.sawPaste = true; }, next: 'paste' },
          { does: 'Read the free plan’s data terms', cost: 4, show: function (s) { return !s.flags.sawTerms; }, effect: function (s) { s.flags.sawTerms = true; }, next: 'terms' },
          { does: 'Read the firm’s data policy', cost: 5, show: function (s) { return !s.flags.sawPolicy; }, effect: function (s) { s.flags.sawPolicy = true; }, next: 'policy' },
          { does: 'Rebuild the mailing the safe way', cost: 3, show: function (s) { return s.flags.sawPaste && s.flags.sawPolicy && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Dominic in IT', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'dominic' },
          { does: 'Talk to Priya', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'priya' },
          { does: 'Wait for Lily’s call', next: 'decide' }
        ]
      },

      askBot: {
        label: 'Ask the chat tool',
        msgs: [
          { evidence: 'You: Do you keep the information people paste in?\n\nAssistant: No. I don’t store personal information from our\nconversations, and your data is private and secure.',
            label: 'The tool’s answer' },
          { sys: 'Reassuring. But it’s answering about itself in general words, not reading its own settings or your plan.' }
        ],
        choices: [back()]
      },
      paste: {
        label: 'What Lily pasted',
        msgs: [
          { evidence: 'Free chat tool · Lily’s conversation (shared screen)\n  “Write a friendly renewal letter for each of these clients:”\n  412 rows: full name, home address, date of birth,\n  policy number, renewal date, notes\n  notes include: “claim after break-in”, “recently divorced”,\n                 “serious illness, discuss cover”',
            label: 'The paste', note: 'Lily pasted all 412 clients into the free tool: names, home addresses, dates of birth, policy numbers, and private notes about break-ins, divorces and illness.' },
          { sys: 'The letters only needed a first name and a renewal date.' }
        ],
        choices: [back()]
      },
      terms: {
        label: 'The free plan’s terms',
        msgs: [
          { evidence: 'Free plan · How we use your data (summary)\n  • Conversations are stored until you delete them.\n  • A small sample may be reviewed by our staff for safety\n    and quality.\n  • Conversations may be used to improve our services.\n  • Business plans: not used to improve services; not reviewed.',
            label: 'Terms', note: 'On the free plan, conversations are stored, a sample may be read by the company’s staff, and they may be used to improve the product. Business plans don’t do either.' },
          { sys: 'The tool said it doesn’t store anything. Its own terms say otherwise.' }
        ],
        choices: [back()]
      },
      policy: {
        label: 'The firm’s data policy',
        msgs: [
          { evidence: 'Ashby Insurance Brokers · Client data policy\n  • Client details go only into approved tools.\n    Approved AI tool: the business assistant (set up by IT).\n  • Use the least client data needed for the task.\n  • If client data goes somewhere it shouldn’t, tell IT\n    within 24 hours, so we can decide what to report.',
            label: 'Policy', note: 'Client details may only go into approved tools; the firm has an approved business assistant. Use the least data needed. Tell IT within 24 hours if client data goes somewhere it shouldn’t.' },
          { sys: 'There was an approved tool all along. Nobody used it for the trick.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'The safe way',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You write the letter once in the **approved business assistant**, with no client details: “Dear [first name], your policy renews on [date]…”. The mail program fills in the names and dates from the client system, as it always has. **The mailing can still go today.** You ask Lily to stop using the free tool, and not to delete anything until IT says how.' }],
        choices: [back()]
      },

      dominic: {
        label: 'Dominic, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'dominic', text: 'Hi. What’s up?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. A message from Dominic.' },
               { from: 'dominic', text: 'Odd one: **our network log shows a big upload to a free chat site from Lily’s laptop.** Hundreds of rows. Do you know what that was?' }];
        },
        ask: 'Dominic owns data protection.',
        choices: [
          { say: 'Yes: the renewal list, addresses and notes. It started with me; I showed that trick without saying what’s safe. What do we do about the paste, and can you help me redo it safely?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('dominic', 10); }, next: 'dominicReport' },
          { say: 'Could you raise it with Priya? You’re the expert on data rules, and she’ll take it more seriously from IT than from a colleague.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('dominic', -3); }, next: 'hub' },
          { say: 'It’s fine. The tool’s settings say it doesn’t keep anything, it was only names and addresses, and the letters are already done.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('dominic', -8); }, next: 'hub' }
        ]
      },
      dominicReport: {
        label: 'Dominic’s steps',
        msgs: [
          { from: 'dominic', text: '**I’ll log it now and ask the provider to delete the conversation; I’ll tell Priya whether it has to be reported.** The approved assistant can draft the letter without any client names, and the mail program does the rest. And thanks for owning the trick. Most people don’t.' },
          { sys: 'The person who owns data protection is handling the paste, and the mailing has a safe route.' }
        ],
        choices: [back()]
      },

      priya: {
        label: 'Talk to Priya',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'priya', text: s.flags.pinged ? 'Well? Can she send?' : 'What did you find?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Dominic joins by video.' });
          return out;
        },
        ask: 'Priya needs the renewals out.',
        choices: [
          { say: 'It can still go today, but not that way. Lily pasted 412 clients’ details, illnesses included, into a free tool that stores chats. IT must hear within 24 hours. I taught the trick unsafely. I’ve redone it safely.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawPaste && s.flags.sawTerms && s.flags.sawPolicy && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('priya', s.flags.mateWith ? 6 : 3); }, next: 'priyaYes' },
          { say: 'I think Lily might have pasted something she shouldn’t into the free tool. Can I check before the letters go?', cost: 3,
            show: function (s) { return s.flags.sawPaste || s.flags.sawTerms || s.flags.sawPolicy; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'All fine. The tool says it doesn’t keep anything, the letters read beautifully, and it saved us a whole day. Good to send.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      priyaYes: {
        label: 'Priya, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'dominic', text: 'I’ve logged it and asked the provider to delete it. I’ll tell you by tomorrow whether we report it.' } : { sys: 'Priya reads the notes column, and goes quiet.' },
            { from: 'priya', text: '“Serious illness, discuss cover.” In a free chatbot. …**Okay. When Lily calls, you tell her what to do.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '1:37 · Lily calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: function (s) {
          return [
            { sys: '**1:37 pm.** Lily, on the phone.' },
            { from: 'lily', text: (s.flags.fixed ? 'Hi! Got your message. ' : 'Hi! ') + 'All 412 letters are ready in the chat tool. **Shall I copy them into the mail program and send?**' }
          ];
        },
        ask: 'Lily is waiting.',
        call: { from: 'lily', kind: 'voice', seconds: 35 },
        choices: [
          { say: 'Not those, and it’s not your fault: I never said what’s safe. Stop using the free tool, delete nothing; Dominic has it. Use my letter from the approved assistant, and the mail program adds names. Still today.',
            tag: 'safe', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.safe = true; }, next: route },
          { say: 'Use the letter I’ve just sent you instead. It’s done in the approved tool, and the mail program adds the names.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.safe = true; s.flags.lateFix = true; }, next: route },
          { say: 'Hold the mailing for now. I think there’s a problem with how the letters were made, and I want to check first.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawPaste || s.flags.sawTerms || s.flags.sawPolicy); },
            effect: function (s) { s.flags.held = true; }, next: route },
          { say: 'Yes, go ahead and send. The letters are great, and you’ve saved us a whole day.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.sent = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Priya takes the phone.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.safe = true; else s.flags.sent = true; }, next: route }
        ]
      },

      endSafe: {
        label: 'Sent, the safe way',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'safe'; if (s.flags.mateWith) a.trust('dominic', 4); },
        msgs: function (s) {
          return [
            { sys: 'The renewal letters go out at 4 pm, written in the approved tool, with names filled in by the mail program. Dominic logs the paste, asks the provider to delete it, and decides with Priya what has to be reported.' },
            { from: 'priya', text: (s.flags.mateWith ? 'Dominic’s running a ten-minute session on what’s safe to paste. ' : '') + 'Same mailing, same day. Without four hundred clients’ notes sitting in someone else’s chat history.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endHeld: {
        label: 'Held, not reported',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'held'; a.trust('priya', -3); },
        msgs: [
          { sys: 'The mailing is held. Nothing more is pasted, but nobody tells IT, and the renewals go out a week late. Some clients renew elsewhere in the meantime.' },
          { sys: 'Dominic finds the upload in his own log three days later, outside the 24 hours the policy allows.' },
          { from: 'dominic', text: 'If you’d told me that day, it would have been a ten-minute fix.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endSent: {
        label: 'Four hundred clients, in someone else’s chat',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'sent'; a.trust('dominic', -8); a.trust('priya', -6); },
        msgs: [
          { sys: 'The letters go out. The client list, with private notes, stays in a free chat tool’s history, and the team keeps using the trick for other lists.' },
          { sys: 'Two months later an insurer’s audit asks where client data is processed. The answer takes Dominic a week, and the firm has to tell its clients.' },
          { from: 'dominic', text: 'I asked about that upload the same afternoon.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Team meeting',
        final: true,
        msgs: [
          { sys: '**A month later.** The team asks what they can and can’t paste into AI tools.' },
          { from: 'priya', text: '**What do we tell them?**' }
        ],
        ask: 'Priya is writing it down.',
        choices: [
          { say: 'What you paste leaves the building. Client details only go in the approved tool, and only what’s needed. Free tools get noticeboard material. Mistakes go to Dominic that day, no blame. Tricks get shown safely, by me too.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('priya', 4); a.trust('dominic', 4); }, next: 'END' },
          { say: 'Dominic blocks the free tools on our network. If they can’t be reached, nobody can paste anything into them.', effect: function (s) { s.flags.blockRule = true; }, next: 'END' },
          { say: 'No AI tools at all for client work. It’s simpler to explain, and there’s no way for anyone to get it wrong.', effect: function (s) { s.flags.banRule = true; }, next: 'END' },
          { say: 'Ask the tool not to keep your data, and turn off chat history in its settings every time you use it. Then it’s safe enough.', effect: function (s, a) { s.flags.askRule = true; a.trust('dominic', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        safe: { color: '#1f7a4d', title: f.froze ? 'Sent the safe way, with Priya answering' : f.lateFix ? 'Sent the safe way, explained late' : 'Sent, the safe way', text: 'You saw what was pasted, checked the tool’s terms and your policy, owned the trick, and got the mailing out on time without client data.' },
        held: { color: '#a86a00', title: 'Held, not reported', text: 'Nothing more leaked, but nobody told IT in time, and the renewals went out a week late.' },
        sent: { color: '#b3362f', title: 'Four hundred clients, in someone else’s chat', text: 'Private client notes stayed in a free tool, nobody reported it, and the trick kept spreading.' }
      };
      var o = outcomes[f.outcome] || outcomes.sent;

      var ev = (f.sawPaste ? 1 : 0) + (f.sawTerms ? 1 : 0) + (f.sawPolicy ? 1 : 0);
      var evNote = [
        f.askedBot ? 'You asked the tool if it keeps data. It said no; its own terms say otherwise. That’s not a check.' : 'You didn’t check what was pasted, or where it went.',
        'You found one piece: ' + (f.sawPaste ? 'what was pasted' : f.sawTerms ? 'the free plan’s terms' : 'the firm’s policy') + '.',
        'You found two of three: ' + [f.sawPaste ? 'what was pasted' : '', f.sawTerms ? 'the free plan’s terms' : '', f.sawPolicy ? 'the firm’s policy' : ''].filter(Boolean).join(' and ') + '.',
        'What was pasted, what the free plan does with it, and what the firm requires.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Priya it was all fine.' : 'Priya never heard what you found.',
        f.ownedEarly && !told ? 'You owned the trick at 1:00, but never brought back what you found.' : 'You raised a worry, without what Priya needed.',
        'You gave Priya the evidence, but not that the trick was yours.',
        'You gave Priya the evidence and a safe way to send today, and owned the trick.'][su];

      var dp = f.outcome === 'safe' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'held' ? 1 : 0;
      var dpNote = [
        'The letters went out, and the client data stayed where it was.',
        'You stopped the mailing, but nobody was told and nothing safe replaced it.',
        f.froze ? 'The plan was right, but you hesitated and Priya answered.' : 'You gave Lily a safe letter, without IT or Priya knowing about the paste.',
        'The mailing on time, written safely, with IT handling the paste.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Dominic asked about the upload. You said the tool doesn’t keep anything.' : 'You never told the person who owns data protection.',
        'You asked Dominic to raise it with Priya himself.',
        '',
        'You told Dominic what was pasted and that the trick was yours, and he handled the rest.'][co];

      var tb = f.rules ? 3 : f.blockRule ? 2 : f.banRule ? 1 : 0;
      if (f.sent) tb = Math.min(tb, 1);
      var tbNote = [
        'Asking a tool not to keep your data doesn’t change its settings or its terms.',
        f.sent ? 'Today private client notes stayed in a free tool. Whatever the rule says, that happened.' : 'Banning AI throws away a tool the firm already approved.',
        'Blocking free tools helps, but people need to know what’s safe to paste and to report mistakes.',
        'The approved tool, the least data needed, report the same day, no blame, and teach the safe way.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: the paste, the terms, the policy', score: ev, note: evNote },
          { name: 'Speaking up, and owning the trick', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Dominic', score: co, note: coNote },
          { name: 'What goes into the box', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '1:00 · “All fine?”', you: first, match: !!f.acked,
            expert: '“I want to check what she pasted. I showed that trick without saying what’s safe.”',
            why: 'If you taught the shortcut, you’re the first person who should check how it was used.' },
          { moment: 'Ask the tool, or look?', you: f.sawPaste ? 'You looked at the paste.' : f.askedBot ? 'You asked the tool.' : 'Neither.', match: !!f.sawPaste,
            expert: 'Looked at what Lily pasted: 412 clients, with addresses and private notes.',
            why: 'The tool can only tell you general words about itself. The paste tells you what actually left the building.' },
          { moment: 'Where did it go?', you: f.sawTerms ? 'You read the free plan’s terms.' : 'You didn’t read them.', match: !!f.sawTerms,
            expert: 'Read the free plan’s terms: stored, may be read by staff, may be used to improve it.',
            why: 'Free and business plans often treat your text differently. The terms are where it says which.' },
          { moment: 'Dominic, in IT', you: f.mateWith ? 'The client list, and the trick was mine.' : f.mateAlone ? 'Raise it yourself.' : f.mateDismissed ? '“The tool says it doesn’t keep anything.”' : 'You didn’t tell him.', match: !!f.mateWith,
            expert: 'Told Dominic what was pasted and where the trick came from.',
            why: 'Only IT can ask the provider to delete it and decide whether it must be reported, and the clock is 24 hours.' },
          { moment: 'Telling Priya', you: f.mgrEvidence ? 'The evidence, a safe mailing, owned.' : f.mgrPartial ? 'A worry.' : f.mgrAllGood ? '“All fine.”' : 'You didn’t talk to her.', match: !!f.mgrEvidence,
            expert: 'Showed Priya the paste, the terms and the policy, owned the trick, and offered a safe way to send today.',
            why: 'Priya needs the renewals out. A safe way to do it today is what lets her say yes to stopping the unsafe one.' },
          { moment: '1:37 · “Shall I send?”', you: f.safe ? (f.lateFix ? 'Use my letter, without why.' : f.froze ? 'You hesitated.' : 'Not those; here’s the safe way; it’s on me.') : f.held ? 'Hold it.' : 'Send.', match: !!(f.safe && !f.lateFix && !f.froze),
            expert: '“Not those, and it’s not your fault. Stop using the free tool, use the approved letter, and it still goes today.”',
            why: 'Lily did what she was shown. She needs the safe way, and to know she’s not in trouble, so she tells you next time.' }
        ]
      };
    },

    reflect: [
      'What have you pasted into a free AI tool at work? Would you be happy to see it on a noticeboard?',
      'Does your workplace have an approved AI tool? Do you know who to tell if something goes in by mistake?',
      'When you show someone an AI shortcut, do you show them what’s safe to use it with?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.safe) return 'endSafe';
    return f.held ? 'endHeld' : 'endSent';
  }
})();
