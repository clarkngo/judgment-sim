/* Scenario: The model says Zone C.
   Data analyst track, scenario 5.
   Correlation and cause: a model that dropped the variable explaining *why* Zone C costs more
   is about to justify cutting the only buses some people have.
   Skills: asking what a model leaves out; re-running with the dropped variable; looking at who a
   decision falls on; owning a modelling shortcut; bringing in the planner who knows the riders;
   giving the board an alternative, not just a warning.
   All people and places are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['model-says-zone-c'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(13, 37), MATE_AT = T(13, 15), PING = T(13, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'grace' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'model-says-zone-c',
    expert: 'analyst',
    title: 'The model says Zone C',
    length: 'about 10 minutes',
    company: 'Kestrel Buses · Network planning',
    channel: 'network-review',
    start: T(13, 0), deadline: CALL, deadlineLabel: 'Victor’s 1:37 call',
    first: 'start', late: 'decide',
    continuity: { prev: 'just-send-the-file', prevTitle: 'Just send me the file',
      who: { key: 'kwame', home: 'just-send-the-file', name: 'Kwame Asante', initials: 'KA', color: '#2f7d6d', role: 'Data protection officer at Brightwater Energy' },
      cold: { below: 40, text: 'You think about messaging Kwame to say you’ve moved to a bus company. You don’t.' },
      lines: {
        good: 'Heard you’ve gone to the buses. The Trust insulated 1,100 homes this winter. Keep asking who’s on the other end of the numbers.',
        mixed: 'Heard you’ve gone to the buses. From the grant Friday: a no lands better with something useful attached.',
        poor: 'Heard you’ve gone to the buses. The regulator closed our case last week. Remember there are people behind every row.'
      } },
    rewind: true,
    remember: true,
    case: { at: ['amir', 'decide'], pieces: [
      { flag: 'sawDropped', label: 'With car ownership back, Zone C’s effect shrinks 80%' },
      { flag: 'sawRiders', label: '62% of Zone C riders have no car' },
      { flag: 'sawCost', label: 'The cost is long night routes, not the zone' }
    ] },

    setting: [
      'You’re a junior data analyst at **Kestrel Buses** (fictional), which runs a city’s bus network. You built the **route cost model** for this year’s network review.',
      'It’s **Monday, 1:00 pm**. At **2:00** the board votes on the review’s headline, from your model: **Zone C routes cost the most per passenger; cutting four of them saves $2.3M a year.**'
    ],
    brief: [
      'To get the model to run, you **dropped one variable**: the share of riders who don’t own a car. It moved too closely with zone. The summary slide doesn’t mention it, and nobody asked.'
    ],

    cast: {
      amir:  { name: 'Amir Haddad', initials: 'AH', role: 'Planning analytics lead', color: '#b4572e',
               history: 'Brought you into the network review. Careful, but under pressure to find savings the board will accept.' },
      grace: { name: 'Grace Okonkwo', initials: 'GO', role: 'Network planner (owns rider surveys)', color: '#2f7d6d',
               history: 'Twenty years planning routes and riding them. Distrusts models built by people who’ve never been on the 47 at midnight.' },
      victor: { name: 'Victor Lund', initials: 'VL', role: 'Operations director (by video)', color: '#6b4fb3', hidden: true,
               history: 'Presents the review to the board. Needs $2M of savings to balance next year’s budget.' }
    },
    trust: { amir: 55, grace: 45 },

    objectives: {
      title: 'Data practice ideas this touched',
      note: 'General practice in modelling and decision analysis, at the level of ideas. Details here are simplified and fictional.',
      items: [
        '**Correlation isn’t cause:** “Zone C costs more” doesn’t say *why*. Acting on a label instead of the cause can cut the wrong thing.',
        '**Say what the model leaves out:** a dropped variable, and why, belongs on the summary slide, not only in the notes.',
        '**Look at who bears the decision:** the people affected are part of the evidence, not an afterthought.',
        '**Offer alternatives:** a model that informs a decision should show the options it supports, not just one answer.'
      ]
    },

    nodes: {
      start: {
        label: '“The board votes at two”',
        msgs: [
          { sys: '**Monday, 1:00 pm.** The planning office.' },
          { from: 'amir', text: 'Victor’s presenting your model to the board at two: **cut four Zone C routes, save $2.3M.** He’ll call at 1:37 to confirm. Anything I should know?' }
        ],
        ask: 'Amir is waiting.',
        choices: [
          { say: 'I’ll check what’s really driving Zone C. To get the model to run I dropped the no-car variable, and the slide doesn’t say so.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('amir', -2); }, next: toHub },
          { say: 'It’s solid. The model fits well, the diagnostics are clean, and Zone C stands out clearly on cost per rider.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('amir', 3); }, next: toHub },
          { say: 'I’ll rerun the model and check the numbers on the slide match before he calls, so Victor isn’t caught out by a typo.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          fit: { from: 'amir', text: 'R² of 0.81. Victor will like that.', ping: false },
          dropped: { sys: 'The zone was standing in for something else.' },
          riders: { sys: 'You save Grace’s survey table.' },
          cost: { sys: 'It’s the night routes, not the zone.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'amir', text: '…Okay. Check it. If the answer changes, I need to know what it changes to.' }];
            if (s.flags.promised) return [{ from: 'amir', text: 'Good. I’ll tell Victor.' }];
            return [{ from: 'amir', text: 'Before 1:37.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'grace', text: 'Right. The model knows best.' } : { from: 'grace', text: 'I’ll try to grab Amir after the vote.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until Victor calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'amir', text: 'Seven minutes. **Does Zone C stand?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Check the model’s fit statistics', cost: 3, show: function (s) { return !s.flags.sawFit; }, effect: function (s) { s.flags.sawFit = true; }, next: 'fit' },
          { does: 'Re-run the model with the dropped variable', cost: 5, show: function (s) { return !s.flags.sawDropped; }, effect: function (s) { s.flags.sawDropped = true; }, next: 'dropped' },
          { does: 'Look at who rides the Zone C routes', cost: 4, show: function (s) { return !s.flags.sawRiders; }, effect: function (s) { s.flags.sawRiders = true; }, next: 'riders' },
          { does: 'Break down what makes Zone C routes cost more', cost: 4, show: function (s) { return !s.flags.sawCost; }, effect: function (s) { s.flags.sawCost = true; }, next: 'cost' },
          { does: 'Model the alternative: retime daytime routes instead', cost: 3, show: function (s) { return s.flags.sawDropped && s.flags.sawCost && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Grace', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'grace' },
          { does: 'Talk to Amir', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'amir' },
          { does: 'Wait for Victor’s call', next: 'decide' }
        ]
      },

      fit: {
        label: 'Model fit',
        msgs: [
          { evidence: 'Route cost model · fit\n  R²                 0.81\n  residuals          no obvious pattern\n  Zone C effect      +$4.10 per passenger   (strongest in the model)\n  variables          7   (1 dropped: no-car share, too correlated with zone)',
            label: 'Fit' },
          { sys: 'The model fits well. A good fit says it describes the data. It doesn’t say why.' }
        ],
        choices: [back()]
      },
      dropped: {
        label: 'With the variable back',
        msgs: [
          { evidence: 'Route cost model · re-run with no-car share (ridge regression, so it runs)\n                          without     with\n  Zone C effect           +$4.10      +$0.80   (−80%)\n  route length            +$1.20      +$1.90\n  share of trips at night +$0.90      +$2.60\n  no-car share            (dropped)   −$0.30',
            label: 'Re-run', note: 'With the dropped variable back in, the “Zone C effect” shrinks by 80%. Most of the extra cost is explained by long routes and night running, not by the zone itself.' },
          { sys: 'The zone was standing in for something else.' }
        ],
        choices: [back()]
      },
      riders: {
        label: 'Who rides Zone C',
        msgs: [
          { evidence: 'Rider survey · Zone C routes (G. Okonkwo, spring)\n  riders with no car in the household     62%   (city average 24%)\n  trips to or from the general hospital   38%\n  trips starting 10 pm–6 am               31%\n  alternative if the route were cut:  “none” 54%   ·   taxi 22%   ·   walk over 40 min 19%',
            label: 'Riders', note: 'Most Zone C riders have no car, over a third of trips go to the hospital, and more than half say they’d have no alternative if their route were cut.' },
          { sys: 'The four routes on the cut list are the hospital night routes.' }
        ],
        choices: [back()]
      },
      cost: {
        label: 'What drives the cost',
        msgs: [
          { evidence: 'Zone C routes · where the extra cost per passenger comes from\n  longer routes (avg 19 km vs 11 km)        52%\n  night running, fewer riders per bus       41%\n  anything else about the zone               7%\n\n  the 4 routes on the cut list: all hospital night services',
            label: 'Cost', note: 'Zone C routes cost more mostly because they’re longer and run at night with fewer riders. The four routes to be cut are the hospital night services.' },
          { sys: 'Cutting “Zone C” cuts night buses to the hospital.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'The alternative',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You model the alternative the corrected model points to: **retime six long daytime routes across all zones** to cut duplicated running. **Saves $1.4M**, keeps every night service, and adds under 4 minutes to the average daytime wait. A second option, merging two Zone C night routes into one, adds **$0.5M**.' }],
        choices: [back()]
      },

      grace: {
        label: 'Grace, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'grace', text: 'Hello. What do you need?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. A message from Grace.' },
               { from: 'grace', text: '**The four routes on the cut list are the hospital night buses.** Did your model know that? Nobody asked me.' }];
        },
        ask: 'Grace owns the rider surveys.',
        choices: [
          { say: 'It didn’t, and that’s partly me: I dropped the no-car variable to make the model run. Can you go through who rides those four routes with me, and what they’d do instead?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('grace', 10); }, next: 'graceReport' },
          { say: 'Could you raise it with Amir? You know the riders far better than I do, and he’ll listen to planning.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('grace', -3); }, next: 'hub' },
          { say: 'The model fits at 0.81, which is strong for this kind of data. I’m fairly confident in what it says about Zone C.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('grace', -8); }, next: 'hub' }
        ]
      },
      graceReport: {
        label: 'Grace’s view',
        msgs: [
          { from: 'grace', text: '**Night porters, nurses, cleaners, and patients’ families.** Most have no car, and a taxi each way costs more than a shift pays. And two of those night routes overlap for half their length; merge them, don’t cut them. Thanks for asking.' },
          { sys: 'Who the decision falls on, and a saving the model didn’t see.' }
        ],
        choices: [back()]
      },

      amir: {
        label: 'Talk to Amir',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'amir', text: s.flags.pinged ? 'Well? Does it stand?' : 'What have you got?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Grace comes over with her survey binder.' });
          return out;
        },
        ask: 'Amir needs savings the board will accept.',
        choices: [
          { say: 'It doesn’t stand. I dropped the no-car variable; with it back, the Zone C effect shrinks 80%. Those four are the hospital night buses. Retiming daytime routes and merging two night ones saves $1.9M instead.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawDropped && s.flags.sawRiders && s.flags.sawCost && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('amir', s.flags.mateWith ? 6 : 3); }, next: 'amirYes' },
          { say: 'I’m not sure the model’s right about Zone C. Something about it bothers me, and I’d like more time before the board votes on it.', cost: 3,
            show: function (s) { return s.flags.sawDropped || s.flags.sawRiders || s.flags.sawCost; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'It’s solid. The fit is strong, the diagnostics are clean, and Zone C stands out whichever way you look. Victor can present it with confidence.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      amirYes: {
        label: 'Amir, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'grace', text: 'Those four routes are how the hospital gets staffed at night.' } : { sys: 'Amir reads the two model runs side by side.' },
            { from: 'amir', text: '$1.9M, nobody stranded. …That’s a better story than $2.3M. **Victor calls at 1:37. You walk him through it.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '1:37 · Victor calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**1:37 pm.** Victor, on video, slides open.' },
          { from: 'victor', text: 'Hi. **The model says cut four Zone C routes for $2.3M. Can I put that to the board?**' }
        ],
        ask: 'Victor is waiting.',
        call: { from: 'victor', kind: 'video', seconds: 35 },
        choices: [
          { say: 'Not as it stands. I left out car ownership; with it in, Zone C explains little. Those are the hospital night buses. Retiming and merging other routes saves $1.9M, and nobody loses their bus.',
            tag: 'alt', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.alt = true; }, next: route },
          { say: 'There’s a better option than cutting: retiming daytime routes saves $1.4M without cutting any Zone C routes at all.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.alt = true; s.flags.lateFix = true; }, next: route },
          { say: 'Could you hold the vote for a month? I’m not sure about the model, and cutting routes is hard to undo once riders have moved.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawDropped || s.flags.sawRiders || s.flags.sawCost); },
            effect: function (s) { s.flags.held = true; }, next: route },
          { say: 'Yes, the model’s clear. It fits well, the diagnostics are clean, and Zone C is the most expensive area by a long way.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.cut = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Amir answers Victor.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.alt = true; else s.flags.cut = true; }, next: route }
        ]
      },

      endAlt: {
        label: 'Savings, nobody stranded',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'alt'; if (s.flags.mateWith) a.trust('grace', 4); },
        msgs: function (s) {
          return [
            { sys: 'Victor puts both options to the board, with what the first model left out. **The board chooses the retiming**: ' + (s.flags.lateFix ? '$1.4M saved' : '$1.9M saved') + ', and every hospital night bus keeps running.' },
            { from: 'amir', text: (s.flags.mateWith ? 'Grace is reviewing every model we bring to the board now. ' : '') + 'One board member said it was the first network review she’d believed.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endHeld: {
        label: 'Vote postponed',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'held'; a.trust('amir', -3); },
        msgs: [
          { sys: 'Victor pulls the item, and the board defers the vote a month. The budget gap stays open, and the board asks whether the planning team’s models can be trusted at all.' },
          { sys: 'Nobody loses a bus today. But nothing better is on the table either, and next month the same cut comes back.' },
          { from: 'grace', text: 'You could have asked me what those routes are for. There was a better saving sitting right there.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endCut: {
        label: 'Four routes cut',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'cut'; a.trust('grace', -8); a.trust('amir', -6); },
        msgs: [
          { sys: 'The board votes to cut the four Zone C routes. Within a month, the hospital reports **night shifts it can’t fill**: porters and cleaners can’t get there.' },
          { sys: 'After three months of complaints and a local newspaper campaign, two routes are restored at extra cost. The savings come in at under half of what the slide promised.' },
          { from: 'grace', text: 'I asked if your model knew they were the hospital buses.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · The review',
        final: true,
        msgs: [
          { sys: '**A month later.** The board asks planning how models will be used in decisions from now on.' },
          { from: 'amir', text: '**What do we tell them?**' }
        ],
        ask: 'Amir is writing it down.',
        choices: [
          { say: 'Every board model says on the slide what it leaves out, mine included. We test the decision’s assumptions, not just fit. Planners who know the riders review it. And we bring options, not one answer.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('amir', 4); a.trust('grace', 4); }, next: 'END' },
          { say: 'Grace signs off every model before it goes to the board. She knows the network and the riders better than anyone.', effect: function (s) { s.flags.signRule = true; }, next: 'END' },
          { say: 'Never drop a variable from a model. If it was worth collecting, it stays in, so nothing gets quietly lost.', effect: function (s) { s.flags.neverRule = true; }, next: 'END' },
          { say: 'Trust any model with an R² over 0.8. That’s a strong fit, and it gives us a clear, objective bar.', effect: function (s, a) { s.flags.fitRule = true; a.trust('grace', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        alt: { color: '#1f7a4d', title: f.froze ? 'Savings, with Amir speaking' : f.lateFix ? 'Savings, explained late' : 'Savings, nobody stranded', text: 'You put back what the model left out, looked at who the cut would fall on, and gave the board a better option.' },
        held: { color: '#a86a00', title: 'Vote postponed', text: 'Nobody lost a bus today, but the board got doubt and no alternative, and the same cut is coming back.' },
        cut: { color: '#b3362f', title: 'Four routes cut', text: 'A label in a model became a cut to the hospital’s night buses, and the savings never arrived.' }
      };
      var o = outcomes[f.outcome] || outcomes.cut;

      var ev = (f.sawDropped ? 1 : 0) + (f.sawRiders ? 1 : 0) + (f.sawCost ? 1 : 0);
      if (!ev && f.sawFit) ev = 1;
      var evNote = [
        'You confirmed the model without checking anything.',
        f.sawFit && !f.sawDropped && !f.sawRiders && !f.sawCost ? 'You checked the fit. It was good; whether it explained why was the question.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawDropped ? 'the dropped variable' : '', f.sawRiders ? 'who rides Zone C' : '', f.sawCost ? 'what drives the cost' : ''].filter(Boolean).join(' and ') + '.',
        'The dropped variable, who rides the routes, and what really drives the cost.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Amir it was solid.' : 'Amir never heard what you found.',
        f.ownedEarly && !told ? 'You owned the dropped variable at 1:00, but never brought back what you found.' : 'You raised a doubt, without what Amir needed.',
        'You gave Amir the evidence, but not that dropping the variable was yours.',
        'You gave Amir the corrected model, who it affects, and an alternative, and owned the shortcut.'][su];

      var dp = f.outcome === 'alt' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'held' ? 1 : 0;
      var dpNote = [
        'The cut went to the board as the model’s answer.',
        'You stopped the vote, without offering anything better.',
        f.froze ? 'The case was right, but you hesitated and Amir answered.' : 'You offered an alternative, without the reason or Amir knowing first.',
        'The corrected model, the people affected, and $1.9M of savings without the cuts.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Grace asked if your model knew those were the hospital buses. You quoted the fit.' : 'You never asked the planner who knows the riders.',
        'You asked Grace to raise it with Amir herself.',
        '',
        'You owned the dropped variable to Grace and went through the riders with her.'][co];

      var tb = f.rules ? 3 : f.signRule ? 2 : f.neverRule ? 1 : 0;
      if (f.cut) tb = Math.min(tb, 1);
      var tbNote = [
        'A good fit is how this model got trusted.',
        f.cut ? 'Today a correlation became a cut. Whatever the rules say, that happened.' : 'Dropping variables is sometimes necessary. Hiding it is the problem.',
        'A planner’s sign-off helps, but the model should say what it leaves out itself.',
        'Say what’s left out, test what the decision assumes, review with people who know, and bring options.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: variable, riders and cost', score: ev, note: evNote },
          { name: 'Speaking up, and owning the shortcut', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Grace', score: co, note: coNote },
          { name: 'Correlation and cause', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '1:00 · “Anything I should know?”', you: first, match: !!f.acked,
            expert: '“I’ll check what’s really driving Zone C. And I dropped the no-car variable, and the slide doesn’t say so.”',
            why: 'The shortcut you took is the first place the answer might be wrong.' },
          { moment: 'Fit or the dropped variable?', you: f.sawDropped ? 'You re-ran it with the variable.' : f.sawFit ? 'You checked the fit.' : 'Neither.', match: !!f.sawDropped,
            expert: 'Re-ran with no-car share: the Zone C effect shrinks 80%.',
            why: 'A model can fit well and still give the credit to the wrong thing.' },
          { moment: 'An alternative', you: f.fixed ? 'You modelled the retiming.' : 'You didn’t model one.', match: !!f.fixed,
            expert: 'Modelled retiming daytime routes: $1.4M without touching night services.',
            why: 'Boards decide between options. Without one, “don’t cut” sounds like “don’t save”.' },
          { moment: 'Grace, asking', you: f.mateWith ? 'Owned it; went through the riders.' : f.mateAlone ? 'Raise it yourself.' : f.mateDismissed ? '“It fits at 0.81.”' : 'You didn’t ask.', match: !!f.mateWith,
            expert: 'Owned the dropped variable to Grace and went through the riders with her.',
            why: 'She knew who rides those buses, and a saving the model couldn’t see.' },
          { moment: 'Telling Amir', you: f.mgrEvidence ? 'Doesn’t stand; why; who; and $1.9M.' : f.mgrPartial ? 'A doubt.' : f.mgrAllGood ? '“It’s solid.”' : 'You didn’t talk to him.', match: !!f.mgrEvidence,
            expert: 'Gave Amir the corrected model, the riders, and the alternative, and owned the shortcut.',
            why: 'A lead under pressure for savings can back a better saving.' },
          { moment: '1:37 · “Can I put the cut to the board?”', you: f.alt ? (f.lateFix ? 'An alternative, without the why.' : f.froze ? 'You hesitated.' : 'Not as it stands; here’s $1.9M.') : f.held ? 'Hold the vote.' : 'Yes.', match: !!(f.alt && !f.lateFix && !f.froze),
            expert: '“Not as it stands. Those are the hospital night buses. Retiming and a merge save $1.9M, and nobody loses their bus.”',
            why: 'What the model left out, who it affects, and a better option: everything the board needs.' }
        ]
      };
    },

    reflect: [
      'What has a model you’ve used left out? Does the summary say so?',
      'When a model points at a group, do you ask what that group is standing in for?',
      'Who would know what your numbers mean on the ground?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.alt) return 'endAlt';
    return f.held ? 'endHeld' : 'endCut';
  }
})();
