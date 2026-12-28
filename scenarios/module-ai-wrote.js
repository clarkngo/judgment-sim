/* Scenario: The module the AI wrote.
   Faculty track, scenario 6.
   Verifying AI-made material: a security module drafted with AI in an afternoon has invented
   references, invented sample output, and a lab step that leaves students' firewalls off.
   Skills: opening every source; running every lab step in a clean environment; checking sample
   output against a real run; owning a skim; working with the teaching assistant who tests labs;
   publishing what's verified on time instead of all-or-nothing.
   All people and institutions are fictional. No real security procedure is described. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['module-ai-wrote'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(15, 37), MATE_AT = T(15, 15), PING = T(15, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'theo' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'module-ai-wrote',
    title: 'The module the AI wrote',
    length: 'about 10 minutes',
    expert: 'lecturer',
    company: 'Larchmont University · School of Computing',
    channel: 'netsec-course',
    start: T(15, 0), deadline: CALL, deadlineLabel: 'the associate dean’s 3:37 call',
    first: 'start', late: 'decide',
    continuity: { prev: 'student-went-quiet', prevTitle: 'The student who went quiet',
      who: { key: 'ben', home: 'student-went-quiet', name: 'Ben Adeyemi', initials: 'BA', color: '#2f7d6d', role: 'Academic advisor at Northline University' },
      cold: { below: 40, text: 'You think about messaging Ben to say you’ve moved to a new school. You don’t.' },
      lines: {
        good: 'Heard you’ve moved to a new school. Jesse finished with a B+ and enrolled again. Thank you. Whatever you’re building, check it the way a student will meet it.',
        mixed: 'Heard you’ve moved to a new school. Jesse didn’t come back. The safe-sounding option isn’t always the right one.',
        poor: 'Heard you’ve moved to a new school. Please don’t trust a screen that says everything’s fine.'
      } },
    rewind: true,
    remember: true,
    case: { at: ['elena', 'decide'], pieces: [
      { flag: 'sawCites', label: '6 of 14 references don’t exist' },
      { flag: 'sawStep', label: 'Lab 4 turns the firewall off, and never back on' },
      { flag: 'sawOutput', label: 'Sample output was invented; the real run differs' }
    ] },

    setting: [
      'You’re a lecturer at **Larchmont University** (fictional), teaching **Network Security** to 300 students across several sections. This term you’re adding a new module on **securing a home network**.',
      'It’s **Friday, 3:00 pm**. The module goes live to students on **Monday morning**. The associate dean wants to present it at Monday’s faculty meeting as an example of **fast course design with AI**.'
    ],
    brief: [
      'You drafted the whole module with an AI assistant in one afternoon: readings, lecture notes, references and a hands-on lab. It read well, so you **skimmed it** and moved on. You haven’t run the lab or opened the references.'
    ],

    cast: {
      elena: { name: 'Elena Sokolova', initials: 'ES', role: 'Program director', color: '#b4572e',
               history: 'Pushed for faster course updates, and is proud you delivered. Expects a yes.' },
      theo:  { name: 'Theo Marchetti', initials: 'TM', role: 'Teaching assistant (former network administrator)', color: '#2f7d6d',
               history: 'Tests every lab before students see it. Practical, unflappable, and suspicious of anything too polished.' },
      joan:  { name: 'Joan Whitaker', initials: 'JW', role: 'Associate dean (by video)', color: '#6b4fb3', hidden: true,
               history: 'Wants faculty to see AI as a help, not a threat. Plans to show your module on Monday.' }
    },
    trust: { elena: 55, theo: 45 },

    objectives: {
      title: 'Teaching practice ideas this touched',
      note: 'General practice in course development with AI, at the level of ideas. Details here are simplified and fictional.',
      items: [
        '**Check AI drafts like a colleague’s:** open every source, run every command, and compare every sample output with a real run.',
        '**Language models invent plausible detail:** references, quotes and outputs can look perfect and not exist.',
        '**A lab must leave the machine as safe as it found it:** any step that loosens security needs a reason and a step that restores it.',
        '**Say how material was made:** students and colleagues should know what was AI-drafted and who checked it.'
      ]
    },

    nodes: {
      start: {
        label: '“Live on Monday”',
        msgs: [
          { sys: '**Friday, 3:00 pm.** Your office.' },
          { from: 'elena', text: 'The new module goes live Monday, and **Joan wants to show it at the faculty meeting** as our AI success story. She’ll call at 3:37 to confirm. All good?' }
        ],
        ask: 'Elena is waiting.',
        choices: [
          { say: 'Not yet. I drafted it with AI in an afternoon and only skimmed it. I haven’t run the lab or opened the references.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('elena', -2); }, next: toHub },
          { say: 'All good. It’s complete, it reads really well, and the references are all there. Joan can show it as it is.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('elena', 3); }, next: toHub },
          { say: 'Nearly there. I’m doing a last proofread for typos and formatting, so it’s polished by Monday and ready for Joan.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          checklist: { from: 'elena', text: 'Passed the checklist. Great.', ping: false },
          cites: { sys: 'Six of fourteen. Gone.' },
          step: { sys: 'Off, and never back on.' },
          output: { sys: 'The sample output was made up too.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'elena', text: '…Okay. Check it. I’d still love Monday to hold.' }];
            if (s.flags.promised) return [{ from: 'elena', text: 'Brilliant. I’ll tell Joan.' }];
            return [{ from: 'elena', text: 'Before 3:37.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'theo', text: 'Fine. I’ll note it in my test log.' } : { from: 'theo', text: 'I’ll mention it to Elena on Monday.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until the associate dean calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'elena', text: 'Seven minutes. **Ready for Monday?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Run the course quality checklist', cost: 3, show: function (s) { return !s.flags.sawChecklist; }, effect: function (s) { s.flags.sawChecklist = true; }, next: 'checklist' },
          { does: 'Open every reference in the reading list', cost: 5, show: function (s) { return !s.flags.sawCites; }, effect: function (s) { s.flags.sawCites = true; }, next: 'cites' },
          { does: 'Read the lab steps line by line', cost: 4, show: function (s) { return !s.flags.sawStep; }, effect: function (s) { s.flags.sawStep = true; }, next: 'step' },
          { does: 'Compare the sample output with a real run', cost: 4, show: function (s) { return !s.flags.sawOutput; }, effect: function (s) { s.flags.sawOutput = true; }, next: 'output' },
          { does: 'Fix what’s verified, and hold the lab until it’s tested', cost: 3, show: function (s) { return s.flags.sawCites && s.flags.sawStep && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Theo', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'theo' },
          { does: 'Talk to Elena', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'elena' },
          { does: 'Wait for the associate dean’s call', next: 'decide' }
        ]
      },

      checklist: {
        label: 'Quality checklist',
        msgs: [
          { evidence: 'Course quality checklist · Module 7\n  learning outcomes mapped to activities   ✓\n  reading level                            ✓\n  accessibility (alt text, captions)       ✓\n  estimated workload                       ✓  (6 hours)',
            label: 'Checklist' },
          { sys: 'The module passes every item. None of them asks whether its content is true.' }
        ],
        choices: [back()]
      },
      cites: {
        label: 'The references',
        msgs: [
          { evidence: 'Module 7 · reading list · 14 references\n  found, and says what the module claims     6\n  found, but says something different       2\n  cannot be found anywhere                   6\n    (plausible authors, journals and years; no such papers)',
            label: 'References', note: 'Of the fourteen references, six don’t exist at all, and two real papers don’t say what the module says they do. The AI invented plausible-looking citations.' },
          { sys: 'Students would be asked to read, and cite, papers that were never written.' }
        ],
        choices: [back()]
      },
      step: {
        label: 'Lab steps',
        msgs: [
          { evidence: 'Lab 4 · “Test your home network” · step 3\n  “If the scan can’t connect, turn off your computer’s firewall\n   so the tool can reach your devices.”\n\n  steps 4–9: no step turns the firewall back on.\n  lab runs on: students’ own laptops',
            label: 'Lab 4', note: 'Lab 4 tells students to turn off their own laptop’s firewall if a scan can’t connect, and never tells them to turn it back on. Students run it on their personal laptops.' },
          { sys: 'A security course that would leave 300 laptops less secure.' }
        ],
        choices: [back()]
      },
      output: {
        label: 'Sample output',
        msgs: [
          { evidence: 'Lab 4 · sample output in the module vs a real run (Theo’s test laptop)\n  module:   a neat table of 6 devices, with names and versions\n  real run: different columns, 3 devices, and a permissions warning\n            the module never mentions\n\n  the module’s output does not come from any real run',
            label: 'Output', note: 'The sample output in the lab doesn’t match a real run: different columns, different devices, and a warning the module never explains. It was invented.' },
          { sys: 'Students would think they’d done it wrong when their screen didn’t match.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'Fix, and hold',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You **remove the six invented references** and correct the two misquoted ones. You **pull lab 4** until it’s tested: it will open Wednesday, rewritten so no step weakens a student’s machine. Readings and notes for weeks 1–2 go live Monday, with a line saying **they were drafted with AI and checked by you**.' }],
        choices: [back()]
      },

      theo: {
        label: 'Theo, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'theo', text: 'Hey. What’s up?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. A message from Theo.' },
               { from: 'theo', text: 'Started testing lab 4. **The sample output doesn’t match anything I get**, and step 3 tells them to turn off their firewall. Where did this lab come from?' }];
        },
        ask: 'Theo tests every lab.',
        choices: [
          { say: 'From an AI assistant, and I only skimmed it; that’s on me. Can you help me rewrite lab 4 so nothing weakens their laptops, and test it on a clean machine before it opens?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('theo', 10); }, next: 'theoReport' },
          { say: 'Could you raise it with Elena? You tested the lab, so you can explain the problem better than I can.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('theo', -3); }, next: 'hub' },
          { say: 'It’s probably just different software versions on your machine. It’ll be fine on the students’ laptops.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('theo', -8); }, next: 'hub' }
        ]
      },
      theoReport: {
        label: 'Theo’s fix',
        msgs: [
          { from: 'theo', text: '**I can rewrite lab 4 to scan from the course’s virtual lab instead of their laptops: no firewall changes at all.** Tested by Tuesday, live Wednesday. And thanks for saying where it came from; I’d rather know.' },
          { sys: 'A safer lab, and someone who will test it before students see it.' }
        ],
        choices: [back()]
      },

      elena: {
        label: 'Talk to Elena',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'elena', text: s.flags.pinged ? 'Well? Monday?' : 'What have you got?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Theo joins on chat.' });
          return out;
        },
        ask: 'Elena expects a yes.',
        choices: [
          { say: 'Most of it, but not as it was. I only skimmed the AI draft: six references don’t exist, and lab 4 leaves firewalls off. I’ve fixed the references and pulled lab 4 until Wednesday. The rest goes live, marked as checked.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawCites && s.flags.sawStep && s.flags.sawOutput && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('elena', s.flags.mateWith ? 6 : 3); }, next: 'elenaYes' },
          { say: 'I think there might be some errors in it. I’d like a few more days to go through it properly before Joan shows it to the faculty.', cost: 3,
            show: function (s) { return s.flags.sawCites || s.flags.sawStep || s.flags.sawOutput; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'It’s ready. It’s complete, it reads well, it’s been through the quality checklist, and the references are all there.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      elenaYes: {
        label: 'Elena, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'theo', text: 'The rewritten lab won’t touch their laptops at all. Wednesday.' } : { sys: 'Elena opens one of the missing references, and finds nothing.' },
            { from: 'elena', text: 'So the story is AI drafting plus checking, not AI drafting alone. …That’s a better story. **Joan calls at 3:37. Tell her.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '3:37 · The associate dean calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**3:37 pm.** The associate dean, on video.' },
          { from: 'joan', text: 'Hi! I love this module. **Can I tell the faculty meeting it’s live Monday, built in an afternoon with AI?**' }
        ],
        ask: 'The associate dean is waiting.',
        call: { from: 'joan', kind: 'video', seconds: 35 },
        choices: [
          { say: 'Mostly, but tell the fuller story. AI drafted it fast; checking found six fake references and a lab that left firewalls off. Notes go live Monday, the lab Wednesday. Drafting was fast; checking made it safe.',
            tag: 'verified', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.verified = true; }, next: route },
          { say: 'Yes, mostly. I’ve fixed some problems I found this week, and the lab comes on Wednesday once it’s tested.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.verified = true; s.flags.lateFix = true; }, next: route },
          { say: 'Could we hold the whole module a week? I need to check it properly before it goes in front of students.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawCites || s.flags.sawStep || s.flags.sawOutput); },
            effect: function (s) { s.flags.held = true; }, next: route },
          { say: 'Yes, live Monday, built in an afternoon. It’s a great example of what AI can do for course design, and it frees time for teaching.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.published = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Elena answers the associate dean.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.verified = true; else s.flags.published = true; }, next: route }
        ]
      },

      endVerified: {
        label: 'Drafted, then checked',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'verified'; if (s.flags.mateWith) a.trust('theo', 4); },
        msgs: function (s) {
          return [
            { sys: 'On Monday the associate dean shows the module, **and the six invented references**, as the faculty meeting’s example: AI for the draft, people for the checking. The rewritten lab opens Wednesday; no student touches their firewall.' },
            { from: 'elena', text: (s.flags.mateWith ? 'Theo’s writing a checking guide for AI-drafted labs. ' : '') + 'Three colleagues asked how you found the fake references. That talk did more good than “built in an afternoon” would have.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endHeld: {
        label: 'Held a week',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'held'; a.trust('elena', -3); },
        msgs: [
          { sys: 'The whole module is held a week. The faculty meeting hears that the AI example was “delayed for checks”, and several colleagues take it as proof AI drafting doesn’t work.' },
          { sys: 'Most of the module was fine. Students lost a week of readings that could have gone out on Monday.' },
          { from: 'theo', text: 'We could have fixed the lab together and shipped the rest.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endPublished: {
        label: 'Built in an afternoon',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'published'; a.trust('theo', -8); a.trust('elena', -6); },
        msgs: [
          { sys: 'The module goes live Monday and is shown at the faculty meeting. By Wednesday, dozens of students have **turned off their laptop firewalls** for lab 4. Many never turn them back on.' },
          { sys: 'A student loses marks for citing a paper that doesn’t exist, and appeals. A colleague checks the reading list and posts the six invented references to the faculty mailing list.' },
          { from: 'theo', text: 'I asked where the lab came from.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Faculty meeting',
        final: true,
        msgs: [
          { sys: '**A month later.** The school asks for guidance on developing courses with AI.' },
          { from: 'elena', text: '**What do we tell them?**' }
        ],
        ask: 'Elena is writing it down.',
        choices: [
          { say: 'Check AI drafts like a colleague’s: open every reference, run every command on a clean machine. A second person tests every lab, mine included. Nothing loosens security unrestored. And students know who checked it.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('elena', 4); a.trust('theo', 4); }, next: 'END' },
          { say: 'Theo tests every new lab before it opens. He’s the expert, and one careful tester catches what the author misses.', effect: function (s) { s.flags.testRule = true; }, next: 'END' },
          { say: 'No AI in course development. Faculty write their own materials, so we know every word is right.', effect: function (s) { s.flags.banRule = true; }, next: 'END' },
          { say: 'If it passes the quality checklist, it’s fine. That’s what the checklist is for, whoever wrote the material.', effect: function (s, a) { s.flags.checklistRule = true; a.trust('theo', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        verified: { color: '#1f7a4d', title: f.froze ? 'Drafted, then checked, with Elena speaking' : f.lateFix ? 'Drafted, then checked, explained late' : 'Drafted, then checked', text: 'You checked what the AI made, owned the skim, shipped what was verified on time, and held the one part that wasn’t safe.' },
        held: { color: '#a86a00', title: 'Held a week', text: 'Nothing harmful went out, but students lost a week, and colleagues drew the wrong lesson about AI.' },
        published: { color: '#b3362f', title: 'Built in an afternoon', text: 'Invented references and an unsafe lab went to 300 students in a security course, presented as a success.' }
      };
      var o = outcomes[f.outcome] || outcomes.published;

      var ev = (f.sawCites ? 1 : 0) + (f.sawStep ? 1 : 0) + (f.sawOutput ? 1 : 0);
      if (!ev && f.sawChecklist) ev = 1;
      var evNote = [
        'You confirmed the module without checking anything.',
        f.sawChecklist && !f.sawCites && !f.sawStep && !f.sawOutput ? 'You ran the quality checklist. It passed; whether the content was true was the question.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawCites ? 'the invented references' : '', f.sawStep ? 'the unsafe lab step' : '', f.sawOutput ? 'the invented output' : ''].filter(Boolean).join(' and ') + '.',
        'The invented references, the unsafe lab step, and the made-up sample output.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Elena it was ready.' : 'Elena never heard what you found.',
        f.ownedEarly && !told ? 'You owned the skim at 3:00, but never brought back what you found.' : 'You raised a doubt, without what Elena needed.',
        'You gave Elena the evidence, but not that you’d only skimmed it.',
        'You gave Elena the evidence and a plan that kept Monday, and owned the skim.'][su];

      var dp = f.outcome === 'verified' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'held' ? 1 : 0;
      var dpNote = [
        'Unchecked material went to 300 students.',
        'You held everything, including the parts that were fine.',
        f.froze ? 'The plan was right, but you hesitated and Elena answered.' : 'You fixed it, without the associate dean hearing the real story.',
        'Verified material live Monday, the unsafe lab held, and the true story told.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Theo flagged the output and the firewall step. You said it would be fine.' : 'You never asked the person who tests the labs.',
        'You asked Theo to raise it with Elena himself.',
        '',
        'You told Theo where the lab came from and rebuilt it with him.'][co];

      var tb = f.rules ? 3 : f.testRule ? 2 : f.banRule ? 1 : 0;
      if (f.published) tb = Math.min(tb, 1);
      var tbNote = [
        'A checklist that never asks whether content is true is how this passed.',
        f.published ? 'Today unchecked AI material reached students. Whatever the rules say, that happened.' : 'Banning AI throws away the fast draft; the problem was skipping the check.',
        'A tester helps for labs, but references and claims need checking too.',
        'Every source opened, every step run, a second tester, safe labs, and honesty about how it was made.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: sources, steps and output', score: ev, note: evNote },
          { name: 'Speaking up, and owning the skim', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Theo', score: co, note: coNote },
          { name: 'Verifying AI-made material', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '3:00 · “All good?”', you: first, match: !!f.acked,
            expert: '“I want to check it first. I drafted it with AI and only skimmed it.”',
            why: 'How the material was made tells you how much checking it needs.' },
          { moment: 'Checklist or sources?', you: f.sawCites ? 'You opened the references.' : f.sawChecklist ? 'You ran the checklist.' : 'Neither.', match: !!f.sawCites,
            expert: 'Opened every reference: six don’t exist.',
            why: 'Invented citations are the most common, and most checkable, AI error.' },
          { moment: 'Ship what’s verified', you: f.fixed ? 'Fixed the sources, held the lab.' : f.sawStep ? 'You saw the step, but changed nothing.' : 'You didn’t read the lab.', match: !!f.fixed,
            expert: 'Removed the fake references, pulled lab 4 for a rewrite, and shipped the rest Monday.',
            why: 'Holding only what’s unsafe keeps students on schedule.' },
          { moment: 'Theo, testing lab 4', you: f.mateWith ? 'From AI, my skim; help me fix it.' : f.mateAlone ? 'Raise it yourself.' : f.mateDismissed ? '“It’ll be fine.”' : 'You didn’t ask.', match: !!f.mateWith,
            expert: 'Told Theo the lab was AI-drafted and rebuilt it with him so it doesn’t touch students’ laptops.',
            why: 'The person who tests labs found the problem first, and knew a safer design.' },
          { moment: 'Telling Elena', you: f.mgrEvidence ? 'Evidence, owned, and Monday kept.' : f.mgrPartial ? 'A doubt.' : f.mgrAllGood ? '“It’s ready.”' : 'You didn’t talk to her.', match: !!f.mgrEvidence,
            expert: 'Gave Elena the references, the lab step and the output, a plan that kept Monday, and owned the skim.',
            why: 'A director who expects a yes can still say yes to a safer plan.' },
          { moment: '3:37 · “Built in an afternoon?”', you: f.verified ? (f.lateFix ? 'Mostly, without the story.' : f.froze ? 'You hesitated.' : 'Drafted fast, checked properly; here’s what checking found.') : f.held ? 'Hold it a week.' : 'Yes.', match: !!(f.verified && !f.lateFix && !f.froze),
            expert: '“Drafting with AI was fast; checking is what made it safe. Here’s what checking found.”',
            why: 'Telling colleagues the full story teaches the lesson that matters.' }
        ]
      };
    },

    reflect: [
      'What have you published that was drafted with AI? Did you open every source?',
      'Have you run every step of your labs on a clean machine?',
      'Do your students know which of your materials were AI-drafted, and who checked them?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.verified) return 'endVerified';
    return f.held ? 'endHeld' : 'endPublished';
  }
})();
