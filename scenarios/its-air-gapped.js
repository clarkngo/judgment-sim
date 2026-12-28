/* Scenario: It's air-gapped.
   OT engineer track, scenario 6. Pairs with ScriptedOT module 06 (maritime and defence: air-gap
   assumptions, supply chain).
   Not assuming the air gap: an isolated network is only isolated if nothing crosses it, and a
   firmware file is only the vendor's if you've verified it against a source you fetched yourself.
   Skills: checking a checksum against an independently fetched value; finding what really bridges
   an "isolated" network (including yourself); verifying a vendor's claim through a channel the
   vendor didn't hand you; quarantining media; holding a schedule-critical update.
   Plant details are deliberately general and simplified; a practitioner review is still to come.
   No real incident, film or attack technique. All people and places are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['its-air-gapped'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(14, 37), WREN_AT = T(14, 15), PING = T(14, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= WREN_AT && !s.flags.wrenCame ? 'wren' : 'hub'; }
  function back() { return { does: 'Back to your bench', next: toHub }; }

  return {
    id: 'its-air-gapped',
    title: 'It’s air-gapped',
    length: 'about 10 minutes',
    company: 'Calder Sound Shipyard · Ship systems integration lab',
    channel: 'integration-lab',
    start: T(14, 0), deadline: CALL, deadlineLabel: 'the vendor’s 2:37 call',
    first: 'start', late: 'decide',
    theme: 'operator',
    continuity: { prev: 'cooling-at-3am', prevTitle: 'Cooling at 3 am',
      who: { key: 'ade', home: 'cooling-at-3am', name: 'Ade Bankole', initials: 'AB', color: '#2f7d6d', role: 'Night technician, Northgate Colocation' },
      cold: { below: 40, text: 'You think about messaging Ade to say you’ve moved to a shipyard. You don’t.' },
      lines: {
        good: 'Heard you’re at a shipyard now. Still keeping the logs before anyone resets anything? Good. Ships have long memories too.',
        mixed: 'Heard you’re at a shipyard now. Lesson from the battery room: if you can’t say who changed it, assume someone did.',
        poor: 'Heard you’re at a shipyard now. If something arrives that nobody can vouch for, don’t plug it in.'
      } },
    rewind: true,
    remember: true,
    case: { at: ['morag', 'decide'], pieces: [
      { flag: 'sawHash', label: 'Checksum doesn’t match the vendor’s published one' },
      { flag: 'sawLaptop', label: 'Your laptop bridges lab and yard networks weekly' },
      { flag: 'sawPortal', label: 'Vendor security: no re-release, no typo' }
    ] },

    setting: [
      'You’re a junior control systems engineer in the **ship systems integration lab** at **Calder Sound Shipyard** (fictional). The lab tests the controllers for a new patrol vessel’s engines, steering and power on a network everyone calls **air-gapped**: not connected to anything outside.',
      'It’s **Wednesday, 2:00 pm**. **Sea trials are next Monday.** This morning a courier delivered a USB stick from the engine-controller vendor: a firmware update the trials schedule depends on.'
    ],
    brief: [
      'Every Friday, you carry the lab’s **maintenance laptop** to the yard office and plug it into the office network to upload test logs. Then you bring it back and plug it into the lab. Nobody asked you to stop, and you’ve never thought of it as a connection.'
    ],

    cast: {
      morag: { name: 'Morag Ellis', initials: 'ME', role: 'Integration lab lead', color: '#b4572e',
               history: 'Has delivered three vessels on time. Fair, blunt, and acutely aware of Monday.' },
      wren:  { name: 'Wren Castillo', initials: 'WC', role: 'Test technician', color: '#2f7d6d',
               history: 'Six months in. Notices things, writes them in a notebook, rarely says them out loud.' },
      lars:  { name: 'Lars Becker', initials: 'LB', role: 'Vendor account manager (by video)', color: '#6b4fb3', hidden: true,
               history: 'Friendly, persuasive, and measured on delivery dates.' }
    },
    trust: { morag: 55, wren: 45 },

    objectives: {
      title: 'Safety and security ideas this touched',
      note: 'Principles from industrial safety and OT security practice, including NIST SP 800-82 and ISA/IEC 62443, at the level of ideas rather than clauses. Details here are simplified and fictional.',
      items: [
        '**Don’t assume the air gap:** laptops, USB media, maintenance links and people carry data across “isolated” networks. Map what actually crosses, and control it.',
        '**Supply chain integrity:** firmware is verified against a checksum or signature obtained independently from the vendor, not from the same package or person that delivered it.',
        '**Removable media control:** media from outside goes through a scanning station and quarantine before it touches a control network.',
        '**Verify claims out of band:** when the vendor says the mismatch is a typo, confirm it through a channel you found yourself, such as their published security contact.'
      ]
    },
    further: {
      text: 'For the technical side of the same failure, how air gaps are crossed and how the supply chain is secured, see ScriptedOT:',
      label: '06 · Maritime and defence: air-gap assumptions, supply chain',
      href: 'https://clarkngo.github.io/scripted-ot/modules/06-battlestar-galactica.html'
    },

    nodes: {
      start: {
        label: '“Just load it”',
        msgs: [
          { sys: '**Wednesday, 2:00 pm.** The integration lab.' },
          { from: 'morag', text: 'Firmware’s here. Wren says the checksum looks a bit off, but **Lars at the vendor says their website has a typo, and anyway we’re air-gapped.** He’s calling at 2:37 to confirm we’ve loaded it. Can you get it onto the engine controllers this afternoon?' }
        ],
        ask: 'Morag is waiting.',
        choices: [
          { say: 'I’ll check the checksum myself first. And we’re not quite air-gapped: I plug the maintenance laptop in at the yard office every Friday.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('morag', -2); }, next: toHub },
          { say: 'Sure. The vendor’s explained the checksum, and the controllers aren’t on any network, so even a bad file can’t reach anything else. I’ll load it this afternoon.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('morag', 3); }, next: toHub },
          { say: 'I’ll read through the vendor’s release notes and the loading procedure before Lars calls, then get it onto the controllers.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your bench',
        after: {
          letter: { from: 'morag', text: 'Signed and stamped. Looks legit to me.', ping: false },
          hash: { sys: 'You write both checksums on a sticky note and put it on the USB stick’s bag.' },
          laptop: { sys: 'The laptop’s login history has one name on every Friday entry. Yours.' },
          portal: { sys: 'You save the vendor security team’s reply, with its time.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'morag', text: 'The laptop… okay. Check it, quickly.' }];
            if (s.flags.promised) return [{ from: 'morag', text: 'Great. Monday’s safe, then.' }];
            return [{ from: 'morag', text: 'Before Lars calls, please.' }];
          }
          var out = [];
          if (s.flags.wrenReply) {
            out.push(s.flags.wrenReply === 'dismissed' ? { sys: 'Wren closes the notebook.' } : { from: 'wren', text: 'Okay. I’ll try.' });
            delete s.flags.wrenReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until Lars calls.' });
          if (s.t >= PING && !s.flags.moragPinged && !s.flags.talkedMorag) {
            s.flags.moragPinged = true;
            out.push({ from: 'morag', text: 'Seven minutes. **Is it loaded?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Read the vendor’s cover letter', cost: 3, show: function (s) { return !s.flags.sawLetter; }, effect: function (s) { s.flags.sawLetter = true; }, next: 'letter' },
          { does: 'Compute the file’s checksum on the scanning station', cost: 5, show: function (s) { return !s.flags.sawHash; }, effect: function (s) { s.flags.sawHash = true; }, next: 'hash' },
          { does: 'Check what the maintenance laptop connects to', cost: 5, show: function (s) { return !s.flags.sawLaptop; }, effect: function (s) { s.flags.sawLaptop = true; }, next: 'laptop' },
          { does: 'Ask the vendor’s security team, via their published contact', cost: 6, show: function (s) { return !s.flags.sawPortal; }, effect: function (s) { s.flags.sawPortal = true; }, next: 'portal' },
          { does: 'Quarantine the USB stick and the laptop', cost: 2, show: function (s) { return s.flags.sawHash && !s.flags.quarantined; }, next: 'quarantine' },
          { does: 'Ask Wren what they noticed', cost: 2, show: function (s) { return !s.flags.wrenCame; }, effect: function (s) { s.flags.wrenCalled = true; }, next: 'wren' },
          { does: 'Talk to Morag', cost: 4, show: function (s) { return !s.flags.talkedMorag; }, next: 'morag' },
          { does: 'Wait for Lars’s call', next: 'decide' }
        ]
      },

      letter: {
        label: 'The cover letter',
        msgs: [
          { evidence: 'Engine controller firmware 4.8.2 · release letter\n  “Critical update required before sea trials.”\n  SHA-256 (printed): 7f3a…c91e\n  Signed: L. Becker, Account Manager',
            label: 'Letter' },
          { sys: 'A signed letter, with a checksum printed on it. Both came in the same envelope as the stick. If one was changed, so could the other be.' }
        ],
        choices: [back()]
      },
      hash: {
        label: 'Checking the checksum',
        msgs: [
          { evidence: 'Scanning station · ECU_fw_4.8.2.bin\n  computed SHA-256           7f3a…c91e   (matches the letter)\n  vendor website, fetched now 2b90…44d7   (does NOT match)\n  malware scan               no known signatures',
            label: 'Checksum', note: 'The file matches the checksum printed in the letter that came with it, but not the one on the vendor’s own website. A clean scan only means nothing known was found.' },
          { sys: 'The file agrees with its own paperwork, and disagrees with the vendor. That’s exactly what a swapped file would look like.' }
        ],
        choices: [back()]
      },
      laptop: {
        label: 'The maintenance laptop',
        msgs: [
          { evidence: 'Maintenance laptop · network history (last 8 weeks)\n  Mon–Thu   lab network (engine, steering, power controllers)\n  Fridays   yard office network → internet via office proxy\n  user on every Friday: you\n  USB devices mounted this week: ECU_fw stick (Wren, 10:12, to copy the file)',
            label: 'Laptop', note: 'The laptop connects to the lab’s controllers four days a week and to the internet-connected office network every Friday, under your login. This morning the firmware file was copied onto it.' },
          { sys: 'The air gap has a door, it opens every Friday, and you carry it. And the file is already on the laptop.' }
        ],
        choices: [back()]
      },
      portal: {
        label: 'The vendor’s security team',
        msgs: [
          { sys: 'You don’t use Lars’s number or the letter. You find the vendor’s **product security contact** on their public website and send the two checksums.' },
          { evidence: '“We have not re-released 4.8.2, and the checksum on our website is correct. We did not send firmware by courier this week. Please do not install the file. We are contacting your account manager.”', label: 'Vendor security, by email',
            note: 'The vendor’s own security team, reached independently, says they didn’t send this file, the website checksum is right, and not to install it.' }
        ],
        choices: [back()]
      },
      quarantine: {
        label: 'Quarantine',
        enter: function (s) { s.flags.quarantined = true; },
        msgs: [{ sys: 'You bag and label the USB stick, unplug the maintenance laptop from the lab network, and tag it **DO NOT CONNECT: firmware under investigation**. Nothing from the stick has reached a controller.' }],
        choices: [back()]
      },

      wren: {
        label: 'Wren',
        enter: function (s) { s.flags.wrenCame = true; },
        msgs: function (s) {
          return s.flags.wrenCalled
            ? [{ from: 'wren', text: 'Oh. Hi. Is this about the checksum?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. Wren hovers by your bench with a notebook.' },
               { from: 'wren', text: 'Sorry. **The checksum on the letter isn’t the one on the vendor’s site.** And, um, I copied the file to the maintenance laptop this morning to look at it. Is that bad? Morag said Lars said it’s a typo.' }];
        },
        ask: 'Wren noticed first, and is worried about it.',
        choices: [
          { say: 'You were right, and it’s not your fault: I’m the one who takes that laptop to the office. Can you write down when you copied it and what you touched, and come to Morag with me?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.wrenWith = true; a.trust('wren', 10); }, next: 'wrenReport' },
          { say: 'Could you mention it to Morag? You spotted it, and it’s better she hears it first-hand from you than second-hand from me.', cost: 4, effect: function (s, a) { s.flags.wrenAlone = true; s.flags.wrenReply = 'alone'; a.trust('wren', -3); }, next: 'hub' },
          { say: 'If Lars says it’s a typo, it’s probably a typo. He’s the vendor’s engineer, and websites get these wrong all the time.', cost: 4, effect: function (s, a) { s.flags.wrenDismissed = true; s.flags.wrenReply = 'dismissed'; a.trust('wren', -8); }, next: 'hub' }
        ]
      },
      wrenReport: {
        label: 'Wren’s notes',
        msgs: [
          { from: 'wren', text: '10:12 copied to the laptop. 10:20 opened the folder, didn’t run anything. 10:25 unplugged the stick. **Laptop’s been on the lab network since Monday.** I’ll bring the notebook.' },
          { sys: 'A careful timeline from the person who handled it: what investigators will ask for first.' }
        ],
        choices: [back()]
      },

      morag: {
        label: 'Talk to Morag',
        enter: function (s) { s.flags.talkedMorag = true; },
        msgs: function (s) {
          var out = [{ from: 'morag', text: s.flags.moragPinged ? 'Well, is it on?' : 'What have you got?' }];
          if (s.flags.wrenWith) out.unshift({ sys: 'Wren comes with you, notebook open.' });
          return out;
        },
        ask: 'Morag owns Monday.',
        choices: [
          { say: 'We can’t load it. The vendor’s security team says they never sent it. And we’re not air-gapped: I plug the maintenance laptop into the office every Friday, and the file went onto it today. Both are quarantined.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawHash && s.flags.sawLaptop && s.flags.sawPortal; },
            effect: function (s, a) { s.flags.moragEvidence = true; s.flags.owned = true; a.trust('morag', s.flags.wrenWith ? 6 : 3); }, next: 'moragYes' },
          { say: 'I don’t think we should load it yet. The checksum doesn’t match the vendor’s site, and I’d like to know why before anything touches the controllers.', cost: 3,
            show: function (s) { return s.flags.sawHash || s.flags.sawLaptop || s.flags.sawPortal; }, effect: function (s) { s.flags.moragPartial = true; }, next: toHub },
          { say: 'Nearly ready to load. The controllers are prepared, the procedure’s printed, and Lars has explained the checksum. We’ll be done this afternoon.', cost: 3, effect: function (s) { s.flags.moragAllGood = true; }, next: toHub }
        ]
      },
      moragYes: {
        label: 'Morag, thinking',
        msgs: function (s) {
          return [
            s.flags.wrenWith ? { from: 'wren', text: 'Copied at 10:12. I wrote it all down.' } : { sys: 'Morag reads the vendor’s reply twice.' },
            { from: 'morag', text: 'Monday’s at risk, then. …Better Monday than the ship. **I’m calling yard security. When Lars calls, you tell him we’re not loading it, and why.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '2:37 · Lars calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**2:37 pm.** Lars, on video, smiling.' },
          { from: 'lars', text: 'Hi all! Just checking 4.8.2 is on. **The website checksum is a typo, honestly**, our web team are useless. Monday’s trials depend on it.' }
        ],
        ask: 'Lars is waiting.',
        call: { from: 'lars', kind: 'video', seconds: 35 },
        choices: [
          { say: 'We haven’t loaded it, and won’t. Your security team says the website checksum is right and you sent no courier. The stick and laptop are quarantined. Please send 4.8.2 through your portal so we can verify it.',
            tag: 'hold', show: function (s) { return s.flags.moragEvidence; },
            effect: function (s) { s.flags.held = true; }, next: route },
          { say: 'The checksum doesn’t match your website, so we can’t load it today. Please send it again through your portal and we’ll check it.',
            show: function (s) { return !s.flags.moragEvidence && s.flags.sawHash; },
            effect: function (s) { s.flags.held = true; s.flags.lateHold = true; }, next: route },
          { say: 'Okay. You’ve explained the checksum, and we’re air-gapped anyway, so the risk is small. We’ll load it this afternoon.',
            show: function (s) { return !s.flags.moragEvidence; },
            effect: function (s) { s.flags.loaded = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Morag answers Lars.',
            effect: function (s) { s.flags.froze = true; if (s.flags.moragEvidence) s.flags.held = true; else s.flags.loaded = true; }, next: route }
        ]
      },

      endHeld: {
        label: 'Held at the gap',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'held'; if (s.flags.wrenWith) a.trust('wren', 4); },
        msgs: function (s) {
          return [
            { sys: 'The real 4.8.2 arrives through the vendor’s portal that evening, and its checksum matches the website. The courier stick turns out to hold the vendor’s firmware with extra code added. Yard security never find who sent it.' },
            { sys: s.flags.quarantined ? 'The laptop is rebuilt; nothing from the stick ran on it. Sea trials go ahead on Tuesday, a day late.' : 'The laptop, still on the lab network all afternoon, has to be investigated along with every controller it touched. Sea trials slip a week.' },
            { from: 'morag', text: s.flags.wrenWith ? 'Wren’s timeline saved the investigators two days. Tell them that.' : 'A day late beats a ship we can’t trust.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endLoaded: {
        label: 'Loaded on a typo',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'loaded'; a.trust('wren', -6); a.trust('morag', -6); },
        msgs: [
          { sys: 'The firmware goes onto the engine controllers. It works perfectly in the lab. On Friday the maintenance laptop goes to the yard office as usual.' },
          { sys: 'Three weeks later, the vendor’s security team contacts the yard: a tampered 4.8.2 is circulating, delivered by courier. Every engine controller has to be wiped and reloaded, and the vessel’s delivery slips two months.' },
          { from: 'wren', text: 'I did say the checksum looked off.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · The lab’s rules',
        final: true,
        msgs: [
          { sys: '**A month later.** The yard is rewriting the lab’s security rules.' },
          { from: 'morag', text: 'You’ve seen where it leaks. **What goes in?**' }
        ],
        ask: 'Morag is writing it down.',
        choices: [
          { say: 'Firmware is loaded only if it matches a checksum we fetched ourselves. Removable media is scanned first. No device touches both lab and office. And we check the air gap every quarter instead of assuming it.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('morag', 4); a.trust('wren', 4); }, next: 'END' },
          { say: 'Ban USB sticks in the lab completely. That’s how the file came in, so closing that door closes the risk.', effect: function (s) { s.flags.usbRule = true; }, next: 'END' },
          { say: 'Only accept firmware from vendor engineers we know, delivered by hand. If we know who sent it, we can trust it.', effect: function (s) { s.flags.trustRule = true; }, next: 'END' },
          { say: 'We’re air-gapped, and nothing was loaded. Wren spotted the checksum, so the process worked, and nothing needs to change.', effect: function (s, a) { s.flags.noRule = true; a.trust('wren', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        held:   { color: f.quarantined ? '#1f7a4d' : '#a86a00', title: f.quarantined ? (f.froze ? 'Held, with Morag’s voice' : f.lateHold ? 'Held, at the last minute' : 'Held at the gap') : 'Held, with the laptop still connected', text: f.quarantined ? 'You verified the file against the vendor itself, found the door in the “air gap” and closed it, and held the update.' : 'You held the update, but left the laptop that carried the file on the lab network all afternoon.' },
        loaded: { color: '#b3362f', title: 'Loaded on a typo', text: 'A checksum that didn’t match, explained away by the person who wanted it loaded, onto controllers behind an air gap with a weekly door in it.' }
      };
      var o = outcomes[f.outcome] || outcomes.loaded;

      var ev = (f.sawHash ? 1 : 0) + (f.sawLaptop ? 1 : 0) + (f.sawPortal ? 1 : 0);
      if (!ev && f.sawLetter) ev = 1;
      var evNote = [
        'You took Lars’s call without checking anything.',
        f.sawLetter && !f.sawHash && !f.sawLaptop && !f.sawPortal ? 'You read the cover letter. Its checksum came in the same envelope as the file.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawHash ? 'the checksum mismatch' : '', f.sawLaptop ? 'the laptop bridge' : '', f.sawPortal ? 'the vendor’s own answer' : ''].filter(Boolean).join(' and ') + '.',
        'The checksum against the vendor’s site, what really crosses the air gap, and the vendor’s answer through a channel you found yourself.'][ev];

      var told = f.moragEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.moragPartial) ? 1 : 0;
      var suNote = [
        f.moragAllGood || f.promised ? 'You told Morag it was nearly loaded.' : 'Morag never heard what you found.',
        f.ownedEarly && !told ? 'You mentioned the laptop at 2:00, but never brought back what you found.' : 'You raised the mismatch, without what Morag needed to decide.',
        'You gave Morag the evidence, but not that you were the one carrying the laptop across.',
        'You gave Morag the evidence and owned the Friday laptop trips that made the “air gap” a door.'][su];

      var dp = f.outcome === 'held' ? (f.quarantined && !f.froze && !f.lateHold ? 3 : f.quarantined ? 2 : 1) : 0;
      var dpNote = [
        'The firmware was loaded.',
        'You held it, but left the laptop with the file on the lab network.',
        f.froze ? 'You’d quarantined it all, then hesitated on the call.' : 'You held it at the last minute, without Morag knowing why.',
        'Quarantined the stick and the laptop, held the update, and asked for the real file through the vendor’s portal.'][dp];

      var co = f.wrenWith ? 3 : f.wrenAlone ? 1 : 0;
      var coNote = [
        f.wrenDismissed ? 'Wren spotted the mismatch. You told them it was probably a typo.' : 'You never asked Wren what they’d noticed.',
        'You asked Wren to raise it with Morag alone.',
        '',
        'You told Wren it wasn’t their fault, asked for their timeline, and took them to Morag.'][co];

      var ag = f.rules ? 3 : f.usbRule ? 2 : f.trustRule ? 1 : 0;
      if (f.loaded) ag = Math.min(ag, 1);
      var agNote = [
        'The air gap had a door in it every Friday. Nothing changing means it still does.',
        f.loaded ? 'Tonight an unverified file went onto engine controllers. Whatever the rules say, that happened.' : 'This file came from someone claiming to be someone we know.',
        'A USB ban helps, but the laptop still crosses every Friday.',
        'Independently verified firmware, quarantine for media, no dual-homed devices, and an air gap that gets checked.'][ag];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: checksum, bridge and vendor', score: ev, note: evNote },
          { name: 'Speaking up, and owning the laptop', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Wren', score: co, note: coNote },
          { name: 'Not assuming the air gap', score: ag, note: agNote }
        ],
        experts: [
          { moment: '2:00 · “Just load it”', you: first, match: !!f.acked,
            expert: '“I’ll check the checksum myself first. And we’re not as air-gapped as we think: I take the laptop to the office every Friday.”',
            why: '“We’re air-gapped” is the assumption that makes everything else feel safe. Saying where it isn’t true, especially when it’s you, comes first.' },
          { moment: 'Letter or checksum?', you: f.sawHash ? 'You computed it and checked the vendor’s site.' : f.sawLetter ? 'You read the letter.' : 'Neither.', match: !!f.sawHash,
            expert: 'Computed the checksum and compared it with the vendor’s website, not the letter in the same envelope.',
            why: 'A checksum only proves something if you got it from somewhere the attacker couldn’t also change.' },
          { moment: 'What crosses the gap?', you: f.sawLaptop ? (f.quarantined ? 'You found the laptop, and quarantined it.' : 'You found it, and left it connected.') : 'You didn’t check.', match: !!(f.sawLaptop && f.quarantined),
            expert: 'Found the laptop bridging lab and office every Friday, with the file already on it, and quarantined it with the stick.',
            why: 'Air gaps are crossed by people and laptops far more often than by cables.' },
          { moment: 'Wren', you: f.wrenWith ? 'Not your fault; your timeline; come with me.' : f.wrenAlone ? 'Tell Morag yourself.' : f.wrenDismissed ? '“Probably a typo.”' : 'You didn’t ask.', match: !!f.wrenWith,
            expert: '“You were right to notice, and it’s not your fault. Write down exactly what you touched, and come to Morag with me.”',
            why: 'Someone who fears they’ve made a mistake goes quiet. Taking the blame off them gets you the timeline you need.' },
          { moment: 'Telling Morag', you: f.moragEvidence ? 'Evidence, the laptop owned, quarantine done.' : f.moragPartial ? 'A doubt.' : f.moragAllGood ? '“Nearly ready.”' : 'You didn’t talk to her.', match: !!f.moragEvidence,
            expert: 'Gave Morag the checksum, the vendor’s answer and the laptop history, owned your Friday trips, and asked for security.',
            why: 'Morag owns Monday. She can only trade it for safety if she sees what you’ve seen.' },
          { moment: '2:37 · “It’s a typo, honestly”', you: f.held ? (f.lateHold ? 'Send it through the portal.' : f.froze ? 'You hesitated.' : 'Not loading it; your security team agrees.') : 'You agreed to load it.', match: !!(f.held && !f.lateHold && !f.froze),
            expert: '“We won’t load it. Your own security team says the site is right and you didn’t send this. Please send it through the portal.”',
            why: 'The person who benefits from a yes isn’t the one to confirm a mismatch. An independent answer makes the no easy to hold.' }
        ]
      };
    },

    reflect: [
      'Which “isolated” system at your work has a laptop, a USB stick or a person who connects it to something else?',
      'Where do the checksums or signatures you rely on come from? Could the same person have changed both?',
      'When did someone junior notice something first? What made it safe, or not, for them to say?'
    ]
  };

  function route(s) {
    return s.flags.loaded ? 'endLoaded' : 'endHeld';
  }
})();
