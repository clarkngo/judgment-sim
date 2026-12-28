/* Scenario: Only Marta knows the script.
   OT engineer track, scenario 3. Pairs with ScriptedOT module 03 (building automation: insider
   threat, cold start).
   No single point of knowledge: a restart that depends on one person's undocumented script and
   private account is a risk on the good nights too.
   Skills: checking what a dashboard's "restart complete" means door by door; reading a script
   before running it; owning the handover you didn't finish; using people on site as the check;
   getting knowledge out of someone's head without handing them the keys.
   Plant details are deliberately general and simplified; a practitioner review is still to come.
   No real incident, film or attack technique. All people and places are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['only-marta-knows'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(21, 47), CILLA_AT = T(21, 25), PING = T(21, 40);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= CILLA_AT && !s.flags.cillaCame ? 'cilla' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'only-marta-knows',
    title: 'Only Marta knows the script',
    length: 'about 10 minutes',
    company: 'Harwell University · Estates control room',
    channel: 'estates-ops',
    start: T(21, 10), deadline: CALL, deadlineLabel: 'Marta’s 9:47 call',
    first: 'start', late: 'decide',
    theme: 'operator',
    continuity: { prev: 'panel-says-closed', prevTitle: 'The panel says closed',
      who: { key: 'jo', home: 'panel-says-closed', name: 'Jo Achterberg', initials: 'JA', color: '#2f7d6d', role: 'Field operator at Saltmarsh Point' },
      cold: { below: 40, text: "You think about messaging Jo to say you’ve moved to a university. You don’t." },
      lines: {
        good: "Heard you’re running a campus now. You sent me to listen to the pipe when the screen said closed. Doors are the same: check them at the door.",
        mixed: "Heard you’re running a campus now. One thing from the valve night: “complete” on a screen means the computer finished, not that the job did.",
        poor: "Heard you’re running a campus now. I hope someone there walks the halls before they trust the dashboard."
      } },
    rewind: true,
    remember: true,
    case: { at: ['wendell', 'decide'], pieces: [
      { flag: 'sawDoors', label: '212 of 430 hall doors still unlocked' },
      { flag: 'sawScript', label: 'The restart runs on Marta’s private admin account' },
      { flag: 'sawNotes', label: 'Your handover notes stop at step 4 of 9' }
    ] },

    setting: [
      'You’re a junior building systems engineer at **Harwell University** (fictional). Estates runs the campus’s building management and door access systems: heating, lighting, and the electronic locks on thirty halls of residence.',
      'It’s **Sunday, 9:10 pm**. A substation fault cut power to half the campus for forty minutes. Power is back, and **three thousand students move into halls at 8 am tomorrow**. Doors in an unpowered building fail **unlocked** so nobody is trapped. They should relock when the system restarts.'
    ],
    brief: [
      '**Marta Lindgren**, the contractor who built the door system, left on Friday. You were asked to shadow her and write up the restart procedure before she went. You got through **four of nine steps**, and told your manager it was “basically done”.'
    ],

    cast: {
      wendell: { name: 'Wendell Osei', initials: 'WO', role: 'Estates operations manager', color: '#b4572e',
                 history: 'Practical and stretched thin. Thinks of Marta as the person who “just fixes it”.' },
      cilla:   { name: 'Cilla Huang', initials: 'CH', role: 'Campus security night supervisor', color: '#2f7d6d',
                 history: 'Runs eight patrol officers. Knows every hall door by its squeak, and has opinions about the door system.' },
      marta:   { name: 'Marta Lindgren', initials: 'ML', role: 'Former contractor (by video)', color: '#6b4fb3', hidden: true,
                 history: 'Built the door system over four years. Helpful, quick, and gone as of Friday.' }
    },
    trust: { wendell: 55, cilla: 45 },

    objectives: {
      title: 'Safety and security ideas this touched',
      note: 'Principles from industrial safety and OT security practice, including NIST SP 800-82 and ISA/IEC 62443, at the level of ideas rather than clauses. Building details here are simplified and fictional.',
      items: [
        '**No single point of knowledge:** every critical procedure, especially a restart after an outage, is written down and has been carried out by someone other than its author.',
        '**Account management:** no personal or hard-coded admin accounts in control systems; access for contractors ends when their contract does.',
        '**Insider risk is mostly ordinary:** a helpful former contractor with live access is a risk whatever their intentions, because the access outlives the oversight.',
        '**Verify the physical state:** “restart complete” on a dashboard is a claim about software. Whether a door is locked is checked at the door.'
      ]
    },
    further: {
      text: 'For the technical side of the same failure, how building systems fail on a cold start and how insider access is managed, see ScriptedOT:',
      label: '03 · Building automation: insider threat, cold start',
      href: 'https://clarkngo.github.io/scripted-ot/modules/03-jurassic-park.html'
    },

    nodes: {
      start: {
        label: '“Just get Marta”',
        msgs: [
          { sys: '**Sunday, 9:10 pm.** The estates control room.' },
          { from: 'wendell', text: 'Dashboard says the restart finished, but security say some hall doors are still open. **Marta always sorted this. I’ve messaged her; she’ll video call at quarter to ten.** Can you see what state we’re in? And you had the restart written up, didn’t you?' }
        ],
        ask: 'Wendell is waiting.',
        choices: [
          { say: 'I’ll check door by door. And my write-up only covers four of nine steps. I told you it was basically done, and it isn’t.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('wendell', -2); }, next: toHub },
          { say: 'Yes, I shadowed Marta through the restart, and I’ve got it written up. I’ll work through it from my notes and sort it.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('wendell', 3); }, next: toHub },
          { say: 'I’ll go through the dashboard and the door controllers now and see what state we’re in, and have something for you before Marta calls.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At the estates desk',
        after: {
          dash: { from: 'wendell', text: 'See, it says complete.', ping: false },
          doors: { sys: 'You sort the list by hall. Elm, Rowan and Birch are mostly open.' },
          script: { sys: 'You copy the script into a file and start adding comments line by line.' },
          notes: { sys: 'Step 5 is a heading with nothing under it.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'wendell', text: 'Four of nine. Right. Well, find out what we’ve got.' }];
            if (s.flags.promised) return [{ from: 'wendell', text: 'Good. Then we hardly need Marta.' }];
            return [{ from: 'wendell', text: 'Quick as you can.' }];
          }
          var out = [];
          if (s.flags.cillaReply) {
            out.push(s.flags.cillaReply === 'dismissed' ? { sys: 'Cilla’s radio goes quiet.' } : { from: 'cilla', text: 'We’ll keep an eye out.' });
            delete s.flags.cillaReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until Marta calls.' });
          if (s.t >= PING && !s.flags.wendellPinged && !s.flags.talkedWendell) {
            s.flags.wendellPinged = true;
            out.push({ from: 'wendell', text: 'Marta’s on in seven minutes. **Do we let her just do it?** She says she can log in from home.' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Read the door system dashboard', cost: 3, show: function (s) { return !s.flags.sawDash; }, effect: function (s) { s.flags.sawDash = true; }, next: 'dash' },
          { does: 'List every hall door’s lock state', cost: 6, show: function (s) { return !s.flags.sawDoors; }, effect: function (s) { s.flags.sawDoors = true; }, next: 'doors' },
          { does: 'Open Marta’s restart script', cost: 5, show: function (s) { return !s.flags.sawScript; }, effect: function (s) { s.flags.sawScript = true; }, next: 'script' },
          { does: 'Reread your handover notes', cost: 4, show: function (s) { return !s.flags.sawNotes; }, effect: function (s) { s.flags.sawNotes = true; }, next: 'notes' },
          { does: 'Radio Cilla in security', cost: 2, show: function (s) { return !s.flags.cillaCame; }, effect: function (s) { s.flags.cillaCalled = true; }, next: 'cilla' },
          { does: 'Talk to Wendell', cost: 4, show: function (s) { return !s.flags.talkedWendell; }, next: 'wendell' },
          { does: 'Wait for Marta’s call', next: 'decide' }
        ]
      },

      dash: {
        label: 'The dashboard',
        msgs: [
          { evidence: 'Door access system · status\n  controllers online        30 of 30\n  restart                   COMPLETE ✓  21:02\n  faults                    none',
            label: 'Dashboard' },
          { sys: 'Thirty controllers, all online, restart complete. It says nothing about whether a single door is locked.' }
        ],
        choices: [back()]
      },
      doors: {
        label: 'Door by door',
        msgs: [
          { evidence: 'Hall doors · lock state, 21:14\n  locked                   218\n  UNLOCKED (fail-safe)     212    Elm, Rowan, Birch, Ash, Holly\n  unknown                    0',
            label: 'Doors', note: '212 of the 430 hall doors are still in their fail-safe unlocked state. The controllers restarted, but those doors never got their lock schedules back.' },
          { sys: '“Restart complete” meant the controllers came up. Loading the schedules is a later step, and it didn’t run for five halls.' }
        ],
        choices: [back()]
      },
      script: {
        label: 'Marta’s restart script',
        msgs: [
          { evidence: 'restart_halls.ps1 (excerpt)\n  # no comments\n  $u = "mlindgren_admin"; $p = <stored in script>\n  foreach ($hall in Get-Content halls.txt) { Push-Schedule $hall -As $u }\n\n  halls.txt: 25 halls listed  (Elm, Rowan, Birch, Ash, Holly missing)',
            label: 'Script', note: 'The restart script logs in as Marta’s own admin account, with its password stored in the script, and only lists 25 of the 30 halls. The five missing halls are the ones still unlocked.' },
          { sys: 'Two problems: it only knows 25 halls, and it only works as Marta. Her account is still live two days after she left.' }
        ],
        choices: [back()]
      },
      notes: {
        label: 'Your handover notes',
        msgs: [
          { evidence: 'Door system restart · handover notes (draft)\n  1. Confirm power stable      2. Check controllers online\n  3. Check database service    4. Run restart_halls script\n  5. —\n  6. —  7. —  8. —  9. —\n  (Marta, Thursday: “5 to 9 are the halls that aren’t in the script, I do those by hand”)',
            label: 'Notes', note: 'Your notes stop at step 4. Marta told you steps 5 to 9 were the halls she does by hand, because they aren’t in the script. You never wrote them down.' },
          { sys: 'The missing steps are the missing halls. You had the answer on Thursday, in a sentence you didn’t write up.' }
        ],
        choices: [back()]
      },

      cilla: {
        label: 'Cilla, on the radio',
        enter: function (s) { s.flags.cillaCame = true; },
        msgs: function (s) {
          return s.flags.cillaCalled
            ? [{ from: 'cilla', text: 'Cilla. What do you need?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. The security radio crackles.' },
               { from: 'cilla', text: 'Estates? **My officers say doors in Elm and Rowan open with a push.** Your screen tell you anything different? Want us to do anything?' }];
        },
        ask: 'Cilla has eight officers walking the halls.',
        choices: [
          { say: 'Yes, please. Can your officers check every door in Elm, Rowan, Birch, Ash and Holly, lock the outer doors by key, and radio me what’s still open? That tells us what the system really did.',
            cost: 6, tag: 'collab', effect: function (s, a) { s.flags.cillaWith = true; a.trust('cilla', 10); }, next: 'cillaReport' },
          { say: 'Could you keep an eye on those halls while I work on the system? Let me know if anything looks wrong.', cost: 6, effect: function (s, a) { s.flags.cillaWatch = true; s.flags.cillaReply = 'watch'; a.trust('cilla', -2); }, next: 'hub' },
          { say: 'The system says the restart is complete. Doors sometimes lag behind; it’ll catch up in a few minutes.', cost: 6, effect: function (s, a) { s.flags.cillaDismissed = true; s.flags.cillaReply = 'dismissed'; a.trust('cilla', -8); }, next: 'hub' }
        ]
      },
      cillaReport: {
        label: 'Cilla’s patrols',
        msgs: [
          { from: 'cilla', text: 'Outer doors on all five halls are locked by key now. **Inside, 190-odd room and stair doors still open with a push.** We’ll stay on those five till you say otherwise.' },
          { sys: 'People at the doors: an independent check, and the halls are safe for tonight whatever happens next.' }
        ],
        choices: [back()]
      },

      wendell: {
        label: 'Talk to Wendell',
        enter: function (s) { s.flags.talkedWendell = true; },
        msgs: function (s) { return [{ from: 'wendell', text: s.flags.wendellPinged ? 'So, do we let Marta in?' : 'What have you got?' }]; },
        ask: 'Wendell just wants it fixed.',
        choices: [
          { say: 'Not on her account. 212 doors are open in halls her script skips, and it runs on her admin account, still live. My notes stop at step 4. Approve a named account for me, and Marta can talk me through it.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawDoors && s.flags.sawScript && s.flags.sawNotes; },
            effect: function (s, a) { s.flags.wendellEvidence = true; s.flags.owned = true; a.trust('wendell', 6); }, next: 'wendellYes' },
          { say: 'I don’t think we should just let Marta log in. The doors aren’t all locked, and I don’t fully understand the script yet.', cost: 3,
            show: function (s) { return s.flags.sawDoors || s.flags.sawScript || s.flags.sawNotes; }, effect: function (s) { s.flags.wendellPartial = true; }, next: toHub },
          { say: 'It’s under control. I’ve got my notes from shadowing Marta, and Marta will be on video at quarter to ten.', cost: 3, effect: function (s) { s.flags.wendellAllGood = true; }, next: toHub }
        ]
      },
      wendellYes: {
        label: 'Wendell, after a pause',
        msgs: function (s) {
          return [
            { from: 'wendell', text: 'I thought it was written up. …Okay. Better to hear it tonight than at 8 am. **Named account approved, for tonight only.** When Marta calls, you’re driving; she’s navigating. And I want her account off before midnight.' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '9:47 · Marta calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**9:47 pm.** Marta, on video from her kitchen.' },
          { from: 'marta', text: 'Hi! Wendell says the halls are stuck. Easy fix: **turn my VPN back on and I’ll log in and run it myself.** Two minutes, I promise.' }
        ],
        ask: 'Marta is smiling and waiting.',
        call: { from: 'marta', kind: 'video', seconds: 35 },
        choices: [
          { say: 'Thanks, Marta, really. Not on your account, though; Wendell approved one for me. Can you walk me through the five missing halls while I run it? I’m writing it all down.',
            tag: 'guided', show: function (s) { return s.flags.wendellEvidence; },
            effect: function (s) { s.flags.guided = true; }, next: route },
          { say: 'Could you talk me through it instead, and I’ll run it myself? I’d like to learn it properly while you’re still around.',
            show: function (s) { return !s.flags.wendellEvidence && s.flags.sawScript; },
            effect: function (s) { s.flags.guided = true; s.flags.lateGuided = true; }, next: route },
          { say: 'Let’s not run anything tonight. Security can hold the halls by hand, and we’ll sort the script in daylight with fresh eyes.',
            show: function (s) { return s.flags.cillaWith && !s.flags.wendellEvidence; },
            effect: function (s) { s.flags.manualOnly = true; }, next: route },
          { say: 'Sure. You know this system better than anyone, it’ll be quickest, and students are waiting. I’ll turn your VPN on.',
            show: function (s) { return !s.flags.wendellEvidence; },
            effect: function (s) { s.flags.martaIn = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Wendell leans into the camera.',
            effect: function (s) { s.flags.froze = true; if (s.flags.wendellEvidence) s.flags.guided = true; else s.flags.martaIn = true; }, next: route }
        ]
      },

      endGuided: {
        label: 'Written down, and locked',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'guided'; if (s.flags.cillaWith) a.trust('cilla', 4); },
        msgs: function (s) {
          return [
            { from: 'marta', text: 'Fair enough. I should have written those halls down years ago. Okay: Elm first…' },
            { sys: 'By 10:30 every hall door is locked, and you have nine written steps, including the five halls by hand. Marta’s account is disabled at 11:40. ' + (s.flags.cillaWith ? 'Cilla’s officers confirm each hall at the door.' : 'Nobody checks the halls at the doors until morning.') },
            { from: 'wendell', text: 'Move-in went fine. Now get someone else to follow those nine steps on a test controller this week.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endManual: {
        label: 'Held by hand',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'manual'; a.trust('wendell', -3); },
        msgs: [
          { sys: 'Cilla’s officers lock outer doors by key and stand in five halls all night. Move-in starts with propped doors and long queues for keys. The restart still lives in Marta’s head, and her account is still live.' },
          { from: 'wendell', text: 'Safe, I suppose. And next time the power goes?' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endBackdoor: {
        label: 'Marta’s way in',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'backdoor'; a.trust('cilla', -6); },
        msgs: [
          { sys: 'Marta logs in from home on her own account and has every door locked in four minutes. Everyone is relieved. Nobody disables her account, or turns her VPN off again.' },
          { sys: 'Five weeks later, an audit finds her account logging in at 3 am from an address abroad. Marta’s laptop had been stolen from her car. Nobody knows what was changed.' },
          { from: 'wendell', text: 'It worked so well that night. That was the problem, wasn’t it.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Critical procedures',
        final: true,
        msgs: [
          { sys: '**A month later.** Estates is reviewing every critical procedure.' },
          { from: 'wendell', text: 'What rule do we want for things like the restart?' }
        ],
        ask: 'Wendell is writing it down.',
        choices: [
          { say: 'Every critical procedure is written down and run by someone other than its author. No personal or hard-coded admin accounts. Contractor access ends on their last day. And two people can do each one.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('wendell', 4); a.trust('cilla', 4); }, next: 'END' },
          { say: 'Keep Marta on a retainer for emergencies. She built it, she knows it, and it’s cheaper than a night like this.', effect: function (s) { s.flags.retainRule = true; }, next: 'END' },
          { say: 'Ask contractors to leave good notes before they go, and make it part of their final invoice.', effect: function (s) { s.flags.notesRule = true; }, next: 'END' },
          { say: 'It worked out: the doors are locked and nobody got in. No change needed beyond finishing my notes.', effect: function (s, a) { s.flags.noRule = true; a.trust('cilla', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        guided:   { color: '#1f7a4d', title: f.froze ? 'Written down, with Wendell’s help' : f.lateGuided ? 'Written down, without approval' : 'Written down, and locked', text: 'You got the halls locked without handing a former contractor the keys, and turned what was in one person’s head into nine written steps.' },
        manual:   { color: '#a86a00', title: 'Held by hand', text: 'The halls were safe tonight, by people standing in them. The restart, and Marta’s account, are exactly where they were.' },
        backdoor: { color: '#b3362f', title: 'Marta’s way in', text: 'It worked in four minutes, on a personal account that should have ended on Friday, and nobody learned the restart.' }
      };
      var o = outcomes[f.outcome] || outcomes.backdoor;

      var ev = (f.sawDoors ? 1 : 0) + (f.sawScript ? 1 : 0) + (f.sawNotes ? 1 : 0);
      if (!ev && f.sawDash) ev = 1;
      var evNote = [
        'You went into Marta’s call without looking at anything.',
        f.sawDash && !f.sawDoors && !f.sawScript && !f.sawNotes ? 'You read the dashboard. “Restart complete” meant the controllers were up, not the doors locked.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawDoors ? 'the door states' : '', f.sawScript ? 'what the script does' : '', f.sawNotes ? 'where your notes stop' : ''].filter(Boolean).join(' and ') + '.',
        'Door by door, what the script really does, and where your own handover stopped.'][ev];

      var told = f.wendellEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.wendellPartial) ? 1 : 0;
      var suNote = [
        f.wendellAllGood || f.promised ? 'You told Wendell it was written up and under control.' : 'Wendell never heard what you knew.',
        f.ownedEarly && !told ? 'You admitted the notes were unfinished, but never brought back what you found.' : 'You raised a doubt, without what Wendell needed to decide.',
        'You gave Wendell the evidence, but not that the handover was yours to finish.',
        'You gave Wendell the evidence, owned the unfinished handover, and asked for a named account.'][su];

      var dp = f.outcome === 'guided' ? (f.froze || f.lateGuided ? 2 : 3) : f.outcome === 'manual' ? 1 : 0;
      var dpNote = [
        'You turned a former contractor’s access back on, for her personal account.',
        'You kept the halls safe by hand, and left the restart and her account as they were.',
        f.froze ? 'You hesitated, and Wendell steered the call.' : 'You ran it yourself with Marta’s help, but without an approved account to run it under.',
        'An approved named account, you driving, Marta navigating, every step written down, and her account disabled after.'][dp];

      var co = f.cillaWith ? 3 : f.cillaWatch ? 1 : 0;
      var coNote = [
        f.cillaDismissed ? 'Cilla’s officers found doors open. You told her the system said complete.' : 'You never asked security what they could see.',
        'You asked Cilla to keep an eye out, without telling her what to check.',
        '',
        'You asked Cilla’s officers to check and key-lock the five halls, and report back: the check at the door.'][co];

      var sp = f.rules ? 3 : f.notesRule ? 2 : f.retainRule ? 1 : 0;
      if (f.martaIn) sp = Math.min(sp, 1);
      var spNote = [
        'No change means the next outage depends on the same one person.',
        f.martaIn ? 'Tonight the restart ran on a former contractor’s personal account. Whatever the rule says, that happened.' : 'A retainer keeps the knowledge in Marta’s head, and her access alive.',
        'Good notes help, but they’re only proven when someone else follows them.',
        'Written, tested by someone else, no personal admin accounts, access that ends with the contract, and two people for each procedure.'][sp];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: doors, script and notes', score: ev, note: evNote },
          { name: 'Speaking up, and owning the handover', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Cilla', score: co, note: coNote },
          { name: 'No single point of knowledge', score: sp, note: spNote }
        ],
        experts: [
          { moment: '9:10 · “Just get Marta”', you: first, match: !!f.acked,
            expert: '“I’ll check door by door. And my write-up only covers four of nine steps. I told you it was basically done, and it isn’t.”',
            why: 'Wendell is planning around a write-up that doesn’t exist. Telling him now lets him plan for what’s real.' },
          { moment: 'Dashboard or doors?', you: f.sawDoors ? 'Door by door.' : f.sawDash ? 'The dashboard.' : 'Neither.', match: !!f.sawDoors,
            expert: 'Listed every door: 212 still unlocked, in five halls.',
            why: 'A restart can complete without doing what you need. Check the thing you care about, not the process that should have done it.' },
          { moment: 'What does the script do?', you: f.sawScript ? 'You read it.' : 'You didn’t look.', match: !!f.sawScript,
            expert: 'Read it: Marta’s own admin account and password inside, and 25 of 30 halls listed.',
            why: 'Before you run something, or let someone else run it, know what it needs and what it leaves out.' },
          { moment: 'Cilla, on the radio', you: f.cillaWith ? 'Check and key-lock the five halls.' : f.cillaWatch ? 'Keep an eye out.' : f.cillaDismissed ? '“It’ll catch up.”' : 'You didn’t ask.', match: !!f.cillaWith,
            expert: 'Asked the patrols to check every door in the five halls, key-lock the outer doors, and report back.',
            why: 'People at the doors are a check on the system and a safety net if the fix goes wrong.' },
          { moment: 'Telling Wendell', you: f.wendellEvidence ? 'Evidence, your notes owned, a named account.' : f.wendellPartial ? 'A doubt.' : f.wendellAllGood ? '“Under control.”' : 'You didn’t talk to him.', match: !!f.wendellEvidence,
            expert: 'Gave Wendell the doors, the script and your unfinished notes, and asked for a named account so Marta could guide without logging in.',
            why: 'The manager can only choose a safer path if he knows the real state, including your part in it.' },
          { moment: '9:47 · “Turn my VPN back on”', you: f.guided ? (f.lateGuided ? 'Talk me through it.' : 'You drive, Marta navigates.') : f.manualOnly ? 'Hold the halls by hand.' : f.froze ? 'You hesitated.' : 'You turned her VPN on.', match: !!(f.guided && !f.lateGuided && !f.froze),
            expert: '“Not on your account. Walk me through it while I run it, and I’ll write every step down.”',
            why: 'You can use someone’s knowledge without giving them access. Getting it written down is how it stops being only theirs.' }
        ]
      };
    },

    reflect: [
      'What at your work can only one person do? What happens if they’re on holiday the night it’s needed?',
      'Have you ever said something was “basically done” when it wasn’t? What would have changed if you’d said so?',
      'Whose access at your work should have ended, and might not have?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.martaIn) return 'endBackdoor';
    if (f.guided) return 'endGuided';
    return 'endManual';
  }
})();
