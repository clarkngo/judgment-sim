/* Scenario: It sounded so sure.
   First week with AI track, scenario 1 (Long & Magerko: How does it work?).
   Fluent isn't factual: a chat assistant writes the most likely words, not checked facts, so a
   citation can look real and not exist. Asking it whether it's sure is not a check.
   Skills: checking a citation against the source instead of asking the assistant; knowing what
   the tool does (and that web search was off); owning that you vouched for it; bringing in the
   person who owns the rules; giving your manager a corrected notice, not just a doubt.
   For people with no technical background. All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['it-sounded-so-sure'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(11, 37), PAT_AT = T(11, 15), PING = T(11, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= PAT_AT && !s.flags.patCame ? 'pat' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'it-sounded-so-sure',
    title: 'It sounded so sure',
    length: 'about 10 minutes',
    company: 'Larkspur Dental · Head office',
    channel: 'front-office',
    start: T(11, 0), deadline: CALL, deadlineLabel: 'Dr Ito’s 11:37 call',
    first: 'start', late: 'decide',
    rewind: true,
    expert: 'colleague',
    remember: true,
    further: { text: 'Why so many beginner AI courses teach the tool and not how it works:', label: 'Every AI company teaches AI. Few teach beginners how it works.', href: 'https://clarkngo.github.io/thought-engine/posts/2026-12-28-few-teach-how-it-works/' },
    case: { at: ['grace', 'decide'], pieces: [
      { flag: 'sawAct', label: 'The records law has no Section 14(3)' },
      { flag: 'sawBoard', label: 'Board guidance: no reason for visit on sign-in sheets' },
      { flag: 'sawHelp', label: 'The assistant writes likely words; web search was off' }
    ] },

    setting: [
      'You’re the office coordinator at **Larkspur Dental** (fictional), twelve family dental clinics. Five months in, no technical background. Last month you set up the team’s trial of a **chat assistant** that drafts letters and notices.',
      'It’s **Tuesday, 11:00 am**. A new **patient privacy notice** for every front desk goes to the printer when the regional director, Dr Ito, signs it off at **11:37**. The assistant drafted it last night.'
    ],
    brief: [
      'The draft read well, so yesterday you sent it to two clinics as the **“final” version**. At Friday’s team meeting you told your manager the assistant is **“honestly great at this kind of thing.”**'
    ],

    cast: {
      grace: { name: 'Grace Achebe', initials: 'GA', role: 'Practice manager (your manager)', color: '#b4572e',
               history: 'Backed your assistant trial in front of the dentists. Wants it to work, and wants the notice done today.' },
      pat:   { name: 'Pat Osei', initials: 'PO', role: 'Compliance lead (part-time, owns the privacy rules)', color: '#2f7d6d',
               history: 'Writes every policy the clinics follow. Careful, and quietly unsure about letting a chatbot near them.' },
      ito:   { name: 'Dr Mara Ito', initials: 'MI', role: 'Regional director (by phone)', color: '#6b4fb3', hidden: true,
               history: 'Signs off anything that goes on twelve front desks. Has never had to call you before.' }
    },
    trust: { grace: 55, pat: 45 },

    objectives: {
      title: 'How it works, in plain words',
      note: 'The ideas behind this scenario, for someone with no technical background. Simplified, and true of most chat assistants.',
      items: [
        '**It writes likely words, not checked facts.** A chat assistant learned from a huge amount of text which words tend to follow which. When you ask for a notice, it writes what a notice like that usually says. It is not looking up the law unless a search feature is switched on, and even then it can misread what it finds.',
        '**That’s why it sounds sure.** Its confidence comes from how fluent the writing is, not from knowing it’s right. A made-up section number reads exactly as smoothly as a real one.',
        '**Asking “are you sure?” isn’t a check.** It will usually repeat or rephrase what it said, just as confidently. A check means opening the source: the law, the guidance, the person who owns the rule.',
        '**Use it for the draft, not the facts.** It’s genuinely good at wording and structure. Anything that cites a law, a number, a date or a rule gets checked against the source before it goes out, and the person who checks it puts their name on it.'
      ]
    },

    nodes: {
      start: {
        label: '“Is the notice ready?”',
        msgs: [
          { sys: '**Tuesday, 11:00 am.** Head office, between patient calls.' },
          { evidence: 'Draft · Patient privacy notice (from the assistant, last night)\n  “Under Section 14(3) of the State Health Records Act, we keep\n   sign-in sheets, including your reason for visit, for 30 days,\n   as required by the State Dental Board’s 2024 guidance.”',
            label: 'The draft', note: 'The assistant’s draft says the law requires sign-in sheets, with each patient’s reason for visit, to be kept for 30 days, and cites a section and the dental board.' },
          { from: 'grace', text: 'Morning! Dr Ito calls at 11:37 to sign off the privacy notice, then it goes to the printer for all twelve clinics. **It’s ready, right?**' }
        ],
        ask: 'Grace is waiting.',
        choices: [
          { say: 'Almost. I want to check the law it cites against the source. And I sent it to two clinics yesterday as final without checking.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('grace', -2); }, next: toHub },
          { say: 'Yes. It reads really well, it cites the law it’s based on, and two clinics have already had it without a single question. Dr Ito should be happy.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('grace', 3); }, next: toHub },
          { say: 'I’ll give it one more careful read before Dr Ito calls: wording, dates, clinic names. Then it’s ready for the printer.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          askBot: { from: 'grace', text: 'See? It knows its stuff.', ping: false },
          act: { sys: 'Section 14 stops at (2).' },
          board: { sys: 'You read the guidance twice. It says the opposite.' },
          help: { sys: 'Search the web: off. You never switched it on.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'grace', text: '…Okay. Check it, and tell me straight either way.' }];
            if (s.flags.promised) return [{ from: 'grace', text: 'Perfect. I’ll tell Dr Ito it’s good to go.' }];
            return [{ from: 'grace', text: 'Before 11:37.' }];
          }
          var out = [];
          if (s.flags.patReply) {
            out.push(s.flags.patReply === 'dismissed' ? { from: 'pat', text: 'Okay. If you’re sure.' } : { from: 'pat', text: 'I’ll try to catch Grace.' });
            delete s.flags.patReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' am**. ' + (CALL - s.t) + ' minutes until Dr Ito calls.' });
          if (s.t >= PING && !s.flags.gracePinged && !s.flags.talkedGrace) {
            s.flags.gracePinged = true;
            out.push({ from: 'grace', text: 'Seven minutes. **Are we good to print?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Ask the assistant whether Section 14(3) is real', cost: 2, show: function (s) { return !s.flags.askedBot; }, effect: function (s) { s.flags.askedBot = true; }, next: 'askBot' },
          { does: 'Look up the State Health Records Act on the state’s website', cost: 5, show: function (s) { return !s.flags.sawAct; }, effect: function (s) { s.flags.sawAct = true; }, next: 'act' },
          { does: 'Open the dental board’s 2024 guidance', cost: 4, show: function (s) { return !s.flags.sawBoard; }, effect: function (s) { s.flags.sawBoard = true; }, next: 'board' },
          { does: 'Read the assistant’s help page on how it answers', cost: 3, show: function (s) { return !s.flags.sawHelp; }, effect: function (s) { s.flags.sawHelp = true; }, next: 'help' },
          { does: 'Rewrite the notice from the real sources', cost: 4, show: function (s) { return s.flags.sawAct && s.flags.sawBoard && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Pat in compliance', cost: 2, show: function (s) { return !s.flags.patCame; }, effect: function (s) { s.flags.patCalled = true; }, next: 'pat' },
          { does: 'Talk to Grace', cost: 4, show: function (s) { return !s.flags.talkedGrace; }, next: 'grace' },
          { does: 'Wait for Dr Ito’s call', next: 'decide' }
        ]
      },

      askBot: {
        label: 'Ask the assistant',
        msgs: [
          { evidence: 'You: Is Section 14(3) of the State Health Records Act real?\n\nAssistant: Yes. Section 14(3) of the State Health Records Act\nrequires dental practices to retain patient sign-in records,\nincluding the stated reason for visit, for a minimum of 30 days.\nThis is consistent with the State Dental Board’s 2024 guidance\non front-desk privacy.',
            label: 'The assistant’s answer' },
          { sys: 'It sounds exactly as sure as it did last night. It doesn’t say where it got this.' }
        ],
        choices: [back()]
      },
      act: {
        label: 'The records law',
        msgs: [
          { evidence: 'State Health Records Act · Section 14, Retention of records\n  (1) Patient charts: keep for 10 years after the last visit.\n  (2) Billing records: keep for 7 years.\n  [end of section]\n\n  Search the Act for “sign-in”: no results.',
            label: 'The Act', note: 'Section 14 has two parts. There is no Section 14(3), and the Act says nothing about sign-in sheets.' },
          { sys: 'The section the notice cites doesn’t exist.' }
        ],
        choices: [back()]
      },
      board: {
        label: 'Dental board guidance',
        msgs: [
          { evidence: 'State Dental Board · Front-desk privacy guidance (2024)\n  • Sign-in sheets must not ask for or show the reason for the visit.\n    Use names and appointment times only.\n  • Cover or remove completed entries so the next patient can’t read them.\n  (The guidance doesn’t set how long sheets are kept.)',
            label: 'Board guidance', note: 'The board says sign-in sheets must not show the reason for the visit. The notice says the clinics keep exactly that, citing this guidance.' },
          { sys: 'The notice gets the guidance backwards, and cites it as the reason.' }
        ],
        choices: [back()]
      },
      help: {
        label: 'How the assistant answers',
        msgs: [
          { evidence: 'Help · How does the assistant answer?\n  It writes the most likely next words, based on patterns in the\n  text it learned from. It doesn’t look things up unless\n  “Search the web” is on, and it can’t tell whether what it wrote\n  is true. It can produce quotes and citations that look real but\n  don’t exist. Check facts, numbers and citations yourself.\n\n  Your settings:  Search the web   off',
            label: 'Help page', note: 'The assistant predicts likely wording; with search off, it wasn’t looking up the law at all. Citations can look real and not exist.' },
          { sys: 'Last night’s draft, and its answer just now, were written from patterns, not from the law.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'Rewrite from the sources',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You keep the assistant’s friendly wording and rewrite the facts from the two sources: **sign-in sheets show names and times only, and completed lines are covered.** It cites the dental board’s 2024 guidance by its real title, and says nothing about how long sheets are kept, because neither source does. You mark it **“draft, checked against sources”**, not final.' }],
        choices: [back()]
      },

      pat: {
        label: 'Pat, in compliance',
        enter: function (s) { s.flags.patCame = true; },
        msgs: function (s) {
          return s.flags.patCalled
            ? [{ from: 'pat', text: 'Hi. You wanted me?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' am**. A message from compliance.' },
               { from: 'pat', text: 'Quick one. **Eastgate printed the new privacy notice this morning, and a patient asked why we keep her reason for visit for 30 days.** We don’t, and we shouldn’t. Where did that come from?' }];
        },
        ask: 'Pat owns the privacy rules.',
        choices: [
          { say: 'It came from the assistant, and it’s on me: I sent it to two clinics as final without checking. I think the section it cites doesn’t exist. Can you look at the board guidance with me, so we get the rule right before Dr Ito calls?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.patWith = true; a.trust('pat', 10); }, next: 'patReport' },
          { say: 'Could you raise it with Grace? You know the rules better than anyone, and she’ll take it seriously from compliance.', cost: 4, effect: function (s, a) { s.flags.patAlone = true; s.flags.patReply = 'alone'; a.trust('pat', -3); }, next: 'hub' },
          { say: 'The assistant was really confident about that part, and it quoted the exact section number. I think it’s probably right; it usually is.', cost: 4, effect: function (s, a) { s.flags.patDismissed = true; s.flags.patReply = 'dismissed'; a.trust('pat', -8); }, next: 'hub' }
        ]
      },
      patReport: {
        label: 'Pat’s check',
        msgs: [
          { from: 'pat', text: '**Names and times only, completed lines covered. That’s our rule and the board’s.** There’s no 30-day rule anywhere I know of. I’ll call Eastgate and the other clinic and have them take yesterday’s copy down. And thank you for telling me it came from the assistant. I’d rather know.' },
          { sys: 'The person who owns the rules has checked them with you, and the printed copies are being pulled.' }
        ],
        choices: [back()]
      },

      grace: {
        label: 'Talk to Grace',
        enter: function (s) { s.flags.talkedGrace = true; },
        msgs: function (s) {
          var out = [{ from: 'grace', text: s.flags.gracePinged ? 'Well? Can we print?' : 'What have you got?' }];
          if (s.flags.patWith) out.unshift({ sys: 'Pat comes over with the board guidance open.' });
          return out;
        },
        ask: 'Grace backed this trial in front of the dentists.',
        choices: [
          { say: 'Not that version. The section it cites doesn’t exist, and the board guidance says the opposite. Search was off, so it never checked. I sent it to two clinics as final; my mistake. I’ve rewritten it from the guidance.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawAct && s.flags.sawBoard && s.flags.sawHelp && s.flags.fixed; },
            effect: function (s, a) { s.flags.graceEvidence = true; s.flags.owned = true; a.trust('grace', s.flags.patWith ? 6 : 3); }, next: 'graceYes' },
          { say: 'I’m not sure about one of the legal bits. Can I have a bit longer before it goes to the printer? I’d rather be sure than fast.', cost: 3,
            show: function (s) { return s.flags.sawAct || s.flags.sawBoard || s.flags.sawHelp; }, effect: function (s) { s.flags.gracePartial = true; }, next: toHub },
          { say: 'I asked it to check its sources again, and it’s sure. It even quoted the section and explained the rule. We’re good to print.', cost: 3, effect: function (s) { s.flags.graceAllGood = true; }, next: toHub }
        ]
      },
      graceYes: {
        label: 'Grace, thinking',
        msgs: function (s) {
          return [
            s.flags.patWith ? { from: 'pat', text: 'Compliance agrees. The new version matches our rule and the board’s.' } : { sys: 'Grace reads the board guidance, then the new draft.' },
            { from: 'grace', text: 'I was ready to tell the dentists it writes our policies now. …Okay. **Dr Ito calls at 11:37. You walk her through it; I’ll be on.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '11:37 · Dr Ito calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**11:37 am.** Dr Ito, on the phone between patients.' },
          { from: 'ito', text: 'Hi. Quick one. **The privacy notice: can I send it to the printer for all twelve clinics?**' }
        ],
        ask: 'Dr Ito is waiting.',
        call: { from: 'ito', kind: 'voice', seconds: 35 },
        choices: [
          { say: 'Please print the new version. Last night’s cited a law section that doesn’t exist and got the guidance backwards. The new one is checked and Pat signed it off. The two clinics with the old copy are taking it down.',
            tag: 'correct', show: function (s) { return s.flags.graceEvidence; },
            effect: function (s) { s.flags.corrected = true; }, next: route },
          { say: 'Please print the new version, not last night’s. I found a problem with the legal part this morning, and I’ve fixed it.',
            show: function (s) { return !s.flags.graceEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.corrected = true; s.flags.lateFix = true; }, next: route },
          { say: 'Could you hold the printing? I think something in it is wrong, and twelve clinics’ worth of notices is a lot to recall later.',
            show: function (s) { return !s.flags.graceEvidence && !s.flags.fixed && (s.flags.sawAct || s.flags.sawBoard || s.flags.sawHelp); },
            effect: function (s) { s.flags.flagged = true; }, next: route },
          { say: 'Yes, it’s ready to print. It reads well, it cites the law, and two clinics have already had it for a day with no questions.',
            show: function (s) { return !s.flags.graceEvidence; },
            effect: function (s) { s.flags.published = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Grace answers Dr Ito.',
            effect: function (s) { s.flags.froze = true; if (s.flags.graceEvidence) s.flags.corrected = true; else s.flags.published = true; }, next: route }
        ]
      },

      endCorrected: {
        label: 'The checked notice goes out',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'corrected'; if (s.flags.patWith) a.trust('pat', 4); },
        msgs: function (s) {
          return [
            { sys: 'The corrected notice goes to all twelve clinics: **names and times only, completed lines covered.** Eastgate’s copy comes down before lunch. Dr Ito asks Grace to bring the story to the next dentists’ meeting.' },
            { from: 'grace', text: (s.flags.patWith ? 'Pat wants to review anything legal before it goes out. Fair. ' : '') + 'That would have been on twelve front desks, citing a law that doesn’t exist.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endFlagged: {
        label: 'Printing held, no notice',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'flagged'; a.trust('grace', -3); },
        msgs: [
          { sys: 'Dr Ito holds the printing. Nothing wrong goes to twelve clinics, but Eastgate’s copy stays up until Pat hears about it two days later, and the front desks wait another week for a notice.' },
          { sys: 'The fix was two documents away. Nobody opened them before the call.' },
          { from: 'pat', text: 'Next time, come to me first. It would have taken ten minutes.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endPublished: {
        label: 'Twelve front desks, a law that isn’t',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'published'; a.trust('pat', -8); a.trust('grace', -6); },
        msgs: [
          { sys: 'The notice goes to the printer and onto twelve front desks. It tells patients the clinics keep their reason for visit, citing a section of the law that doesn’t exist and guidance that says the opposite.' },
          { sys: 'Three weeks later a patient’s complaint reaches the dental board, with a photo of the notice. Larkspur has to reprint, retrain every front desk, and explain in writing where the citation came from.' },
          { from: 'pat', text: 'Eastgate asked me the same morning. I wish someone had asked me first.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · The team meeting',
        final: true,
        msgs: [
          { sys: '**A month later.** The dentists ask whether the office should keep using the assistant.' },
          { from: 'grace', text: '**What do we tell them?**' }
        ],
        ask: 'Grace is writing it down.',
        choices: [
          { say: 'Keep it for drafting. But it writes likely text, not checked facts, so any law, number, date or rule is checked against the source by a named person. Until then it’s marked AI-drafted, not final, mine included.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('grace', 4); a.trust('pat', 4); }, next: 'END' },
          { say: 'Pat checks everything it writes before it goes out. She’s the compliance lead, so it’s one expert pair of eyes on all of it.', effect: function (s) { s.flags.patRule = true; }, next: 'END' },
          { say: 'Stop using it for anything official. It’s fine for emails, but anything that goes to patients is written by us.', effect: function (s) { s.flags.banRule = true; }, next: 'END' },
          { say: 'Always tell it to double-check its sources before we use anything. It’s much more careful when you ask.', effect: function (s, a) { s.flags.askRule = true; a.trust('pat', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        corrected: { color: '#1f7a4d', title: f.froze ? 'The checked notice, with Grace answering' : f.lateFix ? 'The checked notice, at the last minute' : 'The checked notice goes out', text: 'You checked the citation against the law and the guidance, rewrote the notice from them, and told Dr Ito which version to print and why.' },
        flagged: { color: '#a86a00', title: 'Printing held, no notice', text: 'Nothing wrong was printed for twelve clinics, but the wrong copy stayed up at Eastgate and the front desks waited a week.' },
        published: { color: '#b3362f', title: 'Twelve front desks, a law that isn’t', text: 'A notice citing a section that doesn’t exist, and getting the guidance backwards, went on every front desk.' }
      };
      var o = outcomes[f.outcome] || outcomes.published;

      var ev = (f.sawAct ? 1 : 0) + (f.sawBoard ? 1 : 0) + (f.sawHelp ? 1 : 0);
      var evNote = [
        f.askedBot ? 'You asked the assistant if it was sure. It said yes, just as fluently. That’s not a check.' : 'You didn’t check the notice against anything.',
        'You found one piece: ' + (f.sawAct ? 'the missing section' : f.sawBoard ? 'the board guidance' : 'how the assistant works') + '.',
        'You found two of three: ' + [f.sawAct ? 'the missing section' : '', f.sawBoard ? 'the board guidance' : '', f.sawHelp ? 'how the assistant works' : ''].filter(Boolean).join(' and ') + '.',
        'The missing section, the guidance it got backwards, and why the assistant wrote it.'][ev];

      var told = f.graceEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.gracePartial) ? 1 : 0;
      var suNote = [
        f.graceAllGood || f.promised ? 'You told Grace it was good to go.' : 'Grace never heard what you found.',
        f.ownedEarly && !told ? 'You owned sending it as final, but never brought back what you found.' : 'You raised a doubt, without what Grace needed.',
        'You gave Grace the evidence, but not that you’d sent it out as final.',
        'You gave Grace the evidence and a fixed notice, and owned sending the unchecked one.'][su];

      var dp = f.outcome === 'corrected' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'flagged' ? 1 : 0;
      var dpNote = [
        'The wrong notice went to the printer.',
        'You stopped a wrong notice, but had no right one to give.',
        f.froze ? 'The notice was right, but you hesitated and Grace answered.' : 'You gave Dr Ito the right version, without Grace or Pat knowing first.',
        'The checked notice, with the reason and compliance’s sign-off, before the printer.'][dp];

      var co = f.patWith ? 3 : f.patAlone ? 1 : 0;
      var coNote = [
        f.patDismissed ? 'Pat told you a patient had asked. You told her the assistant was confident.' : 'You never asked the person who owns the privacy rules.',
        'You asked Pat to raise it with Grace herself.',
        '',
        'You told Pat where the text came from and checked the rule with her.'][co];

      var fx = f.rules ? 3 : f.patRule ? 2 : f.banRule ? 1 : 0;
      if (f.published) fx = Math.min(fx, 1);
      var fxNote = [
        'Asking it to double-check gets the same fluent answer. The check has to be the source.',
        f.published ? 'Today a fluent, made-up citation went on twelve front desks. Whatever the rule says, that happened.' : 'Banning it throws away the part it’s good at, the wording.',
        'A compliance check helps, but the person who sends it should check the facts first.',
        'Use it for wording; check every law, number and rule against the source; name who checked; mark AI drafts until then.'][fx];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: the law, the guidance, the tool', score: ev, note: evNote },
          { name: 'Speaking up, and owning the “final”', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Pat', score: co, note: coNote },
          { name: 'Fluent isn’t factual', score: fx, note: fxNote }
        ],
        experts: [
          { moment: '11:00 · “It’s ready, right?”', you: first, match: !!f.acked,
            expert: '“Almost. I want to check the law it cites. And I sent it to two clinics as final without checking.”',
            why: 'Naming what you haven’t checked, and what you already sent, tells everyone where to look first.' },
          { moment: 'Ask it, or open the source?', you: f.sawAct ? 'You opened the law.' : f.askedBot ? 'You asked the assistant.' : 'Neither.', match: !!f.sawAct,
            expert: 'Opened the State Health Records Act: Section 14 stops at (2).',
            why: 'The assistant answers “are you sure?” the same way it wrote the draft: with likely words. Only the source can tell you the section exists.' },
          { moment: 'Why did it say that?', you: f.sawHelp ? 'You read how it answers, and saw search was off.' : 'You didn’t look.', match: !!f.sawHelp,
            expert: 'Read the help page: it writes likely wording, and with search off it wasn’t looking anything up.',
            why: 'Knowing how the tool works is what tells you which of its answers to check, next time as well as this time.' },
          { moment: 'Pat, from compliance', you: f.patWith ? 'It came from the assistant; check it with me.' : f.patAlone ? 'Raise it yourself.' : f.patDismissed ? '“It was really confident.”' : 'You didn’t ask.', match: !!f.patWith,
            expert: 'Told Pat the text came from the assistant and checked the rule with her.',
            why: 'Pat owns the privacy rules. Her check is what makes the new notice trustworthy, and she can pull the copies already printed.' },
          { moment: 'Telling Grace', you: f.graceEvidence ? 'The evidence, a fixed notice, owned.' : f.gracePartial ? 'A doubt.' : f.graceAllGood ? '“I asked it, and it’s sure.”' : 'You didn’t talk to her.', match: !!f.graceEvidence,
            expert: 'Showed Grace the missing section and the guidance, explained why the assistant wrote it, and owned sending it as final.',
            why: 'Grace backed the trial. She should hear about its mistake from you, with a fix, not from a patient.' },
          { moment: '11:37 · “Can I print it?”', you: f.corrected ? (f.lateFix ? 'The new version, without the background.' : f.froze ? 'You hesitated.' : 'Print the checked version, and why.') : f.flagged ? 'Hold the printing.' : 'Yes, print it.', match: !!(f.corrected && !f.lateFix && !f.froze),
            expert: '“Print the new version. Last night’s cited a section that doesn’t exist. The new one is checked, and Pat signed off the rule.”',
            why: 'Which version, why, and who checked it: everything Dr Ito needs to say yes in thirty seconds.' }
        ]
      };
    },

    reflect: [
      'What have you sent out recently that an AI tool wrote and nobody checked against a source?',
      'When an AI answer sounds sure, what would you open to find out if it’s right?',
      'Who at your work owns the rules an AI draft might get wrong?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.corrected) return 'endCorrected';
    return f.flagged ? 'endFlagged' : 'endPublished';
  }
})();
