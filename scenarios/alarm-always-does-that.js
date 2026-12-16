/* Scenario: That alarm always does that.
   OT engineer track, scenario 9. Pairs with ScriptedOT module 09 (alarm normalisation, final
   protection layer).
   Alarm discipline: a shelved alarm that fires is still telling you something, and a test result
   isn't a pass because the senior crew agreed it was.
   Skills: reading the test data instead of the signed sheet; checking why a shelved alarm fired;
   owning your own shelving; bringing a quiet specialist's data into the room; using stop-work
   authority with evidence and a way forward.
   Plant details are deliberately general and simplified; a practitioner review is still to come.
   No real incident, film or attack technique. All people and places are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['alarm-always-does-that'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var GO = T(19, 45), SELA_AT = T(19, 25), PING = T(19, 35);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  // Back at your desk, unless Sela comes over first (once, from 7:25).
  function toHub(s) { return s.t >= SELA_AT && !s.flags.selaCame ? 'sela' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'alarm-always-does-that',
    title: 'That alarm always does that',
    length: 'about 10 minutes',
    company: 'Corran Deep platform · North field',
    channel: 'corran-drillfloor',
    start: T(19, 10), deadline: GO, deadlineLabel: 'the 7:45 displacement',
    first: 'start', late: 'decide',
    theme: 'operator',
    // Continuity: Jo, the field operator from "The panel says closed", texts first, depending on how
    // your latest run of it ended (and says nothing if they ended it trusting you little).
    continuity: { prev: 'panel-says-closed', prevTitle: 'The panel says closed',
      who: { key: 'jo', home: 'panel-says-closed', name: 'Jo Achterberg', initials: 'JA', color: '#2f7d6d', role: 'Field operator at Saltmarsh Point' },
      cold: { below: 40, text: 'You think about messaging Jo to say you’ve gone offshore. You don’t.' },
      lines: {
        good: 'Heard you’ve gone offshore. Still asking people to go and listen to the pipe? Good. Out there the pipe is two miles down, so listen to whoever is watching the returns.',
        mixed: 'Heard you’ve gone offshore. One thing from the valve night: when a “nuisance” alarm goes off, ask what changed, not who complained.',
        poor: 'Heard you’ve gone offshore. I still think about that night. If the plant’s telling you something, don’t take it off the screen.'
      } },
    rewind: true,    // the debrief offers "Replay from a turning point"
    remember: true,  // "X will remember that." after a big trust shift
    // "Your case": the evidence shown as chips at the scenes where you argue with someone.
    case: { at: ['lena', 'decide'], pieces: [
      { flag: 'sawTest', label: 'Pipe pressure built back; the other line read zero' },
      { flag: 'sawAlarm', label: 'Your shelved alarm fired twice, no transfers' },
      { flag: 'sawPits', label: 'The pits gained 15 barrels during the test' }
    ] },

    setting: [
      'You’re the junior control systems engineer on **Corran Deep**, a fictional offshore drilling platform. The well has been drilled and cased, and tonight the crew prepares to leave it: they’ll **displace** the heavy drilling mud with seawater, which takes away the weight that holds the well down. Before that, an **inflow test** checks the well is sealed: reduce the pressure, and watch that nothing flows in.',
      'It’s **Tuesday, 7:10 pm**. The rig is nine days behind schedule. The test finished twenty minutes ago, and displacement starts at **7:45**.'
    ],
    brief: [
      'Last week, during mud transfers, the **flow mismatch alarm** (it compares what goes into the well with what comes back) kept going off, and the crew complained. You **shelved** it: it still records, but it doesn’t sound. You didn’t set a date to bring it back.'
    ],

    cast: {
      lena: { name: 'Lena Moss', initials: 'LM', role: 'Well site leader (the operator’s representative)', color: '#b4572e',
              history: 'Owns the decisions on the well. Fair, under heavy pressure from onshore about the nine days.' },
      bram: { name: 'Bram Eriksen', initials: 'BE', role: 'Toolpusher (senior drilling supervisor)', color: '#8a6d1d',
              history: 'Thirty years on rigs. Runs the drill floor, and the crew follow him. Was the loudest about the alarm last week.' },
      sela: { name: 'Sela Fonoti', initials: 'SF', role: 'Mudlogger', color: '#2f7d6d',
              history: 'Watches every barrel in and out of the well from a cabin full of screens. Quiet, precise, contractor, two weeks on board.' },
      hiro: { name: 'Hiro Tanaka', initials: 'HT', role: 'Onshore well engineer (by phone)', color: '#6b4fb3', hidden: true,
              history: 'Designed this well’s plan. Has to agree that the inflow test passed before displacement.' }
    },
    trust: { lena: 55, bram: 50, sela: 45 },

    objectives: {
      title: 'Safety and security ideas this touched',
      note: 'Principles from industrial safety and OT security practice, including NIST SP 800-82 and ISA/IEC 62443, at the level of ideas rather than clauses. Plant details here are simplified and fictional.',
      items: [
        '**Alarm management:** shelving an alarm is a change to a protective layer. It needs an owner, a reason and an expiry, and an alarm that fires while shelved still needs looking at.',
        '**Normalisation of deviance:** “that alarm always does that” is how a warning becomes background. The question is what’s different this time.',
        '**Test results are data, not votes:** a pass is defined before the test, by the readings, not agreed afterwards by the people under schedule pressure.',
        '**Stop-work authority and escalation:** anyone may stop work they believe is unsafe. Using it well means evidence, the person who owns the decision, and a safe way forward.'
      ]
    },
    further: {
      text: 'For the technical side of the same failure, how normalised alarms and a final protection layer fail together, see ScriptedOT:',
      label: '09 · Oil and gas: alarm normalisation, final protection layer',
      href: 'https://clarkngo.github.io/scripted-ot/modules/09-deepwater-horizon.html'
    },

    nodes: {
      start: {
        label: '“Is it still shelved?”',
        msgs: [
          { sys: '**Tuesday, 7:10 pm.** The control room on Corran Deep.' },
          { from: 'lena', text: 'Inflow test is done and Bram’s crew are happy it passed. **Can you confirm the flow mismatch alarm is still shelved?** I don’t want it going off all through the displacement and spooking everyone.' },
          { sys: 'On your screen, the shelved-alarm list shows the flow mismatch alarm has **recorded two activations today**.' }
        ],
        ask: 'Lena is waiting.',
        choices: [
          { say: 'It is, but it’s fired twice today, during the test, with no transfers going on. I’m the one who shelved it last week, without an end date. I want to check why it fired, and look at the test readings, before the displacement.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('lena', -2); }, next: toHub },
          { say: 'Yes, still shelved. It won’t bother anyone.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('lena', 3); a.trust('bram', 2); }, next: toHub },
          { say: 'I’ll check.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At the control desk',
        after: {
          sheet: { from: 'bram', text: 'Signed and done. Told you.', ping: false },
          test: { sys: 'You put the two pressure lines side by side on one screen.' },
          alarm: { sys: 'The shelving record has one name on it. Yours.' },
          bram: { sys: 'Bram goes back to the drill floor. The crew are rigging up for the displacement.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'lena', text: 'Fine. Quickly. Onshore are counting hours.' }];
            if (s.flags.promised) return [{ from: 'lena', text: 'Thanks. One less thing.' }];
            return [{ from: 'lena', text: 'Before 7:45, please.' }];
          }
          var out = [];
          if (s.flags.selaReply) {
            out.push(s.flags.selaReply === 'alone' ? { from: 'sela', text: 'I’ll try. She’s on the phone to onshore.' } : { sys: 'Sela goes back to the mudlogging cabin.' });
            delete s.flags.selaReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (GO - s.t) + ' minutes to the displacement.' });
          if (s.t >= PING && !s.flags.lenaPinged && !s.flags.talkedLena) {
            s.flags.lenaPinged = true;
            out.push({ from: 'lena', text: 'Ten minutes. **Are we clear to displace?** Onshore want a yes.' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Read the signed test sheet', cost: 4, show: function (s) { return !s.flags.sawSheet; }, effect: function (s) { s.flags.sawSheet = true; }, next: 'sheet' },
          { does: 'Pull the test’s pressure readings', cost: 8, show: function (s) { return !s.flags.sawTest; }, effect: function (s) { s.flags.sawTest = true; }, next: 'test' },
          { does: 'Open the alarm’s shelving record and history', cost: 5, show: function (s) { return !s.flags.sawAlarm; }, effect: function (s) { s.flags.sawAlarm = true; }, next: 'alarm' },
          { does: 'Unshelve the flow mismatch alarm', cost: 2, show: function (s) { return !s.flags.unshelved; }, next: 'unshelve' },
          { does: 'Ask Bram about the test', cost: 4, show: function (s) { return !s.flags.talkedBram; }, next: 'bram' },
          { does: 'Talk to Lena', cost: 5, show: function (s) { return !s.flags.talkedLena; }, next: 'lena' },
          { does: 'Go to the displacement', next: 'decide' }
        ]
      },

      sheet: {
        label: 'The signed test sheet',
        msgs: [
          { evidence: 'Inflow test · Well C-7 · 18:20–18:50\n  Result:        PASS\n  Comment:       pressure on drill pipe due to trapped pressure;\n                 no flow observed on kill line\n  Signed:        B. Eriksen (toolpusher), driller, assistant driller',
            label: 'Test sheet' },
          { sys: 'Three signatures, a pass, and an explanation. It doesn’t show the numbers it’s explaining.' }
        ],
        choices: [back()]
      },

      test: {
        label: 'The pressure readings',
        msgs: [
          { evidence: 'Inflow test · pressure readings\n  bleed 1   drill pipe → 0 psi    built back to 1,400 psi in 6 min\n  bleed 2   drill pipe → 0 psi    built back to 1,400 psi in 6 min\n  kill line (same well, should read the same):   0 psi throughout\n\n  Pass criterion (written in the plan): no pressure build-up and no flow, 30 min',
            label: 'Readings', note: 'After each bleed, drill pipe pressure built back to the same 1,400 psi. The kill line, which should read the same, stayed at zero. The plan’s own pass criterion is no build-up.' },
          { sys: 'By the plan’s own definition, this isn’t a pass. Two lines that should agree don’t, and the pressure keeps coming back to the same number.' }
        ],
        choices: [back()]
      },

      alarm: {
        label: 'The shelved alarm',
        msgs: [
          { evidence: 'Alarm FM-01 · flow mismatch (returns vs pumped)\n  shelved:      6 days ago, by you\n  reason:       “nuisance during mud transfers”\n  expiry:       none\n  activations while shelved (today):\n     18:31   returns exceeded pumped by 4 bbl     transfers: none\n     18:44   returns exceeded pumped by 6 bbl     transfers: none',
            label: 'Alarm log', note: 'You shelved it with no expiry. Today it fired twice during the inflow test, when no mud transfers were happening, so the nuisance reason doesn’t apply: more came back than went in.' },
          { sys: 'Last week it fired because of transfers. Today there were none. “That alarm always does that” isn’t true tonight.' }
        ],
        choices: [back()]
      },

      unshelve: {
        label: 'Unshelve the alarm',
        enter: function (s) { s.flags.unshelved = true; },
        msgs: [{ sys: 'You unshelve the flow mismatch alarm and add a note to the log: *“Unshelved for displacement. Fired twice during inflow test with no transfers.”* It will sound again if returns exceed what’s pumped.' }],
        choices: [back()]
      },

      bram: {
        label: 'Bram, on the drill floor phone',
        enter: function (s) { s.flags.talkedBram = true; },
        msgs: [{ from: 'bram', text: 'It passed. The pressure on the drill pipe is trapped pressure, we see it all the time. Kill line read zero. **Thirty years. That’s a pass.**' }],
        ask: 'Bram’s crew follow him.',
        choices: [
          { say: 'If it’s trapped, why does it build back to exactly 1,400 after every bleed? And the plan says a pass means no build-up.', cost: 1,
            show: function (s) { return s.flags.sawTest; }, effect: function (s, a) { s.flags.bramAsked = true; a.trust('bram', -3); }, next: 'bramPause' },
          { say: 'Okay. Thanks, Bram.', effect: function (s, a) { s.flags.bramAccepted = true; a.trust('bram', 2); }, next: toHub }
        ]
      },
      bramPause: {
        label: 'Bram, after a pause',
        msgs: [{ from: 'bram', text: '…Trapped pressure does that sometimes. Usually. Look, take it to Lena if you want. **It’s her call, not mine and not yours.**' }],
        choices: [back()]
      },

      sela: {
        label: 'Sela comes over',
        enter: function (s) { s.flags.selaCame = true; },
        msgs: function (s) {
          return [
            { sys: 'It’s **' + clock(s.t) + ' pm**. Sela, the mudlogger, appears at your desk with a printout.' },
            { from: 'sela', text: 'Sorry, you’re the alarm person? **My pit volumes went up 15 barrels during the inflow test.** Nothing was pumping. I told the driller, and he said that alarm always does that. I’m only two weeks on board, so maybe I’m wrong.' }
          ];
        },
        ask: 'Sela watches every barrel in and out.',
        choices: [
          { say: 'You’re not wrong. The alarm fired twice in the same window, and I’d shelved it. Will you come to Lena with me, with your printout? The pits gaining is the clearest thing we have.', cost: 2, tag: 'collab',
            effect: function (s, a) { s.flags.selaWith = true; s.flags.sawPits = true; a.trust('sela', 10); }, next: 'hub' },
          { say: 'Could you tell Lena yourself?', cost: 1, effect: function (s, a) { s.flags.selaAlone = true; s.flags.sawPits = true; s.flags.selaReply = 'alone'; a.trust('sela', -3); }, next: 'hub' },
          { say: 'The crew say the test passed. That alarm does go off a lot.', cost: 1, effect: function (s, a) { s.flags.selaDismissed = true; s.flags.selaReply = 'dismissed'; a.trust('sela', -10); }, next: 'hub' }
        ]
      },

      lena: {
        label: 'Talk to Lena',
        enter: function (s) { s.flags.talkedLena = true; },
        msgs: function (s) {
          var out = [{ from: 'lena', text: s.flags.lenaPinged ? 'Well? Clear?' : 'What have you got?' }];
          if (s.flags.selaWith) out.unshift({ sys: 'Sela comes with you, printout in hand.' });
          return out;
        },
        ask: 'Lena owns the decision, and onshore want a yes.',
        choices: [
          { say: 'I don’t think the test passed. Drill pipe pressure built back to 1,400 after both bleeds while the kill line read zero; the plan says a pass is no build-up. The pits gained 15 barrels with nothing pumping, and the flow mismatch alarm fired twice. I shelved that alarm last week and it’s back on now. Can we hold, repeat the test properly, and get onshore to look before we displace?',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawTest && s.flags.sawAlarm && s.flags.sawPits; },
            effect: function (s, a) { s.flags.lenaEvidence = true; s.flags.owned = true; a.trust('lena', s.flags.selaWith ? 6 : 2); }, next: 'lenaYes' },
          { say: 'I’m not sure the test passed. The readings don’t look right to me. Can I have a few more minutes?', cost: 1,
            show: function (s) { return s.flags.sawTest || s.flags.sawAlarm || s.flags.sawPits; }, effect: function (s) { s.flags.lenaPartial = true; }, next: toHub },
          { say: 'All clear, as far as I can see.', effect: function (s) { s.flags.lenaAllGood = true; }, next: toHub }
        ]
      },
      lenaYes: {
        label: 'Lena, thinking',
        msgs: function (s) {
          return [
            s.flags.selaWith ? { from: 'sela', text: 'Fifteen barrels. It’s on the printout, timed.' } : { sys: 'Lena reads the two pressure lines for a long moment.' },
            { from: 'lena', text: 'Nine days behind, and you want me to tell onshore we’re holding. …No, you’re right. A pass is the plan’s definition, not ours. **Hiro will call at quarter to. You walk him through it.**' }
          ];
        },
        choices: [back()]
      },

      /* ---------- 7:45 ---------- */
      decide: {
        label: '7:45 · Before displacement',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, GO); },
        msgs: function (s) {
          return [
            { sys: '**7:45 pm.** The pumps are lined up for seawater. Lena puts the onshore well engineer on speaker.' },
            { from: 'hiro', text: 'Hiro here. ' + (s.flags.lenaEvidence ? 'Lena says you have concerns about the inflow test.' : 'Bram says the inflow test passed and you’re ready.') + ' **Before I agree: talk me through the test.**' }
          ];
        },
        ask: 'Hiro owns the well plan.',
        call: { from: 'hiro', kind: 'voice', seconds: 35 },
        choices: [
          { say: 'It didn’t pass by the plan’s definition. Drill pipe built back to 1,400 after both bleeds; the kill line read zero, and they should agree. The pits gained 15 barrels with nothing pumping, and the flow mismatch alarm fired twice. I’d shelved that alarm with no expiry; it’s back on. We’d like to repeat the test on the kill line, with you watching, before any displacement.',
            tag: 'hiro', show: function (s) { return s.flags.lenaEvidence; },
            effect: function (s) { s.flags.held = true; s.flags.hiroEvidence = true; s.flags.ownedHiro = true; }, next: route },
          { say: 'I don’t think it passed. Drill pipe built back to 1,400 after both bleeds while the kill line read zero. They should match. I’d repeat it before we displace.',
            show: function (s) { return s.flags.sawTest && !s.flags.lenaEvidence; },
            effect: function (s) { s.flags.held = true; s.flags.hiroEvidence = true; s.flags.lateStop = true; }, next: route },
          { say: 'Something doesn’t feel right. Could we wait?',
            show: function (s) { return !s.flags.sawTest && !s.flags.lenaEvidence; },
            effect: function (s) { s.flags.hiroVague = true; }, next: route },
          { say: 'The crew agreed it passed. We’re ready.',
            show: function (s) { return !s.flags.lenaEvidence; },
            effect: function (s) { s.flags.agreedPass = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Someone else answers Hiro.',
            effect: function (s) { s.flags.froze = true; if (s.flags.lenaEvidence) s.flags.held = true; else s.flags.agreedPass = true; }, next: route }
        ]
      },

      endHeld: {
        label: 'Held, and tested again',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'held'; if (s.flags.selaWith) a.trust('sela', 4); },
        msgs: function (s) {
          return [
            { from: 'hiro', text: (s.flags.froze ? 'Lena’s given me the numbers. ' : '') + 'That isn’t a pass. Hold the displacement. We repeat the test on the kill line, and I’ll watch the data live.' },
            { sys: 'The repeat test shows a clear build-up on the kill line too: the cement at the bottom of the well hasn’t sealed. It takes four days to repair. The rig falls thirteen days behind, and the well is left safe.' },
            { from: 'bram', text: s.flags.bramAsked ? 'You asked me why 1,400 every time. I didn’t have an answer. I should have.' : 'Thirty years. Never seen trapped pressure do that. I suppose I hadn’t.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endAlarm: {
        label: 'Caught by the alarm you brought back',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'alarm'; a.trust('lena', -3); },
        msgs: function (s) {
          return [
            { sys: 'Displacement starts. Twelve minutes in, **the flow mismatch alarm sounds**: returns are exceeding what’s being pumped. The driller stops the pumps and the crew shut the well in. The well is under control.' },
            { from: 'hiro', text: 'That alarm caught a well that was flowing. Why did we start displacing at all?' },
            { sys: 'No one is hurt. The cement repair takes six days, and the regulator wants a report on why a failed test was signed as a pass.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endFlow: {
        label: 'Displaced on a failed test',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'flow'; a.trust('lena', -10); a.trust('sela', -6); },
        msgs: function (s) {
          return [
            { sys: 'Displacement starts. With the alarm still shelved, nobody hears the returns climbing. Sela sees it on her screens and runs to the drill floor. By the time the crew shut the well in, it has been flowing for twenty minutes.' },
            { sys: 'The last barrier holds, just. Non-essential crew are taken off the platform as a precaution. No one is hurt. The well is offline for months, and the investigation starts with a signed pass and a shelved alarm.' },
            { from: 'sela', text: s.flags.selaDismissed ? 'I told you fifteen barrels.' : 'It was on my screen the whole time.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A week later · The shelving rule',
        final: true,
        msgs: [
          { sys: '**A week later.** The platform is rewriting its rule for shelving alarms.' },
          { from: 'lena', text: 'You know this alarm better than anyone now. **What goes in the rule?**' }
        ],
        ask: 'Lena is writing it down.',
        choices: [
          { say: 'Every shelved alarm has a named owner, a reason and an expiry, and comes back on its own. Alarms that protect a well operation are unshelved for it, like an inflow test or displacement. And any alarm that fires while shelved gets reviewed that shift, by someone other than whoever shelved it.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('lena', 4); a.trust('sela', 4); }, next: 'END' },
          { say: 'Ban shelving. Every alarm sounds, always.', effect: function (s) { s.flags.banRule = true; }, next: 'END' },
          { say: 'Let the toolpusher decide which alarms are nuisance.', effect: function (s, a) { s.flags.crewRule = true; a.trust('sela', -4); }, next: 'END' },
          { say: 'Widen the alarm limits so it fires less.', effect: function (s) { s.flags.widenRule = true; }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        held:  { color: '#1f7a4d', title: f.froze ? 'Held, with Lena’s voice' : f.lateStop ? 'Held, at the last minute' : 'Held, and tested again', text: 'A failed test was called a failed test, by its own definition, before anyone took the weight off the well. It cost four days.' },
        alarm: { color: '#a86a00', title: 'Caught by the alarm you brought back', text: 'Displacement started on a failed test, and the alarm you unshelved caught the well flowing. The last layer worked because you put it back; the ones before it didn’t.' },
        flow:  { color: '#b3362f', title: 'Displaced on a failed test', text: 'A failed test signed as a pass, and a shelved alarm that would have warned you. The final barrier held, only just.' }
      };
      var o = outcomes[f.outcome] || outcomes.flow;

      var ev = (f.sawTest ? 1 : 0) + (f.sawAlarm ? 1 : 0) + (f.sawPits ? 1 : 0);
      if (!ev && f.sawSheet) ev = 1;
      var evNote = [
        'You went to the displacement without looking at anything.',
        f.sawSheet && !f.sawTest && !f.sawAlarm && !f.sawPits ? 'You read the signed sheet. It had a pass and an explanation, and none of the numbers.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawTest ? 'the pressure readings' : '', f.sawAlarm ? 'why the alarm fired' : '', f.sawPits ? 'the pit gain' : ''].filter(Boolean).join(' and ') + '.',
        'The readings against the plan’s criterion, why a shelved alarm fired, and the pit gain: the data, not the signatures.'][ev];

      var told = f.lenaEvidence || f.hiroEvidence, owned = f.ownedEarly || f.owned || f.ownedHiro;
      var su = told && owned ? 3 : told ? 2 : (owned || f.lenaPartial || f.hiroVague) ? 1 : 0;
      var suNote = [
        f.lenaAllGood || f.promised ? 'You told Lena the alarm was shelved and everything was clear.' : 'Nobody heard your concern before the displacement.',
        f.ownedEarly && !told ? 'You owned the shelving at 7:10, but never brought back what you found.' : 'You raised a doubt, without evidence anyone could act on.',
        'You gave the evidence, but never said the shelved alarm was yours.',
        'You gave the evidence plainly, and owned the alarm you’d shelved.'][su];

      var dp = f.outcome === 'held' ? (f.froze || f.lateStop ? 2 : 3) : f.outcome === 'alarm' ? 1 : 0;
      var dpNote = [
        'Displacement started on a failed test, with the alarm that would have warned you still shelved.',
        'Displacement started on a failed test. The alarm you’d brought back stopped it.',
        f.froze ? 'The displacement was held, but at 7:45 you hesitated and Lena spoke for you.' : 'You stopped it at the last minute, without Lena hearing the case first.',
        'You held the displacement on evidence, with a way forward: repeat the test, with onshore watching.'][dp];

      var co = f.selaWith ? 3 : f.selaAlone ? 1 : 0;
      var coNote = [
        f.selaDismissed ? 'Sela brought you a 15-barrel gain. You told her the alarm goes off a lot.' : 'Sela never got heard.',
        'You asked Sela, two weeks on board, to take it to the well site leader alone.',
        '',
        'You took Sela, and her printout, with you to Lena. A quiet specialist’s data, heard in the room.'][co];

      var al = f.rules ? 3 : f.banRule ? 2 : f.widenRule ? 1 : 0;
      if (!f.unshelved) al = Math.min(al, 1);
      var alNote = [
        'Leaving it to the crew is how “that alarm always does that” got written down as a rule.',
        !f.unshelved ? 'Tonight the alarm stayed shelved through the displacement. Whatever the rule says next week, that happened.' : 'Wider limits make it quieter, and slower to warn you next time.',
        'A ban is safe on paper, but crews will work around an alarm they can’t manage. Shelving with limits works better.',
        'Owner, reason and expiry for every shelve; unshelved for the operations it protects; any activation reviewed by someone else.'][al];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: the data, not the signatures', score: ev, note: evNote },
          { name: 'Speaking up, and owning the shelve', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Sela', score: co, note: coNote },
          { name: 'Alarm discipline', score: al, note: alNote }
        ],
        experts: [
          { moment: '7:10 · “Is it still shelved?”', you: first, match: !!f.acked,
            expert: '“It is, but it fired twice today with no transfers. I shelved it, with no end date. I want to check why, and see the test readings.”',
            why: 'A shelved alarm that fires is new information. Saying so, and that the shelve was yours, before the plan depends on it, is the cheapest moment to say it.' },
          { moment: 'Sheet or readings?', you: f.sawTest ? 'You pulled the readings.' : f.sawSheet ? 'You read the signed sheet.' : 'Neither.', match: !!f.sawTest,
            expert: 'Pulled the readings: built back to 1,400 after every bleed, kill line at zero, against a plan that says no build-up.',
            why: 'Signatures record agreement. The plan’s pass criterion was set before anyone was nine days behind.' },
          { moment: 'Why did it fire?', you: f.sawAlarm ? (f.unshelved ? 'You checked, and brought it back.' : 'You checked, and left it shelved.') : 'You didn’t check.', match: !!(f.sawAlarm && f.unshelved),
            expert: 'Opened the record: shelved for transfers, fired twice with none happening. Unshelved it for the displacement.',
            why: '“That alarm always does that” is true until the day it isn’t. The reason you shelved it tells you when it no longer applies.' },
          { moment: '7:25 · Sela’s printout', you: f.selaWith ? 'You took her to Lena.' : f.selaAlone ? 'You sent her alone.' : f.selaDismissed ? 'You told her the alarm goes off a lot.' : 'She didn’t get the chance.', match: !!f.selaWith,
            expert: '“You’re not wrong. Will you come to Lena with me, with your printout?”',
            why: 'The newest person often sees the plainest evidence and is least able to make it heard. Standing with them changes that.' },
          { moment: 'Telling Lena', you: f.lenaEvidence ? 'Readings, pits, alarm, your part, and a way forward.' : f.lenaPartial ? 'A doubt.' : f.lenaAllGood ? '“All clear.”' : 'You didn’t talk to her.', match: !!f.lenaEvidence,
            expert: 'Showed the readings against the criterion, the pit gain and the alarm history, owned the shelve, and asked to repeat the test with onshore.',
            why: 'Stop-work authority is strongest with evidence and a next step. Lena could say yes to “repeat it” in a way she couldn’t to “I’m not sure”.' },
          { moment: '7:45 · “Talk me through the test”', you: f.hiroEvidence ? (f.ownedHiro ? 'The data, the shelve, and a repeat test.' : 'The readings, and a repeat.') : f.froze ? 'You hesitated.' : f.agreedPass ? '“The crew agreed it passed.”' : 'A feeling.', match: !!(f.hiroEvidence && f.ownedHiro),
            expert: 'Gave Hiro the readings, the pit gain and the alarm history, including that the shelve was yours, and asked for a repeat test he could watch.',
            why: 'The person who owns the plan can only stop it if they hear what you know, all of it.' }
        ]
      };
    },

    reflect: [
      'What warning at your work has become background noise? What would it take for it to mean something again?',
      'Have you ever signed off something the group agreed on, without looking at the numbers yourself?',
      'Who is the newest person on your team, and what might they be seeing that nobody’s asked about?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.held) return 'endHeld';
    return f.unshelved ? 'endAlarm' : 'endFlow';
  }
})();
