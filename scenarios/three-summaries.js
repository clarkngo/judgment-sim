/* Scenario: Same contract, three summaries.
   Azure AI Fundamentals track, scenario 2. Model choice, deployment and configuration
   parameters; reliability and safety.
   Skills: running the same input more than once; knowing what temperature does; checking
   against known answers, not just consistency; choosing the smallest model that passes
   instead of the biggest; showing the source so a person can confirm before acting.
   Product details follow Microsoft Learn (Microsoft Foundry). judgment-sim is not
   affiliated with Microsoft. All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['three-summaries'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var DRY = T(17, 0), PING = T(16, 0);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function backToDesk() { return { does: 'Back to your desk', next: 'hub' }; }

  return {
    id: 'three-summaries',
    title: 'Same contract, three summaries',
    length: 'about 8 minutes',
    company: 'Ridgeline Foods · ClauseCheck',
    channel: 'clausecheck',
    start: T(15, 45), deadline: DRY, deadlineLabel: 'the 5:00 dry run',
    first: 'start', late: 'dryrun',
    rewind: true,    // the debrief offers "Replay from a turning point"
    // Continuity: Kit, your AI-901 study partner, texts you before this scenario, depending on
    // how your latest run of the previous one ended.
    continuity: { prev: 'test-set-voices', prevTitle: 'Not everyone sounds like the test set', who: { key: 'kit', name: 'Kit Moreno', initials: 'KM', color: '#7a4fb3', role: 'Your AI-901 study partner' },
      lines: {
        good: "How did the pharmacy launch go? Testing on real callers, not the team’s own voices, is the inclusiveness objective exactly. I made a flashcard of it. Tonight’s chapter: choosing and configuring a model.",
        mixed: "How did the pharmacy launch go? Sounds like you caught some of it. The bit I keep forgetting: a confidence score only helps if something acts on it. Tonight’s chapter: choosing and configuring a model.",
        poor: "Rough week with the voice line? Same here. The practice question I got wrong: “who wasn’t in the test set?” Worth asking first next time. Tonight’s chapter: choosing and configuring a model."
      } },
    remember: true,  // "X will remember that." after a big trust shift
    // "Your case": the evidence shown as chips at the scenes where you argue with someone.
    case: { at: ["hannah", "desmond", "dryrun"], pieces: [
      { flag: 'sawVariance', label: "Four renewal answers in five runs" },
      { flag: 'sawSettings', label: "Temperature 1.0, asked for prose, not fields" },
      { flag: 'checkedKnown', label: "Checked against Hannah’s ten contracts" }
    ] },

    setting: [
      'You’re a junior developer at **Ridgeline Foods**, a regional grocery wholesaler. You built **ClauseCheck** for the procurement team: upload a supplier contract, and a model you deployed in **Microsoft Foundry** writes a summary, including the renewal date and the deadline for giving notice.',
      'It’s **Wednesday, 3:45 pm**. Tomorrow at 9 the CFO sees a demo. Your team lead runs a dry run at **5:00**.'
    ],
    brief: [
      'Last week, in the Foundry chat playground, you set the **temperature to 1.0** because the summaries “read more naturally”, and copied the settings into the app. Nobody else knows that.'
    ],

    cast: {
      hannah:  { name: 'Hannah Cho', initials: 'HC', role: 'Procurement manager (the team using ClauseCheck)', color: '#2f7d6d',
                 history: 'Asked for ClauseCheck in the first place. Precise, kind, and has been burned before by a missed renewal.' },
      desmond: { name: 'Desmond Price', initials: 'DP', role: 'Team lead', color: '#b4572e',
                 history: 'Gives you room to build things your way. Believes, cheerfully, that a bigger model fixes most problems.' }
    },
    trust: { hannah: 50, desmond: 60 },

    objectives: {
      title: 'AI-901 objectives this touched',
      note: 'From the Exam AI-901 (Azure AI Fundamentals) study guide. judgment-sim is not affiliated with Microsoft.',
      items: [
        '**Describe how generative AI models work:** a model picks each next token by probability, so the same prompt can give different answers; **temperature** (or **top P**, adjust one, not both) controls how much.',
        '**Identify appropriate model deployment options and configuration parameters:** temperature, top P and maximum response tokens are set per deployment or per request, and an extraction task wants low randomness.',
        '**Identify an appropriate AI model, based on capabilities:** test candidate models on the task, and choose the smallest one that passes; bigger costs more and isn’t automatically more reliable.',
        '**Create effective system and user prompts:** ask for exact fields and the quoted source text, not “a friendly summary”.',
        '**Describe considerations for reliability and safety in an AI solution:** consistent isn’t the same as correct; check against known answers, and let a person confirm anything they’ll act on.'
      ]
    },

    nodes: {
      start: {
        label: '“Which is right?”',
        msgs: [
          { sys: '**Wednesday, 3:45 pm.** A message from Hannah.' },
          { from: 'hannah', text: 'I ran the Northfield Dairy contract through ClauseCheck three times to pick one for the demo. I got three different answers. **Which is right?** We have to give notice on this one by the end of January or we’re locked in for another year.' },
          { evidence: 'Run 1: “Renews on 1 March each year. Give notice 30 days before.”\nRun 2: “Renews on 31 March. A notice period applies.”\nRun 3: “A flexible annual agreement that renews each spring.”', label: 'Hannah’s three runs' }
        ],
        ask: 'Hannah is waiting.',
        choices: [
          { say: 'Please don’t act on any date from it yet. I’ll find out why it changes and get back to you by 4.', cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; a.trust('hannah', 6); }, next: 'hub' },
          { say: 'Go with the first one. It has the most detail: it names the clause and the date, where the other two are vaguer.', cost: 1, effect: function (s, a) { s.flags.pickedOne = true; a.trust('hannah', -6); }, next: 'hub' },
          { say: 'Odd. I’ll take a look at the three and work out which one is right, and get back to you.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: 'hub' }
        ]
      },

      hub: {
        label: 'At your desk',
        // One line reacting to the check you just made (see `after` in writing-scenarios.md).
        after: {
          demo: {"from": "desmond", "text": "That demo summary reads beautifully, doesn’t it? The CFO will love it.", "ping": false},
          variance: {"sys": "Five runs, three renewal dates. You set the temperature last week."},
          compare: {"from": "desmond", "text": "Comparing models? Good. Make sure the big one wins.", "ping": false}
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'hannah', text: 'Thank you. I won’t touch it.' }];
            if (s.flags.pickedOne) return [{ from: 'hannah', text: 'The contract itself says 1 March. Run 1 happened to be right. What if I’d picked run 2?' }];
            return [{ from: 'hannah', text: 'Okay. The demo is tomorrow, though.' }];
          }
          var out = [{ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (DRY - s.t) + ' minutes to the dry run.' }];
          if (s.t >= PING && !s.flags.desmondPinged && !s.flags.talkedDesmond) {
            s.flags.desmondPinged = true;
            out.push({ from: 'desmond', text: 'Hannah says the summaries wobble. Easy fix: **switch to the biggest model in the catalog.** The CFO should see the best we’ve got.' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Read the summary you picked for the demo', cost: 5, show: function (s) { return !s.flags.sawDemo; }, effect: function (s) { s.flags.sawDemo = true; }, next: 'demo' },
          { does: 'Run the Northfield contract five more times', cost: 10, show: function (s) { return !s.flags.sawVariance; }, effect: function (s) { s.flags.sawVariance = true; }, next: 'variance' },
          { does: 'Open the deployment’s settings in Foundry', cost: 5, show: function (s) { return !s.flags.sawSettings; }, effect: function (s) { s.flags.sawSettings = true; }, next: 'settings' },
          { does: 'Ask Hannah which details matter most', cost: 5, show: function (s) { return !s.flags.hannahAsked; }, next: 'hannah' },
          { does: 'Switch to the biggest model in the catalog', cost: 10, show: function (s) { return !s.flags.triedBig; }, next: 'big' },
          { does: 'Lower the temperature and ask for exact fields with the quoted clause', cost: 15, show: function (s) { return s.flags.sawSettings && !s.flags.fixed; }, next: 'fix' },
          { does: 'Compare the standard model and the biggest one on the same contracts', cost: 10, show: function (s) { return s.flags.fixed && !s.flags.compared; }, effect: function (s) { s.flags.compared = true; }, next: 'compare' },
          { does: 'Talk to Desmond', cost: 5, show: function (s) { return !s.flags.talkedDesmond; }, next: 'desmond' },
          { does: 'Go to the dry run', next: 'dryrun' }
        ]
      },

      demo: {
        label: 'The demo summary',
        msgs: [
          { evidence: 'ClauseCheck · Northfield Dairy (the run picked for the demo)\n  “A warm, long-standing partnership for fresh dairy supply. The agreement renews each spring and includes sensible notice terms, giving both parties flexibility.”',
            label: 'Demo summary' },
          { sys: 'It reads beautifully. It has no date in it at all. “Each spring” and “sensible notice terms” are exactly the parts Hannah needs, and exactly the parts that went soft.' }
        ],
        choices: [backToDesk()]
      },

      variance: {
        label: 'Same contract, five runs',
        msgs: [
          { evidence: 'Northfield Dairy contract, run 5 times (same prompt, same model)\n  renewal date            notice deadline\n  1 March                 30 January        ✓ matches the contract\n  31 March                “a notice period”\n  1 March                 1 February\n  “each spring”           (none)\n  1 March                 30 January        ✓\n\nContract, clause 14.2: “renews automatically on 1 March each year unless either party gives written notice at least 30 days before renewal.”',
            label: 'Five runs', note: 'The same contract gave four different renewal answers in five runs. Only two of five got both the date and the notice deadline right (1 March; notice by 30 January).' },
          { sys: 'Same input, same model, different answers. A generative model chooses each next word by probability; how adventurous those choices are is a setting.' }
        ],
        choices: [backToDesk()]
      },

      settings: {
        label: 'The deployment’s settings',
        msgs: [
          { evidence: 'ClauseCheck deployment · request settings\n  temperature             1.0      (set by you, last Tuesday)\n  top_p                   1.0\n  max response tokens     800\n  system message          “You are a friendly assistant. Write a readable, natural summary of this contract for a busy manager.”',
            label: 'Settings', note: 'Temperature is 1.0 (you set it, for more natural wording), and the system message asks for a “readable, natural summary”, not exact fields. Both push toward variety.' },
          { sys: 'High temperature means more varied wording, and more varied facts. The system message never asks for the renewal date, the notice deadline, or where in the contract they come from.' }
        ],
        choices: [backToDesk()]
      },

      hannah: {
        label: 'Ask Hannah',
        enter: function (s) { s.flags.hannahAsked = true; },
        msgs: [{ from: 'hannah', text: 'Sure. What do you need?' }],
        ask: 'Hannah knows these contracts better than anyone.',
        choices: [
          { say: 'Which details would cost you most if they were wrong? And do you have a few contracts where you already know the right answers, so I can check against them?',
            cost: 1, tag: 'collab', effect: function (s, a) { s.flags.hannahCollab = true; s.flags.haveKnown = true; a.trust('hannah', 8); }, next: 'hannahYes' },
          { say: 'Nothing much, just checking you’re okay for tomorrow. Anything you need from me before the demo?', cost: 1, effect: function (s) { s.flags.hannahVague = true; }, next: 'hub' }
        ]
      },
      hannahYes: {
        label: 'Hannah’s ten contracts',
        msgs: [{ from: 'hannah', text: 'The **renewal date and the notice deadline**, every time. Miss a notice window and we’re stuck for a year at the old price. I have **ten contracts I checked by hand** last quarter. I’ll send them with my answers. And if it could show me the clause it got the date from, I’d trust it a lot more.' }],
        choices: [backToDesk()]
      },

      big: {
        label: 'The biggest model',
        enter: function (s, a) { s.flags.triedBig = true; },
        msgs: [
          { evidence: 'Biggest model in the catalog, same settings (temperature 1.0), Northfield run 5 times\n  renewal date right      4 of 5\n  notice deadline right   3 of 5\n  cost per summary        about 6× the standard model\n  time per summary        about 4× longer',
            label: 'Biggest model' },
          { sys: 'Better, a little. Still not the same answer twice, at six times the cost. The model wasn’t the main problem; the settings and the prompt were.' }
        ],
        ask: 'Keep it?',
        choices: [
          { does: 'Keep the biggest model for the demo', effect: function (s) { s.flags.wentBig = true; }, next: 'hub' },
          { does: 'Switch back to the standard model', next: 'hub' }
        ]
      },

      fix: {
        label: 'Low temperature, exact fields',
        enter: function (s) { s.flags.fixed = true; if (s.flags.wentBig) s.flags.wentBig = false; },
        msgs: [
          { sys: 'You set **temperature to 0.1**, leave top P alone, and rewrite the system message: *“Extract the renewal date, the notice deadline and the auto-renewal terms. For each, quote the exact clause and its number. If a value isn’t in the contract, say ‘not stated’.”* Back on the standard model.' }
        ],
        ask: 'Check it?',
        choices: [
          { does: 'Run Hannah’s ten known contracts five times each and compare', cost: 15, tag: 'test', show: function (s) { return s.flags.haveKnown; }, effect: function (s) { s.flags.checked = true; s.flags.checkedKnown = true; }, next: 'checkKnown' },
          { does: 'Run Northfield five times to see if it’s steady', cost: 5, show: function (s) { return !s.flags.haveKnown; }, effect: function (s) { s.flags.checked = true; }, next: 'checkSame' },
          { does: 'Looks right. Move on', next: 'hub' }
        ]
      },
      checkKnown: {
        label: 'Ten known contracts',
        msgs: [
          { evidence: 'Hannah’s 10 contracts × 5 runs, temperature 0.1, new system message\n  same answer every run       10 of 10\n  matches Hannah’s answers     9 of 10\n  contract 7: says “not stated” for the notice period; Hannah: it’s in Schedule B, a separate page',
            label: 'Known answers', note: 'At low temperature with exact-field prompts, every contract gives the same answer every run, and 9 of 10 match Hannah’s. Contract 7 keeps its notice period in a schedule the upload missed.' },
          { sys: 'Steady, and right where the text was there to read. The one miss says “not stated” instead of guessing, which is what you asked for, and it shows the upload needs the schedules too.' }
        ],
        choices: [backToDesk()]
      },
      checkSame: {
        label: 'Steady, but right?',
        msgs: [{ sys: 'Five runs of Northfield: **1 March, notice by 30 January**, every time, with clause 14.2 quoted. Steady. But you have only one contract you know the answer to, so you can see it’s consistent, not that it’s correct.' }],
        choices: [backToDesk()]
      },

      compare: {
        label: 'Standard vs. biggest',
        msgs: function (s) {
          return [
            { evidence: 'Same settings (temperature 0.1, new system message)' + (s.flags.haveKnown ? ', Hannah’s 10 contracts' : ', Northfield') + '\n                      standard model     biggest model\n  correct             ' + (s.flags.haveKnown ? '9 of 10' : '1 of 1') + '            ' + (s.flags.haveKnown ? '9 of 10' : '1 of 1') + '\n  same every run      yes                yes\n  cost per summary    1×                 about 6×\n  time per summary    3 s                12 s',
              label: 'Model comparison', note: 'With the right settings, the standard model is as accurate as the biggest one on this task, at a sixth of the cost and a quarter of the time.' },
            { sys: 'For pulling a few fields out of a contract, the standard model is enough. The biggest model would cost more and make Hannah’s team wait, for nothing.' }
          ];
        },
        choices: [backToDesk()]
      },

      desmond: {
        label: 'Talk to Desmond',
        enter: function (s) { s.flags.talkedDesmond = true; },
        msgs: function (s) { return [{ from: 'desmond', text: s.flags.desmondPinged ? 'So, biggest model?' : 'Hey. How’s ClauseCheck looking for tomorrow?' }]; },
        ask: 'Desmond wants the biggest model.',
        choices: [
          { say: 'Bigger isn’t the fix. I set temperature to 1.0 for nicer wording; that’s why dates wobble. At low temperature, with exact fields and quoted clauses, the standard model gets Hannah’s contracts right every run.',
            cost: 2, tag: 'speakup', show: function (s) { return s.flags.fixed && s.flags.compared; }, effect: function (s, a) { s.flags.desmondEvidence = true; s.flags.ownedTemp = true; a.trust('desmond', 6); }, next: 'desmondYes' },
          { say: 'The temperature was too high. I set it to 1.0 last week; I’m fixing it now. I don’t think we need a bigger model.',
            show: function (s) { return s.flags.sawSettings && !(s.flags.fixed && s.flags.compared); }, effect: function (s, a) { s.flags.desmondPartial = true; s.flags.ownedTemp = true; a.trust('desmond', 2); }, next: 'hub' },
          { say: 'Sure, I’ll switch to the biggest model. It’s the most capable we have, so it should give one consistent answer.', cost: 2, effect: function (s) { s.flags.desmondAgree = true; }, next: 'hub' }
        ]
      },
      desmondYes: {
        label: 'Desmond is convinced',
        msgs: [{ from: 'desmond', text: 'Huh. So the cheap one, set properly, beats the expensive one set badly. That’s a better story for the CFO than “we bought the biggest model”. **Show her the quoted clause.**' }],
        choices: [backToDesk()]
      },

      /* ---------- 5:00 ---------- */
      dryrun: {
        label: '5:00 · Dry run',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, DRY); },
        msgs: [
          { sys: '**5:00 pm.** Desmond and Hannah.' },
          { from: 'desmond', text: 'Tomorrow, 9 am. **What are we showing the CFO, and can Hannah trust the dates?**' }
        ],
        ask: 'Your answer.',
        call: { from: 'desmond', kind: 'video', seconds: 35 },  // a live call: answer in time, or the timeout choice happens
        choices: [
          { say: 'The standard model at low temperature, with exact fields and the clause quoted under each date. On ten known contracts it was consistent and matched nine; the tenth lacked its schedule, so we’ll upload those too.',
            tag: 'reliable', show: function (s) { return s.flags.fixed && s.flags.checkedKnown && !s.flags.wentBig; }, effect: function (s, a) { s.flags.goReliable = true; a.trust('hannah', 8); a.trust('desmond', 4); }, next: route },
          { say: 'Low temperature, exact fields, and the quoted clause under each date. It gives the same answer every time now.',
            show: function (s) { return s.flags.fixed && !s.flags.checkedKnown; }, effect: function (s) { s.flags.goConsistent = true; }, next: route },
          { say: 'The biggest model. It’s the most accurate one we have, and the extra cost is worth it for legal contracts.',
            show: function (s) { return s.flags.wentBig || (s.flags.desmondAgree && !s.flags.fixed); }, effect: function (s) { s.flags.goBig = true; }, next: route },
          { say: 'The summaries as they are. They read really well, and Hannah’s team liked the wording in last week’s test.',
            show: function (s) { return !s.flags.fixed && !s.flags.wentBig; }, effect: function (s) { s.flags.goAsIs = true; }, next: route },
          { say: 'Let’s leave ClauseCheck out of the demo until it’s properly fixed. Better no demo than a wrong date.',
            show: function (s) { return !s.flags.goReliable; }, effect: function (s, a) { s.flags.pulled = true; a.trust('desmond', -4); }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Desmond: “Then we show what we’ve got.”', effect: function (s) { if (s.flags.wentBig || (s.flags.desmondAgree && !s.flags.fixed)) s.flags.goBig = true; else if (s.flags.fixed) s.flags.goConsistent = true; else s.flags.goAsIs = true; }, next: route }
        ]
      },

      endReliable: {
        label: 'Dates you can check',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'reliable'; a.trust('hannah', 4); },
        msgs: function (s) {
          return [
            { sys: 'The CFO watches ClauseCheck pull the Northfield renewal date, with clause 14.2 quoted underneath. ' + (s.flags.checkedKnown ? 'She asks how you know it’s right; you show the ten known contracts.' : 'She asks how you know it’s right. You can show it’s steady, but you only checked one contract against the real answer.') },
            { from: 'hannah', text: 'Notice to Northfield went out today, on time. I checked the clause myself, in ten seconds, because it was right there.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endBig: {
        label: 'The biggest model',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'big'; a.trust('hannah', -6); },
        msgs: [
          { sys: 'The CFO sees the biggest model, at temperature 1.0. In the demo it says 1 March. In March, the invoice for running it is six times the forecast, and a second contract’s notice date comes out differently each time Hannah’s team runs it.' },
          { from: 'hannah', text: 'It’s right more often. I still can’t tell which time is the right one.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endPulled: {
        label: 'Left out of the demo',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'pulled'; a.trust('desmond', -4); },
        msgs: function (s) {
          return [
            { sys: 'ClauseCheck sits out tomorrow’s demo. Nobody acts on a wrong date. Hannah’s team goes back to reading every contract by hand.' },
            { from: 'desmond', text: s.flags.fixed ? 'You’d fixed it, though. We could have shown it with the clause quoted.' : 'Safe call. What’s the plan to actually fix it?' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endAsIs: {
        label: 'Readable, and wrong',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'asIs'; a.trust('hannah', -15); a.trust('desmond', -6); },
        msgs: [
          { sys: 'The demo goes beautifully. In January, Hannah’s team trusts a ClauseCheck summary that says “renews each spring” for a packaging supplier. The real notice deadline passes. Ridgeline is locked in for another year at last year’s price.' },
          { from: 'hannah', text: 'It read so well. That was the problem.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Leases',
        final: true,
        msgs: [
          { sys: '**A month later.** ClauseCheck is getting a second job: warehouse leases.' },
          { from: 'desmond', text: 'Before we point it at leases: **what’s our rule for setting it up?**' }
        ],
        ask: 'Desmond is writing it down.',
        choices: [
          { say: 'Low temperature, exact fields and the quoted source; test repeatedly on contracts with known answers; smallest model that passes. Anyone acting on a date checks the clause.',
            tag: 'rule', effect: function (s, a) { s.flags.rule = true; a.trust('desmond', 4); a.trust('hannah', 4); }, next: 'END' },
          { say: 'Temperature zero, and we’re done. Same input, same output, every time, so nobody gets three different dates.', effect: function (s) { s.flags.tempOnly = true; }, next: 'END' },
          { say: 'Always use the biggest model for anything legal. It’s the most accurate, and a wrong contract date costs us a year.', effect: function (s) { s.flags.bigRule = true; }, next: 'END' },
          { say: 'Same as ClauseCheck. It works now, so we copy the settings across to the new tool and move on.', effect: function (s) { s.flags.sameRule = true; }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        reliable: { color: '#1f7a4d', title: f.checkedKnown ? 'Dates you can check' : 'Steady, not yet proven', text: f.checkedKnown ? 'You found why the same contract gave different answers, fixed the settings and the prompt, proved it on contracts with known answers, and kept the cheaper model. The quoted clause lets a person confirm before acting.' : 'You fixed the settings and the prompt, so the answers are steady and the clause is quoted. You never checked them against known answers, so steady is all you can promise.' },
        big:      { color: '#a86a00', title: 'The biggest model', text: 'A bigger model was right a little more often, at six times the cost, and still gave different answers on different runs, because the settings and the prompt were the real problem.' },
        pulled:   { color: '#a86a00', title: 'Left out of the demo', text: f.fixed ? 'You had a fix and held it back. Safe, but the team that needs it is still reading every contract by hand.' : 'Nobody acts on a wrong date, and nobody knows why it was wrong.' },
        asIs:     { color: '#b3362f', title: 'Readable, and wrong', text: 'The summaries were fluent and the facts in them drifted. A missed notice date cost a year.' }
      };
      var o = outcomes[f.outcome] || outcomes.asIs;

      var ev = (f.sawVariance && f.checkedKnown) ? 3 : (f.sawVariance && (f.checked || f.sawSettings)) ? 2 : (f.sawVariance || f.triedBig || f.sawDemo) ? 1 : 0;
      var evNote = [
        'You didn’t test anything before the dry run.',
        f.sawVariance ? 'You saw the answers change, but never found out why or proved a fix.' : 'You looked at one summary, or one model. Neither tells you whether it gives the same answer twice.',
        'You ran the same contract more than once and found why it wobbled, but only checked that the fix was steady, not that it was right.',
        'You ran the same input more than once, then checked the fix against contracts with known answers, five runs each.'][ev];

      var su = f.desmondEvidence ? 3 : f.desmondPartial ? 2 : f.desmondAgree ? 1 : 0;
      var suNote = [
        'You never talked to Desmond, so “switch to the biggest model” stood.',
        'You agreed to the biggest model without testing whether it helped.',
        'You told Desmond the temperature was yours and too high, before you had the comparison to back it up.',
        'You owned the temperature setting, and showed Desmond the standard model, set properly, matched the biggest one.'][su];

      var mc = (f.compared && !f.wentBig && !f.goBig) ? 3 : (f.fixed && !f.goBig) ? 2 : f.triedBig ? 1 : 0;
      var mcNote = [
        'You never looked at the model or its settings.',
        'You tried the biggest model. It helped a little, at six times the cost, and didn’t fix the cause.',
        'You fixed the settings and the prompt, but didn’t compare models, so you don’t know you have the right one.',
        'You fixed the settings first, then compared models on the same task and chose the smallest one that passed.'][mc];

      var co = f.hannahCollab ? 3 : f.hannahVague ? 1 : 0;
      var coNote = [
        'You never asked Hannah, who knew which details matter and had ten contracts with known answers.',
        'You checked in with Hannah, but didn’t ask what matters to her or what she already knew.',
        '',
        'You asked Hannah what would cost most if wrong, and she gave you ten known answers and the idea of quoting the clause.'][co];

      var rs = f.goReliable ? 3 : f.goConsistent ? 2 : f.pulled ? 1 : 0;
      var rsNote = [
        f.goBig ? 'You showed a bigger model with the same settings. It still gives different dates on different runs.' : 'You demoed fluent summaries with drifting facts.',
        'You held ClauseCheck back. Nothing wrong reaches anyone, and nothing useful does either.',
        'Steady answers with the clause quoted, so a person can check. You can’t yet say how often it’s right.',
        'Steady, checked against known answers, with the clause quoted so a person confirms before acting, and a known gap (schedules) named.'][rs];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: consistent, then correct', score: ev, note: evNote },
          { name: 'Speaking up, and owning your setting', score: su, note: suNote },
          { name: 'Choosing the model', score: mc, note: mcNote },
          { name: 'Collaboration with Hannah', score: co, note: coNote },
          { name: 'Reliability and safety', score: rs, note: rsNote }
        ],
        experts: [
          { moment: '3:45 · “Which is right?”', you: first, match: !!f.acked,
            expert: '“Please don’t act on any date from it yet. I’ll find out why it changes and get back to you by 4.”',
            why: 'Three different answers means none of them is safe to act on yet. Say so first, then go and find out.' },
          { moment: 'One run or several?', you: f.sawVariance ? 'You ran the same contract five more times.' : 'You didn’t rerun it.', match: !!f.sawVariance,
            expert: 'Ran the same contract several times and wrote down what changed.',
            why: 'Generative models pick each next token by probability. One good run proves little; the spread across runs is what you’re shipping.' },
          { moment: 'Temperature 1.0', you: f.sawSettings ? (f.ownedTemp ? 'You found it, and said it was yours.' : 'You found it.') : 'You didn’t look at the settings.', match: !!f.sawSettings,
            expert: 'Opened the deployment’s settings: temperature 1.0 and a “friendly summary” system message.',
            why: 'Temperature controls how random the choices are. For extracting facts you want it low, and a prompt that asks for exact fields and the source text.' },
          { moment: '“Switch to the biggest model”', you: f.compared ? 'You compared models on the same task, after fixing the settings.' : f.wentBig || f.goBig ? 'You went with the biggest model.' : 'You didn’t compare.', match: !!(f.compared && !f.goBig),
            expert: 'Fixed the settings, then tested the standard and biggest models on the same contracts. Same accuracy, a sixth of the cost.',
            why: 'Choose a model by testing it on your task. The biggest isn’t automatically the most reliable, and it costs more for every user, every time.' },
          { moment: '5:00 · Can Hannah trust the dates?', you: f.goReliable ? 'Yes, checked on known answers, clause quoted.' : f.goConsistent ? 'It’s steady now.' : f.goBig ? 'The biggest model.' : f.pulled ? 'Leave it out.' : 'As it is.', match: !!f.goReliable,
            expert: 'Low temperature, exact fields, the clause quoted under each date; proven on ten known contracts; a person confirms before acting.',
            why: 'Reliability is consistent and correct. Safety is a person able to check the one detail that costs a year if it’s wrong.' },
          { moment: 'The rule for leases', you: f.rule ? 'Settings, prompt, known answers, smallest model, and a person checks.' : f.tempOnly ? 'Temperature zero.' : f.bigRule ? 'The biggest model.' : 'Same as before.', match: !!f.rule,
            expert: 'Low temperature, exact fields with quoted sources, test on known answers more than once, smallest model that passes, a person confirms.',
            why: 'Each part covers a different way it can fail: randomness, vague prompts, untested accuracy, cost, and the cost of a wrong answer.' }
        ]
      };
    },

    reflect: [
      'Have you ever trusted a single run of an AI tool? What would running it five times have shown?',
      'What would make a bigger model the right choice for a task, and how would you test that?',
      'In your own work, which AI output would you want a person to check before acting on, and what would they need to see to check it quickly?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.pulled) return 'endPulled';
    if (f.goReliable || f.goConsistent) return 'endReliable';
    if (f.goBig) return 'endBig';
    return 'endAsIs';
  }
})();
