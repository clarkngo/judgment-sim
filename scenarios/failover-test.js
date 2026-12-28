/* Scenario: The failover test.
   OT engineer track, scenario 10. Pairs with ScriptedOT module 10 (hospital building automation:
   failover, alarm fatigue).
   Testing before relying: a change to life-safety logic isn't ready until it has been tested,
   and an alarm turned down because it was noisy has stopped protecting anyone.
   Skills: reading a change record for what it doesn't say; checking alarm settings against their
   originals; owning an alarm you turned down; asking the clinical side what depends on the
   failover; moving a risky test to a safe time instead of cancelling it or going blind.
   Details are deliberately general and simplified; a practitioner review is still to come.
   No real incident, film or attack technique. All people and places are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['failover-test'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(5, 37), HANA_AT = T(5, 15), PING = T(5, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= HANA_AT && !s.flags.hanaCame ? 'hana' : 'hub'; }
  function back() { return { does: 'Back to the desk', next: toHub }; }

  return {
    id: 'failover-test',
    title: 'The failover test',
    length: 'about 10 minutes',
    company: 'St Brannoc’s Hospital · Estates and facilities',
    channel: 'brannocs-facilities',
    start: T(5, 0), deadline: CALL, deadlineLabel: 'the contractor’s 5:37 go-ahead',
    first: 'start', late: 'decide',
    theme: 'operator',
    continuity: { prev: 'alarm-always-does-that', prevTitle: 'That alarm always does that',
      who: { key: 'sela', home: 'alarm-always-does-that', name: 'Sela Fonoti', initials: 'SF', color: '#2f7d6d', role: 'Mudlogger on Corran Deep' },
      cold: { below: 40, text: 'You think about messaging Sela to say you’ve moved to a hospital. You don’t.' },
      lines: {
        good: 'Heard you’re at a hospital now. You took my printout seriously when nobody else did. If an alarm there has been turned down, ask why before you need it.',
        mixed: 'Heard you’re at a hospital now. Something from the rig: a quiet alarm isn’t the same as a safe one.',
        poor: 'Heard you’re at a hospital now. I still think about those fifteen barrels. Please don’t shelve anything you can’t explain.'
      } },
    rewind: true,
    remember: true,
    case: { at: ['graham', 'decide'], pieces: [
      { flag: 'sawLogic', label: 'Transfer logic changed 4 weeks ago, never tested' },
      { flag: 'sawGas', label: 'Medical gas alarm delayed from 10 s to 5 min' },
      { flag: 'sawNote', label: 'Contractor’s own note: “load test pending”' }
    ] },

    setting: [
      'You’re a junior building systems engineer at **St Brannoc’s** (fictional), a regional hospital. If mains power fails, an **automatic transfer switch** starts the generators and moves the hospital onto them within seconds. Theatres and intensive care also have battery backup for the gap.',
      'It’s **Monday, 5:00 am**. A planned **live failover** (cutting mains so the hospital runs on generators for an hour) is booked for **6:00 am**. The first surgery list starts at **7:30**.'
    ],
    brief: [
      'Last month, theatre staff complained that the **medical gas pressure alarm** went off “all the time”. You changed its delay from **10 seconds to 5 minutes**, so short dips wouldn’t sound. You didn’t ask anyone clinical, and didn’t set a date to review it.'
    ],

    cast: {
      graham: { name: 'Graham Whitlock', initials: 'GW', role: 'Facilities manager', color: '#b4572e',
                history: 'Fifteen years keeping the hospital’s lights on. Wants the failover done before the regulator’s audit next month.' },
      hana:   { name: 'Hana Sato', initials: 'HS', role: 'Charge nurse, theatres and recovery', color: '#2f7d6d',
                history: 'Runs theatres on the early shift. Sharp, direct, and has strong views on alarms that facilities change without telling her.' },
      lionel: { name: 'Lionel Shaw', initials: 'LS', role: 'Electrical contractor (by video)', color: '#6b4fb3', hidden: true,
                history: 'Installed the new transfer logic. Wants this job signed off.' }
    },
    trust: { graham: 55, hana: 45 },

    objectives: {
      title: 'Safety and security ideas this touched',
      note: 'Principles from healthcare facilities, industrial safety and OT security practice, including NIST SP 800-82, at the level of ideas rather than clauses. Details here are simplified and fictional.',
      items: [
        '**Test before relying:** a change to life-safety logic is tested (on a load bank, or at the lowest-risk time) before the hospital depends on it.',
        '**Alarm fatigue is fixed at the cause:** an alarm that sounds too often needs its cause found, not its delay raised. Changes to clinical alarms need clinical sign-off and a review date.',
        '**Change records tell you what was done, and what wasn’t:** an empty test field is evidence.',
        '**Clinical and technical risk together:** the people who know which patients depend on a system are part of deciding when to test it.'
      ]
    },
    further: {
      text: 'For the technical side, how hospital failovers fail and how alarm fatigue hides it, see ScriptedOT:',
      label: '10 · Hospital building automation: failover, alarm fatigue',
      href: 'https://clarkngo.github.io/scripted-ot/modules/10-the-pitt.html'
    },

    nodes: {
      start: {
        label: '“We go at six”',
        msgs: [
          { sys: '**Monday, 5:00 am.** The facilities office.' },
          { from: 'graham', text: 'Morning. Lionel’s on site, generators are warm, and **we go at six as booked.** He’ll call at 5:37 for the go-ahead. Run your checks and tell me we’re good?' }
        ],
        ask: 'Graham is waiting.',
        choices: [
          { say: 'I’ll check the transfer logic and the alarms. Last month I changed the medical gas alarm delay to 5 minutes without asking anyone clinical.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('graham', -2); }, next: toHub },
          { say: 'Should be fine. The generators are warm, Lionel’s team do this for a living, and the alarms are all set. I’ll run the usual pre-checks and confirm.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('graham', 3); }, next: toHub },
          { say: 'I’ll go through the checklist: generators, transfer switches and alarms, and tell you before Lionel calls whether we’re good.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At the facilities desk',
        after: {
          gen: { from: 'graham', text: 'Fuel full, all green. Ready to go.', ping: false },
          logic: { sys: 'You look for a test record anywhere in the system. There isn’t one.' },
          gas: { sys: 'Your initials are on the last change.' },
          note: { sys: 'You save Lionel’s commissioning note with the change record.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'graham', text: 'Five minutes? …Okay. Check it, and tell me straight.' }];
            if (s.flags.promised) return [{ from: 'graham', text: 'Good. Six it is.' }];
            return [{ from: 'graham', text: 'Before Lionel calls.' }];
          }
          var out = [];
          if (s.flags.hanaReply) {
            out.push(s.flags.hanaReply === 'dismissed' ? { sys: 'Hana hangs up.' } : { from: 'hana', text: 'I’ll mention it to Graham if I see him.' });
            delete s.flags.hanaReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' am**. ' + (CALL - s.t) + ' minutes until Lionel calls for the go-ahead.' });
          if (s.t >= PING && !s.flags.grahamPinged && !s.flags.talkedGraham) {
            s.flags.grahamPinged = true;
            out.push({ from: 'graham', text: 'Seven minutes. **Are we good for six?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Read the generator readiness panel', cost: 3, show: function (s) { return !s.flags.sawGen; }, effect: function (s) { s.flags.sawGen = true; }, next: 'gen' },
          { does: 'Open the transfer switch change record', cost: 5, show: function (s) { return !s.flags.sawLogic; }, effect: function (s) { s.flags.sawLogic = true; }, next: 'logic' },
          { does: 'Check the medical gas alarm settings', cost: 4, show: function (s) { return !s.flags.sawGas; }, effect: function (s) { s.flags.sawGas = true; }, next: 'gas' },
          { does: 'Read the contractor’s commissioning note', cost: 4, show: function (s) { return !s.flags.sawNote; }, effect: function (s) { s.flags.sawNote = true; }, next: 'note' },
          { does: 'Restore the medical gas alarm to 10 seconds', cost: 2, show: function (s) { return s.flags.sawGas && !s.flags.alarmRestored; }, next: 'restore' },
          { does: 'Call Hana in theatres', cost: 2, show: function (s) { return !s.flags.hanaCame; }, effect: function (s) { s.flags.hanaCalled = true; }, next: 'hana' },
          { does: 'Talk to Graham', cost: 4, show: function (s) { return !s.flags.talkedGraham; }, next: 'graham' },
          { does: 'Wait for Lionel’s call', next: 'decide' }
        ]
      },

      gen: {
        label: 'Generator readiness',
        msgs: [
          { evidence: 'Generators · readiness\n  GEN-1  fuel 100%  coolant OK  READY\n  GEN-2  fuel 100%  coolant OK  READY\n  last monthly run: 3 weeks ago, OK (generators only, no transfer)',
            label: 'Generators' },
          { sys: 'Both generators are ready, and ran fine three weeks ago. That test ran the generators. It didn’t move the hospital onto them.' }
        ],
        choices: [back()]
      },
      logic: {
        label: 'Transfer switch change record',
        msgs: [
          { evidence: 'Change record CR-2291 · automatic transfer switch logic\n  date:        4 weeks ago\n  by:          L. Shaw (contractor)\n  description: “minor timing adjustment to transfer sequence”\n  tested:      (blank)\n  approved:    G. Whitlock',
            label: 'Change record', note: 'Four weeks ago the contractor changed the transfer switch’s timing logic. The change was approved, but the “tested” field is blank: the new logic has never moved the hospital onto generators.' },
          { sys: 'At six, the first real test of the new logic would be with the whole hospital on it.' }
        ],
        choices: [back()]
      },
      gas: {
        label: 'Medical gas alarm',
        msgs: [
          { evidence: 'Medical gas pressure alarm · theatres and recovery\n  low-pressure delay     5 min     (original: 10 s)\n  changed by             you, 4 weeks ago\n  reason                 “nuisance alarms during cylinder changes”\n  clinical sign-off      none',
            label: 'Alarm', note: 'You raised the medical gas low-pressure alarm’s delay from 10 seconds to 5 minutes, with no clinical sign-off. A real pressure drop during the failover wouldn’t sound for five minutes.' },
          { sys: 'If the compressors that keep medical air at pressure drop out during the transfer, nobody would hear about it for five minutes.' }
        ],
        choices: [back()]
      },
      note: {
        label: 'Commissioning note',
        msgs: [
          { evidence: 'Commissioning note · CR-2291 (L. Shaw)\n  “Timing change bench-tested on the controller only.\n   Load test pending: transfer may take up to 40 s instead of 10 s\n   until the generator sync timing is tuned on site.”',
            label: 'Note', note: 'The contractor’s own note says the new logic was only bench-tested, and that a transfer could take up to 40 seconds instead of 10 until it’s tuned on site.' },
          { sys: 'Forty seconds without mains. Theatres and ICU have batteries for that. The medical air compressors don’t.' }
        ],
        choices: [back()]
      },
      restore: {
        label: 'Restore the alarm',
        enter: function (s) { s.flags.alarmRestored = true; },
        msgs: [{ sys: 'You set the medical gas alarm delay back to **10 seconds** and note it in the log, with a line asking theatres to review the cylinder-change nuisance properly. Short dips will sound again.' }],
        choices: [back()]
      },

      hana: {
        label: 'Hana, on the phone',
        enter: function (s) { s.flags.hanaCame = true; },
        msgs: function (s) {
          return s.flags.hanaCalled
            ? [{ from: 'hana', text: 'Theatres, Hana. Quick, I’m setting up.' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' am**. The phone rings: theatres.' },
               { from: 'hana', text: 'Hana in theatres. **Is the power cut at six still on? Nobody told my team.** And recovery has two patients on medical air overnight.' }];
        },
        ask: 'Hana knows who depends on what.',
        choices: [
          { say: 'I don’t think it should go ahead as it is. The transfer logic is untested, and I raised the gas alarm delay without asking you. Who depends on medical air this morning? Will you come to Graham with me?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.hanaWith = true; a.trust('hana', 10); }, next: 'hanaReport' },
          { say: 'Could you raise it with Graham? You know what theatres need this morning, and he’ll take it seriously from the charge nurse.', cost: 4, effect: function (s, a) { s.flags.hanaAlone = true; s.flags.hanaReply = 'alone'; a.trust('hana', -3); }, next: 'hub' },
          { say: 'It’s all planned and booked with the regulator. Theatres have battery backup, so they’ll ride through the transfer.', cost: 4, effect: function (s, a) { s.flags.hanaDismissed = true; s.flags.hanaReply = 'dismissed'; a.trust('hana', -8); }, next: 'hub' }
        ]
      },
      hanaReport: {
        label: 'Hana’s list',
        msgs: [
          { from: 'hana', text: '**Two patients in recovery on medical air, one of them on a ventilator.** Theatre 3 is prepping an emergency case for 6:15. Cylinders can cover the air, but only if we know to switch. And the gas alarm: we hated it, but we never asked for five minutes.' },
          { sys: 'The clinical picture: who depends on the systems you’re about to test, and what they need to know.' }
        ],
        choices: [back()]
      },

      graham: {
        label: 'Talk to Graham',
        enter: function (s) { s.flags.talkedGraham = true; },
        msgs: function (s) {
          var out = [{ from: 'graham', text: s.flags.grahamPinged ? 'Well? Six?' : 'What have you got?' }];
          if (s.flags.hanaWith) out.unshift({ sys: 'Hana joins on speaker from theatres.' });
          return out;
        },
        ask: 'Graham wants this done before the audit.',
        choices: [
          { say: 'Not at six. The new logic is untested; Lionel’s note says a transfer could take 40 seconds, and the air compressors have no battery. I’d raised the gas alarm delay; it’s back to 10 seconds. Load bank now, live at 2 am.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawLogic && s.flags.sawGas && s.flags.sawNote && s.flags.alarmRestored; },
            effect: function (s, a) { s.flags.grahamEvidence = true; s.flags.owned = true; a.trust('graham', s.flags.hanaWith ? 6 : 3); }, next: 'grahamYes' },
          { say: 'I’m not sure about six. The new transfer logic hasn’t been tested, and I’d like to understand it first. Could we give it another hour?', cost: 3,
            show: function (s) { return s.flags.sawLogic || s.flags.sawGas || s.flags.sawNote; }, effect: function (s) { s.flags.grahamPartial = true; }, next: toHub },
          { say: 'All checks fine. Generators are warm, the switches are set, the alarms are on, and Lionel’s team are ready. We’re good for six.', cost: 3, effect: function (s) { s.flags.grahamAllGood = true; }, next: toHub }
        ]
      },
      grahamYes: {
        label: 'Graham, thinking',
        msgs: function (s) {
          return [
            s.flags.hanaWith ? { from: 'hana', text: 'One ventilated patient on medical air, and an emergency case at 6:15. Not at six, please.' } : { sys: 'Graham reads the commissioning note twice.' },
            { from: 'graham', text: 'I signed that change without a test. …Load bank this morning, live tonight at two. **Lionel calls at 5:37. You tell him.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '5:37 · Lionel calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**5:37 am.** Lionel, on video from the switch room.' },
          { from: 'lionel', text: 'Generators warm, switch armed. **Are we good to cut mains at six?** I need this signed off today.' }
        ],
        ask: 'Lionel is waiting.',
        call: { from: 'lionel', kind: 'video', seconds: 35 },
        choices: [
          { say: 'Not at six. Your note says the new logic was only bench-tested and could take 40 seconds. Graham’s agreed: load bank this morning, live tonight at 2 am with theatres empty. We sign off once it passes both.',
            tag: 'test', show: function (s) { return s.flags.grahamEvidence; },
            effect: function (s) { s.flags.tested = true; }, next: route },
          { say: 'Can we test the new logic on the load bank first, before we put the hospital on it? It’s only been bench-tested.',
            show: function (s) { return !s.flags.grahamEvidence && (s.flags.sawLogic || s.flags.sawNote); },
            effect: function (s) { s.flags.tested = true; s.flags.lateTest = true; }, next: route },
          { say: 'Yes, go at six. The generators are warm, Lionel’s on site, and moving it means missing the audit window.',
            show: function (s) { return !s.flags.grahamEvidence; },
            effect: function (s) { s.flags.wentLive = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Graham answers Lionel.',
            effect: function (s) { s.flags.froze = true; if (s.flags.grahamEvidence) s.flags.tested = true; else s.flags.wentLive = true; }, next: route }
        ]
      },

      endTested: {
        label: 'Tested, then relied on',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'tested'; if (s.flags.hanaWith) a.trust('hana', 4); },
        msgs: function (s) {
          return [
            { sys: 'On the load bank, the new logic takes **38 seconds** to transfer. Lionel retunes it to 9 seconds by lunchtime. At 2 am, with theatres empty and recovery on cylinders, the live failover takes 9 seconds. Nobody notices.' },
            { from: 'graham', text: (s.flags.hanaWith ? 'Hana’s team were ready with cylinders, and didn’t need them. ' : '') + 'That 38 seconds would have been at six, with an emergency case in theatre 3.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endCaught: {
        label: 'Forty seconds, and an alarm',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'caught'; a.trust('graham', -3); },
        msgs: [
          { sys: 'At six, mains is cut. The transfer takes **40 seconds**. Theatres and ICU ride through on batteries. The medical air compressors stop; pressure drops, and **the gas alarm sounds at ten seconds**. Recovery staff switch the ventilated patient to a cylinder.' },
          { sys: 'No one is harmed. The incident report asks why an untested change was relied on at the start of a surgical day.' },
          { from: 'hana', text: 'That alarm earned its keep. Next time, ask us before you test anything.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endSilent: {
        label: 'Forty seconds, and silence',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'silent'; a.trust('hana', -8); a.trust('graham', -6); },
        msgs: [
          { sys: 'At six, mains is cut. The transfer takes **40 seconds**. The medical air compressors stop, and pressure drops. With a five-minute delay, **the gas alarm stays silent**.' },
          { sys: 'A recovery nurse notices the ventilated patient’s oxygen falling on the bedside monitor and switches to a cylinder by hand, ninety seconds in. The patient recovers. It’s reported as a serious incident.' },
          { from: 'hana', text: 'We asked for the alarm to be quieter during cylinder changes. Not for it to stop telling us.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · The audit',
        final: true,
        msgs: [
          { sys: '**A month later.** The regulator’s audit asks what the hospital changed.' },
          { from: 'graham', text: '**What do we tell them?**' }
        ],
        ask: 'Graham is writing it down.',
        choices: [
          { say: 'No life-safety change goes live untested: load bank first, then live at the lowest-risk time with clinicians ready. Clinical alarm changes need clinical sign-off, mine included. And noisy alarms get their cause fixed.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('graham', 4); a.trust('hana', 4); }, next: 'END' },
          { say: 'Only do failovers at night, when theatres are empty. Fewer people depend on power then, so less can go wrong.', effect: function (s) { s.flags.nightRule = true; }, next: 'END' },
          { say: 'Turn every clinical alarm back to its default. The manufacturer set those for a reason, and nobody should be tinkering.', effect: function (s) { s.flags.defaultRule = true; }, next: 'END' },
          { say: 'Trust the contractor’s commissioning. They’re specialists, they’re accredited, and testing it twice wastes their time and ours.', effect: function (s, a) { s.flags.contractorRule = true; a.trust('hana', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        tested: { color: '#1f7a4d', title: f.froze ? 'Tested, with Graham deciding' : f.lateTest ? 'Tested, at the last minute' : 'Tested, then relied on', text: 'You found the untested change and the alarm you’d turned down, put the alarm back, and moved the live test to a time when nobody depended on it going right.' },
        caught: { color: '#a86a00', title: 'Forty seconds, and an alarm', text: 'The untested logic failed live, at the start of a surgical day. The alarm you’d restored caught the gas pressure drop in time.' },
        silent: { color: '#b3362f', title: 'Forty seconds, and silence', text: 'An untested change, relied on live, and an alarm turned down until it couldn’t warn anyone. A nurse’s eyes were the last layer.' }
      };
      var o = outcomes[f.outcome] || outcomes.silent;

      var ev = (f.sawLogic ? 1 : 0) + (f.sawGas ? 1 : 0) + (f.sawNote ? 1 : 0);
      if (!ev && f.sawGen) ev = 1;
      var evNote = [
        'You gave the go-ahead without checking anything.',
        f.sawGen && !f.sawLogic && !f.sawGas && !f.sawNote ? 'You checked the generators. They were fine; the switch that moves the hospital onto them was the question.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawLogic ? 'the untested change' : '', f.sawGas ? 'the gas alarm delay' : '', f.sawNote ? 'the contractor’s note' : ''].filter(Boolean).join(' and ') + '.',
        'The untested change, the alarm you’d turned down, and the contractor’s own warning about 40 seconds.'][ev];

      var told = f.grahamEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.grahamPartial) ? 1 : 0;
      var suNote = [
        f.grahamAllGood || f.promised ? 'You told Graham all checks were fine.' : 'Graham never heard what you found.',
        f.ownedEarly && !told ? 'You owned the alarm change at 5:00, but never brought back what you found.' : 'You raised a doubt, without what Graham needed.',
        'You gave Graham the evidence, but not that the alarm delay was yours.',
        'You gave Graham the evidence and a safer plan, and owned the alarm you’d turned down.'][su];

      var dp = f.outcome === 'tested' ? (f.froze || f.lateTest ? 2 : 3) : f.outcome === 'caught' ? 1 : 0;
      var dpNote = [
        'The live failover went ahead on untested logic, with the gas alarm still delayed.',
        'The live failover went ahead on untested logic; the restored alarm caught the drop.',
        f.froze ? 'The plan was right, but you hesitated and Graham answered.' : 'You asked for a test at the last minute, without Graham or theatres knowing why.',
        'Alarm restored, load bank first, live at 2 am with theatres empty and recovery ready.'][dp];

      var co = f.hanaWith ? 3 : f.hanaAlone ? 1 : 0;
      var coNote = [
        f.hanaDismissed ? 'Hana asked if the power cut was still on, with patients on medical air. You said theatres had batteries.' : 'You never asked theatres who depended on the failover.',
        'You asked Hana to raise it with Graham herself.',
        '',
        'You told Hana what you’d changed, asked who depended on what, and brought her into the decision.'][co];

      var tb = f.rules ? 3 : f.nightRule ? 2 : f.defaultRule ? 1 : 0;
      if (f.wentLive) tb = Math.min(tb, 1);
      var tbNote = [
        'Trusting commissioning is how a bench test became a live test.',
        f.wentLive ? 'Today untested logic was relied on live. Whatever the rules say, that happened.' : 'Defaults bring back the noise that made people turn them down.',
        'Night-time is safer, but still untested. Load bank first.',
        'A recorded test before going live, load bank then lowest-risk live test with clinicians ready, and clinical sign-off for clinical alarms.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: change, alarm and note', score: ev, note: evNote },
          { name: 'Speaking up, and owning the alarm', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Hana', score: co, note: coNote },
          { name: 'Testing before relying', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '5:00 · “We go at six”', you: first, match: !!f.acked,
            expert: '“I’ll check the new logic was tested, and the alarms. And I changed the gas alarm delay to five minutes last month, without asking anyone clinical.”',
            why: 'The alarm you turned down is exactly the safety net a failover test relies on. Saying so first changes how everyone plans.' },
          { moment: 'Generators or switch?', you: f.sawLogic ? 'You read the switch change record.' : f.sawGen ? 'You checked the generators.' : 'Neither.', match: !!f.sawLogic,
            expert: 'Read the change record: new transfer logic, approved, “tested” blank.',
            why: 'A ready generator is no use if the switch that moves the load onto it has never been tried.' },
          { moment: 'The alarm you changed', you: f.sawGas ? (f.alarmRestored ? 'You found it and restored it.' : 'You found it, and left it.') : 'You didn’t check.', match: !!(f.sawGas && f.alarmRestored),
            expert: 'Found the 5-minute delay with no clinical sign-off, and put it back to 10 seconds.',
            why: 'An alarm changed for convenience is still a safety system. Restore it before the moment it’s needed.' },
          { moment: 'Hana, from theatres', you: f.hanaWith ? 'What I changed; who depends; come to Graham.' : f.hanaAlone ? 'Raise it yourself.' : f.hanaDismissed ? '“Theatres have batteries.”' : 'You didn’t ask.', match: !!f.hanaWith,
            expert: 'Told Hana about the alarm, asked exactly who depended on air and power, and brought her to Graham.',
            why: 'Facilities knows the systems; theatres know the patients. A safe test plan needs both.' },
          { moment: 'Telling Graham', you: f.grahamEvidence ? 'Evidence, alarm owned, load bank then 2 am.' : f.grahamPartial ? 'A doubt.' : f.grahamAllGood ? '“All fine.”' : 'You didn’t talk to him.', match: !!f.grahamEvidence,
            expert: 'Gave Graham the change record, Lionel’s note and the alarm history, owned the alarm, and proposed load bank then 2 am.',
            why: 'Offering a safer way to get the test done makes it far easier to say “not at six”.' },
          { moment: '5:37 · “Good to cut mains?”', you: f.tested ? (f.lateTest ? 'Load bank first, please.' : f.froze ? 'You hesitated.' : 'Not at six; load bank, then 2 am.') : 'Go at six.', match: !!(f.tested && !f.lateTest && !f.froze),
            expert: '“Not at six. Load bank this morning, live tonight at 2 am, then we sign off.”',
            why: 'Testing before relying doesn’t cancel the test. It moves it to where a failure costs nothing.' }
        ]
      };
    },

    reflect: [
      'What has been changed at your work and approved, but never tested?',
      'Which alarm have you, or your team, turned down because it was annoying? Who else relies on it?',
      'When you test something risky, who outside your team should know first?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.tested) return 'endTested';
    return f.alarmRestored ? 'endCaught' : 'endSilent';
  }
})();
