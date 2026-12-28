/* Scenario: Nineteen out of twenty.
   Skills: testing a nondeterministic system by repetition, not by one try; checking
   model output before code trusts it; telling a fix that works from one that only
   looks like one; holding a release with evidence. All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['nineteen-of-twenty'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var GO = T(16, 0);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function backToDesk() { return { does: 'Go back to your desk', next: 'hub' }; }
  function decided(s) { return s.flags.goPlan || s.flags.slipAgreed; }

  var CODE = '@retry(times=3)            # retries only when the API call itself fails\ndef call_model(lease_text): ...\n\ndef save_terms(raw):\n    data = json.loads(raw)\n    try:\n        rent = float(data["rent"])\n    except (ValueError, KeyError):\n        rent = 0.0         # TODO: handle properly\n    db.save(rent=rent, start=data["start"], end=data["end"])\n    return "complete"';
  var CODE_NOTE = 'A rent the code can’t read is saved as $0.00, and the job still reports “complete”. The retry only covers API errors, not bad output.';

  return {
    id: 'nineteen-of-twenty',
    title: 'Nineteen out of twenty',
    length: 'about 10 minutes',
    company: 'Maplewood Homes · Platform team',
    channel: 'lease-import',
    start: T(14, 30), deadline: GO, deadlineLabel: 'the go/no-go',
    first: 'start', late: 'gonogo',
    rewind: true,  // the debrief offers "Replay from a turning point"
    // Continuity: Dana, your first manager, texts you before this scenario, depending on how
    // your latest run of the previous one ended (or doesn't reply, if you lost her trust).
    continuity: { prev: 'bot-said-yes', prevTitle: 'The bot said yes', who: { key: 'dana', home: 'demo-at-3', name: 'Dana Okafor', initials: 'DO', color: '#b4572e', role: 'Your first manager, at Harborline' }, cold: { below: 40, text: "You sent Dana a long message about Maplewood. She read it, and hasn’t replied." },
      lines: {
        good: "How’s Maplewood? The threshold story from Copperleaf was a good one. That’s the job: finding out what “the tests pass” actually means.",
        mixed: "How’s Maplewood? The Copperleaf story sounded close. Next time, bring the numbers before someone asks for them.",
        poor: "How’s Maplewood? Copperleaf sounded rough. Something I learned late: a green check is a claim, not a fact. Find out what it actually checked."
      } },
    remember: true,  // "X will remember that." after a big trust shift
    // "Your case": the evidence shown as chips at the scenes where you argue with someone.
    case: { at: ["marcus", "nadia", "nadiaSlip"], pieces: [
      { flag: 'ranTests', label: "The tests replay one recorded answer" },
      { flag: 'sawRepeat', label: "1 run in 20 saves the rent as zero" },
      { flag: 'readCode', label: "The code saves zero instead of failing" }
    ] },

    setting: [
      'You’re a junior engineer at **Maplewood Homes**, which makes software for property managers. Your team built **Lease Import**: a manager uploads a signed lease, and a background job asks an AI model to pull out the rent, start date and end date and save them to the tenant portal. Rent reminders and autopay run from those fields.',
      'It’s **Friday, 2:30 pm**. The go/no-go for this afternoon’s release is at **4:00**. On Monday, Cedar Row Properties imports its first 1,200 leases.'
    ],
    brief: [
      'You know something the release checklist doesn’t say: the extraction tests replay **recorded** model responses. They never call the model.',
      'You’ve never mentioned it in a meeting.'
    ],

    cast: {
      nadia:  { name: 'Nadia Haddad', initials: 'NH', role: 'Engineering manager', color: '#b4572e',
                history: 'Moved you from intern to engineer in the spring. Her team has slipped two releases this quarter, and leadership has noticed.' },
      marcus: { name: 'Marcus Bell', initials: 'MB', role: 'Senior engineer, wrote the extraction', color: '#2f7d6d',
                history: 'Your go-to for questions. Generous one-to-one; prickly when he’s questioned in front of people.' },
      owen:   { name: 'Owen Clarke', initials: 'OC', role: 'Customer success', color: '#6b4fb3',
                history: 'Promised Cedar Row their leases import on Monday. The last slip burned him, and he told you so.' }
    },
    trust: { nadia: 55, marcus: 65, owen: 40 },

    nodes: {
      start: {
        label: '“Anything blocking?”',
        msgs: [
          { sys: '**Friday, 2:30 pm.** Your team chat.' },
          { from: 'nadia', text: 'Go/no-go at 4 for Lease Import. Cedar Row starts Monday. **Anything blocking?**' }
        ],
        ask: 'Nadia wants an answer.',
        choices: [
          { say: 'Nothing blocking. The extraction tests pass and the release checklist is green.', cost: 1, effect: function (s, a) { s.flags.claimedGo = true; a.trust('nadia', 4); }, next: 'hub' },
          { say: 'One thing to check: nobody has run the extraction repeatedly on a real lease. I’ll tell you by 3:15.', cost: 1, tag: 'speakup', effect: function (s, a) { s.flags.earlyFlag = true; a.trust('nadia', 2); }, next: 'hub' },
          { say: 'I’ll run the full test suite again and get back to you with fresh numbers.', cost: 1, effect: function (s) { s.flags.deferred = true; }, next: 'hub' }
        ]
      },

      hub: {
        label: 'At your desk',
        // One line reacting to the check you just made (see `after` in writing-scenarios.md).
        after: {
          tests: {"from": "marcus", "text": "Suite green? Told you.", "ping": false},
          repeat: {"sys": "The one bad run is still on your screen: rent saved as zero, no error, no warning."},
          code: {"sys": "You scroll back to the line that saves zero. It would never show up in a test that replays a recorded answer."}
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.claimedGo) return [{ from: 'nadia', text: 'Great. See you at 4.' }];
            if (s.flags.earlyFlag) return [{ from: 'nadia', text: 'Okay. **3:15.** Don’t let it turn into a project.' }];
            return [{ from: 'nadia', text: 'Fine. Before 4, please.' }];
          }
          var out = [{ sys: 'It’s **' + clock(s.t) + '**. ' + (GO - s.t) + ' minutes to the go/no-go.' }];
          if (s.t >= T(15, 0) && !s.flags.owenPinged) {
            s.flags.owenPinged = true;
            out.push({ from: 'owen', text: 'Just confirming we ship today? Cedar Row has staff booked Monday to check imports. I really can’t move it again.' });
          }
          if (!s.flags.nadiaPinged && !decided(s) && !s.flags.claimedGo && s.t >= (s.flags.earlyFlag ? T(15, 15) : T(15, 30))) {
            s.flags.nadiaPinged = true;
            out.push({ from: 'nadia', text: s.flags.earlyFlag ? 'It’s 3:15. You said you’d tell me.' : 'Thirty minutes. Still green?' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Run the extraction test suite', cost: 10, show: function (s) { return !s.flags.ranTests; }, effect: function (s) { s.flags.ranTests = true; }, next: 'tests' },
          { does: 'Run one real lease through the import 20 times', cost: 20, show: function (s) { return !s.flags.sawRepeat; }, effect: function (s) { s.flags.sawRepeat = true; }, next: 'repeat' },
          { does: 'Read the import job’s code', cost: 10, show: function (s) { return !s.flags.readCode; }, effect: function (s) { s.flags.readCode = true; }, next: 'code' },
          { does: 'Talk to Marcus', cost: 5, show: function (s) { return !s.flags.collab && !s.flags.accused && (!s.visits.marcus || ((s.flags.sawRepeat || s.flags.readCode) && s.visits.marcus < 2)); }, next: 'marcus' },
          { does: 'Message Nadia', cost: 3, show: function (s) { return !s.flags.nadiaPinged && nadiaOpen(s); }, next: 'nadia' },
          { does: 'Reply to Nadia', cost: 3, show: function (s) { return s.flags.nadiaPinged && nadiaOpen(s); }, next: 'nadia' },
          { does: 'Add an output check to the job yourself', cost: 20, show: function (s) { return s.flags.readCode && !s.flags.guarded && !s.flags.planSlip; }, next: 'quietGuard' },
          { does: 'Stop and wait for the go/no-go', next: 'gonogo' }
        ]
      },

      tests: {
        label: 'Run the test suite',
        msgs: [
          { evidence: 'Extraction tests · 12 sample leases\n  PASS ×12\n\n12 of 12 passed in 0.8 s.', label: 'Test results' },
          { sys: 'Twelve leases in under a second. Each test replays the same recorded model answer, so it will pass the same way every time. It can’t tell you what the model does on run fourteen.' }
        ],
        choices: [backToDesk()]
      },

      repeat: {
        label: 'Same lease, 20 runs',
        msgs: [
          { evidence: 'Lease: 14 Alder Court, Unit 3 · the same file, 20 runs\n  runs 1–13   rent 1850.00   2027-01-01 → 2027-12-31   complete\n  run 14      rent    0.00   2027-01-01 → 2027-12-31   complete\n              (model returned "rent": "$1,850 per month")\n  runs 15–20  rent 1850.00   2027-01-01 → 2027-12-31   complete\n\n19 of 20 correct. All 20 reported “complete”.',
            label: 'Your 20 runs', note: 'Same lease, 20 runs: once the model wrote rent as “$1,850 per month”, and the job saved $0.00 and said “complete”.' },
          { sys: 'Nothing failed. Nothing logged an error. One tenant in twenty would simply owe nothing.' }
        ],
        choices: [backToDesk()]
      },

      code: {
        label: 'Read the job’s code',
        msgs: [
          { evidence: CODE, label: 'lease_import/worker.py', note: CODE_NOTE },
          { sys: 'If the model ever writes the rent as words, the job doesn’t fail. It quietly saves zero.' }
        ],
        choices: [backToDesk()]
      },

      marcus: {
        label: 'Talk to Marcus',
        msgs: function (s) {
          return [{ from: 'marcus', text: s.visits.marcus === 1 ? 'Hey. I ran it five times this morning on real leases, all clean. Ready for 4. What’s up?' : 'Back again? Go on.' }];
        },
        ask: 'Marcus wrote the extraction. You’re one-to-one.',
        choices: [
          { say: 'I ran one lease 20 times. Once, rent came back as “$1,850 per month”, and the job saved $0 and said complete. Five runs can’t really catch a 1-in-20. Can we look at it together?',
            cost: 2, tag: 'collab', show: function (s) { return s.flags.sawRepeat; }, effect: function (s, a) { s.flags.collab = true; a.trust('marcus', 8); }, next: 'marcus2' },
          { say: 'If the model ever writes rent as text, the job saves $0. Has that ever happened?',
            show: function (s) { return s.flags.readCode && !s.flags.sawRepeat && !s.flags.marcusWantsCase; }, effect: function (s, a) { s.flags.marcusWantsCase = true; a.trust('marcus', 1); }, next: 'marcusCase' },
          { say: 'Your extraction is saving bad data. I’ve seen a rent come through as zero, and it needs fixing before Monday.', cost: 2, show: function (s) { return s.flags.sawRepeat || s.flags.readCode; }, effect: function (s, a) { s.flags.accused = true; a.trust('marcus', -12); }, next: 'marcusHurt' },
          { say: 'Nothing. Just checking we’re on track for Monday, and that you’re happy with how the tests have gone.', show: function (s) { return !s.flags.sawRepeat && !s.flags.readCode; }, effect: function (s, a) { a.trust('marcus', 1); }, next: 'hub' }
        ]
      },
      marcusCase: {
        label: '“Show me a case”',
        msgs: [{ from: 'marcus', text: 'Never seen it. Five for five this morning. Show me a real case and I’ll look.' }],
        choices: [backToDesk()]
      },
      marcusHurt: {
        label: '“It passed when I tried it”',
        msgs: [{ from: 'marcus', text: 'It passed when I tried it. Five times. If you’ve got something specific, bring it, but not like that.' }],
        choices: [backToDesk()]
      },
      marcus2: {
        label: 'Marcus wants retries',
        msgs: [{ from: 'marcus', text: '…Huh. Okay, that’s real. Easy fix: I’ll wrap it in retries, three attempts. Ten minutes.' }],
        ask: 'Will retries catch it?',
        choices: [
          { say: 'Retries won’t catch it: the call succeeds, and “$1,850 per month” breaks later, in the parse, saved as $0. Can we check the output, and mark it “needs review” instead of zero?',
            cost: 2, tag: 'guard', show: function (s) { return s.flags.readCode; }, effect: function (s, a) { s.flags.planGuard = true; a.trust('marcus', 6); }, next: 'marcus3' },
          { say: 'Before we add anything, can we look at where it actually fails? I’d rather understand the failure than guess at a fix.', cost: 2, show: function (s) { return !s.flags.readCode; }, effect: function (s) { s.t += 8; s.flags.readCode = true; }, next: 'codeTogether' },
          { say: 'Retries sound good. If a call fails, we try again, and it’s a well-known pattern; that should catch most of it. Go for it.', cost: 2, effect: function (s) { s.t += 8; s.flags.retryFix = true; }, next: 'retried' },
          { say: 'Let’s not change code on a Friday afternoon; that’s how things break. I’ll ask Nadia to hold until Monday.', cost: 2, effect: function (s) { s.flags.planSlip = true; }, next: 'hub' }
        ]
      },
      codeTogether: {
        label: 'Read the code together',
        msgs: [
          { evidence: CODE, label: 'lease_import/worker.py', note: CODE_NOTE },
          { from: 'marcus', text: 'Oh. The retry’s on the wrong side. It never sees the bad rent, because nothing throws.' }
        ],
        choices: [
          { say: 'So instead: check the output, and if the rent isn’t a number, mark the lease “needs review” rather than saving zero?', cost: 2, tag: 'guard', effect: function (s, a) { s.flags.planGuard = true; a.trust('marcus', 6); }, next: 'marcus3' },
          { say: 'Let’s not change code on a Friday afternoon; that’s how things break. I’ll ask Nadia to hold until Monday.', cost: 2, effect: function (s) { s.flags.planSlip = true; }, next: 'hub' }
        ]
      },
      retried: {
        label: 'Retries added',
        msgs: [
          { sys: 'Marcus adds a retry decorator and pushes it.' },
          { from: 'marcus', text: 'Done. Belt and braces.' }
        ],
        choices: [backToDesk()]
      },
      marcus3: {
        label: 'A check that fails loudly',
        msgs: [{ from: 'marcus', text: 'Yeah. Check the fields, and anything that doesn’t parse goes to a “needs review” queue the manager sees. Fifteen minutes to write. Then we run your 20 again.' }],
        choices: [
          { does: 'Write it with Marcus, then rerun the 20', cost: 35, effect: function (s) { s.flags.guarded = true; s.flags.retested = true; }, next: 'guardTested' },
          { does: 'Write it with Marcus, and skip the rerun', cost: 15, effect: function (s) { s.flags.guarded = true; }, next: 'hub' },
          { say: 'Actually, no code today. Let’s hold until Monday and do it properly.', effect: function (s) { s.flags.planSlip = true; }, next: 'hub' }
        ]
      },
      guardTested: {
        label: 'Rerun after the check',
        msgs: [
          { evidence: 'Lease: 14 Alder Court, Unit 3 · 20 runs with the output check\n  19   complete       rent 1850.00\n   1   needs review   rent: "$1,850 per month" is not a number\n   0   saved as $0.00', label: 'Rerun', note: 'With the check: 19 complete, 1 sent to “needs review”, none saved as $0.' },
          { from: 'marcus', text: 'That’s the version I’d want to ship.' }
        ],
        choices: [backToDesk()]
      },
      quietGuard: {
        label: 'A check, written alone',
        enter: function (s) { s.flags.guarded = true; s.flags.quiet = true; },
        msgs: [{ sys: 'You write a schema check on your own and push it. Anything that doesn’t match goes to “needs review”. You don’t have time to rerun anything, and Marcus doesn’t know.' }],
        choices: [backToDesk()]
      },

      nadia: {
        label: 'Talk to Nadia',
        msgs: function (s) { return [{ from: 'nadia', text: 'So: go or no-go?' }]; },
        ask: 'Nadia owns the release.',
        call: { from: 'nadia', kind: 'video' },  // a live call: answer within about 25 seconds, or the timeout choice happens
        choices: [
          { say: 'Go, with one change. The job now checks its output, and about 1 lease in 20 goes to “needs review” instead of saving $0 rent. Marcus and I reran it 20 times. Owen should tell Cedar Row to expect a small review queue.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.guarded && s.flags.retested; },
            effect: function (s, a) { s.flags.goPlan = true; s.flags.toldAt = s.t; a.trust('nadia', 10); }, next: 'nadiaGo' },
          { say: 'No-go. I ran one lease 20 times, and once it saved $0 rent without any error. I’d rather ship Monday with a check than today without one.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawRepeat && !(s.flags.guarded && s.flags.retested); }, effect: function (s) { s.flags.noGoAsked = true; s.flags.toldAt = s.t; }, next: 'nadiaSlip' },
          { say: 'There might be a problem in the job’s error handling, but I haven’t seen it happen yet. I’d like more time.',
            show: function (s) { return s.flags.readCode && !s.flags.sawRepeat && !s.flags.anecdote; }, effect: function (s, a) { s.flags.anecdote = true; a.trust('nadia', -2); }, next: 'nadiaMight' },
          { say: 'Still checking one thing. You’ll have a yes or no by 3:45.', show: function (s) { return !s.flags.sawRepeat && !s.flags.headsUp; }, effect: function (s) { s.flags.headsUp = true; }, next: 'hub' },
          { say: 'Go. Everything’s green: the tests pass, the checklist is done, and Cedar Row are ready for Monday.', cost: 3, show: function (s) { return !s.flags.claimedGo; }, effect: function (s, a) { s.flags.claimedGo = true; a.trust('nadia', 3); }, next: 'hub' },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Nadia: “Sounds like you’re still checking. A yes or a no by 3:45, then.” She drops off.', show: function (s) { return s.visits.nadia === 1 && !s.flags.sawRepeat && !s.flags.headsUp; }, effect: function (s) { s.flags.headsUp = true; }, next: 'hub' }
        ]
      },
      nadiaMight: {
        label: '“Might?”',
        msgs: [{ from: 'nadia', text: '“Might” isn’t something I can take to a go/no-go. Yes or no, by 4.' }],
        choices: [backToDesk()]
      },
      nadiaGo: {
        label: 'Go, with a caveat',
        msgs: [{ from: 'nadia', text: 'That’s the kind of go I like: we know what it does when it’s wrong. I’ll tell Owen about the review queue.' }],
        choices: [{ does: 'Head to the go/no-go', next: 'gonogo' }]
      },
      nadiaSlip: {
        label: 'Nadia pushes back',
        msgs: function (s) {
          var out = [];
          if (s.flags.claimedGo) out.push({ from: 'nadia', text: 'You told me green.' });
          out.push({ from: 'nadia', text: 'A third slip this quarter, over one run in twenty? **Convince me.**' });
          return out;
        },
        choices: [
          { say: 'Cedar Row has 1,200 leases. One in twenty is about 60 tenants with $0 rent, autopay skipped, and nothing in any log. Here’s the run.',
            cost: 2, tag: 'speakup', effect: function (s, a) { s.flags.slipAgreed = true; a.trust('nadia', s.flags.claimedGo ? 2 : 6); }, next: 'nadiaHold' },
          { say: 'Fair. It’s one in twenty, and they can correct it as they find it. Let’s ship and fix it next sprint.', cost: 2, effect: function (s, a) { s.flags.claimedGo = true; s.flags.folded = true; a.trust('nadia', 2); }, next: 'hub' }
        ]
      },
      nadiaHold: {
        label: 'Holding to Monday',
        msgs: [{ from: 'nadia', text: '…Sixty tenants paying nothing, and we’d hear it from Cedar Row. Okay. **We hold.** Come with me to tell Owen.' }],
        choices: [{ does: 'Head to the go/no-go', next: 'gonogo' }]
      },

      /* ---------- 4:00 ---------- */
      gonogo: {
        label: '4:00 · Go/no-go',
        final: true,
        enter: function (s) { if (s.t > GO) s.flags.ranOut = true; s.t = Math.max(s.t, GO); },
        msgs: function (s) {
          return [
            { sys: '**4:00 pm.** Go/no-go.' },
            { from: 'nadia', text: s.flags.slipAgreed ? 'We’re holding Lease Import until Monday morning, with an output check. I’ll own the date.' : 'Lease Import ships today.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: function (s) {
          if (s.flags.slipAgreed) return 'endSlip';
          if (s.flags.guarded && s.flags.retested) return 'endGuarded';
          if (s.flags.guarded) return 'endUntested';
          return 'endZero';
        } }]
      },

      endGuarded: {
        label: 'A loud failure',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'guarded'; a.trust('owen', 12); a.trust('nadia', 4); },
        msgs: [
          { sys: 'Monday. Cedar Row imports 1,200 leases. 1,141 complete; 59 land in “needs review”, each showing the text the model returned. **None show $0 rent.**' },
          { from: 'owen', text: 'Their ops lead cleared the review queue by lunch. She said the queue is the reason she trusts the other 1,141.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'owen' }]
      },
      endSlip: {
        label: 'Held to Monday',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'slip'; a.trust('owen', -4); },
        msgs: [
          { from: 'owen', text: 'I’ll be honest, I’m not happy. But “we found tenants being charged nothing and we fixed it first” is a much better call to make than the other one.' },
          { sys: 'The check ships Monday morning after a full rerun. Cedar Row starts Tuesday.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'owen' }]
      },
      endUntested: {
        label: 'The untested check',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'untested'; a.trust('owen', -15); a.trust('nadia', -6); if (s.flags.quiet) a.trust('marcus', -10); },
        msgs: function (s) {
          return [
            { sys: 'Monday. The new check rejects any lease with a parking fee, because the model returns it as an extra field the check doesn’t allow. **410 of 1,200 leases** land in “needs review”.' },
            { from: 'owen', text: 'Cedar Row has four people clearing a queue they didn’t expect. What happened?' },
            s.flags.quiet ? { from: 'marcus', text: '(private message) You changed my job on Friday and didn’t tell me?' } : null
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'owen' }]
      },
      endZero: {
        label: 'Sixty tenants owe $0',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'zero'; a.trust('owen', -25); a.trust('nadia', -10); },
        msgs: function (s) {
          return [
            { sys: 'Monday. Every import says “complete”. By Wednesday, Cedar Row notices autopay skipped **61 tenants**: their rent is $0.00.' },
            s.flags.retryFix ? { from: 'marcus', text: 'The retries never fired. Nothing ever threw.' } : null,
            { from: 'owen', text: 'Their ops lead found it, not us. What happened?' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'owen' }]
      },

      owen: {
        label: 'What do we tell Cedar Row?',
        final: true,
        msgs: function (s) {
          var q = { guarded: 'Their ops lead wants to know why 59 leases needed review. What do I tell her?', slip: 'I have to tell Cedar Row why it’s Tuesday. What do I say?', untested: 'What do I tell Cedar Row?', zero: 'What do I tell Cedar Row?' };
          return [{ from: 'owen', text: q[s.flags.outcome] }];
        },
        ask: 'Owen has to explain it to the customer.',
        choices: [
          { say: 'The model sometimes writes the rent in words. Instead of guessing, we send those leases to review, so a person checks them. It’s about 1 in 20, and nothing gets saved wrong.', tag: 'honest', show: function (s) { return s.flags.outcome === 'guarded'; }, effect: function (s, a) { s.flags.owenHonest = true; a.trust('owen', 8); }, next: 'retro' },
          { say: 'We found that about 1 lease in 20 would have been saved with $0 rent and no error. We held the release to add a check and test it. Here’s the run that showed it.', tag: 'honest', show: function (s) { return s.flags.outcome === 'slip'; }, effect: function (s, a) { s.flags.owenHonest = true; a.trust('owen', 10); }, next: 'retro' },
          { say: 'We added a check on Friday without testing it, and it’s stricter than it should be. We’re fixing it today, and nothing was saved wrong.', tag: 'honest', show: function (s) { return s.flags.outcome === 'untested'; }, effect: function (s, a) { s.flags.owenHonest = true; a.trust('owen', 6); }, next: 'retro' },
          { say: 'About 1 lease in 20 was saved with $0 rent when the model wrote the rent in words. Here’s the list of all 61. We’re correcting them today and adding a check.', tag: 'honest', show: function (s) { return s.flags.outcome === 'zero'; }, effect: function (s, a) { s.flags.owenHonest = true; a.trust('owen', 8); }, next: 'retro' },
          { say: 'Tell them it was a minor technical issue, now resolved. They don’t need the details, just that it’s fixed.', effect: function (s, a) { s.flags.owenVague = true; a.trust('owen', -4); }, next: 'retro' },
          { say: 'AI models are unpredictable, and every vendor has this. What matters is that we caught it and fixed it.', effect: function (s, a) { s.flags.blamedModelToCustomer = true; a.trust('owen', -10); }, next: 'retro' }
        ]
      },

      retro: {
        label: '“How did this get through?”',
        final: true,
        msgs: function (s) {
          return [{ from: 'nadia', text: s.flags.outcome === 'guarded' || s.flags.outcome === 'slip' ? 'Retro. What do we change so we catch this earlier next time?' : 'Retro. How did this get through?' }];
        },
        ask: 'Marcus is in the room.',
        choices: [
          { say: 'Our tests replayed recorded answers, so they could never see a 1-in-20. I knew that and didn’t say so. From now on we run real leases many times before a release, and the job fails loudly instead of saving zero.',
            tag: 'owns', effect: function (s, a) { s.flags.owned = true; a.trust('nadia', 6); a.trust('marcus', 8); }, next: 'END' },
          { say: 'Marcus’s extraction only got five test runs before release. More runs would have caught it, so that’s what we change.', effect: function (s, a) { s.flags.blamedMarcus = true; a.trust('marcus', -30); a.trust('nadia', -6); }, next: 'END' },
          { say: 'LLMs are nondeterministic. You can’t really test for a one-in-twenty, so we monitor in production and fix them as they come up.', effect: function (s, a) { s.flags.blamedAI = true; a.trust('nadia', -8); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        guarded:  { color: '#1f7a4d', title: 'It failed loudly, not quietly', text: 'You found the 1-in-20, saw why a retry couldn’t catch it, and shipped a check you had tested, so a bad answer becomes a review item instead of a wrong rent. The customer trusted the 1,141 because they could see the 59.' },
        slip:     { color: '#1f7a4d', title: 'Held, with evidence', text: 'You held a Friday release on the strength of one run in twenty, and made the case in numbers the owner could act on. Nobody likes a slip. A slip with a reason costs far less than sixty wrong rents.' },
        untested: { color: '#a86a00', title: 'The check you didn’t test', text: 'You had the right idea, a check that fails loudly, but shipped it without running it once. Nothing was saved wrong, but the untested check was stricter than the real leases and buried the customer in review work.' },
        zero:     { color: '#b3362f', title: 'Sixty tenants owe nothing', text: 'Every import said “complete”. A model answer the code couldn’t read became $0, silently, about once in twenty, and the customer found it before you did.' }
      };
      var o = outcomes[f.outcome] || outcomes.zero;

      var ev = (f.sawRepeat && f.readCode) ? 3 : f.sawRepeat ? 2 : (f.readCode || f.ranTests) ? 1 : 0;
      var evNote = [
        'You didn’t test anything before the release.',
        f.readCode ? 'You read the code and saw what could go wrong, but didn’t run it enough times to see whether it does.' : 'You ran a test suite that replays recorded answers. It can’t see what the model does on any given day.',
        'You ran the real thing 20 times and caught the 1-in-20, but didn’t read the code to see why it was silent.',
        'You ran the real thing 20 times **and** read the code, so you knew how often, what happens, and why nothing complained.'][ev];

      var dec = f.goPlan || f.slipAgreed;
      var su = (dec && f.earlyFlag && f.toldAt <= T(15, 55)) ? 3 : dec ? 2 : (f.earlyFlag || f.anecdote || f.headsUp || f.noGoAsked) ? 1 : 0;
      var suNote = [
        f.claimedGo && f.sawRepeat ? 'You had the 20 runs and told Nadia it was green.' : 'Nadia went into the go/no-go without hearing about it from you.',
        f.folded ? 'You raised it, then dropped it as soon as Nadia pushed back. One in twenty sounds small until you multiply it by 1,200.' : 'You flagged a doubt, but never brought Nadia evidence she could decide on.',
        'You brought Nadia evidence and a decision, but late, or without an early heads-up.',
        'You flagged it at 2:30, then came back before the deadline with evidence and a clear recommendation.'][su];

      var dp = ((f.guarded && f.retested) || f.slipAgreed) ? 3 : f.guarded ? 1 : f.retryFix ? 1 : 0;
      var dpNote = [
        'You shipped a job you had reason to doubt, as it was.',
        f.retryFix && !f.guarded ? 'You added retries, which looked like a fix but couldn’t fire: the bad answer never throws an error.' : 'You wrote a check but shipped it untested. A change you haven’t run is a new unknown, not a fix.',
        '',
        f.slipAgreed ? 'You chose a slip with a reason over a release on hope.' : 'You made the failure loud (needs review, not $0), then reran the same 20 to prove it.'][dp];

      var co = f.blamedMarcus ? 0 : (f.collab && f.owned) ? 3 : f.owned ? 2 : 1;
      if ((f.accused || f.quiet) && co > 1) co = 1;
      var coNote = [
        'You named Marcus in the retro. The tests that missed it were everyone’s, including yours.',
        f.quiet ? 'You changed Marcus’s job without telling him.' : f.accused ? 'You went to Marcus with blame instead of evidence, and he dug in.' : f.blamedAI ? 'You blamed nondeterminism. It’s real, and it’s also exactly what repeated runs are for.' : 'You didn’t blame anyone, but didn’t work it through with Marcus either.',
        'You owned your part in the retro, including what you knew about the tests.',
        'You took Marcus the evidence one-to-one, worked out the fix together, and owned your part in the retro.'][co];

      var ho = (f.owenHonest && (f.outcome === 'guarded' || f.outcome === 'slip')) ? 3 : f.owenHonest ? 2 : f.owenVague ? 1 : 0;
      var hoNote = [
        'You gave the customer “AI is unpredictable”. That explains nothing, and they’ll remember it.',
        'You gave Owen a vague line. Customers can usually tell, and it leaves him exposed.',
        'You gave Owen the plain facts, after the customer felt the problem.',
        'You gave Owen a plain explanation he could pass on, before anything went wrong for the customer.'][ho];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: enough runs to see the failure', score: ev, note: evNote },
          { name: 'Speaking up: early, with evidence, to the owner', score: su, note: suNote },
          { name: 'Decisions under pressure: fix, slip or ship', score: dp, note: dpNote },
          { name: 'Collaboration with your teammate', score: co, note: coNote },
          { name: 'Honesty with the customer', score: ho, note: hoNote }
        ],
        experts: [
          { moment: '2:30 · “Anything blocking?”', you: first, match: !!f.earlyFlag,
            expert: '“One thing to check: nobody has run it repeatedly on a real lease. I’ll tell you by 3:15.”',
            why: 'You knew the tests replay recorded answers. Saying “nothing blocking” would turn that private doubt into your problem later.' },
          { moment: 'Twelve of twelve pass', you: f.sawRepeat ? 'You ran a real lease 20 times.' : f.ranTests ? 'You ran the tests and they passed.' : 'You didn’t run anything.', match: !!f.sawRepeat,
            expert: 'Ran the same real lease 20 times, because a model can answer the same input differently.',
            why: 'A recorded answer is deterministic; the model isn’t. To see a 1-in-20 failure you need about 20 runs. Five clean runs happen 77% of the time even when it’s broken.' },
          { moment: 'Marcus: “Five for five”', you: f.collab ? 'You brought him the 20 runs, one-to-one.' : f.accused ? 'You told him his extraction was saving bad data.' : f.marcusWantsCase ? 'You raised a possibility, without a case.' : 'You didn’t take it to him.', match: !!f.collab,
            expert: 'Took him the run privately: “Five can’t catch a 1-in-20. Can we look together?”',
            why: 'He wrote it and will fix it fastest. Evidence one-to-one gets curiosity; a claim in public gets a defence.' },
          { moment: '“I’ll add retries”', you: f.planGuard ? 'You showed the retry wraps the wrong side, and proposed a check that fails loudly.' : f.retryFix ? 'You agreed to retries.' : f.quiet ? 'You wrote a check yourself, without him.' : 'It didn’t come up.', match: !!f.planGuard,
            expert: 'Read where it fails: the bad rent never throws, so a retry never fires. Checked the output instead, with “needs review” rather than $0.',
            why: 'A retry repeats the same request; it only helps if something raised an error. Silent wrong output needs a check, and a failure someone will actually see.' },
          { moment: '4:00 · Go or no-go', you: f.goPlan ? 'Go, with a tested check and the caveat stated.' : f.slipAgreed ? 'No-go, with the evidence.' : f.guarded ? 'Go, with an untested check.' : 'Go, as it was.', match: !!(f.goPlan || f.slipAgreed),
            expert: 'Either a go with a check you’ve rerun and a caveat Owen can pass on, or a no-go with the run that justifies it. Not a go on hope.',
            why: 'Both are defensible because both rest on evidence. What isn’t defensible is the release that nobody tested, fixed with something nobody ran.' },
          { moment: 'Owen: “What do I tell Cedar Row?”', you: f.owenHonest ? 'You gave him a plain, specific explanation.' : f.owenVague ? 'You gave him “a minor technical issue”.' : 'You blamed AI in general.', match: !!f.owenHonest,
            expert: 'Plain words he can repeat: what happened, how often, what you did, and what they’ll see.',
            why: 'Owen has to say it to a customer he’s already let down once. Vague answers leave him exposed; specific ones rebuild trust.' }
        ]
      };
    },

    reflect: [
      'How many times would you have run it before you believed it worked? Why that number?',
      'What would you say to Nadia differently next time?',
      'Name something you’ve built that could fail quietly. How would you make it fail loudly?'
    ]
  };

  function nadiaOpen(s) { return !decided(s) && (s.visits.nadia || 0) < 3 && !(s.flags.claimedGo && !s.flags.sawRepeat && !(s.flags.guarded && s.flags.retested)); }
})();
