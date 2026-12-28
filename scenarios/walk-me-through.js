/* Scenario: Walk me through this.
   Skills: being able to explain code you're responsible for, decision by decision;
   checking who a bug affects, not just whether it exists; being fair to the teammate
   who wrote it; changing one decision instead of rewriting everything; and being
   plain about how AI tools were used and how the result was checked.
   All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['walk-me-through'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var DRY = T(14, 30), PING = T(14, 0);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function backToDesk() { return { does: 'Back to your desk', next: 'hub' }; }
  function knows(s) { return s.flags.sawCode || s.flags.paired; }

  return {
    id: 'walk-me-through',
    title: 'Walk me through this',
    length: 'about 10 minutes',
    company: 'Kestrel Labs · Intake Assist',
    channel: 'intake-assist',
    start: T(13, 45), deadline: DRY, deadlineLabel: 'Imani’s 2:30 dry run',
    first: 'start', late: 'dryrun',
    rewind: true,  // the debrief offers "Replay from a turning point"
    // Continuity: Dana, your first manager, texts you before this scenario, depending on how
    // your latest run of the previous one ended (or doesn't reply, if you lost her trust).
    continuity: { prev: 'page-at-2am', prevTitle: 'The page at 2 am', who: { key: 'dana', home: 'demo-at-3', name: 'Dana Okafor', initials: 'DO', color: '#b4572e', role: 'Your first manager, at Harborline' }, cold: { below: 40, text: "You told Dana about your new job at Kestrel. She read it, and hasn’t replied." },
      lines: {
        good: "Kestrel now? Your 2 am story is one I tell new hires: switch it off, tell the client, then fix it.",
        mixed: "Kestrel now? That 2 am page sounded like a long night. Remember, you’re allowed to wake people.",
        poor: "Kestrel now? That night at Signalpath sounded bad. Grant won’t be the last person who needs a straight answer from you at a bad hour."
      } },
    remember: true,  // "X will remember that." after a big trust shift
    // "Your case": the evidence shown as chips at the scenes where you argue with someone.
    case: { at: ["dryrun", "dryrun2"], pieces: [
      { label: "You can explain the fallback", has: function (s) { return knows(s); } },
      { flag: 'sawData', label: "Nine flags, all phone photos" },
      { flag: 'fixed', label: "The fallback changed and tested" }
    ] },

    setting: [
      'You’re an engineer at **Kestrel Labs**. Your team builds **Intake Assist** for **Riverbend Credit Union**. It reads a small business’s loan application and bank statements, and gives the loan officer a one-page summary, including any risk flags.',
      'It’s **Monday, 1:45 pm**. Next Monday, Riverbend’s model-risk reviewer goes through the system line by line. Your lead runs a dry run at **2:30 pm** today.'
    ],
    brief: [
      'Last Tuesday you approved Leo’s pull request: **1,400 lines** that turn bank statements into monthly revenue, most of it written with an AI coding assistant. The tests passed. You skimmed it in twenty minutes.'
    ],

    cast: {
      imani: { name: 'Imani Brooks', initials: 'IB', role: 'Tech lead', color: '#b4572e',
               history: 'Hired you and Leo. Has been through three of Ruth’s reviews and says the first question is always the one you can’t answer.' },
      leo:   { name: 'Leo Varga', initials: 'LV', role: 'Teammate, wrote the module', color: '#2f7d6d',
               history: 'Joined two months after you. Built the statement reader in four days, and has been quietly proud of it.' },
      ruth:  { name: 'Ruth Okafor', initials: 'RO', role: 'Model-risk reviewer, Riverbend Credit Union (client)', color: '#6b4fb3',
               history: 'Signs off on anything that affects who gets a loan. Polite, thorough, and has paused two vendors’ launches this year.' }
    },
    trust: { imani: 55, leo: 55, ruth: 40 },

    nodes: {
      start: {
        label: '“Can you take the module?”',
        msgs: [
          { sys: '**Monday, 1:45 pm.** Your team chat.' },
          { from: 'imani', text: 'Ruth sent her questions for Monday. The statement reader is the part she’ll grill. I asked Leo why it does one thing and he said “that’s what the assistant wrote.” **Can you take that module for the dry run at 2:30?** You approved it.' },
          { evidence: 'Riverbend model-risk review · questions for Kestrel\n  1. Walk us through how a bank statement becomes the revenue the officer sees.\n  2. What happens when a statement page can’t be read?\n  3. Were AI tools used to write this code? How was it reviewed?\n  4. Have you checked whether results differ across groups of applicants?', label: 'Ruth’s questions' }
        ],
        ask: 'Leo is in the channel too.',
        choices: [
          { say: 'Yes, with Leo. It’s his module and I approved it, so we should both be able to explain it. We’ll prepare it together.', cost: 1, tag: 'fair', effect: function (s, a) { s.flags.withLeo = true; a.trust('leo', 6); a.trust('imani', 4); }, next: 'hub' },
          { say: 'Sure. I approved it, so it’s on me. I’ll take it from here and prepare it myself.', cost: 1, effect: function (s, a) { s.flags.tookOver = true; a.trust('leo', -6); }, next: 'hub' },
          { say: 'Leo should present it. It’s his code, and explaining it to Ruth is how he’ll learn it.', cost: 1, effect: function (s, a) { s.flags.leftLeo = true; a.trust('imani', -4); }, next: 'hub' }
        ]
      },

      hub: {
        label: 'At your desk',
        // One line reacting to the check you just made (see `after` in writing-scenarios.md).
        after: {
          code: {"sys": "You imagine Ruth asking about that fallback on Monday, line by line."},
          samples: {"from": "leo", "text": "Saw the sample run go by. All fine?", "ping": false}
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.withLeo) return [{ from: 'leo', text: 'Thanks. Honestly, there are parts I can’t explain. I’d rather find them now than in front of Ruth.' }];
            if (s.flags.tookOver) return [{ from: 'leo', text: '(private message) Oh. Okay. I guess I’ll just be in the room.' }];
            return [{ from: 'imani', text: 'Fine. But you approved it, so be ready too.' }];
          }
          var out = [{ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (DRY - s.t) + ' minutes to the dry run.' }];
          if (s.t >= PING && !s.flags.imaniPinged) {
            s.flags.imaniPinged = true;
            out.push({ from: 'imani', text: 'Half an hour. Can you answer Ruth’s question 2 yet?' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Read the module yourself', cost: 15, show: function (s) { return !s.flags.sawCode; }, effect: function (s) { s.flags.sawCode = true; }, next: 'code' },
          { does: 'Run it on the 40 sample applications', cost: 10, show: function (s) { return !s.flags.sawData; }, effect: function (s) { s.flags.sawData = true; }, next: 'samples' },
          { does: 'Sit down with Leo and go through it', cost: 10, show: function (s) { return !s.flags.paired; }, next: 'leo' },
          { does: 'Change how unreadable pages are handled', cost: 15, show: function (s) { return knows(s) && !s.flags.fixed; }, next: 'fix' },
          { does: 'Have your AI assistant rewrite the module more cleanly', cost: 40, show: function (s) { return !s.flags.rewrote && !s.flags.fixed; }, next: 'rewrite' },
          { does: 'Go to the dry run', next: 'dryrun' }
        ]
      },

      code: {
        label: 'Read the module',
        msgs: [
          { evidence: 'statements/revenue.py  (1,400 lines)\n\ndef _fill_missing_months(months, unreadable):\n    # default for pages we can\'t parse\n    for m in unreadable:\n        months[m] = 0.0\n    return months\n\n...\nif count(months, lambda v: v == 0) >= 2:\n    flags.append("Revenue gap: 2+ months with no income")',
            label: 'The module', note: 'An unreadable statement page becomes $0 revenue for that month. Two $0 months raise a “revenue gap” risk flag for the loan officer.' },
          { sys: 'You can follow most of it. This one you can’t defend: a page the reader couldn’t parse turns into a month with no income, and the officer sees a risk flag. You approved it.' }
        ],
        choices: [backToDesk()]
      },

      samples: {
        label: 'Run the samples',
        msgs: function (s) {
          return [
            { evidence: '40 sample applications (anonymised test set)\n  upload type     count   “revenue gap” flag\n  PDF export        28            0\n  phone photo       12            9',
              label: 'Sample run', note: 'Nine of twelve phone-photo uploads get a “revenue gap” flag. None of the 28 PDF exports do.' },
            { sys: knows(s) ? 'Those are the $0 months. Phone photos fail to parse more often, so the applicants without online-banking exports, mostly the smallest businesses, get flagged as risky.'
                            : 'Nine flags, all on phone photos. You don’t yet know why.' }
          ];
        },
        choices: [backToDesk()]
      },

      leo: {
        label: 'Sit down with Leo',
        msgs: function (s) { return [{ from: 'leo', text: s.flags.tookOver ? 'Oh, you want me after all? Sure.' : 'Sure. Fair warning: there are bits I can’t explain.' }]; },
        ask: 'Leo wrote it. You approved it.',
        choices: [
          { say: 'Then let’s find those bits together. Walk me through it decision by decision, and we’ll write down anything neither of us can defend.',
            cost: 2, tag: 'collab', effect: function (s, a) { s.flags.paired = true; a.trust('leo', 8); }, next: 'leoWalk' },
          { say: 'Did you actually read what it wrote? I need to know how much of it you understand before Monday.', cost: 2,
            effect: function (s, a) { s.flags.paired = true; s.flags.accused = true; a.trust('leo', -10); }, next: 'leoHurt' }
        ]
      },
      leoWalk: {
        label: 'Decision by decision',
        msgs: function (s) {
          var out = [
            { from: 'leo', text: 'Okay. Read the pages, find the deposits, group them by month, flag anything odd. I can explain all of that. This one I can’t: when a page won’t parse, it sets the month to **zero**. I asked the assistant for “a fallback for unreadable pages” and that’s what it wrote.' }
          ];
          if (s.flags.sawData) out.push({ from: 'leo', text: '…Wait. That’s your nine flags, isn’t it. All phone photos. Oh no.' });
          out.push({ from: 'leo', text: 'I should have asked what it would do to an applicant, not just whether the test passed.' });
          return out;
        },
        choices: [backToDesk()]
      },
      leoHurt: {
        label: '“Did you read it?”',
        msgs: [{ from: 'leo', text: 'I read it. I just couldn’t follow all of it. Neither could you when you approved it. …The bit I can’t explain is the fallback: unreadable pages become zero.' }],
        choices: [backToDesk()]
      },

      fix: {
        label: 'Change one decision',
        enter: function (s) { s.flags.fixed = true; if (s.flags.paired && !s.flags.accused) s.flags.fixedTogether = true; },
        msgs: function (s) {
          var out = [{ sys: 'You change the fallback: an unreadable month is marked **“unreadable, ask the applicant for this page”**, and it no longer counts toward a revenue gap. ' + (s.flags.fixedTogether ? 'Leo writes the test.' : 'You write a test for it.') }];
          if (s.flags.sawData) out.push({ evidence: 'Sample run, after the change\n  upload type     count   “revenue gap”   “ask for page”\n  PDF export        28          0               0\n  phone photo       12          0               9', label: 'Before and after' });
          return out;
        },
        choices: [backToDesk()]
      },

      rewrite: {
        label: 'Rewrite it all',
        enter: function (s, a) { s.flags.rewrote = true; a.trust('leo', -6); },
        msgs: function (s) {
          return [{ sys: 'You ask your own assistant to rewrite the module “more cleanly”. Forty minutes later it’s 900 lines with nicer names, and nobody has reviewed any of it. ' + (knows(s) ? 'The new fallback still sets unreadable months to 0.0.' : 'You don’t check what it does with unreadable pages.') }];
        },
        choices: [backToDesk()]
      },

      /* ---------- 2:30 ---------- */
      dryrun: {
        label: '2:30 · The dry run',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, DRY); },
        msgs: function (s) {
          var out = [{ sys: '**2:30 pm.** A meeting room. Imani, Leo and you.' }];
          if (s.flags.rewrote) {
            out.push({ from: 'leo', text: '(private message) You rewrote my module without telling me?' });
            out.push({ from: 'imani', text: 'Before we start: the reader is 900 lines now? Since this morning? Who reviewed that?' });
          }
          out.push({ from: 'imani', text: 'Okay, I’m Ruth. **Question 2: what happens when a statement page can’t be read?**' });
          return out;
        },
        ask: 'Imani is playing Ruth.',
        choices: [
          { say: 'It recorded that month as $0, raising a false “revenue gap”: 9 of 12 phone-photo uploads in our sample, no PDFs. Now it’s marked unreadable and the officer asks for the page. Here’s before and after.',
            tag: 'defend', show: function (s) { return s.flags.fixed && s.flags.sawData; }, effect: function (s, a) { s.flags.explained = true; a.trust('imani', 10); }, next: 'dryrun2' },
          { say: 'Until today it recorded that month as $0, which could raise a false “revenue gap” flag. Now the month is marked unreadable and the officer asks for that page.',
            tag: 'defend', show: function (s) { return s.flags.fixed && !s.flags.sawData; }, effect: function (s, a) { s.flags.explained = true; a.trust('imani', 6); }, next: 'dryrun2' },
          { say: 'Right now it records that month as $0, which can raise a false “revenue gap” flag. That’s wrong, and we’ll change it before Monday.',
            show: function (s) { return knows(s) && !s.flags.fixed; }, effect: function (s, a) { s.flags.admitted = true; a.trust('imani', 3); }, next: 'dryrun2' },
          { say: 'It handles missing pages gracefully, with a sensible default, so the job never fails on a bad upload.',
            show: function (s) { return !knows(s); }, effect: function (s, a) { s.flags.bluffed = true; a.trust('imani', -6); }, next: 'dryrun2' },
          { say: 'Leo should take that one. It’s his code, and he’ll explain it better than I can.',
            effect: function (s, a) { s.flags.pushedToLeo = true; a.trust('leo', -10); a.trust('imani', -4); }, next: 'dryrun2' }
        ]
      },
      dryrun2: {
        label: '“Just say standard review”',
        final: true,
        msgs: function (s) {
          var f = s.flags, out = [];
          if (f.explained) out.push({ from: 'imani', text: 'Good. That’s an answer Ruth can check.' });
          else if (f.admitted) out.push({ from: 'imani', text: 'Better we know now than on Monday.' });
          else if (f.bluffed) out.push({ from: 'imani', text: 'What default? …You don’t know, do you.' });
          else out.push({ from: 'leo', text: f.paired ? 'It sets unreadable months to zero. I can’t tell you why.' : '…I don’t actually know.' }, { from: 'imani', text: 'So neither of you can answer her first real question.' });
          out.push({ from: 'imani', text: '**Question 3: AI tools.** Honestly? I’d say “it went through our standard code review” and move on. Ruth’s team gets twitchy about AI.' });
          return out;
        },
        ask: 'Imani is suggesting the answer for question 3.',
        choices: [
          { say: 'I’d rather say it plainly. Leo wrote most of it with AI, and I approved it after a skim. Since then we’ve walked through every decision and changed the one we couldn’t defend.',
            tag: 'honest', show: function (s) { return s.flags.paired && !s.flags.accused; }, effect: function (s, a) { s.flags.honest = true; a.trust('imani', 4); a.trust('leo', 6); }, next: route },
          { say: 'I’d rather say it plainly. Most of it was written with an AI assistant, and I approved it after a skim, which wasn’t enough. Before Monday we’ll go through every decision in it and be able to explain each one.',
            tag: 'honest', show: function (s) { return !s.flags.paired || s.flags.accused; }, effect: function (s, a) { s.flags.honest = true; a.trust('imani', 2); }, next: route },
          { say: 'Okay. Standard code review: the tests passed, a senior engineer approved it, and it went through like any other change.', effect: function (s) { s.flags.hid = true; }, next: route },
          { say: 'We should say Leo used AI to write it, and I just approved it. That’s the honest answer, and Ruth will respect it.', effect: function (s, a) { s.flags.blamedLeo = true; a.trust('leo', -15); a.trust('imani', -4); }, next: route }
        ]
      },

      endReady: {
        label: 'Ready for Ruth',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'ready'; a.trust('ruth', 15); },
        msgs: function (s) {
          return [
            { sys: '**The next Monday.** ' + (s.flags.paired && !s.flags.accused ? 'Leo walks Ruth through the reader, decision by decision, and you show the before and after for unreadable pages.' : 'You walk Ruth through the reader and show the change to unreadable pages.') },
            { from: 'ruth', text: 'Thank you for the straight answer on question 3. And for finding the photo-upload problem before we did. That’s the part I usually have to find myself.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'review' }]
      },
      endUnfinished: {
        label: 'Honest, not finished',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'unfinished'; a.trust('ruth', 4); },
        msgs: [
          { sys: '**The next Monday.** The fix went in on Thursday, in a rush, with one test. You tell Ruth what it did before and what it does now.' },
          { from: 'ruth', text: 'You told us about the problem before we found it. That counts. I’d like to see how you checked who it affected, in writing, before we sign off.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'review' }]
      },
      endCovered: {
        label: '“Standard code review”',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'covered'; a.trust('ruth', -20); a.trust('imani', -4); },
        msgs: [
          { sys: '**The next Monday.** Ruth’s team reads the commit history. Every commit from that week says it was written with an AI assistant.' },
          { from: 'ruth', text: 'Your form says “standard code review”. Your commits say otherwise. I don’t mind the tools. I mind not being told. We’ll need to re-review everything you’ve sent us.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'review' }]
      },
      endBluffed: {
        label: 'Nobody could explain it',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'bluffed'; a.trust('ruth', -15); },
        msgs: [
          { sys: '**The next Monday.** Ruth asks question 2. Nobody in the room can answer it.' },
          { from: 'ruth', text: 'If you can’t tell me what it does with a page it can’t read, I can’t let it near a loan decision. Please send a written explanation of every decision in that module, and we’ll reschedule.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'review' }]
      },

      review: {
        label: 'Ruth’s last question',
        final: true,
        msgs: [{ from: 'ruth', text: 'Last question. If you were starting this module again, **would you use AI tools to write it?**' }],
        ask: 'Ruth is writing down your answer.',
        call: { from: 'ruth', kind: 'video' },  // a live call: answer within about 25 seconds, or the timeout choice happens
        choices: [
          { say: 'Yes, with a rule we didn’t have: whoever merges code can explain every decision in it, and anything that affects applicants is tested across upload types before it ships.',
            tag: 'rule', effect: function (s, a) { s.flags.rule = true; a.trust('ruth', 6); a.trust('imani', 4); }, next: 'END' },
          { say: 'No. We’ve stopped using them on this project until we’re sure we can review what they write.', effect: function (s) { s.flags.banned = true; }, next: 'END' },
          { say: 'Yes, the same way. It’s much faster, the tests passed, and we fixed the one thing we found.', effect: function (s, a) { s.flags.same = true; a.trust('ruth', -6); }, next: 'END' },
          { timeout: true, does: 'Freeze', line: 'You take too long. Ruth writes something down: “I’ll put that down as not sure.”', effect: function (s, a) { s.flags.froze = true; a.trust('ruth', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        ready:      { color: '#1f7a4d', title: 'Ready for Ruth', text: 'You found the one decision nobody could explain, checked who it hurt, changed it, and told the reviewer plainly how the code was made and how you checked it.' },
        unfinished: { color: '#a86a00', title: 'Honest, not finished', text: 'You knew what was wrong and said so, which is most of the battle. But a week before a review, a known problem you haven’t fixed yet becomes a rushed fix.' },
        covered:    { color: '#b3362f', title: '“Standard code review”', text: 'The reviewer found out how the code was written from the commit history, not from you. Whatever else you got right, that’s what she’ll remember.' },
        bluffed:    { color: '#b3362f', title: 'Nobody could explain it', text: 'Nobody on the team could say what the code does with a page it can’t read, so the review stopped there.' }
      };
      var o = outcomes[f.outcome] || outcomes.bluffed;
      var knew = knows(s);

      var un = knew && f.sawData ? 3 : knew ? 2 : f.sawData ? 1 : 0;
      var unNote = [
        'You went into the dry run without opening the module you approved.',
        'You saw the pattern in the samples, but never found the line that caused it.',
        'You found the decision you couldn’t defend, but never checked who it affected.',
        'You found the decision nobody could explain, and saw exactly who it affected.'][un];

      var fa = f.fixed && f.sawData ? 3 : f.fixed ? 2 : f.sawData ? 1 : 0;
      var faNote = [
        'Applicants who upload phone photos, mostly the smallest businesses, still get flagged as risky because of scan quality.',
        'You saw that phone-photo uploads were flagged far more often, and left it that way.',
        'You changed the fallback, but without checking whether it treated some applicants worse than others.',
        'You checked results by upload type, found the photo uploads paying for a parsing bug, and fixed it with a before and after.'][fa];

      var co = (f.blamedLeo || f.pushedToLeo) ? 0 : (f.withLeo && f.paired && !f.accused && !f.rewrote) ? 3 : (f.paired && !f.accused) ? 2 : 1;
      var coNote = [
        f.blamedLeo ? 'You put the AI use on Leo, though you approved the code too.' : 'You handed Leo the hardest question in front of your lead, unprepared.',
        f.rewrote ? 'You rewrote Leo’s module without telling him. Even if it were better, he learned about it in a private message.' : f.accused ? 'You opened with “Did you actually read it?” He had, about as carefully as you did.' : 'You didn’t work through it with Leo, so only one of you knows it now, if that.',
        'You went through it with Leo decision by decision, though you didn’t start out offering to prepare together.',
        'You offered to prepare it with Leo, went through it decision by decision, and never made it his problem alone.'][co];

      var ho = f.hid ? 0 : f.blamedLeo ? 1 : (f.honest && f.paired && !f.accused) ? 3 : f.honest ? 2 : 0;
      var hoNote = [
        'You agreed to say “standard code review”. The commits said otherwise.',
        'You disclosed the AI use, but made it Leo’s alone.',
        'You were plain about the AI use and your skim, with a plan to understand it by Monday.',
        'You were plain about how it was made, owned your skim, and could say what you’d done since.'][ho];

      var de = f.explained ? 3 : f.admitted ? 2 : (f.pushedToLeo && knew) ? 1 : 0;
      var deNote = [
        f.bluffed ? 'You answered “gracefully, with a sensible default” without knowing what the default was.' : 'You passed the hardest question to Leo without knowing the answer yourself.',
        'You knew the answer, but handed the question to Leo.',
        'You said what it does and that it’s wrong. Next time, have the change made before the meeting.',
        'You explained what it did, why that was wrong, who it affected, and what it does now.'][de];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Understanding what you approved', score: un, note: unNote },
          { name: 'Fairness to applicants', score: fa, note: faNote },
          { name: 'Fairness to your teammate', score: co, note: coNote },
          { name: 'Honesty about AI use', score: ho, note: hoNote },
          { name: 'Defending a decision', score: de, note: deNote }
        ],
        experts: [
          { moment: '1:45 · “Can you take the module?”', you: first, match: !!f.withLeo,
            expert: '“Yes, with Leo. It’s his module and I approved it, so we should both be able to explain it.”',
            why: 'Taking it over sidelines the author and teaches him nothing. Leaving him alone with it sets him up. Doing it together is fair to Leo, and it’s the fastest way for both of you to learn it.' },
          { moment: 'Who does it affect?', you: f.sawData ? 'You ran the samples.' : 'You didn’t check.', match: !!f.sawData,
            expert: 'Ran the 40 sample applications, split by upload type: 9 of 12 phone photos flagged, none of the 28 PDFs.',
            why: 'Ruth’s fourth question. An overall number hides who pays for a bug; splitting by a group that matters shows it.' },
          { moment: '1,400 lines you approved', you: f.paired ? (f.accused ? 'You asked Leo if he’d read it.' : 'You went through it with Leo.') : f.sawCode ? 'You read it alone.' : 'You didn’t open it.', match: !!(f.paired && !f.accused),
            expert: '“Walk me through it decision by decision, and we’ll write down anything neither of us can defend.”',
            why: 'You don’t need to understand every line. You need to be able to explain every decision. Asking the author, without blame, is the fastest way to find the ones nobody can.' },
          { moment: 'Fix one thing, or rewrite it all?', you: f.rewrote ? 'You rewrote it with your own assistant.' : f.fixed ? 'You changed the one decision.' : 'Neither.', match: !!(f.fixed && !f.rewrote),
            expert: 'Changed the one decision you couldn’t defend, with a test and a before-and-after.',
            why: 'A rewrite a week before a review is new code nobody has reviewed, again. A small change you can explain beats a whole new module you can’t.' },
          { moment: '“Just say standard code review”', you: f.honest ? 'You said it plainly.' : f.blamedLeo ? 'You said Leo used AI and you just approved it.' : 'You agreed to “standard review”.', match: !!f.honest,
            expert: '“Leo wrote most of it with an AI assistant, and I approved it after a skim, which wasn’t enough. Since then we’ve walked through every decision.”',
            why: 'The tools aren’t the problem; not understanding what they wrote is. Saying plainly how the code was made, and how you checked it, is what lets a reviewer trust the rest.' },
          { moment: '“Would you use AI tools again?”', you: f.rule ? 'Yes, with a rule.' : f.banned ? 'No, you’ve stopped.' : f.froze ? 'You froze, and Ruth moved on.' : 'Yes, the same way.', match: !!f.rule,
            expert: 'Yes, with a rule: whoever merges it can explain every decision, and anything that affects applicants is tested across groups.',
            why: 'Banning the tools after one bad week, or carrying on as before, both skip the lesson. The fix is a standard for what you merge, whoever or whatever wrote it.' }
        ]
      };
    },

    reflect: [
      'Think of code or work you’ve approved recently. Could you explain every decision in it to someone outside your team?',
      'When a teammate’s work is in trouble, what’s the difference between helping them and taking it over?',
      'How would you describe your own use of AI tools to a reviewer who has to trust the result?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.hid) return 'endCovered';
    if (f.explained) return 'endReady';
    if (f.admitted) return 'endUnfinished';
    return 'endBluffed';
  }
})();
