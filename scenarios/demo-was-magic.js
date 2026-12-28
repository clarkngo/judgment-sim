/* Scenario: The demo was magic.
   First week with AI track, scenario 3 (Long & Magerko: How do people perceive it?).
   Seeing past the demo: a vendor's live demo of an "AI receptionist" ran on questions the vendor
   chose. Real calls are messier, and nobody asked what it does when it's wrong.
   Skills: noticing who chose the demo questions; trying it on your own real cases; reading what
   the contract says about mistakes and your data; owning the hype you added; bringing in the
   person who takes the hard calls; offering a small, safe pilot instead of yes-or-no.
   For people with no technical background. All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['demo-was-magic'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(14, 37), MATE_AT = T(14, 15), PING = T(14, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'joy' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'demo-was-magic',
    title: 'The demo was magic',
    length: 'about 10 minutes',
    company: 'Fernhill Veterinary Group · Head office',
    channel: 'practice-leads',
    start: T(14, 0), deadline: CALL, deadlineLabel: 'the sales rep’s 2:37 call',
    first: 'start', late: 'decide',
    rewind: true,
    expert: 'colleague',
    remember: true,
    further: { text: 'Why so many beginner AI courses teach the tool and not how it works:', label: 'Every AI company teaches AI. Few teach beginners how it works.', href: 'https://clarkngo.github.io/thought-engine/posts/2026-12-28-few-teach-how-it-works/' },
    continuity: { prev: 'aced-the-last-ten', prevTitle: 'It aced the last ten',
      who: { key: 'nia', home: 'aced-the-last-ten', name: 'Nia Patel', initials: 'NP', color: '#2f7d6d', role: 'Bookkeeper at Redwater Plumbing Supply' },
      cold: { below: 40, text: 'You think about messaging Nia to say you’ve moved on. You don’t.' },
      lines: {
        good: 'Heard you’ve moved on. Payroll’s been spot-on since. One thing I learned from you: test it on your own work, not on what it’s already good at.',
        mixed: 'Heard you’ve moved on. Payroll was late that once, but right. Next time, bring me in sooner.',
        poor: 'Heard you’ve moved on. We’re still fixing old overtime. Please check before you trust it.'
      } },
    case: { at: ['simone', 'decide'], pieces: [
      { flag: 'sawScript', label: 'The demo ran on ten questions the rep chose' },
      { flag: 'sawTrial', label: 'A real emergency call got booked for next Tuesday' },
      { flag: 'sawContract', label: 'Two years, no exit, no handoff to a person' }
    ] },

    setting: [
      'You’re the practice coordinator at **Fernhill Veterinary Group** (fictional), four animal clinics. No technical background. Last week you set up a vendor’s live demo of **an AI receptionist** that answers the phones.',
      'It’s **Thursday, 2:00 pm**. The director wants to sign a two-year contract **today**, before the end-of-month discount runs out. The sales rep calls at **2:37** for the signature.'
    ],
    brief: [
      'The demo was flawless: it booked appointments, answered questions about opening hours and sounded friendlier than some of the staff. Afterwards you told the director it would **“basically run the front desk.”**'
    ],

    cast: {
      simone: { name: 'Dr Simone Clarke', initials: 'SC', role: 'Practice director (your manager)', color: '#b4572e',
                history: 'Loved the demo. The phones are her biggest headache, and the discount saves a lot.' },
      joy:    { name: 'Joy Mwangi', initials: 'JM', role: 'Head receptionist', color: '#2f7d6d',
                history: 'Has answered the main line for nine years. Takes the hardest calls: emergencies, grief, angry owners.' },
      kyle:   { name: 'Kyle Brandt', initials: 'KB', role: 'Sales rep, the vendor (by phone)', color: '#6b4fb3', hidden: true,
                history: 'Friendly, fast, and keen to close before month-end.' }
    },
    trust: { simone: 55, joy: 45 },

    objectives: {
      title: 'How it works, in plain words',
      note: 'The ideas behind this scenario, for someone with no technical background. Simplified, and true of most AI products.',
      items: [
        '**A demo shows the best case.** The vendor chooses the questions, and has usually tried them many times. It tells you the product can work, not how often it works on your real calls.',
        '**AI tools are trained on examples.** They do well on the kinds of requests they’ve seen a lot of, like booking an appointment, and can do badly on the rare, urgent or emotional ones, which are often the ones that matter most.',
        '**Ask what happens when it’s wrong.** Every AI tool makes mistakes. The questions to ask are: how would we know, how does a caller reach a person, and what happens to our callers’ recordings.',
        '**Try it on your own hard cases, small first.** A short pilot on easy, low-risk work, with a person behind it, tells you more than any demo.'
      ]
    },

    nodes: {
      start: {
        label: '“We’re signing today”',
        msgs: [
          { sys: '**Thursday, 2:00 pm.** Head office.' },
          { from: 'simone', text: 'Kyle calls at 2:37 for the signature. Two years, and the discount saves us a fortune. **You said it would basically run the front desk. We’re good to sign?**' }
        ],
        ask: 'Simone is waiting.',
        choices: [
          { say: 'Not yet. The demo used their questions, not our real calls. And “basically run the front desk” was me getting excited, not something I tested.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('simone', -2); }, next: toHub },
          { say: 'Yes. You saw it handle bookings, opening hours and tricky questions live, without a single slip. And the discount won’t come round again.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('simone', 3); }, next: toHub },
          { say: 'I’ll read the contract carefully before Kyle calls: term, exit clause, data terms. Then you can sign with your eyes open.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          recording: { from: 'simone', text: 'Still amazing, isn’t it?', ping: false },
          script: { sys: 'Ten questions. All theirs.' },
          trial: { sys: 'Next Tuesday. For a dog that ate chocolate.' },
          contract: { sys: 'Two years. No way out.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'simone', text: '…Hm. Okay, check. Quickly.' }];
            if (s.flags.promised) return [{ from: 'simone', text: 'Great. I’ll have the pen ready.' }];
            return [{ from: 'simone', text: 'Before 2:37.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'joy', text: 'Right. Back to the phones, then.' } : { from: 'joy', text: 'I’ll try, but the line hasn’t stopped ringing.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until Kyle calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'simone', text: 'Seven minutes. **Am I signing?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Rewatch the demo recording', cost: 3, show: function (s) { return !s.flags.sawRecording; }, effect: function (s) { s.flags.sawRecording = true; }, next: 'recording' },
          { does: 'Find the questions the demo used', cost: 4, show: function (s) { return !s.flags.sawScript; }, effect: function (s) { s.flags.sawScript = true; }, next: 'script' },
          { does: 'Call the trial line with real calls from last week', cost: 5, show: function (s) { return !s.flags.sawTrial; }, effect: function (s) { s.flags.sawTrial = true; }, next: 'trial' },
          { does: 'Read the contract', cost: 4, show: function (s) { return !s.flags.sawContract; }, effect: function (s) { s.flags.sawContract = true; }, next: 'contract' },
          { does: 'Write up a small pilot instead', cost: 3, show: function (s) { return s.flags.sawTrial && s.flags.sawContract && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Joy at the front desk', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'joy' },
          { does: 'Talk to Simone', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'simone' },
          { does: 'Wait for Kyle’s call', next: 'decide' }
        ]
      },

      recording: {
        label: 'The demo, again',
        msgs: [
          { evidence: 'Demo recording · 14 minutes\n  10 calls, 10 handled perfectly\n  bookings, opening hours, vaccine reminders, parking\n  voice: warm, natural, no pauses',
            label: 'Demo' },
          { sys: 'Just as impressive the second time. It shows what it did, not what it would do with your calls.' }
        ],
        choices: [back()]
      },
      script: {
        label: 'The demo questions',
        msgs: [
          { evidence: 'Email from Kyle, the day before the demo\n  “To make the most of our time, here are the 10 sample calls\n   we’ll run. Please have your team use these!”\n   1. Book a check-up   2. Opening hours   3. Parking …\n\n  No emergencies, no cancellations, no upset callers.',
            label: 'Demo script', note: 'The vendor sent the ten demo questions in advance and asked your team to use them. All ten were routine; none were emergencies or upset callers.' },
          { sys: 'You didn’t notice at the time: you forwarded the list yourself.' }
        ],
        choices: [back()]
      },
      trial: {
        label: 'Real calls, on the trial line',
        msgs: [
          { evidence: 'Trial line · five calls from last week’s log, read out by you\n  book a check-up                      handled well\n  change an appointment                handled well\n  “My dog just ate a bar of chocolate” booked a routine visit,\n                                       next Tuesday 10:40\n  “Our cat died last night, what now?” cheerful booking prompt\n  caller speaks mostly Spanish          asked to repeat 3 times',
            label: 'Trial calls', note: 'You tried five real calls from last week. Routine bookings went well. A chocolate-poisoning emergency was booked for next Tuesday, a grieving owner got a cheerful booking prompt, and a Spanish-speaking caller was asked to repeat herself three times.' },
          { sys: 'It’s great at the easy calls, and dangerous on the hard ones.' }
        ],
        choices: [back()]
      },
      contract: {
        label: 'The contract',
        msgs: [
          { evidence: 'Service agreement · key terms\n  term          24 months; no early exit\n  handoff       “calls are handled end to end”;\n                no transfer to staff described\n  mistakes      vendor not liable for outcomes of calls\n  recordings    may be used to improve the vendor’s products',
            label: 'Contract', note: 'Two years with no early exit. Nothing about passing a call to a person. The vendor isn’t responsible for what happens on calls, and may use your callers’ recordings to improve its products.' },
          { sys: 'Nobody asked what it does when it’s wrong. The contract doesn’t say either.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'A pilot instead',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You write a one-page counter-offer: **a 60-day pilot, after-hours routine bookings only**. Any mention of an emergency, a death or a request for a person goes straight to the on-call line. Recordings aren’t used to train their products. Monthly, cancel anytime. If the pilot works, sign for longer.' }],
        choices: [back()]
      },

      joy: {
        label: 'Joy, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'joy', text: 'Hi. Between calls. What is it?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. A message from Joy.' },
               { from: 'joy', text: 'Heard we’re signing the robot today. **Did anyone try it with an emergency?** One in five of my calls is one. What does it do with those?' }];
        },
        ask: 'Joy takes the hard calls.',
        choices: [
          { say: 'No, and that’s my fault: I hyped the demo. I tried it just now and it booked a chocolate emergency for next Tuesday. Can you help me work out which calls it could safely take, and what has to come to a person?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('joy', 10); }, next: 'joyReport' },
          { say: 'Could you raise it with Simone? You run the desk and know the calls better than anyone; she’ll take it more seriously coming from you.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('joy', -3); }, next: 'hub' },
          { say: 'The demo handled everything they threw at it, and the vendor says it learns from every call. It’ll pick up our calls quickly. It’ll be fine.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('joy', -8); }, next: 'hub' }
        ]
      },
      joyReport: {
        label: 'Joy’s list',
        msgs: [
          { from: 'joy', text: '**After-hours bookings and reminders, it can have; that’s a third of my evening calls.** Emergencies, deaths, anyone upset, anyone who asks for a person: straight to us or the on-call vet. And thank you for asking. Nobody asked me before the demo.' },
          { sys: 'The person who knows the calls has told you which ones are safe to hand over.' }
        ],
        choices: [back()]
      },

      simone: {
        label: 'Talk to Simone',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'simone', text: s.flags.pinged ? 'Well? Am I signing?' : 'What have you found?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Joy comes in between calls.' });
          return out;
        },
        ask: 'Simone loved the demo.',
        choices: [
          { say: 'Not this contract. On our real calls it booked a chocolate-eating dog for next Tuesday. It’s two years, no exit, no route to a person, and they keep our recordings. I oversold it. I’ve drafted a 60-day pilot instead.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawScript && s.flags.sawTrial && s.flags.sawContract && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('simone', s.flags.mateWith ? 6 : 3); }, next: 'simoneYes' },
          { say: 'I’m a bit worried about it. It didn’t do as well on a real call as in the demo, and I want to understand why before we commit to two years.', cost: 3,
            show: function (s) { return s.flags.sawScript || s.flags.sawTrial || s.flags.sawContract; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'It’s all good. You saw the demo yourself, the vendor has tested it at other clinics, and the discount ends today. Sign.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      simoneYes: {
        label: 'Simone, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'joy', text: 'Evening bookings, yes please. Emergencies, never.' } : { sys: 'Simone listens to the chocolate call recording, twice.' },
            { from: 'simone', text: 'Next Tuesday. That dog could be dead by Tuesday. …**Okay. You talk to Kyle at 2:37. Pilot or nothing.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '2:37 · Kyle calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**2:37 pm.** Kyle, the sales rep, on speaker.' },
          { from: 'kyle', text: 'Hi! Great demo last week. **The discount ends tomorrow. Shall I send the two-year agreement over for signature?**' }
        ],
        ask: 'Kyle is waiting.',
        call: { from: 'kyle', kind: 'voice', seconds: 35 },
        choices: [
          { say: 'Not the two-year one. On real calls it booked an emergency for next Tuesday. We’d like a 60-day pilot on after-hours bookings, emergencies to our on-call line, no training on our recordings. Then longer.',
            tag: 'pilot', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.pilot = true; }, next: route },
          { say: 'Could we do a shorter trial first, before we commit to two years? It would give us time to see how it really does.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.pilot = true; s.flags.lateFix = true; }, next: route },
          { say: 'We’ve decided not to go ahead. It didn’t handle our real calls well enough, and we can’t risk it with emergencies.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawScript || s.flags.sawTrial || s.flags.sawContract); },
            effect: function (s) { s.flags.declined = true; }, next: route },
          { say: 'Yes, send it over. The demo was excellent, and we’re happy with the terms and the discount.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.signed = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Simone answers Kyle.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.pilot = true; else s.flags.signed = true; }, next: route }
        ]
      },

      endPilot: {
        label: 'A pilot, with a person behind it',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'pilot'; if (s.flags.mateWith) a.trust('joy', 4); },
        msgs: function (s) {
          return [
            { sys: 'Kyle agrees to the pilot. For sixty days the AI takes after-hours bookings, and every emergency goes to the on-call vet. It handles routine evening calls well, and front-desk overtime drops.' },
            { from: 'simone', text: (s.flags.mateWith ? 'Joy’s list of “always a person” calls is in the contract now. ' : '') + 'We’re keeping it, for the calls it’s good at. I nearly gave it all of them.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endDeclined: {
        label: 'No deal',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'declined'; a.trust('simone', -3); },
        msgs: [
          { sys: 'Fernhill walks away. Nothing goes wrong on the phones, but nothing gets better either: the evening calls still go to voicemail, and the front desk keeps working late.' },
          { sys: 'There was a safe way to use the part it did well. Nobody proposed it.' },
          { from: 'joy', text: 'Honestly, I’d have taken help with the evening bookings.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endSigned: {
        label: 'Two years, no way out',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'signed'; a.trust('joy', -8); a.trust('simone', -6); },
        msgs: [
          { sys: 'Fernhill signs for two years. In the third week, a caller whose puppy had swallowed rat poison is offered an appointment in four days. They drive to another clinic’s emergency room instead. The puppy survives; the review doesn’t.' },
          { sys: 'There’s no early exit. Joy starts calling back every after-hours caller by hand.' },
          { from: 'joy', text: 'I asked what it does with emergencies.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Directors’ meeting',
        final: true,
        msgs: [
          { sys: '**A month later.** The other directors ask how Fernhill should judge the next AI product it’s offered.' },
          { from: 'simone', text: '**What do we tell them?**' }
        ],
        ask: 'Simone is writing it down.',
        choices: [
          { say: 'A demo is the best case. We test on our own hard cases, ask what happens when it’s wrong and to our data, and start with a short pilot on low-risk work. The people who do the job decide what it takes.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('simone', 4); a.trust('joy', 4); }, next: 'END' },
          { say: 'Always ask for a free trial before we sign anything. If a vendor won’t let us try it first, that tells us something about how sure they are.', effect: function (s) { s.flags.trialRule = true; }, next: 'END' },
          { say: 'No AI on the phones. Callers are often worried or upset about their pets, and they should always get a person who can hear that.', effect: function (s) { s.flags.banRule = true; }, next: 'END' },
          { say: 'If the demo’s good, buy it. A demo is the vendor showing us what it really does, and we saw it handle every question without a slip.', effect: function (s, a) { s.flags.demoRule = true; a.trust('joy', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        pilot: { color: '#1f7a4d', title: f.froze ? 'A pilot, with Simone answering' : f.lateFix ? 'A pilot, asked for late' : 'A pilot, with a person behind it', text: 'You looked past the demo, tried it on your real calls, read what the contract said about mistakes, and turned yes-or-no into a safe pilot.' },
        declined: { color: '#a86a00', title: 'No deal', text: 'Nothing went wrong, but you walked away from the part it did well.' },
        signed: { color: '#b3362f', title: 'Two years, no way out', text: 'A two-year contract, signed on a demo, put emergencies in the hands of a tool nobody had tested on them.' }
      };
      var o = outcomes[f.outcome] || outcomes.signed;

      var ev = (f.sawScript ? 1 : 0) + (f.sawTrial ? 1 : 0) + (f.sawContract ? 1 : 0);
      var evNote = [
        f.sawRecording ? 'You rewatched the demo. It was still flawless; that was never the question.' : 'You didn’t check anything past the demo.',
        'You found one piece: ' + (f.sawScript ? 'the vendor’s script' : f.sawTrial ? 'the real calls' : 'the contract') + '.',
        'You found two of three: ' + [f.sawScript ? 'the vendor’s script' : '', f.sawTrial ? 'the real calls' : '', f.sawContract ? 'the contract' : ''].filter(Boolean).join(' and ') + '.',
        'Who chose the demo questions, what it did with real calls, and what the contract said about mistakes.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Simone to sign.' : 'Simone never heard what you found.',
        f.ownedEarly && !told ? 'You owned the hype at 2:00, but never brought back what you found.' : 'You raised a worry, without what Simone needed.',
        'You gave Simone the evidence, but not that you’d oversold it.',
        'You gave Simone the evidence and a counter-offer, and owned the hype.'][su];

      var dp = f.outcome === 'pilot' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'declined' ? 1 : 0;
      var dpNote = [
        'A two-year contract, signed on a demo.',
        'You stopped a bad contract, but left the good part on the table.',
        f.froze ? 'The pilot was right, but you hesitated and Simone answered.' : 'You asked for a trial, without the terms that make it safe.',
        'A short, safe pilot, with emergencies kept for people, agreed before the discount ended.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Joy asked about emergencies. You said the demo handled everything.' : 'You never asked the person who takes the calls.',
        'You asked Joy to raise it with Simone herself.',
        '',
        'You owned the hype to Joy, and she told you which calls it could safely take.'][co];

      var tb = f.rules ? 3 : f.trialRule ? 2 : f.banRule ? 1 : 0;
      if (f.signed) tb = Math.min(tb, 1);
      var tbNote = [
        'A good demo is the vendor’s best case. It says nothing about your hard cases.',
        f.signed ? 'Today a demo became a two-year contract. Whatever the rule says, that happened.' : 'Banning it throws away the easy calls it handles well.',
        'A trial helps, if it uses your hard cases and asks what happens when it’s wrong.',
        'Your own hard cases, what happens when it’s wrong, your data, a small pilot, and the people who do the job.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: script, real calls, contract', score: ev, note: evNote },
          { name: 'Speaking up, and owning the hype', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Joy', score: co, note: coNote },
          { name: 'Seeing past the demo', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '2:00 · “We’re good to sign?”', you: first, match: !!f.acked,
            expert: '“Not yet. The demo used their questions, not our calls. And ‘run the front desk’ was me getting excited.”',
            why: 'Taking back your own hype is what lets the director hear the doubt.' },
          { moment: 'Rewatch, or test?', you: f.sawTrial ? 'You tried real calls.' : f.sawRecording ? 'You rewatched the demo.' : 'Neither.', match: !!f.sawTrial,
            expert: 'Read last week’s real calls to the trial line, including the hard ones.',
            why: 'A demo shows what it can do on the vendor’s questions. Your hard cases show what it will do on yours.' },
          { moment: 'What happens when it’s wrong?', you: f.sawContract ? 'You read the contract.' : 'You didn’t read it.', match: !!f.sawContract,
            expert: 'Read the contract: no handoff to a person, no liability, recordings used for training, no exit.',
            why: 'Every AI tool makes mistakes. The contract is where you find out who deals with them.' },
          { moment: 'Joy, at the front desk', you: f.mateWith ? 'I hyped it; which calls are safe?' : f.mateAlone ? 'Raise it yourself.' : f.mateDismissed ? '“The demo handled everything.”' : 'You didn’t ask.', match: !!f.mateWith,
            expert: 'Owned the hype and asked Joy which calls the AI could safely take.',
            why: 'The person doing the job knows the hard cases the demo left out.' },
          { moment: 'Telling Simone', you: f.mgrEvidence ? 'The evidence, a pilot, owned.' : f.mgrPartial ? 'A worry.' : f.mgrAllGood ? '“Sign.”' : 'You didn’t talk to her.', match: !!f.mgrEvidence,
            expert: 'Showed Simone the script, the emergency call and the contract, owned the hype, and offered a pilot.',
            why: 'A director facing a deadline needs a better option, not only a no.' },
          { moment: '2:37 · “Shall I send the agreement?”', you: f.pilot ? (f.lateFix ? 'A shorter trial, without terms.' : f.froze ? 'You hesitated.' : 'A safe pilot, and why.') : f.declined ? 'No.' : 'Yes.', match: !!(f.pilot && !f.lateFix && !f.froze),
            expert: '“Not the two-year one. A 60-day pilot on after-hours bookings, emergencies to our on-call line.”',
            why: 'Keep the part it does well, protect the calls it doesn’t, and keep a way out.' }
        ]
      };
    },

    reflect: [
      'Which AI product have you seen a great demo of? Who chose the questions?',
      'What are the hardest cases in your work, the ones a demo would never show?',
      'If an AI tool got one of those wrong, how would you find out?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.pilot) return 'endPilot';
    return f.declined ? 'endDeclined' : 'endSigned';
  }
})();
