/* Scenario: Twenty amps to spare.
   OT engineer track, scenario 8. Pairs with ScriptedOT module 08 (aerospace and microgrid:
   black-start under constraint).
   Working the budget and the procedure: a black start from batteries only works if the sums are
   right for what's actually connected, and a skipped step is a change to the sums.
   Skills: checking a load list against what's really on the bus; doing the arithmetic before
   agreeing to skip a step; owning a load list you wrote; getting real readings from a technician;
   re-sequencing instead of either skipping or blindly following.
   Details are deliberately general and simplified; a practitioner review is still to come.
   No real incident, film or attack technique. All people and places are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['twenty-amps'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(4, 37), OBI_AT = T(4, 15), PING = T(4, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= OBI_AT && !s.flags.obiCame ? 'obi' : 'hub'; }
  function back() { return { does: 'Back to the console', next: toHub }; }

  return {
    id: 'twenty-amps',
    title: 'Twenty amps to spare',
    length: 'about 10 minutes',
    company: 'Skerry Head Launch Site · Test stand 2',
    channel: 'stand2-power',
    start: T(4, 0), deadline: CALL, deadlineLabel: 'the 4:37 restart',
    first: 'start', late: 'decide',
    theme: 'operator',
    continuity: { prev: 'all-lights-green', prevTitle: 'All the lights are green',
      who: { key: 'amara', home: 'all-lights-green', name: 'Amara Diallo', initials: 'AD', color: '#2f7d6d', role: 'Bus operations controller, Westmere' },
      cold: { below: 40, text: 'You think about messaging Amara to say you’ve moved to a launch site. You don’t.' },
      lines: {
        good: 'Heard you’re at a launch site now! My drivers still talk about the night someone in the centre actually listened. Listen to whoever has the meter in their hand.',
        mixed: 'Heard you’re at a launch site now. Something I learned from the stadium night: do it in steps, and look between them.',
        poor: 'Heard you’re at a launch site now. Check the numbers with the people on the ground before you trust the screen.'
      } },
    rewind: true,
    remember: true,
    case: { at: ['celeste', 'decide'], pieces: [
      { flag: 'sawBudget', label: 'Inverter limit 400 A; procedure assumes 310 A' },
      { flag: 'sawLoads', label: 'Clean-room air handlers (70 A) not on the load list' },
      { flag: 'sawSkip', label: 'Skipping the shedding step adds 60 A: over the limit' }
    ] },

    setting: [
      'You’re a junior power systems engineer at **Skerry Head**, a small commercial launch site (fictional). Test stand 2 runs on its own **microgrid**: solar, a battery bank, and a link to the mainland grid.',
      'It’s **Tuesday, 4:00 am**. A fault an hour ago tripped the whole stand off the grid, and the grid link won’t be back until noon. The stand has to be **black-started** from the batteries, one load at a time, in a set order. A customer’s payload test is booked for **first light, 6:40**.'
    ],
    brief: [
      'Last month you wrote the **load list** for the black-start procedure: every load, its current, and the order they come back. Since then, the payload clean room was fitted with two new air handlers. You didn’t update the list.'
    ],

    cast: {
      celeste: { name: 'Celeste Park', initials: 'CP', role: 'Test director', color: '#b4572e',
                 history: 'Runs the stand like a clock. Has a customer who flew in from overseas, and no appetite for a slip.' },
      obi:     { name: 'Obi Nwosu', initials: 'ON', role: 'Electrical technician, on the pad', color: '#2f7d6d',
                 history: 'Twelve years on launch sites. Carries a clamp meter like other people carry a phone.' },
      ilse:    { name: 'Ilse Varga', initials: 'IV', role: 'Payload customer lead (by video)', color: '#6b4fb3', hidden: true,
                 history: 'Calm and exacting. Her payload is in the clean room, and it needs clean, cool air.' }
    },
    trust: { celeste: 55, obi: 45 },

    objectives: {
      title: 'Safety and security ideas this touched',
      note: 'Principles from industrial safety and OT practice, including NIST SP 800-82, at the level of ideas rather than clauses. Details here are simplified and fictional.',
      items: [
        '**Restoration under constraint:** a black start works within hard limits (here, the battery inverter’s current). The order of loads is how you stay inside them.',
        '**Configuration management:** a procedure is only as good as its inputs. When the plant changes, the load list and sequence change with it.',
        '**Don’t skip steps without redoing the sums:** a skipped step is a change to the procedure, and needs the same arithmetic as the original.',
        '**Measure, don’t assume:** a clamp-meter reading on the real load beats a number on a list.'
      ]
    },
    further: {
      text: 'For the technical side, how black starts are planned under tight power budgets, see ScriptedOT:',
      label: '08 · Aerospace and microgrid: black-start under constraint',
      href: 'https://clarkngo.github.io/scripted-ot/modules/08-apollo-13.html'
    },

    nodes: {
      start: {
        label: '“Skip step 4”',
        msgs: [
          { sys: '**Tuesday, 4:00 am.** The stand 2 power console.' },
          { from: 'celeste', text: 'We need power by 5:15 to make first light. **Let’s skip step 4, the load-shedding step; it takes twenty-five minutes and the heaters are tiny.** Restart at 4:37. Can you confirm the budget’s fine?' }
        ],
        ask: 'Celeste is waiting.',
        choices: [
          { say: 'Let me do the sums before we skip anything. My load list doesn’t include the clean room’s new air handlers.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('celeste', -2); }, next: toHub },
          { say: 'Should be fine. The heaters are small, the load list has twenty amps to spare, and skipping step 4 saves twenty-five minutes.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('celeste', 3); }, next: toHub },
          { say: 'I’ll go through the procedure’s power budget step by step and confirm before the restart at 4:37.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At the power console',
        after: {
          soc: { from: 'celeste', text: 'Plenty of battery, then.', ping: false },
          budget: { sys: 'You write 400, 310 and 90 on the whiteboard.' },
          loads: { sys: 'Under 90 on the whiteboard, you write: minus 70.' },
          skip: { sys: 'The whiteboard now ends in a negative number.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'celeste', text: 'Not what I wanted to hear. Do the sums, fast.' }];
            if (s.flags.promised) return [{ from: 'celeste', text: 'Good. Skipping it, then.' }];
            return [{ from: 'celeste', text: 'Quickly. First light doesn’t wait.' }];
          }
          var out = [];
          if (s.flags.obiReply) {
            out.push(s.flags.obiReply === 'dismissed' ? { sys: 'Obi signs off.' } : { from: 'obi', text: 'Standing by.' });
            delete s.flags.obiReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' am**. ' + (CALL - s.t) + ' minutes to the restart.' });
          if (s.t >= PING && !s.flags.celestePinged && !s.flags.talkedCeleste) {
            s.flags.celestePinged = true;
            out.push({ from: 'celeste', text: 'Seven minutes. **Are we skipping step 4 or not?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Check the battery state of charge', cost: 3, show: function (s) { return !s.flags.sawSoc; }, effect: function (s) { s.flags.sawSoc = true; }, next: 'soc' },
          { does: 'Read the procedure’s power budget', cost: 4, show: function (s) { return !s.flags.sawBudget; }, effect: function (s) { s.flags.sawBudget = true; }, next: 'budget' },
          { does: 'Compare your load list with what’s connected', cost: 6, show: function (s) { return !s.flags.sawLoads; }, effect: function (s) { s.flags.sawLoads = true; }, next: 'loads' },
          { does: 'Work out the current if step 4 is skipped', cost: 5, show: function (s) { return s.flags.sawBudget && !s.flags.sawSkip; }, effect: function (s) { s.flags.sawSkip = true; }, next: 'skip' },
          { does: 'Re-sequence: air handlers after the heaters are shed', cost: 4, show: function (s) { return s.flags.sawLoads && s.flags.sawSkip && !s.flags.resequenced; }, next: 'reseq' },
          { does: 'Radio Obi on the pad', cost: 2, show: function (s) { return !s.flags.obiCame; }, effect: function (s) { s.flags.obiCalled = true; }, next: 'obi' },
          { does: 'Talk to Celeste', cost: 4, show: function (s) { return !s.flags.talkedCeleste; }, next: 'celeste' },
          { does: 'Go to the restart', next: 'decide' }
        ]
      },

      soc: {
        label: 'Battery state',
        msgs: [
          { evidence: 'Battery bank · stand 2\n  state of charge        82%\n  energy available       ~6 hours at restart load\n  inverter rating        400 A (trips above, 2 s)',
            label: 'Battery' },
          { sys: 'Plenty of energy. But energy isn’t the limit tonight: current is. The inverter trips above 400 A.' }
        ],
        choices: [back()]
      },
      budget: {
        label: 'The procedure’s budget',
        msgs: [
          { evidence: 'BS-2 Black start · power budget\n  step 1  control & comms          40 A\n  step 2  pad lighting, safety      55 A\n  step 3  propellant conditioning 185 A\n  step 4  shed hangar heaters       (−60 A)\n  step 5  clean room lights, sensors 30 A\n  peak with step 4 done            310 A   inverter limit 400 A   margin 90 A',
            label: 'Budget', note: 'The procedure’s peak is 310 A against a 400 A inverter limit, a 90 A margin, but only if step 4 sheds the hangar heaters first.' },
          { sys: 'The budget works with step 4. The question is what happens without it, and whether the list is right.' }
        ],
        choices: [back()]
      },
      loads: {
        label: 'Load list against the bus',
        msgs: [
          { evidence: 'Loads connected to stand 2 bus (from the panel schedule)\n  everything on your load list       ✓\n  NOT on your list:  clean room air handlers AH-3, AH-4\n     added 3 weeks ago, auto-restart ON, ~70 A combined',
            label: 'Loads', note: 'Two clean-room air handlers, about 70 A together, are on the bus but not on your load list, and they restart on their own as soon as power returns.' },
          { sys: 'The real peak is about 380 A, not 310. The margin isn’t 90 amps. It’s **twenty**.' }
        ],
        choices: [back()]
      },
      skip: {
        label: 'If step 4 is skipped',
        msgs: [
          { evidence: 'Peak current, step 4 skipped\n  procedure loads                   310 A\n  + hangar heaters (not shed)        60 A\n  + AH-3/AH-4 (not on the list)     70 A\n  total                            ~440 A   inverter limit 400 A   OVER by 40 A',
            label: 'Sums', note: 'Skipping the shedding step adds the 60 A heaters. With the unlisted air handlers, the peak is about 440 A, over the inverter’s 400 A limit. The inverter would trip.' },
          { sys: 'If the inverter trips mid-restart, the batteries are left low and the stand waits for the grid at noon. First light is gone either way.' }
        ],
        choices: [back()]
      },
      reseq: {
        label: 'Re-sequence',
        enter: function (s) { s.flags.resequenced = true; },
        msgs: [{ sys: 'You mark up the procedure: set AH-3/AH-4 to manual restart, keep step 4, and bring the air handlers on as a new **step 6**, after the heaters are shed. Peak: **380 A**, 20 A inside the limit. You sign the change and put it in front of Celeste.' }],
        choices: [back()]
      },

      obi: {
        label: 'Obi, on the radio',
        enter: function (s) { s.flags.obiCame = true; },
        msgs: function (s) {
          return s.flags.obiCalled
            ? [{ from: 'obi', text: 'Obi on the pad. What do you need?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' am**. The radio clicks.' },
               { from: 'obi', text: 'Obi on the pad. **Those new air handlers in the clean room: are they on your restart list?** They kick in the second they see power.' }];
        },
        ask: 'Obi has a clamp meter and twelve years of launch sites.',
        choices: [
          { say: 'They’re not, and that’s my mistake. Can you switch them to manual restart, clamp them when we bring them on, and stay by the clean room panel during the restart? Shout if anything climbs.',
            cost: 5, tag: 'collab', effect: function (s, a) { s.flags.obiWith = true; a.trust('obi', 10); }, next: 'obiReport' },
          { say: 'Can you stand by in case we need you during the restart? I’ll call you on the radio if anything looks off.', cost: 5, effect: function (s, a) { s.flags.obiWait = true; s.flags.obiReply = 'wait'; a.trust('obi', -2); }, next: 'hub' },
          { say: 'The procedure covers it. Every load’s on the list, and the budget has margin, so we should be fine. Thanks for checking.', cost: 5, effect: function (s, a) { s.flags.obiDismissed = true; s.flags.obiReply = 'dismissed'; a.trust('obi', -8); }, next: 'hub' }
        ]
      },
      obiReport: {
        label: 'Obi at the panel',
        msgs: [
          { from: 'obi', text: 'Both on manual now. Their nameplates say 34 A each, and **they pull nearly double that for a few seconds when they start.** I’ll bring them on one at a time when you say.' },
          { sys: 'The real loads, measured and controlled by a person at the panel: the list alone wouldn’t have told you about the starting surge.' }
        ],
        choices: [back()]
      },

      celeste: {
        label: 'Talk to Celeste',
        enter: function (s) { s.flags.talkedCeleste = true; },
        msgs: function (s) { return [{ from: 'celeste', text: s.flags.celestePinged ? 'So, skipping it?' : 'Well? Budget?' }]; },
        ask: 'Celeste has a customer waiting for first light.',
        choices: [
          { say: 'We can’t skip step 4. My load list missed the new air handlers, about 70 A, so the real margin is 20 A, not 90. Skipping it trips the inverter. I’ve re-sequenced with Obi, and we still make first light.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawBudget && s.flags.sawLoads && s.flags.sawSkip && s.flags.resequenced; },
            effect: function (s, a) { s.flags.celesteEvidence = true; s.flags.owned = true; a.trust('celeste', 6); }, next: 'celesteYes' },
          { say: 'I don’t think we should skip step 4. The budget’s tighter than it looks, and I want to be sure before we try.', cost: 3,
            show: function (s) { return s.flags.sawBudget || s.flags.sawLoads || s.flags.sawSkip; }, effect: function (s) { s.flags.celestePartial = true; }, next: toHub },
          { say: 'Budget looks fine. The heaters are small, the procedure shows ninety amps of margin, and we’d save twenty-five minutes.', cost: 3, effect: function (s) { s.flags.celesteAllGood = true; }, next: toHub }
        ]
      },
      celesteYes: {
        label: 'Celeste, at the whiteboard',
        msgs: [{ from: 'celeste', text: 'Twenty amps. …Fine. I’d rather be twenty-five minutes late than six hours late. **Ilse will call before the restart. Tell her the plan yourself; she likes numbers.**' }],
        choices: [back()]
      },

      decide: {
        label: '4:37 · Restart',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: function (s) {
          return [
            { sys: '**4:37 am.** The restart is ready. Ilse calls on video from the customer room.' },
            { from: 'ilse', text: s.flags.celesteEvidence ? 'Celeste says you changed the restart plan. **Talk me through it: will my payload have air by first light?**' : 'Celeste says you might skip a step to save time. **Will my payload have clean air by first light?**' }
          ];
        },
        ask: 'Ilse’s payload is in the clean room.',
        call: { from: 'ilse', kind: 'video', seconds: 35 },
        choices: [
          { say: 'Yes. We keep load-shedding, then bring your air handlers on one at a time with Obi at the panel, inside the inverter’s limit. Clean air by about 5:30; first light still works.',
            tag: 'plan', show: function (s) { return s.flags.celesteEvidence; },
            effect: function (s) { s.flags.procedure = true; }, next: route },
          { say: 'We’re following the procedure as written. No skipped steps, so it takes a little longer, but it’s safe.',
            show: function (s) { return !s.flags.celesteEvidence; },
            effect: function (s) { s.flags.procedure = true; s.flags.asWritten = true; }, next: route },
          { say: 'We’re skipping a slow step, so you’ll have air sooner, and we still make first light with time to spare.',
            show: function (s) { return !s.flags.celesteEvidence; },
            effect: function (s) { s.flags.skipped = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Celeste answers Ilse.',
            effect: function (s) { s.flags.froze = true; if (s.flags.celesteEvidence) s.flags.procedure = true; else s.flags.skipped = true; }, next: route }
        ]
      },

      endRestored: {
        label: 'Restored inside the margin',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'restored'; if (s.flags.obiWith) a.trust('obi', 4); },
        msgs: function (s) {
          return [
            { sys: 'Step by step, the stand comes back. The peak reads **381 A**. ' + (s.flags.obiWith ? 'Obi brings the air handlers on one at a time, and the surge never passes 390.' : 'The air handlers come on after the heaters, and the surge peaks at 396 A: closer than anyone liked.') + ' The clean room has air at 5:31.' },
            { from: 'ilse', text: 'First light, as booked. And I understood the plan. Thank you.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endSlow: {
        label: 'Restarted, the hard way',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'slow'; a.trust('celeste', -3); },
        msgs: function (s) {
          return [
            { sys: 'The procedure runs as written, step 4 included. But at power-up the unlisted air handlers restart by themselves, in the middle of step 3. ' + (s.flags.obiWith ? 'Obi trips them by hand within seconds; the inverter holds.' : 'The inverter hits its limit and trips. The second attempt, with the air handlers switched off by hand, takes an hour.') },
            { sys: s.flags.obiWith ? 'The restart finishes twenty minutes late. First light is tight, but made.' : 'The payload test slips to the afternoon.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endTrip: {
        label: 'Over the limit',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'trip'; a.trust('celeste', -8); a.trust('obi', -6); },
        msgs: [
          { sys: 'Step 4 is skipped. At step 5, with the heaters still on and the air handlers restarting by themselves, the current hits about 440 A. **The inverter trips.** The restart attempt has drained the batteries too far to try again.' },
          { sys: 'The stand waits for the grid at noon. The payload sits in a warming clean room for seven hours, and the customer’s test moves to Thursday.' },
          { from: 'obi', text: 'I asked if those air handlers were on the list.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A week later · Black-start rules',
        final: true,
        msgs: [
          { sys: '**A week later.** The site is reviewing its black-start procedures.' },
          { from: 'celeste', text: '**What changes?**' }
        ],
        ask: 'Celeste is writing it down.',
        choices: [
          { say: 'The load list is checked against panels each campaign and updated with every change. Any change to the sequence is worked against the budget first. The margin is in the procedure, and auto-restarts are listed.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('celeste', 4); a.trust('obi', 4); }, next: 'END' },
          { say: 'Never skip a step, whatever happens. The procedure is there so nobody has to decide under pressure.', effect: function (s) { s.flags.neverRule = true; }, next: 'END' },
          { say: 'Buy a bigger inverter. More headroom means a missed load can never trip us again, whatever gets added.', effect: function (s) { s.flags.biggerRule = true; }, next: 'END' },
          { say: 'Leave it to the test director’s judgement. They know the mission, the timeline and the risks best.', effect: function (s, a) { s.flags.judgeRule = true; a.trust('obi', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        restored: { color: '#1f7a4d', title: f.froze ? 'Restored, with Celeste explaining' : 'Restored inside the margin', text: 'You did the sums on what was really connected, kept the step that kept you inside the limit, and re-sequenced the load you’d missed.' },
        slow:     { color: '#a86a00', title: 'Restarted, the hard way', text: 'Following the procedure as written was safer than skipping it, but the procedure was missing a 70 A load, and it found you.' },
        trip:     { color: '#b3362f', title: 'Over the limit', text: 'A skipped step and a missing load, on a budget nobody re-checked. The inverter did its job, and the batteries paid for it.' }
      };
      var o = outcomes[f.outcome] || outcomes.trip;

      var ev = (f.sawBudget ? 1 : 0) + (f.sawLoads ? 1 : 0) + (f.sawSkip ? 1 : 0);
      if (!ev && f.sawSoc) ev = 1;
      var evNote = [
        'You went to the restart without doing any sums.',
        f.sawSoc && !f.sawBudget && !f.sawLoads && !f.sawSkip ? 'You checked the battery charge. Energy wasn’t the limit; current was.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawBudget ? 'the budget' : '', f.sawLoads ? 'the missing load' : '', f.sawSkip ? 'what skipping costs' : ''].filter(Boolean).join(' and ') + '.',
        'The budget, what’s actually connected, and the sums for the skipped step.'][ev];

      var told = f.celesteEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.celestePartial) ? 1 : 0;
      var suNote = [
        f.celesteAllGood || f.promised ? 'You told Celeste the budget was fine.' : 'Celeste never heard the sums.',
        f.ownedEarly && !told ? 'You owned the load list at 4:00, but never brought back the numbers.' : 'You raised a worry, without numbers Celeste could act on.',
        'You gave Celeste the numbers, but not that the list was yours.',
        'You gave Celeste the numbers and a new sequence, and owned the load list you hadn’t updated.'][su];

      var dp = f.outcome === 'restored' ? (f.froze || f.asWritten ? 2 : 3) : f.outcome === 'slow' ? (f.obiWith ? 2 : 1) : 0;
      var dpNote = [
        'You skipped a step without redoing the sums, onto a budget with a missing load.',
        'You followed the procedure, but didn’t fix the load list it depended on.',
        f.froze ? 'The plan was right, but you hesitated and Celeste explained it.' : f.asWritten && f.outcome === 'restored' ? 'You’d re-sequenced it, but never told Celeste or the customer why.' : 'Obi saved the restart; the procedure itself still had the hole in it.',
        'Kept the step, re-sequenced the missing load, and stayed 20 amps inside the limit.'][dp];

      var co = f.obiWith ? 3 : f.obiWait ? 1 : 0;
      var coNote = [
        f.obiDismissed ? 'Obi asked if the air handlers were on your list. You said the procedure covered it.' : 'You never asked Obi what was really on the bus.',
        'You had Obi stand by, without asking what he could measure or control.',
        '',
        'You owned the mistake to Obi, had him put the air handlers on manual, and measure them at the panel.'][co];

      var bg = f.rules ? 3 : f.neverRule ? 2 : f.biggerRule ? 1 : 0;
      if (f.skipped) bg = Math.min(bg, 1);
      var bgNote = [
        'Judgement on the night, without the sums, is how a step got skipped.',
        f.skipped ? 'Tonight a step was skipped without the sums. Whatever the rules say, that happened.' : 'A bigger inverter moves the limit. A load list nobody updates will find the new one.',
        'Never skipping is safer, but tonight the procedure itself was wrong. Rules need to keep the inputs right too.',
        'Load lists checked against reality, sums before any sequence change, a visible margin, and auto-restarts listed.'][bg];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: budget, loads and the sums', score: ev, note: evNote },
          { name: 'Speaking up, and owning the load list', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Obi', score: co, note: coNote },
          { name: 'Working the budget and the procedure', score: bg, note: bgNote }
        ],
        experts: [
          { moment: '4:00 · “Skip step 4”', you: first, match: !!f.acked,
            expert: '“Let me do the sums before we skip anything. And my load list doesn’t include the clean room’s new air handlers.”',
            why: 'A skipped step changes the arithmetic. Saying your list is out of date before anyone relies on it is the cheap moment.' },
          { moment: 'Charge or current?', you: f.sawBudget ? 'You read the budget.' : f.sawSoc ? 'You checked the charge.' : 'Neither.', match: !!f.sawBudget,
            expert: 'Read the budget: 310 A peak against a 400 A inverter, with step 4.',
            why: 'Plenty of energy doesn’t help if the current limit trips you. Know which constraint binds.' },
          { moment: 'What’s really connected?', you: f.sawLoads ? (f.resequenced ? 'You found the air handlers and re-sequenced.' : 'You found them, and left the sequence.') : 'You didn’t check.', match: !!(f.sawLoads && f.resequenced),
            expert: 'Compared the list with the panel schedule, found AH-3/AH-4, and moved them after the heaters were shed.',
            why: 'Neither skipping nor blindly following fixes a wrong input. Re-sequencing does.' },
          { moment: 'Obi, on the radio', you: f.obiWith ? 'My mistake; manual restart; clamp them.' : f.obiWait ? 'Stand by.' : f.obiDismissed ? '“The procedure covers it.”' : 'You didn’t ask.', match: !!f.obiWith,
            expert: 'Owned the missing air handlers, had Obi put them on manual, and measure them at the panel.',
            why: 'The technician with a meter knows the real load, including the starting surge no list shows.' },
          { moment: 'Telling Celeste', you: f.celesteEvidence ? 'The sums, the list owned, a new sequence.' : f.celestePartial ? 'A worry.' : f.celesteAllGood ? '“Looks fine.”' : 'You didn’t talk to her.', match: !!f.celesteEvidence,
            expert: 'Gave Celeste the 20 A margin, the 40 A overrun if skipped, owned the list, and a sequence that still makes first light.',
            why: 'A no with numbers and a plan that keeps the goal is far easier to accept than a no on its own.' },
          { moment: '4:37 · “Will my payload have air?”', you: f.procedure ? (f.asWritten ? 'Procedure as written.' : f.froze ? 'You hesitated.' : 'The new sequence, with numbers.') : 'Skip a step.', match: !!(f.procedure && !f.asWritten && !f.froze),
            expert: '“Yes: shedding step kept, air handlers after, one at a time. Twenty amps inside the limit. Air by 5:30.”',
            why: 'The customer can trust a plan she can follow. Numbers she understands are part of the answer.' }
        ]
      };
    },

    reflect: [
      'What list or inventory at your work is a month out of date? What depends on it?',
      'When someone asks to skip a step, how do you check what it was protecting?',
      'Who at your work carries the meter, and when did you last ask what it says?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.skipped) return 'endTrip';
    return f.resequenced ? 'endRestored' : 'endSlow';
  }
})();
