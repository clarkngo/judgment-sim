/* Scenario: Our happiest customers.
   Azure AI Fundamentals track, scenario 4. Vision and image generation with deployed
   models; transparency, reliability and safety.
   Skills: not presenting generated people as real customers; keeping the "AI-generated"
   disclosure when a tool strips it; checking a vision model's descriptions against the
   source (the spec sheet) before they become product claims; keeping a person on claims
   and alt text that customers rely on.
   Product details follow Microsoft Learn (Microsoft Foundry: image generation, Content
   Credentials, vision-enabled chat). judgment-sim is not affiliated with Microsoft.
   All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['happiest-customers'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var LIVE = T(17, 0), PING = T(16, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function backToDesk() { return { does: 'Back to your desk', next: 'hub' }; }

  return {
    id: 'happiest-customers',
    title: 'Our happiest customers',
    length: 'about 8 minutes',
    company: 'Thistle & Pine · spring campaign',
    channel: 'spring-campaign',
    start: T(15, 50), deadline: LIVE, deadlineLabel: 'the 5:00 go-live',
    first: 'start', late: 'golive',
    rewind: true,    // the debrief offers "Replay from a turning point"
    // Continuity: Kit, your AI-901 study partner, texts you before this scenario, depending on
    // how your latest run of the previous one ended.
    continuity: { prev: 'agent-sam', prevTitle: 'The agent said it was Sam', who: { key: 'kit', name: 'Kit Moreno', initials: 'KM', color: '#7a4fb3', role: 'Your AI-901 study partner' },
      lines: {
        good: "Your hotel agent is my favourite transparency example now: say what it is, every time. Next chapter: generating images and text for people to see.",
        mixed: "The hotel agent sounded messy. Transparency is what the agent actually says, not a label in the footer. Next chapter: generating images and text.",
        poor: "That hotel agent… The rule on my sticky note: people should know when they’re talking to an AI. Next chapter: generating images and text."
      } },
    remember: true,  // "X will remember that." after a big trust shift
    // "Your case": the evidence shown as chips at the scenes where you argue with someone.
    case: { at: ["nadia", "bea", "golive"], pieces: [
      { flag: 'sawCreds', label: "The export strips Content Credentials" },
      { flag: 'sawSpecs', label: "3 of 12 product descriptions are wrong" }
    ] },

    setting: [
      'You’re a junior developer at **Thistle & Pine**, an online outdoor-gear shop. For the spring campaign you built two small tools on models deployed in **Microsoft Foundry**: one **generates images** from a prompt, and one sends each product photo to a **vision-enabled chat model**, which writes the alt text and a short product description.',
      'It’s **Thursday, 3:50 pm**. The campaign, **“Our happiest customers”**, goes live at **5:00**: twelve real five-star reviews, each shown next to a photo of “the customer” using the product.'
    ],
    brief: [
      'Yesterday you generated the twelve “customer” photos from Bea’s brief. The quotes are real reviews; the faces are not anyone. Side by side, they look like the people who wrote them. It felt off, and you didn’t say so.'
    ],

    cast: {
      bea:   { name: 'Bea Okafor', initials: 'BO', role: 'Marketing lead', color: '#b4572e',
               history: 'Fast, funny and decisive. Wrote the campaign brief, and has the CEO’s approval on the mock-ups.' },
      nadia: { name: 'Nadia Haddad', initials: 'NH', role: 'Customer care lead', color: '#2f7d6d',
               history: 'Handles complaints and returns. Remembers every product claim that ever went wrong.' }
    },
    trust: { bea: 55, nadia: 50 },

    objectives: {
      title: 'AI-901 objectives this touched',
      note: 'From the Exam AI-901 (Azure AI Fundamentals) study guide. judgment-sim is not affiliated with Microsoft.',
      items: [
        '**Describe considerations for transparency in an AI solution:** people should be able to tell when an image is generated, and generated people shouldn’t be presented as real ones.',
        '**Describe considerations for reliability and safety in an AI solution:** a vision model can describe an image fluently and wrongly; check product claims against the source before customers rely on them.',
        '**Identify computer vision and image generation workloads:** describing an image (vision) and creating an image from a prompt (image generation) are different jobs, with different risks.',
        '**Use vision and image generation with deployed models in Microsoft Foundry:** generated images carry Content Credentials (C2PA) that say “AI Generated Image”; a vision-enabled chat model takes an image plus a prompt, so the prompt can include the facts it must stick to.'
      ]
    },

    nodes: {
      start: {
        label: '“Can you push the images?”',
        msgs: [
          { sys: '**Thursday, 3:50 pm.** Your team chat.' },
          { from: 'bea', text: 'Final stretch! The CEO loves the mock-ups. **Can you push the twelve images and the product text to the campaign page by 4:30?** Live at 5.' }
        ],
        ask: 'Bea is waiting.',
        choices: [
          { say: 'One worry before it goes live: the photos are generated, not the people who wrote the reviews. I don’t think we can call them “our customers”.', cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.raisedEarly = true; a.trust('bea', 2); }, next: 'hub' },
          { say: 'On it. The quotes are real reviews and the CEO’s signed off on the mock-ups, so they’ll be up by 4:30.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('bea', 2); }, next: 'hub' },
          { say: 'I’ll check every image and line of product text before it goes up, so there’s nothing embarrassing at 5.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: 'hub' }
        ]
      },

      hub: {
        label: 'At your desk',
        // One line reacting to the check you just made (see `after` in writing-scenarios.md).
        after: {
          preview: {"from": "bea", "text": "Isn’t it gorgeous? Five o’clock can’t come soon enough.", "ping": false},
          creds: {"sys": "You look at the campaign’s faces again. None of them belongs to anyone."},
          specs: {"from": "nadia", "text": "Are you on the product pages? Tell me nobody’s promising “waterproof” again.", "ping": false},
          fixCheck: {"sys": "Every reviewer’s words now sit under their own name, and nobody else’s face."}
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'bea', text: 'Hmm. They’re *illustrations*, everyone knows that. But fine, tell me before 5.' }];
            if (s.flags.promised) return [{ from: 'bea', text: 'You’re a star.' }];
            return [{ from: 'bea', text: 'Thanks! Clock’s ticking.' }];
          }
          var out = [{ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (LIVE - s.t) + ' minutes to go-live.' }];
          if (s.t >= PING && !s.flags.beaPinged && !s.flags.talkedBea) {
            s.flags.beaPinged = true;
            out.push({ from: 'bea', text: 'Half an hour! **Are the images up?** The CEO is sharing the link with the board at 5.' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Open the campaign preview', cost: 5, show: function (s) { return !s.flags.sawPreview; }, effect: function (s) { s.flags.sawPreview = true; }, next: 'preview' },
          { does: 'Check an exported image’s Content Credentials', cost: 5, show: function (s) { return !s.flags.sawCreds; }, effect: function (s) { s.flags.sawCreds = true; }, next: 'creds' },
          { does: 'Check the product text against the spec sheets', cost: 15, show: function (s) { return !s.flags.sawSpecs; }, effect: function (s) { s.flags.sawSpecs = true; }, next: 'specs' },
          { does: 'Ask Nadia what customers rely on', cost: 5, show: function (s) { return !s.flags.nadiaAsked; }, next: 'nadia' },
          { does: 'Fix the campaign: real product photos with the reviews, and the spec sheet in the vision prompt', cost: 20, show: function (s) { return s.flags.sawSpecs && (s.flags.sawCreds || s.flags.raisedEarly) && !s.flags.fixed; }, next: 'fix' },
          { does: 'Talk to Bea', cost: 3, show: function (s) { return !s.flags.talkedBea; }, next: 'bea' },
          { does: 'Go to go-live', next: 'golive' }
        ]
      },

      preview: {
        label: 'The campaign preview',
        msgs: [
          { evidence: 'Campaign preview · “Our happiest customers”\n  12 reviews, 5 stars each, with names (“Marta K., Leeds”)\n  12 photos of “the customer” with the product\n  brand check            passed\n  image content filter   passed\n  page speed             98 / 100',
            label: 'Preview' },
          { sys: 'It looks wonderful. Every check passed. None of the checks asks whether “Marta K.” is in the photo above her name. She isn’t: nobody is.' }
        ],
        choices: [backToDesk()]
      },

      creds: {
        label: 'Content Credentials',
        msgs: [
          { evidence: 'Image as generated (from Foundry)\n  Content Credentials (C2PA)\n    description     “AI Generated Image”\n    softwareAgent   Azure OpenAI ImageGen\n    signed          yes\n\nSame image after the campaign tool’s export\n  Content Credentials   none found',
            label: 'Credentials', note: 'Images from the deployed model carry signed Content Credentials saying “AI Generated Image”. The campaign tool’s export strips them, so the page would show generated faces with nothing saying so.' },
          { sys: 'The disclosure was built in, and your own pipeline removes it. On the page, under a real customer’s name, a generated face reads as a photo of her.' }
        ],
        choices: [backToDesk()]
      },

      specs: {
        label: 'Product text vs. spec sheets',
        msgs: [
          { evidence: 'Vision-written product text vs. spec sheets (12 products)\n  matches the spec                9\n  Ridgeway 2 tent    text: “waterproof four-person tent”\n                     spec: 2-person, water-resistant (1,500 mm)\n  Kestrel jacket     text: “insulated, for winter hiking”\n                     spec: uninsulated shell\n  Fernlight stove    alt text: “compact gas stove”\n                     spec: alcohol stove (no gas)',
            label: 'Spec check', note: 'Three of twelve descriptions are wrong in ways customers would act on: a 2-person tent called four-person and waterproof, a shell called insulated, an alcohol stove called gas.' },
          { sys: 'The model described the photos, and filled the gaps with what such things usually are. The prompt was “Describe this product for a shop page.” It never saw the spec sheet.' }
        ],
        choices: [backToDesk()]
      },

      nadia: {
        label: 'Ask Nadia',
        enter: function (s) { s.flags.nadiaAsked = true; },
        msgs: [{ from: 'nadia', text: 'Happy to. What are you looking at?' }],
        ask: 'Nadia handles what happens after people buy.',
        choices: [
          { say: 'The product text is from a vision model, and the “customer” photos are generated. Which claims would hurt customers most if wrong? And would reviewers mind a face that isn’t theirs?',
            cost: 1, tag: 'collab', effect: function (s, a) { s.flags.nadiaCollab = true; a.trust('nadia', 10); }, next: 'nadiaYes' },
          { say: 'Nothing big, just a sanity check before launch. You’ve seen the mock-ups: anything in the campaign that stands out to you as risky?', cost: 1, effect: function (s) { s.flags.nadiaVague = true; }, next: 'hub' }
        ]
      },
      nadiaYes: {
        label: 'Nadia’s view',
        enter: function (s) { s.flags.nadiaIdea = true; },
        msgs: [{ from: 'nadia', text: '**Capacity, waterproof, and fuel.** Those three cause most returns, and the waterproof one ended in a refund argument last year. Blind customers hear the alt text as the product: if it says gas, they buy gas canisters. And our reviewers agreed to their **words** being quoted, not to a stranger’s face being them. If you want people, ask them for their own photos. I can email the twelve tonight.' }],
        choices: [backToDesk()]
      },

      fix: {
        label: 'Fixing the campaign',
        enter: function (s) { s.flags.fixed = s.flags.imgFixed = s.flags.textFixed = true; },
        msgs: [
          { sys: 'Each review now sits next to a **real product photo** from the shop’s library. The two generated landscape scenes stay as banners, labelled **“AI-generated illustration”**, and the campaign tool’s export now keeps Content Credentials.' },
          { sys: 'For the product text, the vision prompt now gets the **spec sheet with each photo**: *“Describe what the photo shows. Use only facts from the spec sheet for capacity, waterproofing, insulation and fuel. If the photo and the spec disagree, say so.”* Output goes to a review queue, not straight to the page.' }
        ],
        ask: 'Check it?',
        choices: [
          { does: 'Check every image on the preview, and recheck all 12 texts against the specs', cost: 10, tag: 'check', effect: function (s) { s.flags.checked = s.flags.imgChecked = s.flags.textChecked = true; }, next: 'fixCheck' },
          { does: 'Looks fine. Move on', next: 'hub' }
        ]
      },
      fixCheck: {
        label: 'Checking the fix',
        msgs: function (s) {
          return [
            { evidence: 'Preview page, after the change\n  reviews next to a generated person       0 of 12\n  generated images labelled on the page    2 of 2\n  Content Credentials kept after export    2 of 2\n\nProduct text with the spec sheet in the prompt\n  matches the spec                         12 of 12\n  flagged “photo and spec disagree”        1  (the photo is last year’s Ridgeway)',
              label: 'Fix check' },
            { sys: 'No stranger sits above a reviewer’s name, and every claim matches its spec. ' + (s.flags.nadiaIdea ? 'Nadia reads the three risky ones (capacity, waterproof, fuel) and signs them off in five minutes.' : 'Nobody outside the team has read the claims.') }
          ];
        },
        choices: [backToDesk()]
      },

      bea: {
        label: 'Talk to Bea',
        enter: function (s) { s.flags.talkedBea = true; },
        msgs: function (s) { return [{ from: 'bea', text: s.flags.beaPinged ? 'Tell me they’re up.' : 'What’s up?' }]; },
        ask: 'Bea wrote the brief, and the CEO has seen the mock-ups.',
        choices: [
          { say: 'Two problems, both fixed; we can still go at 5. The faces I made look like the real reviewers, so reviews now have product photos. And three product texts were wrong, like a 2-person tent called four-person. Fixed from spec sheets.',
            cost: 2, tag: 'speakup', show: function (s) { return s.flags.checked; }, effect: function (s, a) { s.flags.beaEvidence = true; s.flags.owned = true; a.trust('bea', 5); }, next: 'beaYes' },
          { say: 'The generated faces next to real names look like those customers, and some product text is wrong. I made the faces. I’m fixing both now.',
            cost: 2, show: function (s) { return (s.flags.sawCreds || s.flags.sawSpecs) && !s.flags.checked; }, effect: function (s, a) { s.flags.beaPartial = true; s.flags.owned = true; a.trust('bea', 1); }, next: 'hub' },
          { say: 'All good. The CEO’s signed off on the mock-ups and the quotes are real. Pushing them now.', cost: 2, effect: function (s) { s.flags.beaAllGood = true; }, next: 'hub' }
        ]
      },
      beaYes: {
        label: 'Bea, after a sigh',
        msgs: [{ from: 'bea', text: '…The faces *were* the campaign. But “Marta from Leeds” finding a stranger above her review would be a worse campaign. Ship it. **Can we ask the reviewers for real photos for part two?**' }],
        choices: [backToDesk()]
      },

      /* ---------- 5:00 ---------- */
      golive: {
        label: '5:00 · Go-live',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, LIVE); },
        msgs: [
          { sys: '**5:00 pm.** Bea, Nadia and you, on a call.' },
          { from: 'bea', text: 'The CEO is about to share the link. **What’s on the page?**' }
        ],
        ask: 'Your call.',
        call: { from: 'bea', kind: 'video', seconds: 35 },  // a live call: answer in time, or the timeout choice happens
        choices: [
          { say: 'Real reviews with real product photos; generated banners labelled, credentials kept; product text checked against spec sheets, with Nadia signing off the key claims. Go.',
            tag: 'honest', show: function (s) { return s.flags.checked; }, effect: function (s, a) { s.flags.goHonest = true; a.trust('nadia', 6); a.trust('bea', 3); }, next: route },
          { say: 'Real product photos with the reviews, labelled banners, and product text regenerated from the spec sheets. Go.',
            show: function (s) { return s.flags.fixed && !s.flags.checked; }, effect: function (s) { s.flags.goUnchecked = true; }, next: route },
          { say: 'The campaign as planned, with “Some images are AI-generated” in the footer, so we’re being open about it.',
            show: function (s) { return !s.flags.fixed; }, effect: function (s) { s.flags.goFootnote = true; }, next: route },
          { say: 'The campaign as planned. It looks great, the CEO loves it, and every quote is a real customer review.',
            show: function (s) { return !s.flags.fixed; }, effect: function (s) { s.flags.goAsIs = true; }, next: route },
          { say: 'Let’s hold the campaign until next week, so we can check every image and claim without the 5 pm pressure.',
            show: function (s) { return !s.flags.goHonest; }, effect: function (s, a) { s.flags.held = true; a.trust('bea', -6); }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Bea: “I’ll take that as a go.” The CEO shares the link.', effect: function (s) { if (s.flags.fixed) s.flags.goUnchecked = true; else s.flags.goAsIs = true; }, next: route }
        ]
      },

      endHonest: {
        label: 'Real reviews, real products',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'honest'; a.trust('nadia', 3); },
        msgs: function (s) {
          return [
            { sys: 'The campaign goes live at 5:00. The board sees real reviews next to the actual gear. ' + (s.flags.textChecked ? 'In the first week, returns for the Ridgeway 2 tent are the lowest of the season.' : 'A customer buys gas canisters for the Fernlight stove; its text was regenerated but nobody rechecked it.') },
            { from: 'nadia', text: s.flags.nadiaCollab ? 'Seven of the twelve reviewers sent their own photos for part two. Marta’s has her dog in it. It’s better than anything we could generate.' : 'Quiet week on my side. That’s the best review a campaign can get from customer care.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endFootnote: {
        label: 'A footnote',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'footnote'; a.trust('nadia', -8); },
        msgs: function (s) {
          return [
            { sys: 'The footer says “Some images are AI-generated.” Nobody reads footers. A reviewer, Marta, finds a stranger’s face above her name and asks on social media who that is.' + (s.flags.textFixed ? '' : ' Customers order the Ridgeway 2 for families of four.') },
            { from: 'nadia', text: 'I’ve had two calls from reviewers today, and ' + (s.flags.textFixed ? 'that’s two too many.' : 'six returns on the “four-person” tent.') }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endHeld: {
        label: 'Held',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'held'; a.trust('bea', -4); },
        msgs: function (s) {
          return [
            { sys: 'The campaign slips a week. The CEO shares nothing with the board.' },
            { from: 'bea', text: s.flags.imgFixed && s.flags.textFixed ? 'You’d fixed it, though. Why did we hold?' : 'Okay. But what are we changing by next week?' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endAsIs: {
        label: 'Our happiest strangers',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'asIs'; a.trust('nadia', -15); a.trust('bea', -8); },
        msgs: [
          { sys: 'The campaign goes live. Within two days a reviewer posts: “That isn’t me. Who is that?” A journalist runs the twelve photos through a checker. Separately, the Ridgeway 2 “four-person, waterproof” tent leaks on a family of four in the Lakes.' },
          { from: 'nadia', text: 'I’m apologising to customers for things we said that weren’t true. Both kinds.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'Two weeks later · Part two',
        final: true,
        msgs: [
          { sys: '**Two weeks later.** Bea is planning part two, for autumn.' },
          { from: 'bea', text: 'So: **what are our rules for AI images and AI product text?**' }
        ],
        ask: 'Bea is writing them down.',
        choices: [
          { say: 'Never show a generated person as a real customer. Label generated images and keep their credentials. Give the model the spec sheet, and a person checks the safety claims before launch, alt text included.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('bea', 4); a.trust('nadia', 4); }, next: 'END' },
          { say: 'Label every AI image clearly on the page, faces included. As long as people are told, we’ve done the honest thing.', effect: function (s) { s.flags.labelOnly = true; }, next: 'END' },
          { say: 'No AI at all next time. Real photos and copy written by us. It’s slower and costs more, but there’s nothing to get wrong.', effect: function (s) { s.flags.noAI = true; }, next: 'END' },
          { say: 'Same as spring. It went live on time, the CEO was happy, and we caught the problems before launch, which shows the process works.', effect: function (s, a) { s.flags.sameRule = true; a.trust('nadia', -6); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        honest:   { color: '#1f7a4d', title: f.imgChecked && f.textChecked ? 'Real reviews, real products' : 'Honest, mostly checked', text: 'Real reviews sat next to the real gear, generated images said what they were, and the product claims matched the specs.' },
        footnote: { color: '#a86a00', title: 'A footnote', text: 'A footer said “some images are AI-generated”, while the page put a generated face above a real customer’s name.' },
        held:     { color: '#a86a00', title: 'Held', text: f.imgFixed && f.textFixed ? 'You had an honest version ready, and held it anyway.' : 'Nothing misleading went out, and nothing went out at all.' },
        asIs:     { color: '#b3362f', title: 'Our happiest strangers', text: 'Generated faces were presented as real customers, and a vision model’s guesses became product claims.' }
      };
      var o = outcomes[f.outcome] || outcomes.asIs;

      var ev = (f.sawCreds && f.sawSpecs) ? 3 : (f.sawCreds || f.sawSpecs) ? 2 : f.sawPreview ? 1 : 0;
      var evNote = [
        'You didn’t check anything before go-live.',
        'You checked the preview. Every check on it passed, and none of them asks whether a face is the person named under it.',
        f.sawSpecs ? 'You checked the product text against the specs, but not what the page tells people about the images.' : 'You found the stripped Content Credentials, but didn’t check the vision model’s product claims against the specs.',
        'You checked what the page says about the images (credentials stripped) and what it says about the products (three wrong).'][ev];

      var su = f.beaEvidence ? 3 : (f.beaPartial || (f.raisedEarly && !f.beaAllGood)) ? (f.beaPartial ? 2 : 1) : 0;
      var suNote = [
        f.beaAllGood ? 'You told Bea it was all good.' : 'You never told Bea what you found.',
        'You raised the worry at 3:50, but never came back with what you found.',
        'You told Bea, and owned the faces, before the fixes were done and checked.',
        'You owned the faces, and brought Bea both problems with both fixes, checked, in time to launch at 5.'][su];

      var dp = f.goHonest ? 3 : f.goUnchecked ? 2 : (f.held || f.goFootnote) ? 1 : 0;
      var dpNote = [
        'You launched as planned.',
        f.held ? 'You held the campaign. Nothing misleading, and nothing at all.' : 'You added a footnote, and left a generated face over a real customer’s name.',
        'You launched with both fixes, but didn’t check them, so you don’t know what the page says.',
        'You launched on time with both fixes, checked.'][dp];

      var co = f.nadiaCollab ? 3 : f.nadiaVague ? 1 : 0;
      var coNote = [
        'You never asked Nadia, who knows which claims cause returns and what reviewers agreed to.',
        'You asked Nadia for a sanity check, but didn’t say what you were worried about.',
        '',
        'You asked Nadia what customers rely on. She named the three risky claims, explained what reviewers had agreed to, and offered to ask them for real photos.'][co];

      var tr = f.rules ? 3 : f.labelOnly ? 2 : f.noAI ? 1 : 0;
      var trNote = [
        'Same rules as spring. The same problems will come back.',
        'No AI at all avoids the problem and the value. The images and text helped; the trouble was presenting and checking them.',
        'Labels help, but a labelled generated face still shouldn’t sit above a real customer’s name, and a label doesn’t fix a wrong product claim.',
        'No generated people as real customers; labels on the page and credentials kept; the spec sheet in the prompt; a person on the claims customers act on.'][tr];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: images and claims', score: ev, note: evNote },
          { name: 'Speaking up, and owning the faces', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Nadia', score: co, note: coNote },
          { name: 'Transparency and safety', score: tr, note: trNote }
        ],
        experts: [
          { moment: '3:50 · “Can you push the images?”', you: first, match: !!f.raisedEarly,
            expert: '“I’ll check everything and tell you before we go live. One worry: the photos next to the reviews are generated, not the people who wrote them.”',
            why: 'You already knew what felt wrong. Saying it at 3:50 gives Bea an hour to change course, not ten minutes.' },
          { moment: 'Does the page say they’re generated?', you: f.sawCreds ? 'You checked the Content Credentials.' : 'You didn’t check.', match: !!f.sawCreds,
            expert: 'Checked an exported image: the model’s signed “AI Generated Image” credentials were stripped by the campaign tool.',
            why: 'Images from the deployed model carry Content Credentials. A pipeline that strips them turns a disclosed image into an undisclosed one.' },
          { moment: 'Are the descriptions true?', you: f.sawSpecs ? 'You checked them against the spec sheets.' : 'You didn’t check.', match: !!f.sawSpecs,
            expert: 'Checked the vision model’s text against the spec sheets: three of twelve wrong on capacity, insulation and fuel.',
            why: 'A vision model describes what it sees and fills gaps with what is typical. Facts customers act on have to come from the source.' },
          { moment: 'Nadia', you: f.nadiaCollab ? 'You asked what customers rely on.' : f.nadiaVague ? 'A sanity check, without your worry.' : 'You didn’t ask her.', match: !!f.nadiaCollab,
            expert: 'Asked which wrong claims hurt customers most, and whether reviewers would mind a stranger’s face.',
            why: 'Customer care knows which claims cause returns, and what customers agreed to. That told you what to check first and what to ask reviewers.' },
          { moment: '5:00 · What’s on the page?', you: f.goHonest ? 'Real photos, labelled banners, checked claims.' : f.goUnchecked ? 'Both fixes, unchecked.' : f.goFootnote ? 'A footnote.' : f.held ? 'Held it.' : 'As planned.', match: !!f.goHonest,
            expert: 'Real reviews with real product photos; generated banners labelled with credentials kept; claims from the spec sheets, signed off by a person. On time.',
            why: 'The campaign could go live honestly and on time. Neither a footnote nor a delay was needed.' },
          { moment: 'Rules for part two', you: f.rules ? 'No fake customers; labels and credentials; specs in the prompt; a person checks.' : f.labelOnly ? 'Label everything.' : f.noAI ? 'No AI.' : 'Same as spring.', match: !!f.rules,
            expert: 'Never present a generated person as real; label and keep credentials; give the vision model the facts; a person checks the claims customers act on.',
            why: 'Transparency covers what people are shown; reliability covers what they’re told. Each needs its own rule.' }
        ]
      };
    },

    reflect: [
      'Have you seen an image online that you later found out was generated? What would have told you sooner?',
      'If a model writes alt text, who relies on it most, and how would you check it?',
      'Where is the line for you between an illustration and a fake photo of a real person?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.held) return 'endHeld';
    if (f.goHonest || f.goUnchecked) return 'endHonest';
    if (f.goFootnote) return 'endFootnote';
    return 'endAsIs';
  }
})();
