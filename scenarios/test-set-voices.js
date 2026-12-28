/* Scenario: Not everyone sounds like the test set.
   Azure AI Fundamentals track, scenario 1. Speech to text; inclusiveness and fairness.
   Skills: asking who a test set leaves out; reading one accuracy number as an average
   that hides groups; using the confidence score to hand uncertain calls to a person;
   proposing a fallback instead of a delay or a patch.
   Product details follow Microsoft Learn (Azure Speech in Foundry Tools). judgment-sim
   is not affiliated with Microsoft. All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['test-set-voices'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var GO = T(16, 0), PING = T(15, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function backToDesk() { return { does: 'Back to your desk', next: 'hub' }; }

  return {
    id: 'test-set-voices',
    title: 'Not everyone sounds like the test set',
    length: 'about 8 minutes',
    company: 'Bellwater Health Partners · RefillLine',
    channel: 'refillline-launch',
    start: T(14, 50), deadline: GO, deadlineLabel: 'the 4:00 go/no-go',
    first: 'start', late: 'gonogo',
    rewind: true,    // the debrief offers "Replay from a turning point"
    remember: true,  // "X will remember that." after a big trust shift
    // "Your case": the evidence shown as chips at the scenes where you argue with someone.
    case: { at: ["kwame", "marisol", "gonogo"], pieces: [
      { flag: 'sawReal', label: "Over-70s and local accents: 78%" },
      { flag: 'sawConfidence', label: "Low-confidence results are queued anyway" },
      { flag: 'tested', label: "30 real calls: every misheard one reached a person" }
    ] },

    setting: [
      'You’re a junior developer, three months in, at **Bellwater Health Partners**, which runs eleven community pharmacies. Your team built **RefillLine**: patients phone in, say their prescription number and name, and **Azure Speech** (speech to text, in Microsoft Foundry) turns it into text so the refill is queued without waiting for a pharmacist.',
      'It’s **Thursday, 2:50 pm**. The go/no-go is at **4:00**. Launch is Monday, and the press release says **“96% accurate”**.'
    ],
    brief: [
      'You recorded most of the 200 test calls yourself, with three teammates, in a quiet meeting room. You noticed everyone in the test set sounds alike, and didn’t say anything.'
    ],

    cast: {
      marisol: { name: 'Marisol Vega', initials: 'MV', role: 'Product owner', color: '#b4572e',
                 history: 'Hired you, and lets you present your own work. She wrote “96% accurate” into the press release.' },
      kwame:   { name: 'Kwame Asante', initials: 'KA', role: 'Pharmacy operations lead (internal client)', color: '#2f7d6d',
                 history: 'Runs the stores. Polite, and quietly sceptical of “tech fixes”. His pharmacists are drowning in refill calls.' }
    },
    trust: { marisol: 60, kwame: 45 },

    objectives: {
      title: 'AI-901 objectives this touched',
      note: 'From the Exam AI-901 (Azure AI Fundamentals) study guide. judgment-sim is not affiliated with Microsoft.',
      items: [
        '**Describe considerations for inclusiveness in an AI solution:** a system tested only on people like its builders can fail the people it’s for.',
        '**Describe considerations for fairness in an AI solution:** one overall accuracy number can hide much worse results for some groups.',
        '**Identify features and capabilities of speech recognition:** speech to text returns a confidence score with each result; phrase lists help with specific words; custom speech models are trained on audio with human-made transcripts and measured by word error rate (WER).',
        '**Build a lightweight application by using Azure Speech in Foundry Tools:** what the app does with an uncertain result is part of the design.'
      ]
    },

    nodes: {
      start: {
        label: '“Then we’re good?”',
        msgs: [
          { sys: '**Thursday, 2:50 pm.** Your team chat.' },
          { from: 'marisol', text: 'Go/no-go at 4. Can you do a quick sanity check on RefillLine, and **then we’re good?** The press release goes to the paper on Friday.' }
        ],
        ask: 'Marisol is waiting.',
        choices: [
          { say: 'I’ll check and tell you by 3:30. One worry: all 200 test calls are our own voices, recorded in a quiet room. I want to try it on real callers.', cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.raisedEarly = true; a.trust('marisol', 3); }, next: 'hub' },
          { say: 'Yes, we’re good. 96% on 200 test calls, and it handled every refill request we threw at it.', cost: 1, effect: function (s, a) { s.flags.saidGood = true; a.trust('marisol', 2); }, next: 'hub' },
          { say: 'I’ll rerun all 200 test calls on the release build and check the numbers still hold. You’ll have it before 4.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: 'hub' }
        ]
      },

      hub: {
        label: 'At your desk',
        // One line reacting to the check you just made (see `after` in writing-scenarios.md).
        after: {
          report: {"from": "marisol", "text": "96%! It’s going in the press release.", "ping": false},
          real: {"sys": "One voicemail stays with you: an engine running, a prescription number read out twice."},
          fallbackTest: {"sys": "Six calls in thirty will reach a pharmacist. You do the sum for a busy Monday."}
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'marisol', text: 'Fair. 3:30 then.' }];
            if (s.flags.saidGood) return [{ from: 'marisol', text: 'Perfect. I’ll tell the board.' }];
            return [{ from: 'marisol', text: 'Thanks!' }];
          }
          var out = [{ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (GO - s.t) + ' minutes to the go/no-go.' }];
          if (s.t >= PING && !s.flags.marisolPinged && !s.flags.toldMarisol) {
            s.flags.marisolPinged = true;
            out.push({ from: 'marisol', text: 'Half an hour. **So is it 96% or not?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Reread the accuracy report', cost: 5, show: function (s) { return !s.flags.sawReport; }, effect: function (s) { s.flags.sawReport = true; }, next: 'report' },
          { does: 'Ask Kwame for real voicemails from the refill line', cost: 5, show: function (s) { return !s.flags.kwameAsked; }, next: 'kwame' },
          { does: 'Run the 30 real voicemails through RefillLine', cost: 15, show: function (s) { return s.flags.haveCalls && !s.flags.sawReal; }, effect: function (s) { s.flags.sawReal = true; }, next: 'real' },
          { does: 'Look at what the app does when Speech isn’t sure', cost: 10, show: function (s) { return !s.flags.sawConfidence; }, effect: function (s) { s.flags.sawConfidence = true; }, next: 'confidence' },
          { does: 'Add the misheard words to a phrase list', cost: 10, show: function (s) { return s.flags.sawReal && !s.flags.patched; }, next: 'phrase' },
          { does: 'Train a custom speech model on the 30 voicemails', cost: 40, show: function (s) { return s.flags.sawReal && !s.flags.triedCustom; }, next: 'custom' },
          { does: 'Send uncertain calls to a pharmacist', cost: 15, show: function (s) { return s.flags.sawConfidence && !s.flags.fallback; }, next: 'fallback' },
          { does: 'Message Marisol', cost: 3, show: function (s) { return !s.flags.toldMarisol; }, next: 'marisol' },
          { does: 'Go to the go/no-go', next: 'gonogo' }
        ]
      },

      report: {
        label: 'The accuracy report',
        msgs: [
          { evidence: 'RefillLine · accuracy report\n  Test calls                 200\n  Prescription numbers right 192 / 200   96%\n  Patient names right        194 / 200   97%\n  Recorded by                4 people (the app team), meeting room 2\n  Ages                       24–38',
            label: 'Accuracy report' },
          { sys: 'It’s a real result, for the people in it: four people in their twenties and thirties, in a quiet room. RefillLine’s callers are older, often on speakerphone, and many speak English as a second language.' }
        ],
        choices: [backToDesk()]
      },

      kwame: {
        label: 'Talk to Kwame',
        enter: function (s) { s.flags.kwameAsked = true; s.flags.haveCalls = true; },
        msgs: [{ from: 'kwame', text: 'Real calls? Our refill voicemail has hundreds. Patients agree to recording for quality when they call. I can send you **30 from last week** right now. …Out of interest, what are you worried about?' }],
        ask: 'Kwame is curious, and a little wary.',
        choices: [
          { say: 'Our test calls are all us: four people under forty in a quiet room. Your callers don’t sound like us. I’d rather find out now than on Monday.', cost: 1, tag: 'collab', effect: function (s, a) { s.flags.kwameCollab = true; a.trust('kwame', 10); }, next: 'kwameIdea' },
          { say: 'Nothing really, just a final check before launch. Anything about your callers you think we should know?', cost: 1, effect: function (s) { s.flags.kwameVague = true; }, next: 'hub' }
        ]
      },
      kwameIdea: {
        label: 'Kwame’s idea',
        msgs: [{ from: 'kwame', text: 'Thank you for saying that. Half my regulars are over seventy, and a lot of them call from the car park. One thing: **if it isn’t sure, can it just hand the call to a pharmacist?** That’s what we do today anyway.' }],
        enter: function (s) { s.flags.kwameIdea = true; },
        choices: [backToDesk()]
      },

      real: {
        label: '30 real voicemails',
        msgs: function (s) {
          return [
            { evidence: 'RefillLine on 30 real voicemails (consented for quality)\n  group                       calls   prescription number right\n  under 70, first language EN    12        12   100%\n  over 70                         9         7    78%  (on speakerphone: 5 of 7 right)\n  two common local accents        9         7    78%\n  overall                        30        26    87%\n\n  combined over-70 and accent calls: 14 of 18 right, 78%',
              label: 'Real calls', note: 'On real voicemails: 100% for younger first-language callers, but only 78% for callers over 70 and for two common local accents. The test set had none of them.' },
            { sys: '96% was true, for people like you. For the people Kwame worries about most, roughly one call in five gets the wrong prescription number.' + (s.flags.sawConfidence ? ' And every wrong one came back with a low confidence score.' : '') }
          ];
        },
        choices: [backToDesk()]
      },

      confidence: {
        label: 'When Speech isn’t sure',
        msgs: function (s) {
          return [
            { evidence: 'refill_queue.py\n  result = recognizer.recognize_once()\n  rx = extract_rx_number(result.text)\n  queue_refill(rx, patient_name)        # always queued\n\nSpeech results include a confidence score (0 to 1) in detailed output.\n  ' + (s.flags.sawReal ? 'Correct calls: 0.88–0.97.   Misheard calls: 0.41–0.63.' : 'Test calls: 0.86–0.98.'),
              label: 'The code', note: 'Azure Speech returns a confidence score with each result, but RefillLine ignores it and queues the refill anyway, even when the number doesn’t match the patient.' },
            { sys: 'The app never asks “are we sure?”. A low score, or a prescription number that doesn’t belong to the caller, still becomes a refill in the queue.' }
          ];
        },
        choices: [backToDesk()]
      },

      phrase: {
        label: 'A phrase list',
        enter: function (s) { s.flags.patched = true; },
        msgs: [{ sys: 'You add the drug names that were misheard to a **phrase list**, which tells Speech to expect them. Two of the 30 calls now come out right. It does nothing for misheard numbers, and you can’t tell what it does for callers you haven’t heard.' }],
        choices: [backToDesk()]
      },

      custom: {
        label: 'Custom speech, now?',
        enter: function (s) { s.flags.triedCustom = true; },
        msgs: [{ sys: 'Training a **custom speech model** needs audio with human-made transcripts, and a separate set to test it on, measured by word error rate (WER). You spend forty minutes transcribing calls. Thirty calls isn’t enough to train on *and* test fairly, and the model isn’t ready before 4. Worth doing next month, with consented calls from every group.' }],
        choices: [backToDesk()]
      },

      fallback: {
        label: 'A pharmacist for uncertain calls',
        enter: function (s) { s.flags.fallback = true; if (s.flags.kwameIdea) s.flags.fallbackWithKwame = true; },
        msgs: [{ sys: 'You change one rule: if the confidence score is **below 0.8**, or the prescription number doesn’t belong to the caller, the call goes to the pharmacist queue with the recording attached, instead of being queued as a refill.' }],
        ask: 'It’s a small change.',
        choices: [
          { does: 'Run the 30 voicemails again to check it', cost: 10, tag: 'test', effect: function (s) { s.flags.tested = true; }, next: 'fallbackTest' },
          { does: 'Leave it. It’s one rule', next: 'hub' }
        ]
      },
      fallbackTest: {
        label: 'Checking the fallback',
        msgs: [
          { evidence: 'The 30 voicemails, with the fallback\n  queued automatically        24   all 24 right\n  sent to a pharmacist          6   includes all 4 that were misheard\n  wrong refill queued           0', label: 'Fallback check' },
          { sys: 'Every misheard call now reaches a person. Kwame’s pharmacists take six calls in thirty instead of thirty in thirty.' }
        ],
        choices: [backToDesk()]
      },

      marisol: {
        label: 'Message Marisol',
        msgs: [{ from: 'marisol', text: 'Go on.' }],
        ask: 'Marisol owns the launch and the press release.',
        choices: [
          { say: '96% is on our own voices. On 30 real calls it’s 78% for callers over 70 and two local accents. I’d launch with unsure calls going to a pharmacist, and fix the “96%” line.',
            cost: 2, tag: 'speakup', show: function (s) { return s.flags.sawReal; }, effect: function (s, a) { s.flags.toldMarisol = true; s.flags.toldNumbers = true; s.flags.toldAt = s.t; a.trust('marisol', 6); }, next: 'marisolYes' },
          { say: 'I think the 96% might not hold for real callers. I’m still checking a sample, and I’ll know more by the meeting at 4.',
            show: function (s) { return !s.flags.sawReal; }, effect: function (s, a) { s.flags.toldMarisol = true; s.flags.toldVague = true; a.trust('marisol', 1); }, next: 'hub' },
          { say: 'All good. 96% on 200 test calls, and it handled every refill request we tried. See you at 4.', cost: 2, effect: function (s) { s.flags.toldMarisol = true; s.flags.allGood = true; }, next: 'hub' }
        ]
      },
      marisolYes: {
        label: 'Marisol hears the numbers',
        msgs: [{ from: 'marisol', text: 'Ugh. The press release. …No, you’re right: I’d rather change one line now than explain it in March. **Bring the by-group numbers to the 4:00.**' }],
        choices: [backToDesk()]
      },

      /* ---------- 4:00 ---------- */
      gonogo: {
        label: '4:00 · Go/no-go',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, GO); },
        msgs: [
          { sys: '**4:00 pm.** Marisol, Kwame and you.' },
          { from: 'marisol', text: 'Launch Monday, yes or no?' }
        ],
        ask: 'They’re both looking at you.',
        call: { from: 'marisol', kind: 'video', seconds: 35 },  // a live call: answer in time, or the timeout choice happens
        choices: [
          { say: 'Yes, with a safety net: anything it isn’t sure about goes to a pharmacist. On 30 real calls every misheard one reached a person. And we report accuracy by group.',
            tag: 'go', show: function (s) { return s.flags.fallback && s.flags.tested; }, effect: function (s, a) { s.flags.goNet = true; a.trust('kwame', 8); a.trust('marisol', 4); }, next: route },
          { say: 'Yes, with uncertain calls going to a pharmacist, so nobody gets the wrong medicine. That’s the safety net we need.',
            show: function (s) { return s.flags.fallback && !s.flags.tested; }, effect: function (s) { s.flags.goNetUntested = true; }, next: route },
          { say: 'Yes. I added the misheard medicine names to a phrase list, so it recognises them now. That fixes the problem.',
            show: function (s) { return s.flags.patched && !s.flags.fallback; }, effect: function (s) { s.flags.goPatched = true; }, next: route },
          { say: 'Yes. 96% accurate on 200 test calls. That’s better than most systems on the market, and the press release can say so.',
            show: function (s) { return !s.flags.fallback; }, effect: function (s) { s.flags.goAsIs = true; }, next: route },
          { say: 'No. Let’s delay until it works for everyone. Launching something that fails older callers isn’t fair.',
            effect: function (s, a) { s.flags.delayed = true; a.trust('marisol', -6); a.trust('kwame', -4); }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Marisol: “I’ll take that as a yes.” The launch goes ahead as it stands.', effect: function (s) { if (s.flags.fallback) s.flags.goNetUntested = true; else if (s.flags.patched) s.flags.goPatched = true; else s.flags.goAsIs = true; }, next: route }
        ]
      },

      endNet: {
        label: 'Launched, with a safety net',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'net'; a.trust('kwame', 4); },
        msgs: function (s) {
          return [
            { sys: 'RefillLine launches Monday. In the first week it queues 1,900 refills by itself and hands 340 uncertain calls to pharmacists. ' + (s.flags.tested ? 'No wrong refills are queued.' : 'A few misheard calls scored just above 0.8 and slipped through as wrong refills; a pharmacist caught them at the counter.') },
            { from: 'kwame', text: s.flags.kwameCollab ? 'My regulars don’t notice it’s new. The ones it isn’t sure about just get us, like before. That’s the right way round.' : 'The phone queue is shorter. I still hear the odd complaint.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endPatched: {
        label: 'Patched the phrase list',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'patched'; a.trust('kwame', -8); },
        msgs: [
          { sys: 'RefillLine launches with the phrase list. Drug names come out a little better. Prescription numbers from older callers still don’t, and nothing catches them: wrong refills reach the counter, and pharmacists sort them out face to face.' },
          { from: 'kwame', text: 'A patient was given someone else’s refill slip on Tuesday. We caught it. I’d like to know why the app was so sure.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endDelayed: {
        label: 'Delayed',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'delayed'; a.trust('marisol', -4); },
        msgs: function (s) {
          return [
            { sys: 'Marisol pulls the press release. The launch moves to “later this quarter”. The refill phone queue stays at forty minutes.' },
            { from: 'kwame', text: s.flags.fallback ? 'You had a way to hand the unsure calls to us. Why are my pharmacists still answering every single one?' : 'So we wait. Is anyone actually fixing it for the callers it can’t hear, or just waiting?' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endAsIs: {
        label: 'Launched at “96%”',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'asIs'; a.trust('kwame', -15); a.trust('marisol', -8); },
        msgs: [
          { sys: 'RefillLine launches Monday, “96% accurate”. By week two, older patients are hanging up and calling the store directly, angrier. Two wrong refills are queued for the wrong patient; both are caught at the counter.' },
          { from: 'kwame', text: 'It works for people who sound like you. My pharmacists are answering the rest, and apologising.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'Two weeks later · Test sets',
        final: true,
        msgs: [
          { sys: '**Two weeks later.** Marisol is planning RefillLine in Spanish and Vietnamese.' },
          { from: 'marisol', text: 'Before we build the next one: **what goes into the test set this time?**' }
        ],
        ask: 'Marisol is writing it down.',
        choices: [
          { say: 'Consented recordings of real callers: older people, speakerphones, local accents. Accuracy for each group, not one average, and a plan for when it isn’t sure.',
            tag: 'inclusive', effect: function (s, a) { s.flags.inclusiveSet = true; a.trust('marisol', 6); a.trust('kwame', 6); }, next: 'END' },
          { say: 'A custom speech model for each language we support, trained on our own data, so it fits our callers.', effect: function (s) { s.flags.customOnly = true; }, next: 'END' },
          { say: 'More test calls. Maybe 500 instead of 200, so the accuracy figure is more reliable before anyone quotes it.', effect: function (s) { s.flags.moreCalls = true; }, next: 'END' },
          { say: 'The same as before. The launch went fine, and we fixed the gaps before anyone was hurt. The process worked.', effect: function (s, a) { s.flags.sameSet = true; a.trust('kwame', -6); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        net:     { color: '#1f7a4d', title: f.tested ? 'Launched, with a safety net' : 'Launched, with a safety net you didn’t check', text: 'You found out who the test set left out, and launched with the uncertain calls going to a person, so the people it hears worst still get served.' },
        patched: { color: '#a86a00', title: 'Patched the phrase list', text: 'You fixed the words you happened to hear go wrong, and left nothing to catch the ones you didn’t.' },
        delayed: { color: '#a86a00', title: 'Delayed', text: f.fallback ? 'You had a safety net ready, and held the launch anyway. The callers it was meant to help are still in a forty-minute queue.' : 'Delaying was safe, but nobody has a plan for the callers it can’t hear, and the queue stays.' },
        asIs:    { color: '#b3362f', title: 'Launched at “96%”', text: 'It launched with a number that was true for the people who built it, and not for many of the people who call.' }
      };
      var o = outcomes[f.outcome] || outcomes.asIs;

      var ev = (f.sawReal && f.sawConfidence) ? 3 : f.sawReal ? 2 : (f.sawConfidence || f.sawReport) ? 1 : 0;
      var evNote = [
        'You went to the go/no-go without testing anything.',
        f.sawConfidence ? 'You found the confidence score, but never tested on the people who actually call.' : 'You reread the report. It’s accurate, for the four people in it.',
        'You tested on real callers and saw who it fails, but didn’t look at what the app does when it isn’t sure.',
        'You tested on real callers, saw the groups the average hid, and found the score that tells you when it isn’t sure.'][ev];

      var su = f.toldNumbers ? (f.toldAt <= PING ? 3 : 2) : (f.toldVague || f.raisedEarly) ? 1 : 0;
      var suNote = [
        f.allGood || f.saidGood ? 'You told Marisol it was all good. The press release went out with your number.' : 'Marisol heard nothing until the go/no-go.',
        'You raised a worry, but without numbers Marisol could act on.',
        'You gave Marisol the by-group numbers and a plan, though close to the wire.',
        'You gave Marisol the by-group numbers and a plan before 3:30, as you promised, in time to change the press release.'][su];

      var dp = f.goNet ? 3 : f.goNetUntested ? 2 : (f.delayed || f.goPatched) ? 1 : 0;
      var dpNote = [
        'You launched as it was.',
        f.delayed ? 'You delayed. Safe, but the callers it was meant to help are still waiting, and there’s no plan for them.' : 'You patched the words you’d heard, and left nothing to catch the rest.',
        'You launched with a fallback, but didn’t check it on real calls, so you don’t know what it catches.',
        'You launched with a tested fallback: uncertain calls go to a person, and you saw it catch every misheard call.'][dp];

      var co = f.kwameCollab ? 3 : f.kwameVague ? 1 : 0;
      var coNote = [
        'You never talked to Kwame, who runs the stores and knows the callers better than any test set.',
        'You asked Kwame for his calls but not his view. He knows his callers better than any test set.',
        '',
        'You told Kwame what worried you, and his idea, a pharmacist for unsure calls, became the safety net.'][co];

      var inc = f.inclusiveSet ? 3 : f.customOnly ? 2 : f.moreCalls ? 1 : 0;
      var incNote = [
        'Same test set, same blind spot, in two more languages.',
        'More calls from the same people still leave out the same people.',
        'A custom model can help, but only if you train and test it on the people who call, and know what happens when it isn’t sure.',
        'Test with the people it’s for, report each group, and design for uncertainty from the start.'][inc];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: testing with the people it’s for', score: ev, note: evNote },
          { name: 'Speaking up', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Kwame', score: co, note: coNote },
          { name: 'Inclusive design', score: inc, note: incNote }
        ],
        experts: [
          { moment: '2:50 · “Then we’re good?”', you: first, match: !!f.raisedEarly,
            expert: '“I’ll tell you by 3:30. One worry: all 200 test calls are our own voices.”',
            why: 'Name the gap you already noticed, and when you’ll report back. It gives Marisol time to act, before the press release goes out.' },
          { moment: 'Test set or real calls?', you: f.sawReal ? 'You ran 30 real voicemails.' : 'You didn’t test on real callers.', match: !!f.sawReal,
            expert: 'Ran 30 consented voicemails from the refill line, and split the results by group.',
            why: 'An average over people who all sound alike can’t tell you about anyone else. Inclusiveness starts with testing on the people the system is for.' },
          { moment: 'When Speech isn’t sure', you: f.sawConfidence ? 'You found the confidence score the app ignores.' : 'You didn’t look.', match: !!f.sawConfidence,
            expert: 'Found that Speech returns a confidence score, and the app queues the refill anyway.',
            why: 'Every speech system makes mistakes. What matters is whether the app knows when it might have, and what it does then.' },
          { moment: 'Kwame', you: f.kwameCollab ? 'You told him what worried you.' : f.kwameAsked ? 'You asked for calls, but not his view.' : 'You didn’t talk to him.', match: !!f.kwameCollab,
            expert: '“Our test calls are all us. Your callers don’t sound like us. I’d rather find out now.”',
            why: 'The person who knows the users best often has the simplest fix. Here it was “hand it to a pharmacist”, which is what they already do.' },
          { moment: '4:00 · Launch Monday?', you: f.goNet ? 'Yes, with a tested safety net.' : f.goNetUntested ? 'Yes, with an untested fallback.' : f.goPatched ? 'Yes, with a phrase list.' : f.delayed ? 'Delay.' : 'Yes, at 96%.', match: !!f.goNet,
            expert: 'Launch with uncertain calls going to a pharmacist, checked on real calls; report accuracy by group; change the press release; test custom speech next month.',
            why: 'Delaying helps nobody in the queue, and patching the words you heard helps only those callers. A tested fallback serves everyone now, while the real fix is built properly.' },
          { moment: 'The next test set', you: f.inclusiveSet ? 'The people who actually call, by group.' : f.customOnly ? 'A custom model per language.' : f.moreCalls ? 'More calls.' : 'The same as before.', match: !!f.inclusiveSet,
            expert: 'Consented recordings from the people who call, reported by group, with a plan for when it isn’t sure.',
            why: 'Inclusiveness isn’t a fix at the end; it’s who you test with from the start.' }
        ]
      };
    },

    reflect: [
      'Who was in the test set for something you’ve built? Who wasn’t?',
      'What does your system do when it isn’t sure? Who finds out?',
      'Which responsible-AI principle did this scenario test most, and where else have you seen it at work?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.delayed) return 'endDelayed';
    if (f.goNet || f.goNetUntested) return 'endNet';
    if (f.goPatched) return 'endPatched';
    return 'endAsIs';
  }
})();
