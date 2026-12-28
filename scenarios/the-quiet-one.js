/* Scenario: The quiet one.
   First-time manager track, scenario 1.
   Making it safe to speak up: a junior engineer raised a data-loss bug at stand-up; the new team
   lead said "let's take that offline", never did, and marked the ticket low. Release is today.
   Skills: going back to what someone raised; reading the ticket and reproducing it; owning the
   brush-off; thanking and working with the person who raised it; shipping the safe part on time.
   All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['the-quiet-one'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(15, 37), MATE_AT = T(15, 15), PING = T(15, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'tariq' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'the-quiet-one',
    title: 'The quiet one',
    length: 'about 10 minutes',
    expert: 'manager',
    company: 'Copperline Software · Billing team',
    channel: 'billing-team',
    start: T(15, 0), deadline: CALL, deadlineLabel: 'Laura’s 3:37 call',
    first: 'start', late: 'decide',
    rewind: true,
    remember: true,
    case: { at: ['martin', 'decide'], pieces: [
      { flag: 'sawNotes', label: 'Tariq raised it at stand-up; you said “offline”' },
      { flag: 'sawTicket', label: 'His ticket: imports lose rows silently; you marked it low' },
      { flag: 'sawRun', label: 'Real sample: 41 of 1,200 customers dropped, no error' }
    ] },

    setting: [
      'Two months ago you were promoted to **team lead** of the six-person billing team at **Copperline Software** (fictional). You used to be one of the engineers.',
      'It’s **Thursday, 3:00 pm**. Today’s release includes a new **customer importer** that big clients have been waiting for. Laura, the VP of product, calls at **3:37** to confirm it goes out tonight.'
    ],
    brief: [
      'At last Tuesday’s stand-up, Tariq, your most junior engineer, said quietly that the importer **“might drop some rows”**. You were running late and said **“let’s take that offline.”** You never did. On Wednesday you marked his ticket **low priority** to clear the release board.'
    ],

    cast: {
      martin: { name: 'Martin Oduya', initials: 'MO', role: 'Engineering director (your manager)', color: '#b4572e',
                history: 'Promoted you. Wants the importer out; two clients are waiting on it.' },
      tariq:  { name: 'Tariq Bashir', initials: 'TB', role: 'Junior engineer (your report)', color: '#2f7d6d',
                history: 'Eight months in. Careful, quiet, and rarely speaks twice about anything.' },
      laura:  { name: 'Laura Bennett', initials: 'LB', role: 'VP of product (by video)', color: '#6b4fb3', hidden: true,
                history: 'Promised two big clients the importer this week.' }
    },
    trust: { martin: 55, tariq: 45 },

    objectives: {
      title: 'Management ideas this touched',
      note: 'General practice in leading a team, at the level of ideas.',
      items: [
        '**People stop raising what gets brushed off.** “Let’s take that offline” is fine if you come back. If you don’t, the person learns not to bother, and the quietest people stop first.',
        '**Go back to what was raised, before it’s urgent.** A short follow-up after a meeting costs minutes. A concern found again on release day costs much more.',
        '**Thank the person, in front of others.** Making it safe to speak up is mostly what happens after someone does.',
        '**Ship the safe part.** A release rarely has to be all or nothing; turning one feature off can keep the date and the data.'
      ]
    },

    nodes: {
      start: {
        label: '“Good to go tonight?”',
        msgs: [
          { sys: '**Thursday, 3:00 pm.** Your desk, the release board open.' },
          { from: 'martin', text: 'Laura calls at 3:37 to confirm tonight’s release. Two clients are waiting on the importer. **Anything I should know?**' }
        ],
        ask: 'Martin is waiting.',
        choices: [
          { say: 'Maybe. Tariq raised a possible data-loss bug last week, and I brushed it off and marked his ticket low. I want to look at it first.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('martin', -2); }, next: toHub },
          { say: 'Nothing. The board’s clear, the importer tests pass, and there are no high-priority tickets open. We’re good for tonight.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('martin', 3); }, next: toHub },
          { say: 'Just doing final checks: tests, release notes and the client configs. I’ll confirm before Laura calls.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          dash: { from: 'martin', text: 'All green. Lovely.', ping: false },
          notes: { sys: '“Let’s take that offline.” Your words.' },
          ticket: { sys: 'Low priority. You set it.' },
          run: { sys: 'Forty-one customers. Gone without a trace.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'martin', text: '…Okay. Look, and tell me before Laura calls.' }];
            if (s.flags.promised) return [{ from: 'martin', text: 'Great. I’ll tell Laura.' }];
            return [{ from: 'martin', text: 'Before 3:37.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'tariq', text: 'Okay. Sorry.' } : { from: 'tariq', text: 'I… don’t really know Martin. I’ll try.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until Laura calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'martin', text: 'Seven minutes. **We’re shipping, right?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Check the release dashboard', cost: 3, show: function (s) { return !s.flags.sawDash; }, effect: function (s) { s.flags.sawDash = true; }, next: 'dash' },
          { does: 'Read last Tuesday’s stand-up notes', cost: 4, show: function (s) { return !s.flags.sawNotes; }, effect: function (s) { s.flags.sawNotes = true; }, next: 'notes' },
          { does: 'Open Tariq’s ticket', cost: 4, show: function (s) { return !s.flags.sawTicket; }, effect: function (s) { s.flags.sawTicket = true; }, next: 'ticket' },
          { does: 'Run the importer on a real client sample', cost: 5, show: function (s) { return !s.flags.sawRun; }, effect: function (s) { s.flags.sawRun = true; }, next: 'run' },
          { does: 'Turn the new importer off for tonight’s release', cost: 3, show: function (s) { return s.flags.sawTicket && s.flags.sawRun && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Tariq', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'tariq' },
          { does: 'Talk to Martin', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'martin' },
          { does: 'Wait for Laura’s call', next: 'decide' }
        ]
      },

      dash: {
        label: 'Release dashboard',
        msgs: [
          { evidence: 'Release 4.12 · tonight\n  automated tests     1,284 passed, 0 failed\n  code review         all approved\n  open tickets        0 high, 0 medium, 1 low',
            label: 'Dashboard' },
          { sys: 'Everything green. The one low ticket is the one you lowered.' }
        ],
        choices: [back()]
      },
      notes: {
        label: 'Stand-up notes',
        msgs: [
          { evidence: 'Stand-up · last Tuesday (shared notes)\n  Tariq: importer might drop some rows? seeing odd counts\n         with names that have accents\n  You:   let’s take that offline\n  (no follow-up recorded)',
            label: 'Stand-up', note: 'Last Tuesday Tariq said the importer might drop rows with accented names. You said “let’s take that offline”, and there was no follow-up.' },
          { sys: 'He raised it once, quietly. He didn’t raise it again.' }
        ],
        choices: [back()]
      },
      ticket: {
        label: 'Tariq’s ticket',
        msgs: [
          { evidence: 'Ticket BIL-882 · opened by Tariq Bashir, last Tuesday\n  “Importer silently skips rows when a name has an accent\n   or apostrophe (e.g. Zoë, O’Neill). No error shown.\n   About 3% of rows in my test file.”\n  priority: low   (changed from high by you, Wednesday)',
            label: 'Ticket', note: 'Tariq’s ticket says the importer silently skips rows with accents or apostrophes in names, about 3% in his test, with no error. You changed it from high to low on Wednesday.' },
          { sys: 'He did the work. You moved it out of the way.' }
        ],
        choices: [back()]
      },
      run: {
        label: 'A real sample',
        msgs: [
          { evidence: 'Importer · test run on a client sample (1,200 customers)\n  imported   1,159\n  skipped       41   (no error, no warning, not in any log)\n  e.g. Zoë Brennan, Seán O’Hara, José Núñez',
            label: 'Test run', note: 'On a real client sample of 1,200 customers, the importer silently left out 41, all with accents or apostrophes in their names. Nothing warns the client.' },
          { sys: 'A client would bill 1,159 people and never know about the other 41.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'Importer off',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You switch the new importer **off** for tonight. The rest of release 4.12 ships as planned; clients keep the old import for one more week. You put the ticket back to **high**, with Tariq’s name on the fix.' }],
        choices: [back()]
      },

      tariq: {
        label: 'Tariq, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'tariq', text: 'Hi. Is something wrong?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. A message from Tariq.' },
               { from: 'tariq', text: 'Sorry to bother you before the release. **I ran the importer again and it still drops the rows with accents.** I know it’s low priority. Should I just leave it?' }];
        },
        ask: 'Tariq has asked twice now.',
        choices: [
          { say: 'No, please don’t leave it, and thank you for coming back to it. I said “offline” and never followed up, and I lowered your ticket; that was my mistake. Can you show me the run, and help me switch the importer off for tonight?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('tariq', 10); }, next: 'tariqReport' },
          { say: 'Could you raise it with Martin? You found it and you know the code, so he’ll take it more seriously from you.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('tariq', -3); }, next: 'hub' },
          { say: 'It’s low priority on the board. Let’s get tonight’s release out, then look at it properly first thing.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('tariq', -8); }, next: 'hub' }
        ]
      },
      tariqReport: {
        label: 'Tariq’s run',
        msgs: [
          { from: 'tariq', text: '**It’s the name-cleaning step: it throws away anything it can’t match, and doesn’t log it.** The switch is already there; the old importer still works. I can have a fix by Monday. …Thanks for asking. I wasn’t going to bring it up again.' },
          { sys: 'The person who found it knows the cause, the fix and the safe switch.' }
        ],
        choices: [back()]
      },

      martin: {
        label: 'Talk to Martin',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'martin', text: s.flags.pinged ? 'Well? Shipping?' : 'What have you got?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Tariq joins, screen shared.' });
          return out;
        },
        ask: 'Martin promoted you.',
        choices: [
          { say: 'We ship tonight without the importer. It silently drops names with accents: 41 of 1,200 in a real sample. Tariq raised it last week; I brushed it off and marked it low. It’s switched off; his fix ships next week.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawNotes && s.flags.sawTicket && s.flags.sawRun && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('martin', s.flags.mateWith ? 6 : 3); }, next: 'martinYes' },
          { say: 'There might be an issue with the importer that Tariq raised. I’d like a little time to look before Laura calls.', cost: 3,
            show: function (s) { return s.flags.sawNotes || s.flags.sawTicket || s.flags.sawRun; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'All green. The tests pass, the board’s clear, and nothing high-priority is open. We’re fine for tonight.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      martinYes: {
        label: 'Martin, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'tariq', text: 'Fix by Monday. The old importer’s safe till then.' } : { sys: 'Martin reads the ticket history: high, then low, then your name.' },
            { from: 'martin', text: 'Forty-one customers a client would never bill. …Good catch, both of you. **Tell Laura at 3:37.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '3:37 · Laura calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**3:37 pm.** Laura, on video.' },
          { from: 'laura', text: 'Hi! **Release tonight, importer included? I’m telling both clients.**' }
        ],
        ask: 'Laura is waiting.',
        call: { from: 'laura', kind: 'video', seconds: 35 },
        choices: [
          { say: 'Release tonight, importer next week. It silently drops accented names, 41 of 1,200. Tariq found it last week and I didn’t act soon enough. It’s off; nothing is lost, and his fix ships Monday.',
            tag: 'safe', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.safe = true; }, next: route },
          { say: 'Release tonight, but the importer’s coming next week instead. The rest is ready and tested.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.safe = true; s.flags.lateFix = true; }, next: route },
          { say: 'Could we hold the whole release a week? I’d rather ship everything together once it’s right.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawNotes || s.flags.sawTicket || s.flags.sawRun); },
            effect: function (s) { s.flags.held = true; }, next: route },
          { say: 'Yes, all of it, tonight. The tests pass, QA is happy, and two clients are waiting on the importer.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.shipped = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Martin answers Laura.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.safe = true; else s.flags.shipped = true; }, next: route }
        ]
      },

      endSafe: {
        label: 'Shipped, minus one',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'safe'; if (s.flags.mateWith) a.trust('tariq', 4); },
        msgs: function (s) {
          return [
            { sys: 'Release 4.12 goes out on time without the importer. Tariq’s fix ships Monday, with a warning for any row it can’t read. Both clients import cleanly the week after.' },
            { from: 'martin', text: (s.flags.mateWith ? 'Tariq spoke up twice in Monday’s stand-up. ' : '') + 'Thank him in the team channel. People notice who gets thanked.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endHeld: {
        label: 'Nothing ships',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'held'; a.trust('martin', -3); },
        msgs: [
          { sys: 'The whole release is held a week. Nothing is lost, but six other fixes that clients needed wait too, and Laura has to call both clients with no explanation to give.' },
          { sys: 'The importer had an off switch. Everything else was ready.' },
          { from: 'tariq', text: 'I could have shown you the switch.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endShipped: {
        label: 'Forty-one missing',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'shipped'; a.trust('tariq', -8); a.trust('martin', -6); },
        msgs: [
          { sys: 'The importer ships. Both clients import thousands of customers; about 3% vanish without a warning. A client discovers it a month later, when unbilled customers start calling.' },
          { sys: 'The incident review finds Tariq’s ticket, the stand-up note, and who lowered the priority. Tariq doesn’t say much at stand-up after that.' },
          { from: 'tariq', text: 'I asked if I should leave it.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Team retro',
        final: true,
        msgs: [
          { sys: '**A month later.** Martin asks how your team will catch the next one earlier.' },
          { from: 'martin', text: '**What do we change?**' }
        ],
        ask: 'Martin is writing it down.',
        choices: [
          { say: '“Offline” gets an owner and a time, and I follow up that day. Nobody lowers a ticket without asking its raiser, me included. We thank the quiet ones in the open. Risky features ship behind a switch.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('martin', 4); a.trust('tariq', 4); }, next: 'END' },
          { say: 'A bug-bash before every release. The whole team spends an afternoon trying to break it, so we find these first.', effect: function (s) { s.flags.bashRule = true; }, next: 'END' },
          { say: 'No new features in big releases. Fewer moving parts means fewer surprises on release night, and calmer launches.', effect: function (s) { s.flags.freezeRule = true; }, next: 'END' },
          { say: 'People should push harder if it matters. If someone thinks it’s serious, they need to say so loudly and keep saying it.', effect: function (s, a) { s.flags.pushRule = true; a.trust('tariq', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        safe: { color: '#1f7a4d', title: f.froze ? 'Shipped minus one, with Martin answering' : f.lateFix ? 'Shipped minus one, explained late' : 'Shipped, minus one', text: 'You went back to what Tariq raised, proved it, owned the brush-off, and shipped the release on time without the part that would lose data.' },
        held: { color: '#a86a00', title: 'Nothing ships', text: 'No data was lost, but everything else waited for a feature that had an off switch.' },
        shipped: { color: '#b3362f', title: 'Forty-one missing', text: 'A bug a junior raised twice reached clients, and he learned not to raise the next one.' }
      };
      var o = outcomes[f.outcome] || outcomes.shipped;

      var ev = (f.sawNotes ? 1 : 0) + (f.sawTicket ? 1 : 0) + (f.sawRun ? 1 : 0);
      if (!ev && f.sawDash) ev = 1;
      var evNote = [
        'You didn’t look at what Tariq raised.',
        f.sawDash && !f.sawNotes && !f.sawTicket && !f.sawRun ? 'You checked the dashboard. It was green because you’d lowered the ticket.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawNotes ? 'the stand-up note' : '', f.sawTicket ? 'his ticket' : '', f.sawRun ? 'the real run' : ''].filter(Boolean).join(' and ') + '.',
        'What he said, what he wrote, and what a real client sample showed.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Martin the board was clear.' : 'Martin never heard what you found.',
        f.ownedEarly && !told ? 'You owned the brush-off at 3:00, but never brought back what you found.' : 'You raised a worry, without what Martin needed.',
        'You gave Martin the evidence, but not that you’d brushed it off.',
        'You gave Martin the evidence and a safe release, and owned the brush-off.'][su];

      var dp = f.outcome === 'safe' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'held' ? 1 : 0;
      var dpNote = [
        'The importer shipped with the bug.',
        'You held everything, including what was ready.',
        f.froze ? 'The plan was right, but you hesitated and Martin answered.' : 'You held the importer, without Laura knowing why.',
        'The release on time, the risky part switched off, and the reason given.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Tariq asked if he should leave it. You said yes, in effect.' : 'You never went back to Tariq.',
        'You asked a junior engineer to take it to your manager himself.',
        '',
        'You thanked Tariq, owned the brush-off, and fixed it with him.'][co];

      var tb = f.rules ? 3 : f.bashRule ? 2 : f.freezeRule ? 1 : 0;
      if (f.shipped) tb = Math.min(tb, 1);
      var tbNote = [
        '“Push harder” puts it on the quietest person. Making it safe is the manager’s job.',
        f.shipped ? 'Today a junior’s warning reached clients as a bug. Whatever the rule says, that happened.' : 'Freezing features avoids the risk, not the reason it was missed.',
        'A bug-bash finds bugs, but not the ones people have already raised and been brushed off.',
        'Owners for “offline”, no silent downgrades, thanks in the open, and switches for risky features.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: notes, ticket, real run', score: ev, note: evNote },
          { name: 'Speaking up, and owning the brush-off', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Tariq', score: co, note: coNote },
          { name: 'Making it safe to speak up', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '3:00 · “Anything I should know?”', you: first, match: !!f.acked,
            expert: '“Maybe. Tariq raised a bug last week; I brushed it off and lowered his ticket.”',
            why: 'You knew one thing nobody else did: what you’d set aside. Saying it first is how it gets looked at in time.' },
          { moment: 'Dashboard or ticket?', you: f.sawTicket ? 'You opened his ticket.' : f.sawDash ? 'You checked the dashboard.' : 'Neither.', match: !!f.sawTicket,
            expert: 'Opened Tariq’s ticket: silent data loss, lowered by you.',
            why: 'A green board shows what people have decided matters. The ticket shows what they found.' },
          { moment: 'The safe part', you: f.fixed ? 'You switched the importer off.' : f.sawRun ? 'You saw the run, but changed nothing.' : 'You didn’t test it.', match: !!f.fixed,
            expert: 'Switched the new importer off and let the rest of the release ship.',
            why: 'Most releases aren’t all or nothing. Find the part that’s risky and turn it off.' },
          { moment: 'Tariq, asking again', you: f.mateWith ? 'Thank you; I dropped it; help me.' : f.mateAlone ? 'Take it to Martin yourself.' : f.mateDismissed ? '“It’s low priority.”' : 'You didn’t go back to him.', match: !!f.mateWith,
            expert: 'Thanked him for coming back, owned the brush-off, and fixed it with him.',
            why: 'What you say when someone raises something twice decides whether they raise a third.' },
          { moment: 'Telling Martin', you: f.mgrEvidence ? 'Evidence, a safe release, owned.' : f.mgrPartial ? 'A worry.' : f.mgrAllGood ? '“All green.”' : 'You didn’t talk to him.', match: !!f.mgrEvidence,
            expert: 'Gave Martin the run, the ticket and a release that still ships, and owned the brush-off.',
            why: 'A director with clients waiting can say yes to “ship, minus one”.' },
          { moment: '3:37 · “Importer included?”', you: f.safe ? (f.lateFix ? 'Next week, without why.' : f.froze ? 'You hesitated.' : 'Release yes, importer Monday, and why.') : f.held ? 'Hold it all.' : 'Yes, all of it.', match: !!(f.safe && !f.lateFix && !f.froze),
            expert: '“Release tonight, importer Monday. It drops customers silently; Tariq found it.”',
            why: 'The VP can tell clients something true, and Tariq’s name is on the catch.' }
        ]
      };
    },

    reflect: [
      'What did someone raise in your last meeting that you took “offline”? Did you go back?',
      'Who on your team is least likely to raise something twice?',
      'When did you last thank someone, in the open, for bringing you a problem?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.safe) return 'endSafe';
    return f.held ? 'endHeld' : 'endShipped';
  }
})();
