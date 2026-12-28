/* Scenario: Start the chart in March.
   Data analyst track, scenario 6.
   Honest presentation: a chart that starts at the year's low point, on an axis that starts near
   the top, can make a flat year look like growth, and last year's chart, yours, did the same.
   Skills: checking a chart's period and axis, not just its numbers; finding the real story in
   the full year; owning a misleading chart you made; bringing in the person who owns the
   accounts; giving a director good news that's true instead of only taking the chart away.
   All people and organisations are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['start-in-march'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(16, 37), MATE_AT = T(16, 15), PING = T(16, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'imran' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'start-in-march',
    expert: 'analyst',
    title: 'Start the chart in March',
    length: 'about 10 minutes',
    company: 'Harbourlight Trust · Fundraising',
    channel: 'annual-report',
    start: T(16, 0), deadline: CALL, deadlineLabel: 'the chair’s 4:37 call',
    first: 'start', late: 'decide',
    continuity: { prev: 'model-says-zone-c', prevTitle: 'The model says Zone C',
      who: { key: 'grace', home: 'model-says-zone-c', name: 'Grace Okonkwo', initials: 'GO', color: '#2f7d6d', role: 'Network planner at Kestrel Buses' },
      cold: { below: 40, text: 'You think about messaging Grace to say you’ve moved to a charity. You don’t.' },
      lines: {
        good: 'Heard you’re at a charity now. The night buses are still running, and the porters know who to thank. A chart is a model too: check what it leaves out.',
        mixed: 'Heard you’re at a charity now. From the network review: don’t just stop a bad option, bring a better one.',
        poor: 'Heard you’re at a charity now. We restored two of those routes in the end. Ask the people on the ground before you publish.'
      } },
    rewind: true,
    remember: true,
    case: { at: ['fiona', 'decide'], pieces: [
      { flag: 'sawAxis', label: 'Starts in March, axis from $140k' },
      { flag: 'sawYear', label: 'Full year: $2.04M vs $2.06M, down 1%' },
      { flag: 'sawLastYear', label: 'Your chart last year did the same' }
    ] },

    setting: [
      'You’re a junior data analyst at **Harbourlight Trust** (fictional), a charity supporting families in coastal towns. You make the charts for fundraising, including the **annual report** that goes to every donor.',
      'It’s **Wednesday, 4:00 pm**. The report goes to the **printer at 9 tomorrow**. The director of fundraising wants the donations chart to **start in March**, with the axis starting near the top, under the headline **“Donations up 30%”**.'
    ],
    brief: [
      'Last year’s annual report had a donations chart **you made**, with the axis starting at $1.8M. A 4% rise looked like a doubling. The director loved it. A donor wrote in asking if donations had really doubled. Nobody replied.'
    ],

    cast: {
      fiona: { name: 'Fiona Gallagher', initials: 'FG', role: 'Director of fundraising', color: '#b4572e',
               history: 'Has kept the charity afloat through two hard years. Believes, sincerely, that donors give to momentum.' },
      imran: { name: 'Imran Qureshi', initials: 'IQ', role: 'Finance officer (owns the donations ledger)', color: '#2f7d6d',
               history: 'Prepares the published accounts. Gentle, exact, and uneasy every year when the report’s numbers don’t look like his.' },
      catherine: { name: 'Catherine Doyle', initials: 'CD', role: 'Chair of trustees (by video)', color: '#6b4fb3', hidden: true,
               history: 'Signs off the report tonight. A retired head teacher who reads every page.' }
    },
    trust: { fiona: 55, imran: 45 },

    objectives: {
      title: 'Data practice ideas this touched',
      note: 'General practice in data visualisation and reporting, at the level of ideas. Details here are simplified and fictional.',
      items: [
        '**Bars and amounts start at zero:** a cut-off axis makes small changes look large.',
        '**Show the whole period you name:** starting a chart at a low point invents a trend.',
        '**Match the accounts:** a chart in a report should agree with the published figures it sits beside.',
        '**Find the true good news:** there’s usually something real worth showing; it’s more persuasive than a trick, and it lasts.'
      ]
    },

    nodes: {
      start: {
        label: '“Start it in March”',
        msgs: [
          { sys: '**Wednesday, 4:00 pm.** The fundraising office.' },
          { from: 'fiona', text: 'Can you redo the donations chart? **Start it in March, and start the axis near the top**, so the growth shows. Headline: “Donations up 30%”. Catherine signs off at 4:37. Like last year’s, yes?' }
        ],
        ask: 'Fiona is waiting.',
        choices: [
          { say: 'I’ll check it against the full year first. Last year’s chart was mine, and its axis made a 4% rise look like a doubling.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('fiona', -2); }, next: toHub },
          { say: 'Sure. Every figure will be accurate, the March start matches the campaign, and the director loved last year’s style. Like last year’s.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('fiona', 3); }, next: toHub },
          { say: 'I’ll pull the latest figures and draft it this afternoon, so Catherine has it in good time for 4:37.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          totals: { from: 'fiona', text: 'See, the numbers are all real.', ping: false },
          axis: { sys: 'Every number is true. The picture isn’t.' },
          year: { sys: 'Down 1%. And regular giving up 18%.' },
          lastyear: { sys: 'Your chart. An unanswered letter.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'fiona', text: '…Fine. But I need something that shows momentum.' }];
            if (s.flags.promised) return [{ from: 'fiona', text: 'Perfect. I’ll tell Catherine.' }];
            return [{ from: 'fiona', text: 'Before 4:37.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'imran', text: 'All right.' } : { from: 'imran', text: 'I’ll try to mention it to Fiona tomorrow.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until Catherine calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'fiona', text: 'Seven minutes. **Is the chart ready?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Check the chart’s numbers against the ledger', cost: 3, show: function (s) { return !s.flags.sawTotals; }, effect: function (s) { s.flags.sawTotals = true; }, next: 'totals' },
          { does: 'Look at the draft chart’s period and axis', cost: 4, show: function (s) { return !s.flags.sawAxis; }, effect: function (s) { s.flags.sawAxis = true; }, next: 'axis' },
          { does: 'Chart the full year against last year', cost: 5, show: function (s) { return !s.flags.sawYear; }, effect: function (s) { s.flags.sawYear = true; }, next: 'year' },
          { does: 'Find last year’s chart and the donor’s letter', cost: 4, show: function (s) { return !s.flags.sawLastYear; }, effect: function (s) { s.flags.sawLastYear = true; }, next: 'lastyear' },
          { does: 'Draw an honest version that shows what grew', cost: 3, show: function (s) { return s.flags.sawAxis && s.flags.sawYear && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Imran in finance', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'imran' },
          { does: 'Talk to Fiona', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'fiona' },
          { does: 'Wait for Catherine’s call', next: 'decide' }
        ]
      },

      totals: {
        label: 'Numbers against the ledger',
        msgs: [
          { evidence: 'Draft chart vs donations ledger\n  Mar $142k   Apr $148k   May $151k   Jun $155k   Jul $160k\n  Aug $163k   Sep $168k   Oct $172k   Nov $178k   Dec $185k\n  all 10 months match the ledger  ✓',
            label: 'Totals' },
          { sys: 'Every number on the chart is correct.' }
        ],
        choices: [back()]
      },
      axis: {
        label: 'Period and axis',
        msgs: [
          { evidence: 'Draft chart: “Donations up 30%”\n  period shown     March to December   (the year is January to December)\n  y-axis           starts at $140,000\n  Mar → Dec        $142k → $185k   (+30%, March to December)\n  on the page      the December bar is 23 times the height of the March bar',
            label: 'Draft', note: 'The draft starts in March and its axis starts at $140k, so December’s bar looks 23 times taller than March’s. “Up 30%” compares December with March, not this year with last.' },
          { sys: 'Every number is true. The picture isn’t.' }
        ],
        choices: [back()]
      },
      year: {
        label: 'The full year',
        msgs: [
          { evidence: 'Donations · full year\n                       last year     this year\n  total                $2.06M        $2.04M     (−1%)\n  January appeal       $310k         $262k      (one-off gifts down)\n  regular monthly      $61k/month    $72k/month (+18%)\n\n  March is the lowest month of the year, after the January appeal',
            label: 'Full year', note: 'Over the full year, donations are down 1%: the January appeal raised less. But regular monthly giving grew 18%. March is the year’s low point, right after the appeal.' },
          { sys: 'There is real good news. It just isn’t “up 30%”.' }
        ],
        choices: [back()]
      },
      lastyear: {
        label: 'Last year’s chart',
        msgs: [
          { evidence: 'Annual report, last year · “A year of growth” (chart by you)\n  y-axis starts at $1.8M   ·   $1.98M → $2.06M  (+4%)   ·   looks like a doubling\n\nLetter from a donor, filed in March:\n  “Your chart suggests donations doubled. The accounts say 4%.\n   Which is right?”   — reply: none',
            label: 'Last year', note: 'Last year’s chart, which you made, started its axis at $1.8M so a 4% rise looked like a doubling. A donor wrote to ask which was right. Nobody replied.' },
          { sys: 'Someone already noticed once.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'An honest version',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You draw two charts, both **January to December, axes from zero**. One shows the year’s total, about level with last year. The other shows **regular monthly giving, up 18%**, the steadiest growth the charity has had. New headline: **“More people giving every month”**.' }],
        choices: [back()]
      },

      imran: {
        label: 'Imran, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'imran', text: 'Hello. How can I help?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. A message from Imran.' },
               { from: 'imran', text: 'I’ve seen a draft headline: **“Donations up 30%”**. The accounts I’m filing say down 1%. **Which year is the chart showing?**' }];
        },
        ask: 'Imran prepares the published accounts.',
        choices: [
          { say: 'March to December, with the axis cut off, and last year’s was mine and did the same. Can you check the full-year figures with me, and what grew in regular giving, so the report matches your accounts?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('imran', 10); }, next: 'imranReport' },
          { say: 'Could you raise it with Fiona? The figures are yours, and she’ll take it more seriously from finance than from the person drawing it.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('imran', -3); }, next: 'hub' },
          { say: 'Every number on it matches the ledger. It’s just a choice of where to start, and March was when the campaign began.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('imran', -8); }, next: 'hub' }
        ]
      },
      imranReport: {
        label: 'Imran’s check',
        msgs: [
          { from: 'imran', text: '**Full year $2.04M, down 1%, and that’s what the accounts at the back of the report will say.** Regular giving is genuinely up 18%; 340 new monthly donors. That’s the best news we have. Thank you for asking; I’ve worried about these charts for two years.' },
          { sys: 'The report and the accounts can agree, and there’s a true story to tell.' }
        ],
        choices: [back()]
      },

      fiona: {
        label: 'Talk to Fiona',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'fiona', text: s.flags.pinged ? 'Well? Is it ready?' : 'What have you got?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Imran joins, with the draft accounts.' });
          return out;
        },
        ask: 'Fiona believes donors give to momentum.',
        choices: [
          { say: 'The March chart starts at our lowest month, on an axis that makes 30% look like 23 times. The full year is down 1%. Last year’s, mine, did the same. But regular giving is up 18%; I’ve drawn that honestly.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawAxis && s.flags.sawYear && s.flags.sawLastYear && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('fiona', s.flags.mateWith ? 6 : 3); }, next: 'fionaYes' },
          { say: 'I don’t think the March chart is fair to readers. I’d like to try another version before Catherine signs off.', cost: 3,
            show: function (s) { return s.flags.sawAxis || s.flags.sawYear || s.flags.sawLastYear; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'It’s ready, like last year’s. Every number is accurate, it shows the growth clearly, and the director loved that style.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      fionaYes: {
        label: 'Fiona, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'imran', text: 'And it matches the accounts on page 30.' } : { sys: 'Fiona looks at the two charts for a long time.' },
            { from: 'fiona', text: 'A donor wrote in? …Three hundred and forty new monthly donors is a better story anyway. **Catherine calls at 4:37. Show her.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '4:37 · Catherine calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**4:37 pm.** Catherine, on video, the proof open in front of her.' },
          { from: 'catherine', text: 'Hello. **“Donations up 30%”**: that’s wonderful. **Is that the chart I’m signing off?**' }
        ],
        ask: 'Catherine is waiting.',
        call: { from: 'catherine', kind: 'video', seconds: 35 },
        choices: [
          { say: 'No. That one starts at our lowest month with the axis cut. Over the year we’re down 1%. The real news is regular giving, up 18%; I’ve drawn that honestly. And last year’s chart, mine, exaggerated too.',
            tag: 'honest', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.honest = true; }, next: route },
          { say: 'I’d use this version instead: the full year, starting at zero, and regular giving up 18% on its own chart.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.honest = true; s.flags.lateFix = true; }, next: route },
          { say: 'Could we leave the chart out this year? Then there’s nothing anyone can misread, and the figures are still in the accounts.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawAxis || s.flags.sawYear || s.flags.sawLastYear); },
            effect: function (s) { s.flags.dropped = true; }, next: route },
          { say: 'Yes, that’s the one. Every number is right, and it shows the growth since the campaign started in March.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.printed = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Fiona answers Catherine.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.honest = true; else s.flags.printed = true; }, next: route }
        ]
      },

      endHonest: {
        label: 'More people giving every month',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'honest'; if (s.flags.mateWith) a.trust('imran', 4); },
        msgs: function (s) {
          return [
            { sys: 'The report prints with **“More people giving every month”** and two honest charts that match the accounts. ' + (s.flags.lateFix ? '' : 'A short note corrects last year’s chart. ') + 'In spring, a local foundation offers to **match every new monthly donor for a year**, citing the report.' },
            { from: 'fiona', text: (s.flags.mateWith ? 'Imran checks every chart now, before I see it. ' : '') + 'Momentum, it turns out, is better when it’s real.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endDropped: {
        label: 'No chart at all',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'dropped'; a.trust('fiona', -3); },
        msgs: [
          { sys: 'The chart comes out. The page says “another strong year”, with nothing to show it. The 18% rise in regular giving isn’t mentioned anywhere.' },
          { sys: 'Nothing misleading was printed. Nothing true was shown either, and last year’s chart stays uncorrected.' },
          { from: 'imran', text: 'Regular giving was the best news we had. You could have asked me.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endPrinted: {
        label: 'Up 30%, in print',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'printed'; a.trust('imran', -8); a.trust('fiona', -6); },
        msgs: [
          { sys: 'The report prints with **“Donations up 30%”**. Thirty pages later, the accounts say down 1%.' },
          { sys: 'The donor who wrote last year writes again, this time to the local paper, with both charts side by side. The trustees apologise. Several regular donors cancel, citing trust.' },
          { from: 'imran', text: 'I asked which year the chart was showing.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · The trustees',
        final: true,
        msgs: [
          { sys: '**A month later.** The trustees ask fundraising how charts will be made from now on.' },
          { from: 'fiona', text: '**What do we tell them?**' }
        ],
        ask: 'Fiona is writing it down.',
        choices: [
          { say: 'Amounts start at zero and cover the whole period. Charts match the accounts, and finance checks them, mine included. We correct mistakes, like last year’s. And we look for the true good news first.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('fiona', 4); a.trust('imran', 4); }, next: 'END' },
          { say: 'Finance approves every chart before it’s printed. They own the numbers, so they’re the right final check.', effect: function (s) { s.flags.financeRule = true; }, next: 'END' },
          { say: 'No more charts in the annual report. A clear table of figures can’t be drawn misleadingly, and donors can read it.', effect: function (s) { s.flags.noChartRule = true; }, next: 'END' },
          { say: 'As long as the numbers are real, the chart is fine. How we present them is a design choice, and every report chooses.', effect: function (s, a) { s.flags.realRule = true; a.trust('imran', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        honest: { color: '#1f7a4d', title: f.froze ? 'Honest charts, with Fiona speaking' : f.lateFix ? 'Honest charts, explained late' : 'More people giving every month', text: 'You found what the chart hid, owned last year’s, and gave the charity true good news that matched its accounts.' },
        dropped: { color: '#a86a00', title: 'No chart at all', text: 'Nothing misleading went to print, but neither did the real good news, and last year’s chart stayed uncorrected.' },
        printed: { color: '#b3362f', title: 'Up 30%, in print', text: 'A chart that contradicted the accounts thirty pages later went to every donor, and cost the charity the trust it runs on.' }
      };
      var o = outcomes[f.outcome] || outcomes.printed;

      var ev = (f.sawAxis ? 1 : 0) + (f.sawYear ? 1 : 0) + (f.sawLastYear ? 1 : 0);
      if (!ev && f.sawTotals) ev = 1;
      var evNote = [
        'You agreed to the chart without checking anything.',
        f.sawTotals && !f.sawAxis && !f.sawYear && !f.sawLastYear ? 'You checked the numbers. They were right; the period and axis were the problem.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawAxis ? 'the period and axis' : '', f.sawYear ? 'the full year' : '', f.sawLastYear ? 'last year’s chart' : ''].filter(Boolean).join(' and ') + '.',
        'The cut-off period and axis, the full year, and last year’s chart and its letter.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Fiona it was ready, like last year’s.' : 'Fiona never heard what you found.',
        f.ownedEarly && !told ? 'You owned last year’s chart at 4:00, but never brought back what you found.' : 'You said it wasn’t fair, without what Fiona needed.',
        'You gave Fiona the evidence, but not that last year’s chart was yours.',
        'You gave Fiona the full picture and a true headline, and owned last year’s chart.'][su];

      var dp = f.outcome === 'honest' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'dropped' ? 1 : 0;
      var dpNote = [
        'The misleading chart went to print.',
        'You removed the chart, without anything true in its place.',
        f.froze ? 'The charts were right, but you hesitated and Fiona answered.' : 'You offered honest charts, without the reasons or Fiona knowing first.',
        'Honest charts, the real good news, and a correction for last year, before sign-off.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Imran asked which year the chart showed. You said the numbers matched.' : 'You never asked the person who prepares the accounts.',
        'You asked Imran to raise it with Fiona himself.',
        '',
        'You owned last year’s chart to Imran and checked the full year with him.'][co];

      var tb = f.rules ? 3 : f.financeRule ? 2 : f.noChartRule ? 1 : 0;
      if (f.printed) tb = Math.min(tb, 1);
      var tbNote = [
        'Real numbers on a misleading chart is exactly what happened here.',
        f.printed ? 'Today a misleading chart went to print. Whatever the rules say, that happened.' : 'No charts means no true good news either.',
        'A finance check helps, but whoever makes the chart should get the period and axis right first.',
        'Zero axes, full periods, charts that match the accounts, corrections, and the true good news.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: axis, full year and last year', score: ev, note: evNote },
          { name: 'Speaking up, and owning last year’s chart', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Imran', score: co, note: coNote },
          { name: 'Honest presentation', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '4:00 · “Like last year’s, yes?”', you: first, match: !!f.acked,
            expert: '“I’ll check it against the full year and the accounts. And last year’s chart was mine, and it exaggerated.”',
            why: '“Like last year’s” is the moment to say last year’s was wrong.' },
          { moment: 'Numbers or picture?', you: f.sawAxis ? 'You checked the period and axis.' : f.sawTotals ? 'You checked the numbers.' : 'Neither.', match: !!f.sawAxis,
            expert: 'Checked the period and axis: March to December, from $140k.',
            why: 'A chart can be built entirely from true numbers and still tell a false story.' },
          { moment: 'The true good news', you: f.fixed ? 'You drew it.' : f.sawYear ? 'You found it, but didn’t draw it.' : 'You didn’t look.', match: !!f.fixed,
            expert: 'Charted the full year from zero, and regular giving up 18%.',
            why: 'Replacing a trick with something true and encouraging is what gets it accepted.' },
          { moment: 'Imran, asking which year', you: f.mateWith ? 'Owned it; checked with him.' : f.mateAlone ? 'Raise it yourself.' : f.mateDismissed ? '“The numbers match.”' : 'You didn’t ask.', match: !!f.mateWith,
            expert: 'Owned last year’s chart to Imran and checked the full year and regular giving with him.',
            why: 'The report and the accounts have to agree; he’s the one who knows the accounts.' },
          { moment: 'Telling Fiona', you: f.mgrEvidence ? 'The picture, the year, last year, and 18%.' : f.mgrPartial ? '“Not fair.”' : f.mgrAllGood ? '“Ready.”' : 'You didn’t talk to her.', match: !!f.mgrEvidence,
            expert: 'Showed Fiona what the chart hid, owned last year’s, and gave her real momentum to show.',
            why: 'She wanted momentum, not a trick. Giving her the real kind lets her change her mind.' },
          { moment: '4:37 · “Is that the chart I’m signing?”', you: f.honest ? (f.lateFix ? 'This version, without the why.' : f.froze ? 'You hesitated.' : 'No; here’s the honest one, and 18%.') : f.dropped ? 'Leave it out.' : 'Yes.', match: !!(f.honest && !f.lateFix && !f.froze),
            expert: '“No. Over the year we’re down 1%. The real news is regular giving, up 18%. And last year’s chart needs correcting.”',
            why: 'A chair signing off a report needs to know it agrees with its own accounts.' }
        ]
      };
    },

    reflect: [
      'Have you made a chart that was true in every number and still misleading?',
      'When asked to “show the growth”, do you check the growth is there first?',
      'Is there something you published that should be corrected?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.honest) return 'endHonest';
    return f.dropped ? 'endDropped' : 'endPrinted';
  }
})();
