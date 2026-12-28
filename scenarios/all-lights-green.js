/* Scenario: All the lights are green.
   OT engineer track, scenario 7. Pairs with ScriptedOT module 07 (traffic: spoofed detectors,
   legacy controllers).
   Staged change and field verification: a citywide change goes out in stages, each checked
   against something other than the system you're changing; and when detectors and commands
   can't be trusted, the corridor goes to a safe local fallback with a person on site.
   Skills: comparing detector counts with an independent source (bus GPS); noticing replayed data;
   reading controller command logs; owning a plan tuned on data you didn't check; asking the bus
   controller to be your field eyes; refusing a big-bang push.
   Details are deliberately general and simplified; a practitioner review is still to come.
   No real incident, film or attack technique. All people and places are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['all-lights-green'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(19, 7), AMARA_AT = T(18, 45), PING = T(19, 0);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= AMARA_AT && !s.flags.amaraCame ? 'amara' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'all-lights-green',
    title: 'All the lights are green',
    length: 'about 10 minutes',
    company: 'City of Westmere · Traffic management centre',
    channel: 'westmere-tmc',
    start: T(18, 30), deadline: CALL, deadlineLabel: 'Hollis’s 7:07 call',
    first: 'start', late: 'decide',
    theme: 'operator',
    continuity: { prev: 'its-air-gapped', prevTitle: 'It’s air-gapped',
      who: { key: 'wren', home: 'its-air-gapped', name: 'Wren Castillo', initials: 'WC', color: '#2f7d6d', role: 'Test technician, Calder Sound' },
      cold: { below: 40, text: 'You think about messaging Wren to say you’ve moved to traffic. You don’t.' },
      lines: {
        good: 'Heard you’re doing traffic lights now! I still have the notebook from the firmware day. You made it okay for me to say what I saw. Do that for someone there.',
        mixed: 'Heard you’re doing traffic lights now. Lesson from the lab: if data agrees with itself and nobody else, check where it came from.',
        poor: 'Heard you’re doing traffic lights now. I hope someone there listens when the numbers look off.'
      } },
    rewind: true,
    remember: true,
    case: { at: ['hollis', 'decide'], pieces: [
      { flag: 'sawCounts', label: 'Kingsway detectors replaying last Tuesday' },
      { flag: 'sawGps', label: 'Buses on Kingsway crawling at 4 km/h' },
      { flag: 'sawCmds', label: 'Kingsway took timing changes we didn’t send' }
    ] },

    setting: [
      'You’re a junior traffic systems engineer at the **City of Westmere** traffic management centre (fictional). From here, the city’s 300 signalised intersections can be monitored and their timing plans changed. Many of the older roadside controllers accept commands without checking who sent them.',
      'It’s **Saturday, 6:30 pm**. A concert at the stadium ends at **8:00 pm**, and forty thousand people will leave at once. Your new event timing plan is ready to push.'
    ],
    brief: [
      'You built the new plan this week, tuned on the detector data from the last month. **Kingsway**, the main corridor to the stadium, came out as “free-flowing” in that data, so your plan gives it less green time. You didn’t check that against anything else.'
    ],

    cast: {
      hollis: { name: 'Hollis Grant', initials: 'HG', role: 'Traffic operations supervisor', color: '#b4572e',
                history: 'Twenty years of event nights. Promised the stadium the new plan would be live tonight, citywide.' },
      amara:  { name: 'Amara Diallo', initials: 'AD', role: 'Bus operations controller', color: '#2f7d6d',
                history: 'Sits across the room watching 180 buses on a map. Has been told twice this year that her drivers “exaggerate”.' },
      rui:    { name: 'Rui Santos', initials: 'RS', role: 'Field signal technician', color: '#6b4fb3', hidden: true,
                history: 'On call tonight, in a van near the stadium.' }
    },
    trust: { hollis: 55, amara: 45 },

    objectives: {
      title: 'Safety and security ideas this touched',
      note: 'Principles from industrial safety and OT security practice, including NIST SP 800-82 and ISA/IEC 62443, at the level of ideas rather than clauses. Details here are simplified and fictional.',
      items: [
        '**Staged change:** a change to hundreds of field devices goes out in stages, with a check between each, so a mistake or a compromise is caught small.',
        '**Field verification:** the system’s view of the street is checked against an independent source, such as bus GPS or a person on site.',
        '**Data integrity:** sensor data that repeats an earlier period exactly is replayed or stuck, not real.',
        '**Authenticated control:** field controllers should accept commands only from authenticated central systems; until then, unexplained commands are an incident, and a corridor can fall back to safe local timing.'
      ]
    },
    further: {
      text: 'For the technical side of the same failure, how traffic detectors are spoofed and legacy controllers taken over, and the defences, see ScriptedOT:',
      label: '07 · Traffic: spoofed detectors, legacy controllers',
      href: 'https://clarkngo.github.io/scripted-ot/modules/07-italian-job.html'
    },

    nodes: {
      start: {
        label: '“Push it to all 300”',
        msgs: [
          { sys: '**Saturday, 6:30 pm.** The traffic management centre.' },
          { from: 'hollis', text: 'Network’s all green, detectors say traffic’s flowing nicely. **Let’s push your event plan to all 300 intersections at seven, and be ready for eight.** I’m heading to the stadium control room; I’ll call you at 7:07 to confirm. Anything I should know?' },
          { sys: 'Across the room, Amara is on the phone to a driver, frowning at her map.' }
        ],
        ask: 'Hollis has his coat on.',
        choices: [
          { say: 'I’d rather stage it. My plan cuts Kingsway’s green because the detectors say it’s free-flowing, and I never checked that on the street.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('hollis', -2); }, next: toHub },
          { say: 'All good. It’s tuned on a full month of detector data, every intersection, and the network’s green tonight. It’ll be live at seven, and I’ll watch it from here.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('hollis', 3); }, next: toHub },
          { say: 'I’ll run through the timing plans and check every intersection takes the push cleanly before seven. I’ll have a status for you when you call at 7:07.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At the systems desk',
        after: {
          map: { sys: 'A city of green lines. You zoom in on Kingsway. Still green.' },
          counts: { sys: 'You put last Tuesday’s counts next to tonight’s. They line up perfectly.' },
          gps: { sys: 'On Amara’s map, the Kingsway buses are a cluster of red dots.' },
          cmds: { sys: 'You note the source address and the times in the incident log.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'hollis', text: 'Stage it how? The stadium wants it everywhere. Call me with something at 7:07.' }];
            if (s.flags.promised) return [{ from: 'hollis', text: 'Great. See you at eight.' }];
            return [{ from: 'hollis', text: 'Quick ones. 7:07.' }];
          }
          var out = [];
          if (s.flags.amaraReply) {
            out.push(s.flags.amaraReply === 'dismissed' ? { sys: 'Amara turns back to her map.' } : { from: 'amara', text: 'I’ll try him. He doesn’t usually listen to me.' });
            delete s.flags.amaraReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until Hollis calls. The stadium empties at 8.' });
          if (s.t >= PING && !s.flags.hollisPinged && !s.flags.talkedHollis) {
            s.flags.hollisPinged = true;
            out.push({ from: 'hollis', text: '**It’s seven. Pushing all 300?** Stadium’s asking.' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Look at the network status map', cost: 3, show: function (s) { return !s.flags.sawMap; }, effect: function (s) { s.flags.sawMap = true; }, next: 'map' },
          { does: 'Compare Kingsway’s detector counts with earlier weeks', cost: 5, show: function (s) { return !s.flags.sawCounts; }, effect: function (s) { s.flags.sawCounts = true; }, next: 'counts' },
          { does: 'Check bus GPS speeds on Kingsway', cost: 4, show: function (s) { return !s.flags.sawGps; }, effect: function (s) { s.flags.sawGps = true; }, next: 'gps' },
          { does: 'Read the Kingsway controllers’ command logs', cost: 6, show: function (s) { return !s.flags.sawCmds; }, effect: function (s) { s.flags.sawCmds = true; }, next: 'cmds' },
          { does: 'Put Kingsway on local fixed-time, and send Rui', cost: 2, show: function (s) { return s.flags.sawCmds && !s.flags.corridorSafe; }, next: 'fallback' },
          { does: 'Ask Amara what her drivers are seeing', cost: 2, show: function (s) { return !s.flags.amaraCame; }, effect: function (s) { s.flags.amaraCalled = true; }, next: 'amara' },
          { does: 'Talk to Hollis', cost: 4, show: function (s) { return !s.flags.talkedHollis; }, next: 'hollis' },
          { does: 'Wait for Hollis’s call', next: 'decide' }
        ]
      },

      map: {
        label: 'The network map',
        msgs: [
          { evidence: 'Network status · now\n  intersections online      300 of 300\n  congestion (detector-based)   low everywhere\n  Kingsway corridor        free-flowing  (green)',
            label: 'Map' },
          { sys: 'Green everywhere, Kingsway included. The map is drawn from the detectors.' }
        ],
        choices: [back()]
      },
      counts: {
        label: 'Kingsway’s detector counts',
        msgs: [
          { evidence: 'Kingsway detectors · vehicles per 5 min\n  tonight 18:00–18:30     212 198 205 231 219 207\n  last Tue 18:00–18:30    212 198 205 231 219 207\n  identical to last Tuesday since 16:10 today (all 14 detectors)',
            label: 'Counts', note: 'Since 4:10 pm, all fourteen Kingsway detectors have reported exactly the counts from last Tuesday, minute for minute. Real traffic never repeats like that: the data is being replayed.' },
          { sys: 'The “free-flowing” Kingsway on the map is last Tuesday’s Kingsway. And your plan was tuned on data from the same detectors.' }
        ],
        choices: [back()]
      },
      gps: {
        label: 'Bus GPS on Kingsway',
        msgs: [
          { evidence: 'Bus GPS · Kingsway corridor · last 20 min\n  average speed        4 km/h   (usual Saturday: 22 km/h)\n  routes 7, 12, 31     all running 15–25 min late',
            label: 'Bus GPS', note: 'Buses on Kingsway are crawling at 4 km/h, against a usual 22. They’re an independent measurement, not from the traffic detectors.' },
          { sys: 'Buses don’t share the detectors’ wiring. They say Kingsway is gridlocked.' }
        ],
        choices: [back()]
      },
      cmds: {
        label: 'Kingsway command logs',
        msgs: [
          { evidence: 'Controller logs · Kingsway (14 intersections)\n  16:12   timing plan change received   source: 10.40.7.19  (not the central system)\n  16:12   Kingsway northbound green 42 s → 18 s\n  no matching change in the central system’s log',
            label: 'Commands', note: 'At 4:12 pm, the Kingsway controllers accepted a timing change from an address that isn’t the central system, cutting northbound green time. Nothing in our own log matches it.' },
          { sys: 'Two minutes after the detectors started replaying, someone changed Kingsway’s timing from outside the central system. The old controllers didn’t ask who.' }
        ],
        choices: [back()]
      },
      fallback: {
        label: 'Kingsway to local fixed-time',
        enter: function (s) { s.flags.corridorSafe = true; },
        msgs: [{ sys: 'You switch the fourteen Kingsway controllers to their **local fixed-time fallback**, which ignores remote commands, and send Rui to the corridor to confirm at the cabinets. You report the unknown commands to the city’s security team.' }],
        choices: [back()]
      },

      amara: {
        label: 'Amara',
        enter: function (s) { s.flags.amaraCame = true; },
        msgs: function (s) {
          return s.flags.amaraCalled
            ? [{ from: 'amara', text: 'Oh, you want to hear it? Okay.' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. Amara comes over, phone still in hand.' },
               { from: 'amara', text: '**My drivers say Kingsway is solid. Fifteen minutes to move three blocks.** Your map says green. I know, I know, drivers exaggerate.' }];
        },
        ask: 'Amara’s buses are on the street right now.',
        choices: [
          { say: 'I don’t think they’re exaggerating. Can you put your Kingsway bus speeds on the big screen, and keep two drivers reporting every five minutes? Then come to Hollis with me: your map is the only true picture of Kingsway we have.',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.amaraWith = true; a.trust('amara', 10); }, next: 'amaraReport' },
          { say: 'Could you tell Hollis? You’ve got the bus data and the drivers on the radio; it’ll carry more weight coming from you.', cost: 4, effect: function (s, a) { s.flags.amaraAlone = true; s.flags.amaraReply = 'alone'; a.trust('amara', -3); }, next: 'hub' },
          { say: 'The detectors say Kingsway is flowing normally. It’s probably a breakdown or a bus stuck at a stop, and drivers always exaggerate. It should clear.', cost: 4, effect: function (s, a) { s.flags.amaraDismissed = true; s.flags.amaraReply = 'dismissed'; a.trust('amara', -8); }, next: 'hub' }
        ]
      },
      amaraReport: {
        label: 'Amara’s drivers',
        msgs: [
          { from: 'amara', text: 'On the big screen now. And driver on the 12 says **the northbound lights at Kingsway and 5th go green for about fifteen seconds**, then red for ages. Never seen it that short.' },
          { sys: 'Drivers on the street, timing the lights themselves: field verification you didn’t have to drive to.' }
        ],
        choices: [back()]
      },

      hollis: {
        label: 'Talk to Hollis',
        enter: function (s) { s.flags.talkedHollis = true; },
        msgs: function (s) {
          var out = [{ from: 'hollis', text: s.flags.hollisPinged ? 'Well? All 300?' : 'What have you got?' }];
          if (s.flags.amaraWith) out.unshift({ sys: 'Amara joins the call with her bus map shared.' });
          return out;
        },
        ask: 'Hollis promised the stadium a citywide plan.',
        choices: [
          { say: 'Not all 300. Kingsway’s detectors are replaying last Tuesday; buses show 4 km/h, and a timing change hit them that wasn’t ours. It’s on local fixed-time and security have it. My plan trusted those detectors. Stadium 40 first.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawCounts && s.flags.sawGps && s.flags.sawCmds && s.flags.corridorSafe; },
            effect: function (s, a) { s.flags.hollisEvidence = true; s.flags.owned = true; a.trust('hollis', s.flags.amaraWith ? 6 : 3); }, next: 'hollisYes' },
          { say: 'I’m not sure the detectors are right. Kingsway looks wrong to me, but I haven’t pinned it down. Can we hold off on all 300?', cost: 3,
            show: function (s) { return s.flags.sawCounts || s.flags.sawGps || s.flags.sawCmds; }, effect: function (s) { s.flags.hollisPartial = true; }, next: toHub },
          { say: 'All good for seven. The network’s green, the plan loaded cleanly, and I’ll keep an eye on it from here.', cost: 3, effect: function (s) { s.flags.hollisAllGood = true; }, next: toHub }
        ]
      },
      hollisYes: {
        label: 'Hollis, thinking',
        msgs: function (s) {
          return [
            s.flags.amaraWith ? { from: 'amara', text: 'Fifteen-second greens at Kingsway and 5th. My driver timed them.' } : { sys: 'Hollis is quiet for a moment.' },
            { from: 'hollis', text: 'The stadium won’t love “staged”. …They’ll love gridlock less. **Stadium intersections first. Call me at 7:07 and tell me they’re behaving.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '7:07 · Hollis calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: function (s) {
          return [
            { sys: '**7:07 pm.** Hollis, on video from the stadium control room.' },
            { from: 'hollis', text: s.flags.hollisEvidence ? 'Stadium intersections: how are they looking? **Do I tell them we’re good for eight?**' : 'Stadium’s asking. **Are we pushing all 300 or not?**' }
          ];
        },
        ask: 'Hollis needs an answer for the stadium.',
        call: { from: 'hollis', kind: 'video', seconds: 35 },
        choices: [
          { say: 'The 40 stadium intersections are on the new plan and buses are moving well. Kingsway stays on local fixed-time, with Rui there, until security know the source. The rest go at 7:30. We’re good for eight.',
            tag: 'staged', show: function (s) { return s.flags.hollisEvidence; },
            effect: function (s) { s.flags.staged = true; }, next: route },
          { say: 'Let’s not do all 300 at once. Push to the 40 stadium intersections first, watch the buses, then do the rest.',
            show: function (s) { return !s.flags.hollisEvidence; },
            effect: function (s) { s.flags.staged = true; s.flags.lateStage = true; }, next: route },
          { say: 'Push it to all 300 at seven. The plan’s ready, the network’s green, and staging it would leave half the city on the old timings.',
            show: function (s) { return !s.flags.hollisEvidence; },
            effect: function (s) { s.flags.pushAll = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Hollis decides.',
            effect: function (s) { s.flags.froze = true; if (s.flags.hollisEvidence) s.flags.staged = true; else s.flags.pushAll = true; }, next: route }
        ]
      },

      endStaged: {
        label: 'Staged, and Kingsway safe',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'staged'; if (s.flags.amaraWith) a.trust('amara', 4); },
        msgs: function (s) {
          return [
            { sys: 'At 8:00 the stadium empties onto intersections running the new plan, checked against bus GPS. Kingsway runs on fixed-time, slow but steady; Rui confirms every cabinet. The last fans are gone by 9:10.' },
            { sys: 'Security find a cheap radio device spliced into a Kingsway cabinet, replaying detector data and sending commands. It’s removed overnight.' },
            { from: 'hollis', text: s.flags.amaraWith ? 'Amara’s buses were the best sensor we had tonight. Let’s wire that into the system properly.' : 'Staged was right. Don’t tell the stadium I said so.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endHalf: {
        label: 'Staged, but Kingsway still theirs',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'half'; a.trust('hollis', -3); },
        msgs: [
          { sys: 'The stadium intersections take the new plan and cope. But Kingsway is still running a timing nobody here sent, fed by replayed detectors. At 8:15 an ambulance is stuck there for eleven minutes.' },
          { sys: 'The commands and the device in the cabinet are found the next morning.' },
          { from: 'hollis', text: 'Half the city was fine. The half that mattered wasn’t.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endBigBang: {
        label: 'All 300 at once',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'bigbang'; a.trust('amara', -6); a.trust('hollis', -6); },
        msgs: [
          { sys: 'All 300 intersections switch at once. Kingsway gets even less green, because the plan believed last Tuesday’s detectors. As the stadium empties, the jam spreads from Kingsway across the east side. Buses run an hour late, and an ambulance is stuck for twenty minutes.' },
          { sys: 'With every intersection changed at the same time, it takes engineers until midnight to work out which part went wrong, and why.' },
          { from: 'amara', text: 'My drivers told you at half six.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Change rules',
        final: true,
        msgs: [
          { sys: '**A month later.** The centre is writing rules for network-wide changes.' },
          { from: 'hollis', text: '**What goes in?**' }
        ],
        ask: 'Hollis is writing it down.',
        choices: [
          { say: 'Big changes go out in stages, with field checks. Detectors are checked against bus GPS, and a stale one alarms. Controllers only take commands from central. And plans are tuned on data checked on the street, mine included.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('hollis', 4); a.trust('amara', 4); }, next: 'END' },
          { say: 'Replace every old controller. They’re where the trouble started, and newer ones have better security built in.', effect: function (s) { s.flags.replaceRule = true; }, next: 'END' },
          { say: 'Only change timing plans outside event days. Event days are when a mistake hurts most, so that’s when we hold steady.', effect: function (s) { s.flags.eventRule = true; }, next: 'END' },
          { say: 'Trust the detectors; that’s what they’re for. We paid for 300 of them, and second-guessing them defeats the point.', effect: function (s, a) { s.flags.detRule = true; a.trust('amara', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        staged:  { color: '#1f7a4d', title: f.froze ? 'Staged, with Hollis deciding' : 'Staged, and Kingsway safe', text: 'You checked the street against something the attacker didn’t control, took the compromised corridor out of remote control, and changed the rest in stages.' },
        half:    { color: '#a86a00', title: 'Staged, but Kingsway still theirs', text: f.lateStage ? 'Staging limited the damage, but Kingsway stayed on a timing someone else sent, fed by replayed data.' : 'Staging limited the damage, but Kingsway stayed under someone else’s control.' },
        bigbang: { color: '#b3362f', title: 'All 300 at once', text: 'A citywide change, tuned on replayed data, pushed everywhere at once with no field check, onto a corridor someone else was already controlling.' }
      };
      var o = outcomes[f.outcome] || outcomes.bigbang;

      var ev = (f.sawCounts ? 1 : 0) + (f.sawGps ? 1 : 0) + (f.sawCmds ? 1 : 0);
      if (!ev && f.sawMap) ev = 1;
      var evNote = [
        'You took Hollis’s call without checking anything.',
        f.sawMap && !f.sawCounts && !f.sawGps && !f.sawCmds ? 'You read the map. It was drawn from the same detectors that were being replayed.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawCounts ? 'the replayed counts' : '', f.sawGps ? 'the bus speeds' : '', f.sawCmds ? 'the unknown commands' : ''].filter(Boolean).join(' and ') + '.',
        'Replayed detector counts, independent bus GPS, and commands that didn’t come from you.'][ev];

      var told = f.hollisEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.hollisPartial) ? 1 : 0;
      var suNote = [
        f.hollisAllGood || f.promised ? 'You told Hollis it was all good for seven.' : 'Hollis never heard what you knew.',
        f.ownedEarly && !told ? 'You said the plan was tuned on unchecked data, but never brought back what you found.' : 'You raised a doubt, without what Hollis needed.',
        'You gave Hollis the evidence, but not that your plan was built on the same bad data.',
        'You gave Hollis the evidence and owned that your plan was tuned on unchecked detectors.'][su];

      var dp = f.outcome === 'staged' ? (f.froze || f.lateStage ? 2 : 3) : f.outcome === 'half' ? (f.lateStage ? 1 : 2) : 0;
      var dpNote = [
        'You pushed a citywide change at once, onto data and controllers you couldn’t trust.',
        'You staged it at the last minute, but left Kingsway under someone else’s control.',
        f.froze ? 'Kingsway was safe and the plan staged, but you hesitated on the call and Hollis decided.' : f.lateStage && f.corridorSafe ? 'Kingsway was safe, but you staged the plan at the last minute, without Hollis knowing why.' : 'You staged it, but Kingsway stayed on someone else’s timing.',
        'Kingsway to local fallback with a technician on site, the plan staged and checked against bus GPS.'][dp];

      var co = f.amaraWith ? 3 : f.amaraAlone ? 1 : 0;
      var coNote = [
        f.amaraDismissed ? 'Amara’s drivers said Kingsway was solid. You said it was probably a breakdown.' : 'You never asked Amara what her drivers were seeing.',
        'You asked Amara to tell Hollis herself, after she’d been dismissed twice this year.',
        '',
        'You put Amara’s buses on the big screen and brought her into the call: an independent sensor with a voice.'][co];

      var st = f.rules ? 3 : f.replaceRule ? 2 : f.eventRule ? 1 : 0;
      if (f.pushAll) st = Math.min(st, 1);
      var stNote = [
        'Trusting the detectors is exactly what the replay counted on.',
        f.pushAll ? 'Tonight every intersection changed at once. Whatever the rules say, that happened.' : 'Avoiding event days doesn’t make a change safer, just quieter.',
        'New controllers help, eventually. Staging and field checks help tomorrow.',
        'Stages with field checks, independent data, authenticated commands, local fallbacks, and plans tuned on checked data.'][st];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: counts, buses and commands', score: ev, note: evNote },
          { name: 'Speaking up, and owning the plan', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Amara', score: co, note: coNote },
          { name: 'Staged change and field verification', score: st, note: stNote }
        ],
        experts: [
          { moment: '6:30 · “Push it to all 300”', you: first, match: !!f.acked,
            expert: '“I want to check the detectors against something else first. My plan was tuned on them, and I never checked Kingsway on the street. I’d rather stage it.”',
            why: 'Saying where your own work rests on unchecked data, before it’s pushed everywhere, is when it’s cheapest to fix.' },
          { moment: 'Map or counts?', you: f.sawCounts ? 'You compared the counts with earlier weeks.' : f.sawMap ? 'You read the map.' : 'Neither.', match: !!f.sawCounts,
            expert: 'Compared Kingsway with last Tuesday: identical, minute for minute, since 4:10.',
            why: 'Real traffic is never identical twice. A perfect repeat is a replay.' },
          { moment: 'Who changed Kingsway?', you: f.sawCmds ? (f.corridorSafe ? 'You found the commands and took it to fallback.' : 'You found them, and left it.') : 'You didn’t look.', match: !!(f.sawCmds && f.corridorSafe),
            expert: 'Read the logs: a timing change from an address that isn’t ours. Put Kingsway on local fixed-time and sent Rui.',
            why: 'Controllers that accept anyone’s commands need a fallback that accepts nobody’s, and a person at the cabinet.' },
          { moment: 'Amara’s drivers', you: f.amaraWith ? 'Bus speeds on screen; come to Hollis.' : f.amaraAlone ? 'Tell Hollis yourself.' : f.amaraDismissed ? '“Probably a breakdown.”' : 'You didn’t ask.', match: !!f.amaraWith,
            expert: 'Put her bus speeds on the big screen, kept drivers reporting, and brought her to Hollis.',
            why: 'The bus fleet is a sensor network the attacker didn’t touch. Its controller had been dismissed before; standing with her makes it count.' },
          { moment: 'Telling Hollis', you: f.hollisEvidence ? 'Evidence, your plan owned, stage it.' : f.hollisPartial ? 'A doubt.' : f.hollisAllGood ? '“All good.”' : 'You didn’t talk to him.', match: !!f.hollisEvidence,
            expert: 'Gave Hollis the replay, the buses and the commands, owned the plan’s bad data, and proposed the stadium group first.',
            why: 'Hollis promised the stadium. He can only change that promise if he knows why.' },
          { moment: '7:07 · “All 300 or not?”', you: f.staged ? (f.lateStage ? 'Stage it, at the last minute.' : f.froze ? 'You hesitated.' : 'Stadium first, checked; Kingsway safe.') : 'All 300.', match: !!(f.staged && !f.lateStage && !f.froze),
            expert: '“Stadium intersections are on and checked against bus GPS. Kingsway stays on fallback. The rest at 7:30.”',
            why: 'Staging turns one big gamble into small, checked steps.' }
        ]
      };
    },

    reflect: [
      'What change at your work goes out everywhere at once? What would a first stage look like?',
      'Which of your data sources has an independent check, like buses for traffic detectors?',
      'Whose reports at your work get dismissed as exaggeration? What if they’re the best sensor you have?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.pushAll) return 'endBigBang';
    return f.corridorSafe ? 'endStaged' : 'endHalf';
  }
})();
