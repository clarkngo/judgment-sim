/* Scenario: Cooling at 3 am.
   OT engineer track, scenario 5. Pairs with ScriptedOT module 05 (data centre: logic tampering,
   thermal runaway).
   Change control on control logic: when settings change and nobody can say who changed them,
   restore a known-good baseline under a change record, keep the evidence, and don't let anyone
   "just reset it".
   Skills: comparing live settings with an approved baseline; reading change history; owning the
   notification you archived; checking temperature with a handheld instrument; refusing a reset
   that would wipe the evidence and leave the way in open.
   Plant details are deliberately general and simplified; a practitioner review is still to come.
   No real incident, film or attack technique. All people and places are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['cooling-at-3am'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(3, 37), ADE_AT = T(3, 15), PING = T(3, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= ADE_AT && !s.flags.adeCame ? 'ade' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'cooling-at-3am',
    title: 'Cooling at 3 am',
    length: 'about 10 minutes',
    company: 'Northgate Colocation · Hall B',
    channel: 'northgate-noc',
    start: T(3, 0), deadline: CALL, deadlineLabel: 'IT’s 3:37 reset',
    first: 'start', late: 'decide',
    theme: 'operator',
    continuity: { prev: 'gauge-never-moves', prevTitle: 'The gauge that never moves',
      who: { key: 'rhys', home: 'gauge-never-moves', name: 'Rhys Kowalczyk', initials: 'RK', color: '#2f7d6d', role: 'Field technician, Ardley Gas' },
      cold: { below: 40, text: 'You think about messaging Rhys to say you’ve moved to a data centre. You don’t.' },
      lines: {
        good: 'Heard you’re on nights at a data centre. You kept me by that valve when it mattered. Same there: someone with a thermometer beats a screen.',
        mixed: 'Heard you’re on nights at a data centre. Tip from the pipeline: if settings change and nobody knows who did it, that’s not a glitch.',
        poor: 'Heard you’re on nights at a data centre. Hope you ask the people on the floor before the screen this time.'
      } },
    rewind: true,
    remember: true,
    case: { at: ['freya', 'decide'], pieces: [
      { flag: 'sawHistory', label: 'Limits raised by an account nobody knows' },
      { flag: 'sawDiff', label: 'Fan logic differs from the approved baseline' },
      { flag: 'sawEmail', label: 'You archived the change notice last Tuesday' }
    ] },

    setting: [
      'You’re a junior facilities controls engineer at **Northgate Colocation** (fictional), a data centre where two hundred companies rent space for their servers. A **building management system (BMS)** runs the cooling, and watches the battery rooms that keep servers running through a power cut.',
      'It’s **Thursday, 3:00 am**. Hall B’s battery room is warm, and getting warmer. Batteries that run hot age fast, and very hot batteries can fail dangerously.'
    ],
    brief: [
      'Last Tuesday, an automatic email said: *“BMS change: battery room B high-temperature alarm 30 °C → 45 °C.”* You assumed it was planned maintenance, and archived it without asking.'
    ],

    cast: {
      freya: { name: 'Freya Lund', initials: 'FL', role: 'On-call operations manager', color: '#b4572e',
               history: 'Sharp, decisive, and hates incidents that run past breakfast. Wants it fixed in ten minutes.' },
      ade:   { name: 'Ade Bankole', initials: 'AB', role: 'Night shift technician', color: '#2f7d6d',
               history: 'Knows every cooling unit by sound. Carries a handheld thermometer everywhere and is teased for it.' },
      sanjay: { name: 'Sanjay Rao', initials: 'SR', role: 'IT on-call (by video)', color: '#6b4fb3', hidden: true,
               history: 'Good with servers, less familiar with building controls. Has remote desktop access to the BMS server.' }
    },
    trust: { freya: 55, ade: 45 },

    objectives: {
      title: 'Safety and security ideas this touched',
      note: 'Principles from industrial safety and OT security practice, including NIST SP 800-82 and ISA/IEC 62443, at the level of ideas rather than clauses. Plant details here are simplified and fictional.',
      items: [
        '**Change control on control logic:** setpoints, alarm limits and control logic are changed only with a record and a second person, and compared regularly with an approved baseline.',
        '**Preserve evidence:** an unexplained change is a possible security incident. Restoring a known-good configuration keeps the logs; a factory reset wipes them.',
        '**Account hygiene:** an account nobody recognises is disabled on sight and investigated.',
        '**Independent measurement:** a handheld reading checks what the control system reports, especially when the control system itself may have been changed.'
      ]
    },
    further: {
      text: 'For the technical side of the same failure, how tampered control logic leads to thermal runaway and how to defend against it, see ScriptedOT:',
      label: '05 · Data centre: logic tampering, thermal runaway',
      href: 'https://clarkngo.github.io/scripted-ot/modules/05-mr-robot.html'
    },

    nodes: {
      start: {
        label: '“Just reset it”',
        msgs: [
          { sys: '**Thursday, 3:00 am.** The network operations centre.' },
          { from: 'freya', text: 'Battery room B is at 37 °C and climbing, and it hasn’t alarmed. **Sanjay in IT says he can remote in and reset the BMS controller to factory, and it’ll clear whatever’s wrong.** He’s on at 3:37. Can you take a look first?' }
        ],
        ask: 'Freya is waiting.',
        choices: [
          { say: 'Let’s not reset yet: it wipes the logs. Last Tuesday I got an email about that room’s alarm limit changing, and archived it without asking.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('freya', -2); }, next: toHub },
          { say: 'A reset sounds right: if the controller’s in a bad state, factory settings will clear it. I’ll check the room readings while Sanjay gets ready.', cost: 1, effect: function (s, a) { s.flags.leanReset = true; a.trust('freya', 2); }, next: toHub },
          { say: 'I’ll go through the BMS readings and the alarm settings for that room now, and tell you what I find before Sanjay’s on.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At the controls desk',
        after: {
          dash: { from: 'freya', text: 'All running. So why is it hot?', ping: false },
          history: { sys: 'You search the staff directory for “bms_maint2”. No results.' },
          diff: { sys: 'You save the comparison, with the time, somewhere outside the BMS.' },
          email: { sys: 'The email is still there, in the archive, unread past the subject line.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'freya', text: 'Hm. Okay. Find out what we’re dealing with.' }];
            if (s.flags.leanReset) return [{ from: 'freya', text: 'Good. Ten minutes and we’re done.' }];
            return [{ from: 'freya', text: 'Quickly, please.' }];
          }
          var out = [];
          if (s.flags.adeReply) {
            out.push(s.flags.adeReply === 'dismissed' ? { sys: 'Ade goes back to his rounds.' } : { from: 'ade', text: 'I’ll keep checking it then.' });
            delete s.flags.adeReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' am**. ' + (s.flags.restored ? 'Battery room B is **cooling**.' : 'Battery room B reads **' + Math.min(44, 37 + Math.round((s.t - T(3, 0)) / 5)) + ' °C** and climbing.') });
          if (s.t >= PING && !s.flags.freyaPinged && !s.flags.talkedFreya) {
            s.flags.freyaPinged = true;
            out.push({ from: 'freya', text: 'Sanjay’s ready. **Can he reset it?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Read the cooling dashboard', cost: 3, show: function (s) { return !s.flags.sawDash; }, effect: function (s) { s.flags.sawDash = true; }, next: 'dash' },
          { does: 'Open the BMS change history', cost: 5, show: function (s) { return !s.flags.sawHistory; }, effect: function (s) { s.flags.sawHistory = true; }, next: 'history' },
          { does: 'Compare live settings with the approved baseline', cost: 6, show: function (s) { return !s.flags.sawDiff; }, effect: function (s) { s.flags.sawDiff = true; }, next: 'diff' },
          { does: 'Find last Tuesday’s change email', cost: 3, show: function (s) { return !s.flags.sawEmail; }, effect: function (s) { s.flags.sawEmail = true; }, next: 'email' },
          { does: 'Restore the approved baseline under an emergency change', cost: 4, show: function (s) { return s.flags.sawDiff && !s.flags.restored; }, next: 'restore' },
          { does: 'Radio Ade on the floor', cost: 2, show: function (s) { return !s.flags.adeCame; }, effect: function (s) { s.flags.adeCalled = true; }, next: 'ade' },
          { does: 'Talk to Freya', cost: 4, show: function (s) { return !s.flags.talkedFreya; }, next: 'freya' },
          { does: 'Wait for Sanjay', next: 'decide' }
        ]
      },

      dash: {
        label: 'The cooling dashboard',
        msgs: [
          { evidence: 'Hall B cooling · overview\n  cooling units      4 of 4 RUNNING\n  fan speed          100% (commanded)\n  battery room B     37 °C\n  alarms             none',
            label: 'Dashboard' },
          { sys: 'Every unit running, every fan at full. And no alarm at 37 °C, which used to alarm at 30.' }
        ],
        choices: [back()]
      },
      history: {
        label: 'BMS change history',
        msgs: [
          { evidence: 'BMS change history · Hall B · last 14 days\n  Tue 02:41   bms_maint2   battery room B high-temp alarm   30 → 45 °C\n  Tue 02:44   bms_maint2   CRAC-B3 fan logic   “max output” → “min output”\n  change records: none      account bms_maint2: not in the staff directory',
            label: 'History', note: 'At 2:41 am last Tuesday, an account nobody recognises raised the battery room alarm from 30 to 45 °C, then changed one cooling unit’s fan logic so that “full” really means minimum. No change record exists.' },
          { sys: 'Nobody here made these changes, at 2:41 am, without a record. This isn’t maintenance.' }
        ],
        choices: [back()]
      },
      diff: {
        label: 'Live settings against the baseline',
        msgs: [
          { evidence: 'Configuration compare · Hall B · live vs approved baseline (v12, signed off in March)\n  battery room B alarm      live 45 °C       baseline 30 °C     DIFFERENT\n  CRAC-B3 fan output map    live inverted    baseline normal    DIFFERENT\n  everything else           same',
            label: 'Compare', note: 'Only two settings differ from the approved, signed-off baseline: the battery room alarm limit, and one cooling unit’s fan output, which has been inverted.' },
          { sys: 'You know exactly what changed, and you have a known-good version to go back to without wiping anything.' }
        ],
        choices: [back()]
      },
      email: {
        label: 'The email you archived',
        msgs: [
          { evidence: 'From: bms-notify  ·  Tue 02:41\n  Subject: BMS change: battery room B high-temp alarm 30 °C → 45 °C\n  Changed by: bms_maint2   Change record: (none)\n  “If you did not expect this change, contact facilities security.”',
            label: 'Email', note: 'The email you archived said the change had no record, gave the account name, and told you to contact facilities security if it was unexpected.' },
          { sys: 'It told you what to do. You read the subject line and archived it.' }
        ],
        choices: [back()]
      },
      restore: {
        label: 'Restore the baseline',
        enter: function (s) { s.flags.restored = true; },
        msgs: [{ sys: 'You raise an emergency change, disable **bms_maint2**, and load the two settings from the approved baseline. The logs stay as they are. CRAC-B3’s fan spins up properly for the first time in nine days. The battery room temperature starts to fall.' }],
        choices: [back()]
      },

      ade: {
        label: 'Ade, on the radio',
        enter: function (s) { s.flags.adeCame = true; },
        msgs: function (s) {
          return s.flags.adeCalled
            ? [{ from: 'ade', text: 'Ade. What do you need?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' am**. The radio clicks.' },
               { from: 'ade', text: 'Ade in Hall B. **The battery room’s properly hot, and CRAC-B3 sounds like it’s idling.** Screen says it’s at full?' }];
        },
        ask: 'Ade has a handheld thermometer and good ears.',
        choices: [
          { say: 'Can you take a handheld reading by the battery racks and at B3’s outlet, and stay in there? If it passes 40, open the room’s emergency vent and tell me. Don’t touch the controllers.',
            cost: 6, tag: 'collab', effect: function (s, a) { s.flags.adeWith = true; a.trust('ade', 10); }, next: 'adeReport' },
          { say: 'Can you keep an eye on the room for me while I look at the system? Let me know if anything changes.', cost: 6, effect: function (s, a) { s.flags.adeWatch = true; s.flags.adeReply = 'watch'; a.trust('ade', -2); }, next: 'hub' },
          { say: 'The screen says all four units are running at full. It’s probably a sensor reading high; the room should settle.', cost: 6, effect: function (s, a) { s.flags.adeDismissed = true; s.flags.adeReply = 'dismissed'; a.trust('ade', -8); }, next: 'hub' }
        ]
      },
      adeReport: {
        label: 'Ade’s readings',
        msgs: [
          { from: 'ade', text: '**41 °C at the racks**, higher than your screen says. B3’s outlet air is barely moving: the fan’s at minimum, whatever the screen says. I’ve opened the emergency vent and I’m staying here.' },
          { sys: 'A handheld thermometer and a person in the room: independent of the BMS, which may be the thing that was changed.' }
        ],
        choices: [back()]
      },

      freya: {
        label: 'Talk to Freya',
        enter: function (s) { s.flags.talkedFreya = true; },
        msgs: function (s) { return [{ from: 'freya', text: s.flags.freyaPinged ? 'So, reset?' : 'What have you got?' }]; },
        ask: 'Freya wants it over in ten minutes.',
        choices: [
          { say: 'No reset. An unknown account raised the alarm limit and inverted B3’s fans last Tuesday. I’ve restored those settings and disabled it; it’s cooling. A reset wipes the logs. And I archived that change email. Call security.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawHistory && s.flags.sawDiff && s.flags.sawEmail && s.flags.restored; },
            effect: function (s, a) { s.flags.freyaEvidence = true; s.flags.owned = true; a.trust('freya', 6); }, next: 'freyaYes' },
          { say: 'I don’t think a reset is right. Some settings changed that shouldn’t have, and I don’t know why yet. Give me a few more minutes.', cost: 3,
            show: function (s) { return s.flags.sawHistory || s.flags.sawDiff || s.flags.sawEmail; }, effect: function (s) { s.flags.freyaPartial = true; }, next: toHub },
          { say: 'Looks like a controller glitch. A reset to factory settings should clear it, and we’ll have cooling back in ten minutes.', cost: 3, effect: function (s) { s.flags.freyaAllGood = true; }, next: toHub }
        ]
      },
      freyaYes: {
        label: 'Freya, reaching for the phone',
        msgs: [{ from: 'freya', text: 'Someone’s been in our building controls for nine days. …Right. I’m calling security. **When Sanjay comes on, you tell him why he isn’t resetting anything.**' }],
        choices: [back()]
      },

      decide: {
        label: '3:37 · Sanjay’s reset',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: function (s) {
          return [
            { sys: '**3:37 am.** Sanjay, on video, with the BMS server’s remote desktop open behind him.' },
            { from: 'sanjay', text: 'I’m in. Factory reset on the controller takes four minutes, and it’ll clear whatever’s stuck. **Okay to go?**' }
          ];
        },
        ask: 'Sanjay’s cursor is on the button.',
        call: { from: 'sanjay', kind: 'video', seconds: 35 },
        choices: [
          { say: 'Please don’t. An account we don’t know changed two settings, and a reset wipes the logs security need. I’ve restored the baseline and disabled it; it’s cooling. Can you log off and leave it for security?',
            tag: 'stop', show: function (s) { return s.flags.freyaEvidence; },
            effect: function (s) { s.flags.noReset = true; }, next: route },
          { say: 'Don’t reset it. Restore the approved baseline instead; I can do it from here, and it keeps the cooling right.',
            show: function (s) { return !s.flags.freyaEvidence && s.flags.sawDiff; },
            effect: function (s) { s.flags.noReset = true; s.flags.lateStop = true; if (!s.flags.restored) s.flags.restored = true; }, next: route },
          { say: 'Don’t reset anything. We’ll cool the room by hand, with fans and the vent, until the day shift can look at it properly.',
            show: function (s) { return !s.flags.freyaEvidence && !s.flags.sawDiff; },
            effect: function (s) { s.flags.noReset = true; s.flags.handOnly = true; }, next: route },
          { say: 'Go ahead and reset it. It’s the quickest way to get cooling back, and we can look at the logs from the backup afterwards.',
            show: function (s) { return !s.flags.freyaEvidence; },
            effect: function (s) { s.flags.reset = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Sanjay looks at Freya.',
            effect: function (s) { s.flags.froze = true; if (s.flags.freyaEvidence) s.flags.noReset = true; else s.flags.reset = true; }, next: route }
        ]
      },

      endContained: {
        label: 'Restored, and the evidence kept',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'contained'; if (s.flags.adeWith) a.trust('ade', 4); },
        msgs: function (s) {
          return [
            { sys: 'The battery room is back under 30 °C by 4:20. Security trace **bms_maint2** to a former vendor’s remote tool that was never removed, using the logs you kept. The way in is closed by lunchtime.' },
            { from: 'freya', text: (s.flags.adeWith ? 'Ade’s vent bought us time. ' : '') + 'And a reset would have handed us a clean, cool room and no idea how it happened. Good call.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endHot: {
        label: 'Cooled by hand',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'hot'; a.trust('freya', -3); },
        msgs: function (s) {
          return [
            { sys: 'Nobody resets anything, and nobody restores anything either. ' + (s.flags.adeWith ? 'Ade keeps the vent open and portable coolers running' : 'Portable coolers are wheeled in at 5') + ', and the room hovers around 38 °C until the day shift finds the changed settings.' },
            { sys: 'Two battery strings are replaced the next month: heat-aged. The account is found and disabled at noon.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endReset: {
        label: 'Reset, and wiped',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'reset'; a.trust('ade', -6); a.trust('freya', -6); },
        msgs: [
          { sys: 'The controller resets to factory. The room cools by morning. The logs of who changed what, and when, are gone.' },
          { sys: 'Eleven days later, the same two settings change again, at 2:41 am, from the same account, which the reset never removed. This time a battery string vents before anyone notices.' },
          { from: 'freya', text: 'We fixed the symptom twice. We never found the door.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A week later · Change control',
        final: true,
        msgs: [
          { sys: '**A week later.** Northgate is rewriting its rules for the building controls.' },
          { from: 'freya', text: '**What goes in?**' }
        ],
        ask: 'Freya is writing it down.',
        choices: [
          { say: 'Every change to setpoints, limits or logic needs a record and a second person. Live settings are compared with the baseline daily. Unknown accounts are disabled. And change notices must be acknowledged, by me too.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('freya', 4); a.trust('ade', 4); }, next: 'END' },
          { say: 'Lock the alarm limits so nobody can change them. If they can’t be changed, nobody can raise one by mistake again.', effect: function (s) { s.flags.lockRule = true; }, next: 'END' },
          { say: 'Reset the controller every month as a precaution. It clears out anything odd before it has a chance to build up.', effect: function (s) { s.flags.resetRule = true; }, next: 'END' },
          { say: 'Have IT handle the BMS from now on. They manage accounts and access for everything else, so they’re best placed.', effect: function (s, a) { s.flags.itRule = true; a.trust('ade', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        contained: { color: '#1f7a4d', title: f.froze ? 'Restored, with Freya’s help' : f.lateStop ? 'Restored, at the last minute' : 'Restored, and the evidence kept', text: 'You put back exactly what had changed, from a known-good baseline, and kept the logs that showed how someone got in.' },
        hot:       { color: '#a86a00', title: 'Cooled by hand', text: 'Nothing was wiped, and nothing was fixed. The room ran hot all night on portable coolers, and the batteries paid for it.' },
        reset:     { color: '#b3362f', title: 'Reset, and wiped', text: 'A factory reset made the symptom go away and took the evidence with it. The way in stayed open.' }
      };
      var o = outcomes[f.outcome] || outcomes.reset;

      var ev = (f.sawHistory ? 1 : 0) + (f.sawDiff ? 1 : 0) + (f.sawEmail ? 1 : 0);
      if (!ev && f.sawDash) ev = 1;
      var evNote = [
        'You went into Sanjay’s call without looking at anything.',
        f.sawDash && !f.sawHistory && !f.sawDiff && !f.sawEmail ? 'You read the dashboard: everything running, no alarm. Both were part of what had been changed.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawHistory ? 'who changed it' : '', f.sawDiff ? 'what differs from the baseline' : '', f.sawEmail ? 'the email you archived' : ''].filter(Boolean).join(' and ') + '.',
        'Who changed what, exactly what differs from the approved baseline, and the warning you’d already been sent.'][ev];

      var told = f.freyaEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.freyaPartial) ? 1 : 0;
      var suNote = [
        f.freyaAllGood || f.leanReset ? 'You told Freya a reset would clear it.' : 'Freya never heard what you knew.',
        f.ownedEarly && !told ? 'You owned the archived email at 3:00, but never brought back what you found.' : 'You raised a doubt, without what Freya needed.',
        'You gave Freya the evidence, but not that the warning had come to you.',
        'You gave Freya the evidence and the fix, and owned the email you archived.'][su];

      var dp = f.outcome === 'contained' ? (f.froze || f.lateStop ? 2 : 3) : f.outcome === 'hot' ? 1 : 0;
      var dpNote = [
        'You let a factory reset wipe the evidence of a change nobody could explain.',
        'You stopped the reset, but didn’t restore anything, so the room stayed hot.',
        f.froze ? 'You’d restored it, but hesitated on the call and let Freya answer.' : 'You stopped the reset at the last minute, without Freya knowing why.',
        'Restored exactly what changed from the baseline, disabled the account, kept the logs, and stopped the reset.'][dp];

      var co = f.adeWith ? 3 : f.adeWatch ? 1 : 0;
      var coNote = [
        f.adeDismissed ? 'Ade told you B3 sounded like it was idling. You told him the screen said full.' : 'You never asked Ade what the room was really like.',
        'You asked Ade to keep an eye on it, without asking what he could measure.',
        '',
        'You asked Ade for handheld readings and to stay in the room, with a clear action if it passed 40.'][co];

      var cc = f.rules ? 3 : f.lockRule ? 2 : f.itRule ? 1 : 0;
      if (f.reset) cc = Math.min(cc, 1);
      var ccNote = [
        'Regular resets wipe the evidence on a schedule.',
        f.reset ? 'Tonight a reset wiped an unexplained change. Whatever the rules say, that happened.' : 'Moving it to IT doesn’t add a record or a second person.',
        'Locked limits stop that one change, not the next one to the fan logic.',
        'Change records and a second person, daily baseline comparison, unknown accounts disabled, and change notices someone must acknowledge.'][cc];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: history, baseline and the email', score: ev, note: evNote },
          { name: 'Speaking up, and owning the email', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Ade', score: co, note: coNote },
          { name: 'Change control on control logic', score: cc, note: ccNote }
        ],
        experts: [
          { moment: '3:00 · “Just reset it”', you: first, match: !!f.acked,
            expert: '“Let’s not reset it yet: a reset wipes the logs. And I got a change email last Tuesday and archived it.”',
            why: 'The fastest fix can destroy the only record of what happened. Saying so, and owning the warning you missed, comes first.' },
          { moment: 'Who changed it?', you: f.sawHistory ? 'You read the change history.' : f.sawDash ? 'You read the dashboard.' : 'You didn’t look.', match: !!f.sawHistory,
            expert: 'Read the history: bms_maint2, 2:41 am, no change record, not in the staff directory.',
            why: 'An unexplained change to control settings is a possible intrusion until proven otherwise.' },
          { moment: 'What exactly changed?', you: f.sawDiff ? (f.restored ? 'You compared, and restored the baseline.' : 'You compared, but didn’t restore.') : 'You didn’t compare.', match: !!(f.sawDiff && f.restored),
            expert: 'Compared live settings with the signed-off baseline, and restored the two that differed under an emergency change.',
            why: 'A baseline lets you put back exactly what changed, without guessing and without wiping anything.' },
          { moment: 'Ade, on the radio', you: f.adeWith ? 'Handheld readings, stay, vent at 40.' : f.adeWatch ? 'Keep an eye on it.' : f.adeDismissed ? '“Screen says full.”' : 'You didn’t ask.', match: !!f.adeWith,
            expert: 'Asked for handheld readings at the racks and B3’s outlet, and a clear action if it passed 40 °C.',
            why: 'When the control system may be compromised, a thermometer it can’t touch is your best evidence.' },
          { moment: 'Telling Freya', you: f.freyaEvidence ? 'Evidence, fix done, email owned, call security.' : f.freyaPartial ? 'A doubt.' : f.freyaAllGood ? '“A reset should clear it.”' : 'You didn’t talk to her.', match: !!f.freyaEvidence,
            expert: 'Gave Freya the account, the two changes, the restore, and the archived email, and asked her to call security.',
            why: 'She owns the incident. With all of it, she can say no to the reset herself.' },
          { moment: '3:37 · “Okay to go?”', you: f.handOnly ? 'No reset, cool it by hand.' : f.noReset ? (f.lateStop ? 'Restore instead.' : 'No reset; keep the evidence.') : f.froze ? 'You hesitated.' : 'You let him reset it.', match: !!(f.noReset && !f.lateStop && !f.froze),
            expert: '“Please don’t. A reset wipes the logs security need. The baseline’s restored, and the temperature’s falling.”',
            why: 'Stopping a well-meaning colleague is easier when the problem is already handled and you can say exactly why.' }
        ]
      };
    },

    reflect: [
      'What automatic warnings do you archive without reading past the subject line?',
      'Is there a “known-good” version of the settings you look after? Could you find it at 3 am?',
      'When has a quick reset at your work hidden the reason something broke?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.reset) return 'endReset';
    if (f.restored) return 'endContained';
    return 'endHot';
  }
})();
