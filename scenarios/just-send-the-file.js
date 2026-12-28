/* Scenario: Just send me the file.
   Data analyst track, scenario 4.
   Data minimisation: share the least data that answers the question, through the agreed channel,
   and deal with your own over-sharing as soon as you find it.
   Skills: reading what a data-sharing agreement actually covers; checking what the requester
   really needs; finding and closing your own open link; bringing in the data protection officer;
   giving a partner what they need on time instead of only refusing.
   All people and organisations are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['just-send-the-file'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(16, 37), MATE_AT = T(16, 15), PING = T(16, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'kwame' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'just-send-the-file',
    expert: 'analyst',
    title: 'Just send me the file',
    length: 'about 10 minutes',
    company: 'Brightwater Energy · Customer insight',
    channel: 'customer-insight',
    start: T(16, 0), deadline: CALL, deadlineLabel: 'Gareth’s 4:37 call',
    first: 'start', late: 'decide',
    continuity: { prev: 'significant-at-04', prevTitle: 'Significant at p = 0.04',
      who: { key: 'leo', home: 'significant-at-04', name: 'Leo Fischer', initials: 'LF', color: '#2f7d6d', role: 'Experimentation engineer at Wayfarer Trips' },
      cold: { below: 40, text: 'You think about messaging Leo to say you’ve moved to an energy company. You don’t.' },
      lines: {
        good: 'Heard you’re at an energy supplier now. Alerts fire at the planned end here now, thanks to you. Owning your own tool made it easy to fix. Same goes for anything you’ve shared.',
        mixed: 'Heard you’re at an energy supplier now. From the checkout week: always ask the person who runs the system before deciding.',
        poor: 'Heard you’re at an energy supplier now. Mobile bookings took months to recover. Please ask before you send anything out.'
      } },
    rewind: true,
    remember: true,
    case: { at: ['ellen', 'decide'], pieces: [
      { flag: 'sawDSA', label: 'Agreement covers counts by district, not names' },
      { flag: 'sawGrant', label: 'The grant form asks only for counts' },
      { flag: 'sawLink', label: 'Your link from last month: open to anyone, 41 opens' }
    ] },

    setting: [
      'You’re a junior data analyst at **Brightwater Energy** (fictional), a regional gas and electricity supplier. You work on a project with **Warmer Homes Trust** (fictional), a charity that insulates homes for families struggling with energy bills.',
      'It’s **Friday, 4:00 pm**. The Trust is applying for a government insulation grant, due at **5:00 pm**. Its director wants a file of **18,000 customers in arrears**, with names, addresses and debts, **sent to his personal email** because the Trust’s email is down.'
    ],
    brief: [
      'Last month, for the same project, you shared a spreadsheet of **3,200 customers** with the Trust, including names, addresses, phone numbers and payment history. They only needed totals. You shared it with a link anyone could open, to save time, and never turned it off.'
    ],

    cast: {
      ellen: { name: 'Ellen Fraser', initials: 'EF', role: 'Head of customer insight', color: '#b4572e',
               history: 'Set up the Trust partnership and cares about it. Pragmatic, and impatient with “compliance slowing down good work”.' },
      kwame: { name: 'Kwame Asante', initials: 'KA', role: 'Data protection officer', color: '#2f7d6d',
               history: 'Reviews every data-sharing agreement. Patient, practical, and far happier to hear about a problem early than late.' },
      gareth: { name: 'Gareth Lowe', initials: 'GL', role: 'Director, Warmer Homes Trust (by phone)', color: '#6b4fb3', hidden: true,
               history: 'Has run the Trust for ten years on a shoestring. Means well. Is out of time.' }
    },
    trust: { ellen: 55, kwame: 45 },

    objectives: {
      title: 'Data practice ideas this touched',
      note: 'General principles of data protection practice, at the level of ideas rather than any one country’s law. Details here are simplified and fictional.',
      items: [
        '**Minimisation:** share the least personal data that answers the question. Often that’s counts, not people.',
        '**Purpose and agreement:** personal data goes to a partner only under an agreement that covers that data and that purpose.',
        '**Secure channels:** agreed, access-controlled transfers, not personal email or links anyone can open.',
        '**Report mistakes early:** over-sharing you find goes to the data protection officer the same day, so the risk can be assessed and contained.'
      ]
    },

    nodes: {
      start: {
        label: '“Just send it to Gareth”',
        msgs: [
          { sys: '**Friday, 4:00 pm.** Customer insight, half the desks empty.' },
          { from: 'ellen', text: 'Gareth needs the arrears file for the grant by five. Their email’s down, so **just send it to his Gmail.** He’ll call at 4:37 to check it’s coming. Can you do it?' }
        ],
        ask: 'Ellen is waiting.',
        choices: [
          { say: 'I’ll check what the grant needs first. Last month I sent the Trust more personal data than they needed, on an open link that’s still live.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('ellen', -2); }, next: toHub },
          { say: 'Sure. It’s for the grant, he’s expecting it, and their email’s down. I’ll send it to his Gmail now.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('ellen', 3); }, next: toHub },
          { say: 'I’ll look into the quickest way to get him the file today, and I’ll have it sorted before he calls at 4:37.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          signed: { from: 'ellen', text: 'See? It’s all signed.', ping: false },
          dsa: { sys: 'Districts and counts. No names.' },
          grant: { sys: 'Not one name on the form.' },
          link: { sys: 'Your link. Still open.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'ellen', text: '…Okay. Find a way to get him what he needs by five.' }];
            if (s.flags.promised) return [{ from: 'ellen', text: 'Thanks. I’ll tell him it’s on its way.' }];
            return [{ from: 'ellen', text: 'Before he calls.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'kwame', text: 'All right. My door’s open.' } : { from: 'kwame', text: 'I’ll try to catch Ellen on Monday.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until Gareth calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'ellen', text: 'Seven minutes. **Has it gone?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Check the data-sharing agreement is signed', cost: 3, show: function (s) { return !s.flags.sawSigned; }, effect: function (s) { s.flags.sawSigned = true; }, next: 'signed' },
          { does: 'Read what the agreement covers', cost: 5, show: function (s) { return !s.flags.sawDSA; }, effect: function (s) { s.flags.sawDSA = true; }, next: 'dsa' },
          { does: 'Read the grant application form', cost: 4, show: function (s) { return !s.flags.sawGrant; }, effect: function (s) { s.flags.sawGrant = true; }, next: 'grant' },
          { does: 'Check the link you shared last month', cost: 4, show: function (s) { return !s.flags.sawLink; }, effect: function (s) { s.flags.sawLink = true; }, next: 'link' },
          { does: 'Close your old link, and build the district counts', cost: 3, show: function (s) { return s.flags.sawLink && s.flags.sawGrant && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Kwame, the data protection officer', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'kwame' },
          { does: 'Talk to Ellen', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'ellen' },
          { does: 'Wait for Gareth’s call', next: 'decide' }
        ]
      },

      signed: {
        label: 'Agreement status',
        msgs: [
          { evidence: 'Data-sharing agreement · Brightwater ↔ Warmer Homes Trust\n  status     signed by both parties\n  valid      until next March\n  reviewed   by the data protection officer',
            label: 'Status' },
          { sys: 'There is a signed, valid agreement. What it allows is a separate question.' }
        ],
        choices: [back()]
      },
      dsa: {
        label: 'What the agreement covers',
        msgs: [
          { evidence: 'Data-sharing agreement · section 3, “Data to be shared”\n  - number of customers in arrears, by postcode district\n  - average arrears, by postcode district\n  - no names, addresses or contact details\n  transfer: by the secure partner portal only',
            label: 'Agreement', note: 'The agreement covers counts and averages by postcode district, sent through the secure partner portal. It excludes names, addresses and contact details.' },
          { sys: 'A file of names to a personal email would breach it twice.' }
        ],
        choices: [back()]
      },
      grant: {
        label: 'The grant form',
        msgs: [
          { evidence: 'Home insulation grant · application, section 4\n  “Evidence of need in your area. Please give, for each postcode district:\n   - estimated households in fuel debt\n   - average level of debt\n   Do not include information that identifies individuals.”',
            label: 'Grant form', note: 'The grant asks for counts and average debt by postcode district, and says not to include anything that identifies individuals.' },
          { sys: 'Gareth needs a table of districts, not a list of people.' }
        ],
        choices: [back()]
      },
      link: {
        label: 'Your link from last month',
        msgs: [
          { evidence: 'Shared file: trust_customers_sept.xlsx  (3,200 rows)\n  columns    name, address, phone, payment history, arrears\n  access     anyone with the link\n  shared by  you, 5 weeks ago\n  opened     41 times, from 9 different devices\n  status     still active',
            label: 'Old link', note: 'The file you shared last month, with names, addresses, phone numbers and payment histories of 3,200 customers, can be opened by anyone with the link. It has been opened 41 times from 9 devices, and it’s still open.' },
          { sys: 'Nine devices. The Trust has four staff.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'Close the link, build the counts',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You **turn off the old link** and save its access log. Then you build the table the grant asks for: **households in arrears and average debt for each of 46 postcode districts**, with no names. You upload it to the secure partner portal.' }],
        choices: [back()]
      },

      kwame: {
        label: 'Kwame, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'kwame', text: 'Hi. How can I help?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. A message from Kwame.' },
               { from: 'kwame', text: 'Ellen mentioned the Trust needs a file by five. **What’s going to them, and how?** The agreement’s quite specific.' }];
        },
        ask: 'Kwame is the data protection officer.',
        choices: [
          { say: 'They want names and debts sent to a Gmail, and I don’t think the grant needs that. And last month I shared 3,200 customers’ details on an open link, opened from nine devices. Can you help with both?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('kwame', 10); }, next: 'kwameReport' },
          { say: 'Could you raise it with Ellen? You’re the data protection lead, and she’ll take it better from you than from me.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('kwame', -3); }, next: 'hub' },
          { say: 'It’s fine, there’s a signed agreement with the Trust, and Gareth is on the project. He’s allowed to have it.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('kwame', -8); }, next: 'hub' }
        ]
      },
      kwameReport: {
        label: 'Kwame’s help',
        msgs: [
          { from: 'kwame', text: '**District counts through the portal are exactly what the agreement is for.** On the old link: close it now and keep the access log. I’ll assess it with you today and contact the Trust about the nine devices. Thank you for telling me straight away; that’s what makes this manageable.' },
          { sys: 'A clear route for today, and someone who owns the risk of last month.' }
        ],
        choices: [back()]
      },

      ellen: {
        label: 'Talk to Ellen',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'ellen', text: s.flags.pinged ? 'Well? Has it gone?' : 'What have you got?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Kwame comes over.' });
          return out;
        },
        ask: 'Ellen wants the Trust to get their grant.',
        choices: [
          { say: 'The grant only asks for counts by district, with nobody identified. I’ve put that table on the portal, so Gareth has it. And last month I shared 3,200 customers’ details on an open link; it’s closed and with Kwame.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawDSA && s.flags.sawGrant && s.flags.sawLink && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('ellen', s.flags.mateWith ? 6 : 3); }, next: 'ellenYes' },
          { say: 'I’m not comfortable sending customers’ details to a Gmail address. Can we find another way to get it to him before he calls?', cost: 3,
            show: function (s) { return s.flags.sawDSA || s.flags.sawGrant || s.flags.sawLink; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'It’s all fine. There’s a signed agreement, he needs it for the grant by five, and their email’s down. I’ll send it now.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      ellenYes: {
        label: 'Ellen, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'kwame', text: 'The counts are fine to share. The old link, we’ll handle together.' } : { sys: 'Ellen reads the grant form twice.' },
            { from: 'ellen', text: 'So he gets what the grant wants, and we don’t make last month worse. …Fine. **Gareth calls at 4:37. You explain it.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '4:37 · Gareth calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**4:37 pm.** Gareth, sounding harried.' },
          { from: 'gareth', text: 'Hi, sorry, it’s chaos here. **Can you just send the full file to my Gmail?** I’ll sort out what the form needs.' }
        ],
        ask: 'Gareth is waiting.',
        call: { from: 'gareth', kind: 'voice', seconds: 35 },
        choices: [
          { say: 'You don’t need the full file: the form asks for counts by district, with nobody identified. That table is on the portal now. And last month’s open link is closed; Kwame will be in touch.',
            tag: 'minimal', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.minimal = true; }, next: route },
          { say: 'I’ve put a table of district counts on the partner portal instead of the full file. That’s what the grant form asks for.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.minimal = true; s.flags.lateFix = true; }, next: route },
          { say: 'I’m sorry, I can’t send that to a personal email. It’s customers’ personal data, and our rules don’t allow it, even for a grant.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawDSA || s.flags.sawGrant || s.flags.sawLink); },
            effect: function (s) { s.flags.refused = true; }, next: route },
          { say: 'Sure. I know your work email’s down, the grant’s due at five, and there’s an agreement in place. Sending it to your Gmail now.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.sent = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Ellen answers Gareth.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.minimal = true; else s.flags.sent = true; }, next: route }
        ]
      },

      endMinimal: {
        label: 'Counts, on time',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'minimal'; if (s.flags.mateWith) a.trust('kwame', 4); },
        msgs: function (s) {
          return [
            { sys: 'Gareth pastes the district table into the form at 4:52. **The Trust wins the grant**: 1,100 homes insulated over the winter. Kwame’s review of the old link finds the extra devices were Trust volunteers; the copies are deleted, and the incident is recorded and closed.' },
            { from: 'ellen', text: (s.flags.mateWith ? 'Kwame says it’s the fastest he’s ever closed one. ' : '') + 'And Gareth says the table was easier to use than a spreadsheet of names.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endRefused: {
        label: 'No, and nothing else',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'refused'; a.trust('ellen', -3); },
        msgs: [
          { sys: 'Gareth submits the grant with rough estimates of his own. It’s marked down for weak evidence of need, and wins half the funding.' },
          { sys: 'Nothing was over-shared today. Last month’s link stays open over the weekend, until Kwame finds it on Monday.' },
          { from: 'kwame', text: 'A district table would have taken you twenty minutes. And I needed to know about that link on Friday.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endSent: {
        label: 'Names, to a Gmail',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'sent'; a.trust('kwame', -8); a.trust('ellen', -6); },
        msgs: [
          { sys: 'You send 18,000 customers’ names, addresses and debts to Gareth’s personal email. He forwards it to a volunteer to “pull out the numbers”.' },
          { sys: 'A month later, a customer gets a leaflet addressed to her by name about her debt, from someone she’s never heard of. Her complaint leads to the file, then to last month’s open link. It has to be reported to the regulator.' },
          { from: 'kwame', text: 'I asked what was going to them, and how.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · The review',
        final: true,
        msgs: [
          { sys: '**A month later.** The board asks customer insight what changes in how data is shared.' },
          { from: 'ellen', text: '**What do we tell them?**' }
        ],
        ask: 'Ellen is writing it down.',
        choices: [
          { say: 'Share the least that answers the question, usually counts. Personal data goes only under an agreement, via the portal. Links expire. And any over-sharing goes to Kwame the day it’s found, mine included.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('ellen', 4); a.trust('kwame', 4); }, next: 'END' },
          { say: 'Kwame approves every file before it goes out. He’s the expert, and one sign-off point means nothing slips through.', effect: function (s) { s.flags.dpoRule = true; }, next: 'END' },
          { say: 'Stop sharing data with partners. If we don’t send it, it can’t leak, and partners can work from public figures.', effect: function (s) { s.flags.stopRule = true; }, next: 'END' },
          { say: 'If there’s a signed agreement, send what they ask for. That’s what the agreement is for, and it protects us.', effect: function (s, a) { s.flags.askRule = true; a.trust('kwame', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        minimal: { color: '#1f7a4d', title: f.froze ? 'Counts, on time, with Ellen speaking' : f.lateFix ? 'Counts, on time, explained late' : 'Counts, on time', text: 'You worked out what the grant really needed, gave the partner exactly that through the agreed channel, and closed and reported your own over-sharing.' },
        refused: { color: '#a86a00', title: 'No, and nothing else', text: 'You protected customers today, but the partner lost half a grant for want of a table, and last month’s link stayed open.' },
        sent: { color: '#b3362f', title: 'Names, to a Gmail', text: 'Eighteen thousand people’s debts went to a personal inbox, on top of an open link, and a customer found out the hard way.' }
      };
      var o = outcomes[f.outcome] || outcomes.sent;

      var ev = (f.sawDSA ? 1 : 0) + (f.sawGrant ? 1 : 0) + (f.sawLink ? 1 : 0);
      if (!ev && f.sawSigned) ev = 1;
      var evNote = [
        'You agreed to send it without checking anything.',
        f.sawSigned && !f.sawDSA && !f.sawGrant && !f.sawLink ? 'You checked the agreement was signed. It was; what it allowed was the question.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawDSA ? 'what the agreement covers' : '', f.sawGrant ? 'what the grant needs' : '', f.sawLink ? 'your open link' : ''].filter(Boolean).join(' and ') + '.',
        'What the agreement covers, what the grant actually needs, and the link you left open.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Ellen you’d send it.' : 'Ellen never heard what you found.',
        f.ownedEarly && !told ? 'You owned the old link at 4:00, but never brought back what you found.' : 'You raised discomfort, without what Ellen needed.',
        'You gave Ellen the evidence, but not your old link.',
        'You gave Ellen a way to meet the deadline safely, and owned last month’s link.'][su];

      var dp = f.outcome === 'minimal' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'refused' ? 1 : 0;
      var dpNote = [
        'Personal data went to a personal inbox.',
        'You said no, without offering what the partner actually needed.',
        f.froze ? 'The answer was right, but you hesitated and Ellen answered.' : 'You gave Gareth the table, without your manager knowing why first.',
        'What the grant needed, through the portal, on time, with your own mistake contained.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Kwame asked what was going out, and how. You said there was an agreement.' : 'You never told the data protection officer.',
        'You asked Kwame to raise it with Ellen himself.',
        '',
        'You told Kwame about today’s request and your old link, and worked out both with him.'][co];

      var tb = f.rules ? 3 : f.dpoRule ? 2 : f.stopRule ? 1 : 0;
      if (f.sent) tb = Math.min(tb, 1);
      var tbNote = [
        '“Send what they ask for” is how 18,000 names ended up in a Gmail.',
        f.sent ? 'Today personal data went to a personal inbox. Whatever the rules say, that happened.' : 'Stopping sharing would also stop the grant, and the insulation.',
        'A DPO check helps, but the person sharing should ask “what’s the least we need?” first.',
        'The least data that answers the question, agreed channels, expiring links, and same-day reporting.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: agreement, grant and your link', score: ev, note: evNote },
          { name: 'Speaking up, and owning the old link', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Kwame', score: co, note: coNote },
          { name: 'Data minimisation', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '4:00 · “Just send it to his Gmail”', you: first, match: !!f.acked,
            expert: '“I’ll check what the grant needs and what we’re allowed to share. And last month I over-shared on a link that’s still open.”',
            why: 'Today’s request and last month’s mistake are the same problem. Raising both at once is how both get fixed.' },
          { moment: 'Signed, or what it covers?', you: f.sawDSA ? 'You read what it covers.' : f.sawSigned ? 'You checked it was signed.' : 'Neither.', match: !!f.sawDSA,
            expert: 'Read section 3: counts and averages by district, through the portal, no names.',
            why: 'A signed agreement only protects what it actually allows.' },
          { moment: 'Your old link', you: f.sawLink ? (f.fixed ? 'You closed it and built the counts.' : 'You found it, and left it open.') : 'You didn’t check.', match: !!(f.sawLink && f.fixed),
            expert: 'Closed the open link, kept its access log, and built the district table the grant asks for.',
            why: 'Stop the exposure first, then give the partner what they need through the right door.' },
          { moment: 'Kwame, asking how', you: f.mateWith ? 'Both problems, and asked for help.' : f.mateAlone ? 'Raise it yourself.' : f.mateDismissed ? '“There’s an agreement.”' : 'You didn’t tell him.', match: !!f.mateWith,
            expert: 'Told Kwame about today’s request and your open link, and asked him to help with both.',
            why: 'A DPO told the same day can contain a mistake. One who finds out from a complaint can’t.' },
          { moment: 'Telling Ellen', you: f.mgrEvidence ? 'What he needs, done; link owned.' : f.mgrPartial ? 'Discomfort.' : f.mgrAllGood ? '“I’ll send it.”' : 'You didn’t talk to her.', match: !!f.mgrEvidence,
            expert: 'Showed Ellen the grant only needs counts, that they were already uploaded, and owned the old link.',
            why: 'A manager who wants the partnership to work needs a yes that’s safe, not just a no.' },
          { moment: '4:37 · “Just send the full file”', you: f.minimal ? (f.lateFix ? 'The table, without the why.' : f.froze ? 'You hesitated.' : 'You don’t need it; the table’s on the portal.') : f.refused ? 'I can’t.' : 'Sent it to his Gmail.', match: !!(f.minimal && !f.lateFix && !f.froze),
            expert: '“The form asks for district counts and says not to identify anyone. That table is on the portal now.”',
            why: 'Meeting the real need on time is what makes data protection feel like help, not obstruction.' }
        ]
      };
    },

    reflect: [
      'When someone asks for “the file”, do you ask what question it needs to answer?',
      'Which links have you shared that are still open? Who can see them?',
      'If you found your own over-sharing on a Friday afternoon, who would you tell, and when?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.minimal) return 'endMinimal';
    return f.refused ? 'endRefused' : 'endSent';
  }
})();
