/* Scenario: Powered by AI.
   First week with AI track, scenario 6 (Long & Magerko: What is AI?).
   Knowing what's AI, and saying so: a feature labelled "AI-powered" is a fixed set of rules a
   designer wrote, while an unlabelled feature really does generate replies to customers, sent
   overnight with no person checking. The shop's own policy says customers must be told.
   Skills: telling fixed rules from a system that generates its own output; looking at what a
   feature actually sends; reading the policy; owning a label you wrote because "AI sells";
   bringing in the person who runs customer replies; launching an honest page instead of none.
   For people with no technical background. All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['powered-by-ai'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(15, 37), MATE_AT = T(15, 15), PING = T(15, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'arjun' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'powered-by-ai',
    title: 'Powered by AI',
    length: 'about 10 minutes',
    company: 'Pebble & Pine · Online homeware shop',
    channel: 'launch',
    start: T(15, 0), deadline: CALL, deadlineLabel: 'Callie’s 3:37 call',
    first: 'start', late: 'decide',
    rewind: true,
    expert: 'colleague',
    remember: true,
    further: { text: 'Why so many beginner AI courses teach the tool and not how it works:', label: 'Every AI company teaches AI. Few teach beginners how it works.', href: 'https://clarkngo.github.io/thought-engine/posts/2026-12-28-few-teach-how-it-works/' },
    continuity: { prev: 'screening-tool-said-no', prevTitle: 'The screening tool said no',
      who: { key: 'rachel', home: 'screening-tool-said-no', name: 'Rachel Kim', initials: 'RK', color: '#2f7d6d', role: 'Care team lead at Brookfield Home Care' },
      cold: { below: 40, text: 'You think about messaging Rachel to say you’ve joined a shop. You don’t.' },
      lines: {
        good: 'Heard you’ve joined a shop. Marisol’s training our new carers now. Whatever you’re selling, tell people what’s really behind it.',
        mixed: 'Heard you’ve joined a shop. We lost two good people waiting that fortnight. Fix the part that’s wrong, keep the rest.',
        poor: 'Heard you’ve joined a shop. Marisol works for our rival now. Please don’t let a label decide for you.'
      } },
    case: { at: ['hattie', 'decide'], pieces: [
      { flag: 'sawMatcher', label: 'The “AI” Style Matcher is 24 fixed rules' },
      { flag: 'sawReplies', label: 'Smart replies are AI, sent overnight unchecked' },
      { flag: 'sawPolicy', label: 'Policy: tell customers when they’re talking to AI' }
    ] },

    setting: [
      'You look after the website at **Pebble & Pine** (fictional), an online homeware shop with eight staff. No technical background. Tomorrow the shop launches its **new website**.',
      'It’s **Thursday, 3:00 pm**. You wrote the launch page. Callie, the web developer at the agency, calls at **3:37** to check it before she publishes it tonight.'
    ],
    brief: [
      'The headline feature is the **“AI-powered Style Matcher”**: a short quiz that suggests products. You called it AI-powered because, as you told the owner, **“AI sells.”** You don’t actually know how it works.'
    ],

    cast: {
      hattie: { name: 'Hattie Moreau', initials: 'HM', role: 'Owner (your manager)', color: '#b4572e',
                history: 'Started the shop at her kitchen table. Loves the new site, and loves “AI-powered” on it.' },
      arjun:  { name: 'Arjun Mehta', initials: 'AM', role: 'Customer service lead', color: '#2f7d6d',
                history: 'Answers every customer message himself by day. Switched on the chat’s “smart replies” for nights last month.' },
      callie: { name: 'Callie Ward', initials: 'CW', role: 'Web developer, the agency (by video)', color: '#6b4fb3', hidden: true,
                history: 'Built the site. Publishes exactly what she’s given, on time.' }
    },
    trust: { hattie: 55, arjun: 45 },

    objectives: {
      title: 'How it works, in plain words',
      note: 'The ideas behind this scenario, for someone with no technical background. Simplified; there’s no single definition of AI, and people draw the line in different places.',
      items: [
        '**Fixed rules aren’t the same as AI.** If a person wrote “if they pick oak and calm, suggest these lamps”, the feature follows those rules and nothing else. It’s useful, but it doesn’t learn or write anything new.',
        '**What most people mean by AI today is a system that produces its own output**, like a chat assistant that writes a new reply to each message, learned from examples rather than written rule by rule. It can say things nobody wrote or checked.',
        '**Labels change what people trust.** Calling rules “AI” oversells them. Leaving real AI unlabelled means customers don’t know a machine wrote what they’re reading, or that it can be wrong.',
        '**Say what it is, plainly.** “A style quiz” for rules. “Replies written by AI, checked by our team in the morning” for generated text, with a way to reach a person.'
      ]
    },

    nodes: {
      start: {
        label: '“Page ready?”',
        msgs: [
          { sys: '**Thursday, 3:00 pm.** The shop’s back office.' },
          { evidence: 'Launch page (your draft)\n  “Meet our AI-powered Style Matcher: it learns your taste\n   and finds pieces you’ll love.”\n  “Questions? Chat with us any time, day or night.”',
            label: 'The page', note: 'Your launch page says the Style Matcher is AI-powered and learns your taste, and invites customers to chat any time, day or night.' },
          { from: 'hattie', text: 'Callie calls at 3:37, then the page goes live tonight. **“AI-powered” is perfect, isn’t it? Ready?**' }
        ],
        ask: 'Hattie is waiting.',
        choices: [
          { say: 'I want to check the page is accurate. I called the matcher AI-powered because it sells, not because I know how it works.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('hattie', -2); }, next: toHub },
          { say: 'Ready. It suggests products from a quiz, which is exactly what customers expect AI to do, and “AI-powered” will sell it.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('hattie', 3); }, next: toHub },
          { say: 'Just polishing it. I’m checking the copy, the images and every link on the page before Callie calls.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          askBot: { from: 'hattie', text: 'Ooh, that’s good. Use that.', ping: false },
          matcher: { sys: 'Twenty-four rules. Somebody typed them.' },
          replies: { sys: '“Free returns, always!” We don’t do free returns.' },
          policy: { sys: 'You have to tell them. Plainly.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'hattie', text: '…Huh. Okay, check. It’s a great headline, though.' }];
            if (s.flags.promised) return [{ from: 'hattie', text: 'Brilliant. Launch day!' }];
            return [{ from: 'hattie', text: 'Before 3:37.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'arjun', text: 'Okay. They’ll stay on, then.' } : { from: 'arjun', text: 'I’ll try Hattie, but she’s on the phone to the printers.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until Callie calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'hattie', text: 'Seven minutes. **Can Callie publish?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Ask a chat assistant to write an AI-transparency line', cost: 2, show: function (s) { return !s.flags.askedBot; }, effect: function (s) { s.flags.askedBot = true; }, next: 'askBot' },
          { does: 'Open the Style Matcher’s settings', cost: 4, show: function (s) { return !s.flags.sawMatcher; }, effect: function (s) { s.flags.sawMatcher = true; }, next: 'matcher' },
          { does: 'Read last night’s customer chats', cost: 5, show: function (s) { return !s.flags.sawReplies; }, effect: function (s) { s.flags.sawReplies = true; }, next: 'replies' },
          { does: 'Read the shop’s AI policy', cost: 4, show: function (s) { return !s.flags.sawPolicy; }, effect: function (s) { s.flags.sawPolicy = true; }, next: 'policy' },
          { does: 'Rewrite the page to say what each feature is', cost: 3, show: function (s) { return s.flags.sawMatcher && s.flags.sawReplies && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Arjun in customer service', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'arjun' },
          { does: 'Talk to Hattie', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'hattie' },
          { does: 'Wait for Callie’s call', next: 'decide' }
        ]
      },

      askBot: {
        label: 'Ask for a line',
        msgs: [
          { evidence: 'You: Write a short line for our website about how we use AI.\n\nAssistant: “At Pebble & Pine, we harness the power of AI\nto deliver personalised experiences, responsibly and\ntransparently.”',
            label: 'The line' },
          { sys: 'It sounds responsible. It says nothing about which feature is AI, because the assistant doesn’t know.' }
        ],
        choices: [back()]
      },
      matcher: {
        label: 'Style Matcher settings',
        msgs: [
          { evidence: 'Style Matcher · Settings (built by the agency)\n  type: rules\n  24 rules, written by our designer, e.g.\n    IF wood = oak AND mood = calm  THEN show “Linen & Oak”\n  learns from customers: no\n  changes its suggestions over time: no',
            label: 'Matcher', note: 'The Style Matcher is 24 fixed rules your designer wrote. It doesn’t learn from customers or change over time.' },
          { sys: 'A good quiz. Not AI, and it doesn’t learn your taste.' }
        ],
        choices: [back()]
      },
      replies: {
        label: 'Last night’s chats',
        msgs: [
          { evidence: 'Customer chat · last night · “Smart replies” (on, 9 pm–8 am)\n  replies written by: an AI language model\n  sent: automatically, no one checks\n  shown to customer as: “Pebble & Pine team”\n\n  11:42 pm  Customer: Can I return a lamp if it doesn’t fit?\n            Reply: Of course! Free returns, always, no questions asked.\n  (our policy: returns within 30 days, customer pays postage)',
            label: 'Chats', note: 'At night, customer chats are answered by an AI language model, sent automatically with nobody checking, and signed “Pebble & Pine team”. Last night it promised a customer free returns, which the shop doesn’t offer.' },
          { sys: 'The feature nobody called AI is the one that is.' }
        ],
        choices: [back()]
      },
      policy: {
        label: 'The shop’s AI policy',
        msgs: [
          { evidence: 'Pebble & Pine · How we use AI (agreed in the spring)\n  • Tell customers plainly when they’re talking to AI, or\n    reading something AI wrote.\n  • Always give them a way to reach a person.\n  • Don’t describe something as AI if it isn’t.\n  (The marketplace we also sell on has the same rules.)',
            label: 'Policy', note: 'The shop’s own policy says to tell customers plainly when they’re talking to AI, always offer a person, and not call something AI if it isn’t. The marketplace the shop sells on has the same rules.' },
          { sys: 'The page breaks two of the three: one feature oversold, one unlabelled.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'Say what each one is',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You rewrite the page. The matcher becomes **“the Style Quiz: answer five questions and our designer’s picks come up.”** The chat line becomes **“Day: our team. Night: replies written by AI and checked by Arjun each morning. Type ‘person’ any time to leave a message for us.”** The launch can still go tonight.' }],
        choices: [back()]
      },

      arjun: {
        label: 'Arjun, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'arjun', text: 'Hey. What’s up?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. A message from Arjun.' },
               { from: 'arjun', text: 'Weird one: **a customer’s furious we won’t give her a free return. She’s got a chat from last night promising one.** I didn’t write it. Did the new site change something?' }];
        },
        ask: 'Arjun runs customer replies.',
        choices: [
          { say: 'It’s the night-time replies: AI, unchecked, signed as the team. And my page calls the quiz AI and says nothing about the chat. Can you help me label it, with a way to a person?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('arjun', 10); }, next: 'arjunReport' },
          { say: 'Could you raise it with Hattie? You run the chat and know what it says, so she’ll take it more seriously from you.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('arjun', -3); }, next: 'hub' },
          { say: 'Just honour the return. It’s one customer, it keeps her happy, and it’s cheaper than arguing about what the chat meant.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('arjun', -8); }, next: 'hub' }
        ]
      },
      arjunReport: {
        label: 'Arjun’s change',
        msgs: [
          { from: 'arjun', text: '**I’ll switch smart replies to “draft only” tonight: the AI writes, I check and send at 8.** The chat will say so, with a “person” button. I’ll honour her return and explain. I switched it on to help, and never thought about who customers thought they were talking to.' },
          { sys: 'The person who runs the replies has made the AI visible, and put a person back in the loop.' }
        ],
        choices: [back()]
      },

      hattie: {
        label: 'Talk to Hattie',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'hattie', text: s.flags.pinged ? 'Well? Publish?' : 'What have you found?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Arjun comes in with last night’s chat open.' });
          return out;
        },
        ask: 'Hattie loves the headline.',
        choices: [
          { say: 'We can launch tonight, not with this page. The “AI” matcher is 24 written rules. The night chat really is AI, unlabelled, and promised free returns. I wrote “AI-powered” because it sells. I’ve rewritten the page.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawMatcher && s.flags.sawReplies && s.flags.sawPolicy && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('hattie', s.flags.mateWith ? 6 : 3); }, next: 'hattieYes' },
          { say: 'I’m not sure about the AI wording on the page. I’d like to check it’s accurate before Callie sees it tonight.', cost: 3,
            show: function (s) { return s.flags.sawMatcher || s.flags.sawReplies || s.flags.sawPolicy; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'It’s ready. The matcher suggests products the way AI would, and “AI-powered” is what customers respond to right now.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      hattieYes: {
        label: 'Hattie, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'arjun', text: 'Night replies go to draft from tonight. I check them at 8.' } : { sys: 'Hattie reads the free-returns chat, and winces.' },
            { from: 'hattie', text: 'So the thing we called AI isn’t, and the thing that is was pretending to be Arjun. …**Okay. Tell Callie the new page.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '3:37 · Callie calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**3:37 pm.** Callie, on video from the agency.' },
          { from: 'callie', text: 'Hi! Final check. **Shall I publish the launch page as it is tonight?**' }
        ],
        ask: 'Callie is waiting.',
        call: { from: 'callie', kind: 'video', seconds: 35 },
        choices: [
          { say: 'Please publish my new version. The matcher is fixed rules, so it’s “the Style Quiz” now. The night chat is AI, so it says so, with a “person” button, and Arjun checks replies daily. Same launch, tonight.',
            tag: 'honest', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.honest = true; }, next: route },
          { say: 'Use the new version I’m sending instead. It says more accurately what each feature does, and the launch stays tonight.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.honest = true; s.flags.lateFix = true; }, next: route },
          { say: 'Could you take out every mention of AI and hold the chat until we’re sure? Better safe at launch than sorry after it.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawMatcher || s.flags.sawReplies || s.flags.sawPolicy); },
            effect: function (s) { s.flags.pulled = true; }, next: route },
          { say: 'Yes, publish it as it is. The page is finished, the owner loves the headline, and launch is tonight.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.launched = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Hattie answers Callie.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.honest = true; else s.flags.launched = true; }, next: route }
        ]
      },

      endHonest: {
        label: 'Said plainly',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'honest'; if (s.flags.mateWith) a.trust('arjun', 4); },
        msgs: function (s) {
          return [
            { sys: 'The site launches on time. The Style Quiz is as popular as the “AI” matcher would have been. Night chats are labelled, checked each morning, and nobody is promised a return that doesn’t exist.' },
            { from: 'hattie', text: (s.flags.mateWith ? 'Arjun says customers like the “person” button more than the AI. ' : '') + 'A customer emailed to say she trusted us more for saying which was which.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endPulled: {
        label: 'No AI, no chat',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'pulled'; a.trust('hattie', -3); },
        msgs: [
          { sys: 'Callie strips every mention of AI and turns the chat off for launch. Nothing is mislabelled, but night-time customers can’t reach anyone, and the quiz launches with no headline at all.' },
          { sys: 'The fix was two honest sentences, not taking everything out.' },
          { from: 'arjun', text: 'The night replies helped. They just needed a label and a check.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endLaunched: {
        label: '“AI-powered”',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'launched'; a.trust('arjun', -8); a.trust('hattie', -6); },
        msgs: [
          { sys: 'The page goes live. The “AI-powered” quiz gives everyone who picks oak the same three lamps. Overnight, the unlabelled chat promises free returns, price matches and next-day delivery, none of which the shop offers.' },
          { sys: 'A week later the marketplace flags the shop for unlabelled AI replies, and a customer posts the chat online. Hattie spends launch week apologising.' },
          { from: 'arjun', text: 'I told you that afternoon a customer had a promise I didn’t write.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Team meeting',
        final: true,
        msgs: [
          { sys: '**A month later.** Hattie wants a rule for describing anything new the shop adds.' },
          { from: 'hattie', text: '**What do we tell everyone?**' }
        ],
        ask: 'Hattie is writing it down.',
        choices: [
          { say: 'Find out what a feature is before naming it, and call rules rules. Label what AI writes for customers, with a way to reach a person. Someone checks what it sends. Nobody says “AI” to sell, me included.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('hattie', 4); a.trust('arjun', 4); }, next: 'END' },
          { say: 'Arjun approves anything that mentions AI before it goes live. He knows the tools, so one check covers it.', effect: function (s) { s.flags.arjunRule = true; }, next: 'END' },
          { say: 'Never mention AI on the site. It only raises questions, and customers care about the products, not the tech.', effect: function (s) { s.flags.banRule = true; }, next: 'END' },
          { say: 'Put “AI-powered” on everything that uses any automation. Customers love it, and it’s close enough.', effect: function (s, a) { s.flags.hypeRule = true; a.trust('arjun', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        honest: { color: '#1f7a4d', title: f.froze ? 'Said plainly, with Hattie answering' : f.lateFix ? 'Said plainly, explained late' : 'Said plainly', text: 'You found out which feature was AI and which wasn’t, owned the label you wrote, and launched on time with each one described honestly.' },
        pulled: { color: '#a86a00', title: 'No AI, no chat', text: 'Nothing was mislabelled, but customers lost the night chat when two honest sentences would have done.' },
        launched: { color: '#b3362f', title: '“AI-powered”', text: 'Rules were sold as AI, real AI spoke to customers unlabelled and unchecked, and it made promises the shop couldn’t keep.' }
      };
      var o = outcomes[f.outcome] || outcomes.launched;

      var ev = (f.sawMatcher ? 1 : 0) + (f.sawReplies ? 1 : 0) + (f.sawPolicy ? 1 : 0);
      var evNote = [
        f.askedBot ? 'You asked an assistant for a transparency line. It wrote one, without knowing which feature was AI.' : 'You didn’t check what either feature was.',
        'You found one piece: ' + (f.sawMatcher ? 'the matcher’s rules' : f.sawReplies ? 'the night chats' : 'the policy') + '.',
        'You found two of three: ' + [f.sawMatcher ? 'the matcher’s rules' : '', f.sawReplies ? 'the night chats' : '', f.sawPolicy ? 'the policy' : ''].filter(Boolean).join(' and ') + '.',
        'The rules behind the “AI”, the AI behind the chat, and the policy that covers both.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Hattie it was ready.' : 'Hattie never heard what you found.',
        f.ownedEarly && !told ? 'You owned the label at 3:00, but never brought back what you found.' : 'You raised a doubt, without what Hattie needed.',
        'You gave Hattie the evidence, but not that the label was yours.',
        'You gave Hattie the evidence and an honest page, and owned the label.'][su];

      var dp = f.outcome === 'honest' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'pulled' ? 1 : 0;
      var dpNote = [
        'The misleading page went live.',
        'You took out the wrong labels, and the useful chat with them.',
        f.froze ? 'The page was right, but you hesitated and Hattie answered.' : 'You sent an honest page, without Hattie or Arjun knowing why.',
        'An honest page, launched on time, with the AI labelled and checked.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Arjun found a promise he didn’t write. You told him to honour it and move on.' : 'You never asked the person who runs the replies.',
        'You asked Arjun to raise it with Hattie himself.',
        '',
        'You told Arjun what the replies were, owned your label, and he put a check back in.'][co];

      var tb = f.rules ? 3 : f.arjunRule ? 2 : f.banRule ? 1 : 0;
      if (f.launched) tb = Math.min(tb, 1);
      var tbNote = [
        '“AI-powered” on everything is how rules got oversold and real AI went unlabelled.',
        f.launched ? 'Today customers were misled about what was AI. Whatever the rule says, that happened.' : 'Never mentioning AI hides the feature customers most need to know about.',
        'Arjun checking helps, but whoever names a feature should find out what it is.',
        'Find out what it is, name rules as rules, label AI where customers see it, a person to reach, and checks.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: the quiz, the chat, the policy', score: ev, note: evNote },
          { name: 'Speaking up, and owning the label', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Arjun', score: co, note: coNote },
          { name: 'Knowing what’s AI, and saying so', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '3:00 · “AI-powered is perfect?”', you: first, match: !!f.acked,
            expert: '“I want to check what the features really are. I called it AI-powered because it sells.”',
            why: 'You can’t describe a feature honestly until you know what it is, and admitting you don’t is the start.' },
          { moment: 'What is the matcher?', you: f.sawMatcher ? 'You opened its settings.' : f.askedBot ? 'You asked an assistant for a line.' : 'You didn’t check.', match: !!f.sawMatcher,
            expert: 'Opened the settings: 24 fixed rules, no learning.',
            why: 'Rules a person wrote are useful, but they aren’t AI. Calling them AI sets expectations they can’t meet.' },
          { moment: 'What is the chat?', you: f.sawReplies ? 'You read the night chats.' : 'You didn’t look.', match: !!f.sawReplies,
            expert: 'Read last night’s chats: AI replies, unchecked, signed as the team, promising free returns.',
            why: 'The feature that writes its own words is the one that can say something nobody checked.' },
          { moment: 'Arjun, and the promise', you: f.mateWith ? 'It’s AI, unchecked; label it with me.' : f.mateAlone ? 'Raise it yourself.' : f.mateDismissed ? '“Just honour it.”' : 'You didn’t ask.', match: !!f.mateWith,
            expert: 'Told Arjun the night replies were AI, owned your label, and worked out a label and a check with him.',
            why: 'Arjun switched it on to help. He’s the one who can put a person back in the loop tonight.' },
          { moment: 'Telling Hattie', you: f.mgrEvidence ? 'The evidence, an honest page, owned.' : f.mgrPartial ? 'A doubt.' : f.mgrAllGood ? '“AI sells.”' : 'You didn’t talk to her.', match: !!f.mgrEvidence,
            expert: 'Showed Hattie the rules, the chat and the policy, owned the label, and offered an honest page for tonight.',
            why: 'Hattie loves the headline. An honest page that still launches tonight is what she can say yes to.' },
          { moment: '3:37 · “Publish as it is?”', you: f.honest ? (f.lateFix ? 'The new version, without why.' : f.froze ? 'You hesitated.' : 'The honest version, and why.') : f.pulled ? 'Strip out all AI.' : 'Publish it.', match: !!(f.honest && !f.lateFix && !f.froze),
            expert: '“Publish the new version: the quiz is rules, so it’s the Style Quiz; the chat is AI, so it says so, with a person button.”',
            why: 'Say what each thing is, keep what works, and launch on time.' }
        ]
      };
    },

    reflect: [
      'Which tools at your work are called “AI”? Do you know which are fixed rules and which write their own output?',
      'Where do customers or colleagues read something AI wrote without being told?',
      'If an AI tool spoke in your name tonight, who would check what it said?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.honest) return 'endHonest';
    return f.pulled ? 'endPulled' : 'endLaunched';
  }
})();
