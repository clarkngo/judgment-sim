/* judgment-sim engine: plays a scenario from scenarios/<id>.js, then debriefs.
   A scenario is data plus small functions; see docs/writing-scenarios.md. */
(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  var id = params.get('s') || 'demo-at-3';
  var S = (window.JS_SCENARIOS || {})[id];
  var $ = function (sel) { return document.querySelector(sel); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fast = params.has('fast') || reduce;

  /* ---------- feedback: sound (off unless the player turns it on), unread count in the tab title ---------- */
  var soundOn = false, actx = null, lastTick = 0, unread = 0, baseTitle = '';
  try { soundOn = localStorage.getItem('judgment-sim:sound') === 'on'; } catch (e) {}
  function tone(freq, at, dur, vol) {
    var o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g); g.connect(actx.destination); o.start(at); o.stop(at + dur + 0.02);
  }
  // Made in the browser: no audio files, nothing fetched. 'ping' is a soft two-note chime, anything else a quiet tick.
  function sound(kind) {
    if (!soundOn) return;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      var n = actx.currentTime;
      if (kind === 'ping') { tone(660, n, 0.18, 0.07); tone(494, n + 0.15, 0.28, 0.07); }
      else { if (performance.now() - lastTick < 150) return; lastTick = performance.now(); tone(1200, n, 0.05, 0.03); }
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && unread) { unread = 0; document.title = baseTitle; } });

  if (!S) { $('#app').innerHTML = '<div class="panel brief"><h1>Scenario not found</h1><p><a href="./">Back to all scenarios</a></p></div>'; return; }
  document.title = baseTitle = S.title + ' · judgment-sim';
  // Optional look for a series (the OT track uses 'operator'): adds body.theme-<name>.
  if (S.theme && /^[a-z-]{1,20}$/.test(S.theme)) document.body.classList.add('theme-' + S.theme);

  var st, busy = false, lastPick = null, shownT = null, clockRaf = 0;
  function fresh() {
    var trust = {}; Object.keys(S.trust).forEach(function (k) { trust[k] = S.trust[k]; });
    return { t: S.start, trust: trust, flags: {}, path: [], notes: [], visits: {} };
  }
  function clamp(v) { return Math.max(0, Math.min(100, v)); }
  function fmt(m) { var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ap; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // Light inline markup for scenario text: **bold**, *italic*. Text is escaped first.
  function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>'); }
  var api = {
    trust: function (who, d) { st.trust[who] = clamp(st.trust[who] + d); },
    fmt: fmt
  };

  /* ---------- saved runs (this browser only) ---------- */
  var G = (window.JS_GRAPHS || {})[S.id];
  var RUNS = 'judgment-sim:' + S.id + ':runs';
  function loadRuns() { try { var r = JSON.parse(localStorage.getItem(RUNS) || '[]'); return Array.isArray(r) ? r : []; } catch (e) { return []; } }
  function recordRun(d) {
    var runs = loadRuns();
    runs.push({
      n: runs.length ? runs[runs.length - 1].n + 1 : 1, at: new Date().toISOString(),
      outcome: st.flags.outcome || '', title: d.outcome.title, color: d.outcome.color, rewound: !!st.rewound,
      score: d.markers.reduce(function (a, m) { return a + m.score; }, 0),
      markers: d.markers.map(function (m) { return { name: m.name, score: m.score }; }),
      trust: JSON.parse(JSON.stringify(st.trust)),
      steps: st.path.map(function (p) { return { n: p.node, c: p.c, at: fmt(p.at), text: p.text.replace(/\*/g, '') }; })
    });
    if (runs.length > 200) runs = [runs[0]].concat(runs.slice(-199)); // keep the first run and the latest
    try { localStorage.setItem(RUNS, JSON.stringify(runs)); } catch (e) {}
  }
  function download(name, type, text) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: type }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  /* ---------- flowchart ---------- */
  function flowMount(mode) {
    var box = $('#flow'); if (!box || !G || !window.JSFlow) return;
    var runs = loadRuns();
    if (!runs.length) { box.innerHTML = '<h3 id="flow-h">Your flowchart</h3><p class="small muted">Finish a run to start your flowchart.</p>'; return; }
    var last = runs[runs.length - 1];
    var opts = [['all', 'All runs (' + runs.length + ')']];
    if (runs.length > 5) opts.push(['recent', 'Last 5 runs']);
    opts.push(['last', 'Most recent run (Run ' + last.n + ')']);
    runs.forEach(function (r, i) { opts.push(['r' + r.n, 'Run ' + r.n + (i === 0 ? ' (first)' : '') + ' · ' + r.title]); });
    if (!opts.some(function (o) { return o[0] === mode; })) mode = 'all';
    function shown(m) {
      if (m === 'all') return runs;
      if (m === 'recent') return runs.slice(-5);
      if (m === 'last') return [last];
      var n = +m.slice(1); return runs.filter(function (r) { return r.n === n; });
    }
    function when(r) { try { return new Date(r.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return r.at; } }
    var recent = runs.slice(-10).reverse();
    box.innerHTML = '<h3 id="flow-h">Your flowchart</h3>' +
      '<p class="small muted">Read it left to right, in story order. Shaded panels are places you keep coming back to. Every scene you reach is unlocked; dashed boxes are ones you haven’t found yet. Saved in this browser only; <a href="sync.html">move it to another device</a>.</p>' +
      '<p class="print-only">judgment-sim · ' + esc(S.title) + ' · <span id="flowPrintSel"></span> · ' + esc(new Date().toLocaleDateString()) + '</p>' +
      '<div class="flowbar"><label for="flowSel">Show</label><select id="flowSel">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === mode ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>' +
      '<button class="btn ghost small" type="button" id="flowFit" aria-pressed="false">Fit to screen</button></div>' +
      '<p class="small" id="flowStat"></p><ul class="fchips" id="flowChips" aria-label="Endings"></ul>' +
      '<div class="fc-scroll" id="flowSvg" tabindex="0" role="region" aria-label="Flowchart, left to right in story order; scrolls in both directions" aria-describedby="flowStat"></div>' +
      '<details class="fc-text"><summary>Text version</summary><ol id="flowText"></ol></details>' +
      '<div class="tw"><table class="t runs"><caption class="small muted">' + (runs.length > 10 ? 'Your latest 10 of ' + runs.length + ' runs. The JSON download has them all.' : 'Your runs') + '</caption><thead><tr><th scope="col">Run</th><th scope="col">When</th><th scope="col">Ending</th><th scope="col">Markers</th></tr></thead><tbody>' +
      recent.map(function (r) { return '<tr><td>' + r.n + (r.n === runs[0].n ? ' (first)' : '') + '</td><td>' + esc(when(r)) + '</td><td><span class="dot" style="--c:' + r.color + '"></span>' + esc(r.title) + '</td><td>' + r.score + ' / 15</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="actions"><button class="btn ghost" type="button" id="flowJson">Download runs (.json)</button><button class="btn ghost" type="button" id="flowPdf">Save flowchart as PDF</button><button class="btn ghost" type="button" id="flowClear">Clear my runs</button></div>';
    function draw() {
      var m = $('#flowSel').value, sh = shown(m), single = sh.length === 1, x = window.JSFlow.stats(G, runs);
      $('#flowStat').innerHTML = '<b class="pct">' + Math.round(100 * x.scenes / x.scenesTotal) + '%</b> explored · Endings found: ' + x.endingsFound + ' of ' + x.endingsTotal + ' · Scenes reached: ' + x.scenes + ' of ' + x.scenesTotal + ' · Runs: ' + runs.length;
      $('#flowChips').innerHTML = Object.keys(G.endings).map(function (k) {
        var e = G.endings[k];
        return x.found[k] ? '<li style="--c:' + e.color + '"><b>' + esc(e.title) + '</b> <span class="muted">×' + x.found[k] + '</span></li>' : '<li class="locked">Ending not found yet</li>';
      }).join('');
      $('#flowSvg').innerHTML = window.JSFlow.render(G, runs, sh, single);
      $('#flowText').innerHTML = single
        ? sh[0].steps.map(function (s) { return '<li><b>' + esc(G.nodes[s.n] ? G.nodes[s.n].label : s.n) + '</b>: ' + md(s.text) + '</li>'; }).join('') + '<li><b>Ending</b>: ' + esc(sh[0].title) + '</li>'
        : sh.map(function (r) { return '<li>Run ' + r.n + ': ' + esc(r.title) + ', ' + r.score + ' / 15</li>'; }).join('');
      $('#flowPrintSel').textContent = $('#flowSel').selectedOptions[0].textContent;
      fit(); centre();
    }
    function fit() {
      var on = $('#flowFit').getAttribute('aria-pressed') === 'true';
      $('#flowSvg').classList.toggle('fit', on);
      $('#flowFit').textContent = on ? 'Actual size' : 'Fit to screen';
    }
    // Start with the first scene in view.
    function centre() {
      var sc = $('#flowSvg'), r = sc.querySelector('[data-n="' + G.first + '"] rect');
      if (!r) return;
      sc.scrollLeft = 0; sc.scrollTop = +r.getAttribute('y') + +r.getAttribute('height') / 2 - sc.clientHeight / 2;
    }
    $('#flowFit').onclick = function () { this.setAttribute('aria-pressed', this.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); fit(); centre(); };
    $('#flowSel').onchange = draw;
    draw();
    $('#flowJson').onclick = function () {
      download(S.id + '-runs.json', 'application/json', JSON.stringify({ app: 'judgment-sim', format: 1, exported: new Date().toISOString(), scenario: { id: S.id, title: S.title }, runs: loadRuns() }, null, 2) + '\n');
    };
    $('#flowPdf').onclick = function () {
      var det = $('.fc-text'), was = det.open;
      det.open = true; document.body.classList.add('print-flow');
      window.addEventListener('afterprint', function () { document.body.classList.remove('print-flow'); det.open = was; }, { once: true });
      window.print();
    };
    $('#flowClear').onclick = function () {
      if (!confirm('Delete all ' + runs.length + ' saved runs of “' + S.title + '” from this browser? This can’t be undone.')) return;
      try { localStorage.removeItem(RUNS); } catch (e) {}
      flowMount('all'); $('#flow-h').setAttribute('tabindex', '-1'); $('#flow-h').focus();
    };
  }
  function flowScreen() {
    $('#app').innerHTML = '<div class="panel debrief flowpage"><div class="eyebrow">Flowchart · ' + esc(S.title) + '</div><section class="flow" id="flow" aria-labelledby="flow-h"></section>' +
      '<div class="actions"><button class="btn" type="button" id="back">Back to the brief</button></div></div>';
    flowMount('all');
    $('#back').onclick = brief;
    window.scrollTo(0, 0);
    $('#flow-h').setAttribute('tabindex', '-1'); $('#flow-h').focus();
  }

  /* ---------- continuity within a track ---------- */
  // A recurring person (in the AI engineer track, Dana, your first manager) sends one text before the
  // scenario. What it says depends on how your latest run of the previous scenario ended; if your latest
  // run of their own scenario left their trust low, they don't reply. Read from saved runs only.
  function latestRun(id) { try { var r = JSON.parse(localStorage.getItem('judgment-sim:' + id + ':runs') || '[]'); return Array.isArray(r) && r.length ? r[r.length - 1] : null; } catch (e) { return null; } }
  function continuityNote() {
    var C = S.continuity; if (!C) return '';
    var prev = latestRun(C.prev); if (!prev) return '';
    var kind = { '#1f7a4d': 'good', '#a86a00': 'mixed', '#b3362f': 'poor' }[String(prev.color).toLowerCase()];
    // `cold` is optional: a recurring person with no scenario of their own (like a study partner) always replies.
    var own = C.cold && C.who.home && latestRun(C.who.home), cold = !!(own && own.trust && own.trust[C.who.key] != null && own.trust[C.who.key] < C.cold.below);
    var text = cold ? C.cold.text : C.lines[kind]; if (!text) return '';
    var title = C.prevTitle || C.prev;
    return '<div class="prevnote' + (cold ? ' cold' : '') + '"><span class="av" style="--c:' + C.who.color + '" aria-hidden="true">' + esc(C.who.initials) + '</span><div>' +
      '<div class="who">' + (cold ? '' : 'A text from ') + esc(C.who.name) + '<small>' + esc(C.who.role) + '</small></div>' +
      '<p>' + md(text) + '</p><p class="small muted">' + (cold
        ? 'Because of how ' + esc(C.who.name.split(' ')[0]) + ' saw you at the end of your latest run of “' + esc((window.JS_SCENARIOS[C.who.home] || {}).title || C.who.home) + '”.'
        : 'Because of how your latest run of “' + esc(title) + '” ended.') + '</p></div></div>';
  }

  /* ---------- brief ---------- */
  function brief() {
    st = fresh();
    var c = S.cast;
    $('#app').innerHTML =
      '<div class="panel brief"><div class="eyebrow">Scenario · ' + esc(S.length) + '</div><h1>' + esc(S.title) + '</h1>' +
      S.setting.map(function (p) { return '<p>' + md(p) + '</p>'; }).join('') +
      '<div class="private"><b>Your private brief</b>' + S.brief.map(function (p) { return '<p>' + md(p) + '</p>'; }).join('') + '</div>' +
      continuityNote() +
      '<h2 style="font-size:1.1rem">Who’s involved</h2><div class="cast" style="padding:0"><ul>' +
      Object.keys(c).filter(function (k) { return !c[k].hidden; }).map(function (k) {
        return '<li><span class="av" style="--c:' + c[k].color + '" aria-hidden="true">' + esc(c[k].initials) + '</span><span>' + esc(c[k].name) + '<small>' + esc(c[k].role) + '</small>' + (c[k].history ? '<span class="hist">' + md(c[k].history) + '</span>' : '') + '</span></li>';
      }).join('') + '</ul></div>' +
      '<p class="rules">How it works: every choice takes time, and the clock doesn’t stop. You won’t see a score while you play. People react to what you do, and they remember. At the end you get a debrief: what happened, how you handled it, and what an experienced ' + esc(S.expert || 'engineer') + ' did at each turning point.</p>' +
      (hasCalls() ? '<label class="timed"><input type="checkbox" id="timedBox"' + (timedOn() ? ' checked' : '') + '> <span><b>Live calls</b>: one moment happens on a call, and you have about ' + callSecs() + ' seconds to answer. Untick to play it with no time limit.</span></label>' : '') +
      '<div class="actions"><button class="btn" id="go" type="button">Start at ' + fmt(S.start) + '</button>' +
      (G && loadRuns().length ? '<button class="btn ghost" id="flowBtn" type="button">Your flowchart (' + loadRuns().length + (loadRuns().length === 1 ? ' run' : ' runs') + ')</button>' : '') +
      '<a class="btn ghost" href="./">All scenarios</a></div></div>';
    $('#go').onclick = play;
    if ($('#timedBox')) $('#timedBox').onchange = function () { setTimed(this.checked); };
    if ($('#flowBtn')) $('#flowBtn').onclick = flowScreen;
    $('#go').focus({ preventScroll: true });
  }

  /* ---------- play ---------- */
  function play(resumeAt) {
    if (typeof resumeAt !== 'string') resumeAt = null;
    var c = S.cast;
    var sndBtn = function (id) { return '<button class="sound" id="' + id + '" type="button" aria-pressed="' + soundOn + '"><span aria-hidden="true" class="ico"></span>Sound<span class="state" aria-hidden="true">' + (soundOn ? ' on' : ' off') + '</span></button>'; };
    var people = '<ul class="people">' + Object.keys(c).filter(function (k) { return !c[k].hidden; }).map(function (k) {
      return '<li><span class="av" style="--c:' + c[k].color + '" aria-hidden="true">' + esc(c[k].initials) + '</span><span>' + esc(c[k].name) + '<small>' + esc(c[k].role) + '</small></span></li>';
    }).join('') + '</ul>';
    $('#app').innerHTML =
      '<div class="stage"><section class="panel feedwrap" aria-label="Conversation">' +
      // On narrow screens: a slim bar that stays at the top while the chat scrolls, and a pull-up panel for notes.
      '<div class="sbar" id="sbar" role="group" aria-label="Clock"><div class="sb-time"><b id="sbNow"></b><span id="sbLeft"></span></div><span class="spent" id="sbSpent" aria-hidden="true"></span>' +
      '<button class="sb-notes" id="sbNotes" type="button" aria-haspopup="dialog">Notes <span class="count" id="sbCount">0</span></button><div class="bar" id="sbBar"><i></i></div></div>' +
      '<div class="feedhead"><span>#' + esc(S.channel) + '</span><span class="chan">' + esc(S.company) + '</span></div>' +
      '<ol class="feed" id="feed" aria-live="polite" aria-relevant="additions"></ol><div class="typing" id="typing" aria-hidden="true"></div>' +
      '<div class="choices" id="choices" role="group" aria-label="Your options"></div></section>' +
      '<aside class="side" aria-label="Status"><div class="panel clock"><div class="now" id="now"></div><span class="spent" id="spent" aria-hidden="true"></span><div class="left" id="left"></div><div class="bar" id="bar"><i></i></div>' + sndBtn('snd') + '</div>' +
      '<div class="panel notes"><h2>Your notes</h2><ul id="notes" hidden></ul><p class="empty" id="noteEmpty">Evidence you find goes here.</p></div>' +
      '<div class="panel cast"><h2>People</h2>' + people + '</div></aside></div>' +
      '<dialog class="sheet" id="sheet" aria-labelledby="sheetH"><div class="sheet-head"><h2 id="sheetH">Your notes</h2><button class="sheet-x" id="sheetX" type="button" aria-label="Close">×</button></div>' +
      '<ul class="sheet-notes" id="sheetNotes"></ul><p class="empty" id="sheetEmpty">Evidence you find goes here.</p>' +
      '<h2>People</h2>' + people + '<div class="sheet-foot">' + sndBtn('snd2') + '</div></dialog>';
    document.querySelectorAll('.sound').forEach(function (b) {
      b.onclick = function () {
        soundOn = !soundOn;
        try { localStorage.setItem('judgment-sim:sound', soundOn ? 'on' : 'off'); } catch (e) {}
        document.querySelectorAll('.sound').forEach(function (x) { x.setAttribute('aria-pressed', soundOn); x.querySelector('.state').textContent = soundOn ? ' on' : ' off'; });
        sound('tick');
      };
    });
    var sheet = $('#sheet');
    $('#sbNotes').onclick = function () {
      $('#sheetNotes').innerHTML = st.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('');
      $('#sheetEmpty').hidden = st.notes.length > 0;
      if (sheet.showModal) sheet.showModal(); else sheet.setAttribute('open', '');
      $('#sheetX').focus();
    };
    function closeSheet() { if (sheet.close) sheet.close(); else sheet.removeAttribute('open'); $('#sbNotes').focus({ preventScroll: true }); }
    $('#sheetX').onclick = closeSheet;
    sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); }); // a tap on the backdrop
    sheet.addEventListener('close', function () { $('#sbNotes').focus({ preventScroll: true }); }); // Escape closes it too
    shownT = null; lastPick = null;
    tick();
    if (resumeAt) {
      // Rewound: bring back the notes, and say what already happened, folded away.
      st.notes.forEach(function (n) { var li = document.createElement('li'); li.textContent = n; $('#notes').appendChild(li); });
      if (st.notes.length) { $('#notes').hidden = false; $('#noteEmpty').hidden = true; }
      $('#sbCount').textContent = st.notes.length;
      var li = document.createElement('li'); li.className = 'sys rewound';
      li.innerHTML = '<b>Rewound to ' + esc(fmt(st.t)) + '.</b> Everything before this happened as you played it.' +
        '<details><summary>What you did before</summary><ol>' + st.path.map(function (p) {
          return '<li><span class="t">' + esc(fmt(p.at)) + '</span> ' + md(p.text) + '</li>';
        }).join('') + '</ol></details>';
      $('#feed').appendChild(li);
    }
    go(resumeAt || S.first);
  }

  function paintClock(t) {
    var left = S.deadline - t;
    $('#now').textContent = $('#sbNow').textContent = fmt(Math.min(t, S.deadline + 120));
    $('#left').textContent = left > 0 ? left + ' minutes to ' + S.deadlineLabel : S.deadlineLabel + ' has started';
    $('#sbLeft').textContent = left > 0 ? left + ' min left' : 'Time’s up';
  }
  // The clock runs down to the new time, and a small "−10 min" shows what the last move cost.
  function tick() {
    var total = S.deadline - S.start, used = Math.min(total, st.t - S.start), left = S.deadline - st.t;
    ['#bar', '#sbBar'].forEach(function (b) { $(b + ' i').style.width = (100 * used / total) + '%'; $(b).classList.toggle('late', left <= 15); });
    var from = shownT, to = st.t;
    cancelAnimationFrame(clockRaf);
    shownT = to;
    if (from === null || to <= from) return paintClock(to);
    ['#spent', '#sbSpent'].forEach(function (id) {
      var spent = $(id);
      spent.textContent = '−' + (to - from) + ' min';
      spent.classList.remove('show'); void spent.offsetWidth; spent.classList.add('show');
    });
    if (fast) return paintClock(to);
    var t0 = performance.now();
    (function step(now) {
      var p = Math.min(1, (now - t0) / 600);
      paintClock(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) clockRaf = requestAnimationFrame(step);
    })(t0);
  }

  function addMsg(m, auto) {
    var feed = $('#feed'), li = document.createElement('li');
    if (m.sys) { li.className = 'sys'; li.innerHTML = md(m.sys); }
    else if (m.evidence) {
      li.className = 'evid'; li.innerHTML = '<div class="lbl">' + esc(m.label || 'Evidence') + (m.note ? ' · added to your notes' : '') + '</div><pre tabindex="0">' + esc(m.evidence) + '</pre>';
      if (m.note) note(m.note);
    } else {
      var who = m.from === 'you' ? { name: 'You', initials: 'YOU', color: '#2a5bd7', role: '' } : S.cast[m.from];
      // An interruption: someone writes while you were busy with something that wasn't them.
      // Scenarios can set ping: true or false on a message to say so explicitly.
      var ping = m.from !== 'you' && (m.ping != null ? !!m.ping : !!auto && !who.hidden && lastPick.does.indexOf(who.name.split(' ')[0]) < 0);
      li.className = 'msg' + (m.from === 'you' ? ' you' : '') + (ping ? ' ping' : '');
      li.innerHTML = '<span class="av" style="--c:' + who.color + '" aria-hidden="true">' + esc(who.initials) + '</span><div class="body"><div class="who">' + esc(who.name) + '<small>' + fmt(st.t) + '</small></div><div class="txt">' + md(m.text) + '</div></div>';
      if (m.from !== 'you') {
        sound(ping ? 'ping' : 'tick');
        if (document.hidden) { unread++; document.title = '(' + unread + ') ' + who.name + ' · ' + baseTitle; }
      }
    }
    feed.appendChild(li);
    li.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  }
  function note(n) {
    if (st.notes.indexOf(n) >= 0) return;
    st.notes.push(n);
    var ul = $('#notes'), li = document.createElement('li'); li.textContent = n; li.className = 'new'; ul.appendChild(li);
    ul.hidden = false; $('#noteEmpty').hidden = true;
    setTimeout(function () { li.className = ''; }, 2400);
    $('#sbCount').textContent = st.notes.length;
    // Narrow screens: the Notes button in the top bar lights up. Wider: if the notes panel is off screen, say so briefly.
    if (getComputedStyle($('#sbar')).display !== 'none') {
      var nb = $('#sbNotes'); nb.classList.remove('new'); void nb.offsetWidth; nb.classList.add('new'); setTimeout(function () { nb.classList.remove('new'); }, 1700);
      return;
    }
    var r = $('.notes').getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) {
      var tt = $('#toast');
      if (!tt) { tt = document.createElement('div'); tt.id = 'toast'; tt.className = 'toast'; tt.setAttribute('aria-hidden', 'true'); document.body.appendChild(tt); }
      tt.textContent = 'Added to your notes';
      tt.classList.remove('show'); void tt.offsetWidth; tt.classList.add('show');
    }
  }

  function go(nid) {
    if (nid === 'END') return debrief();
    if (st.t >= S.deadline && S.nodes[nid] && !S.nodes[nid].final) nid = S.late;
    var node = S.nodes[nid];
    // s.from is the scene the player just left, so a scene can react to how they got there.
    st.from = st.at || null; st.at = nid;
    st.visits[nid] = (st.visits[nid] || 0) + 1;
    if (node.enter) node.enter(st, api);
    tick();
    var msgs = typeof node.msgs === 'function' ? node.msgs(st, api) : (node.msgs || []);
    // A one-line reaction to the scene the player just came from (node.after[fromId]).
    var re = node.after && st.from && node.after[st.from];
    if (typeof re === 'function') re = re(st, api);
    if (re) msgs = [].concat(re, msgs);
    msgs = msgs.filter(Boolean);
    $('#choices').innerHTML = '';
    busy = true;
    var i = 0, auto = !node.final && !!(lastPick && lastPick.does);
    (function next() {
      if (i >= msgs.length) { $('#typing').innerHTML = ''; busy = false; return choices(nid, node); }
      var m = msgs[i++];
      var who = m.from && m.from !== 'you' ? S.cast[m.from] : null;
      $('#typing').innerHTML = who ? '<span class="av sm" style="--c:' + who.color + '">' + esc(who.initials) + '</span>' + esc(who.name) + ' is typing<span class="dots3"><i></i><i></i><i></i></span>' : '';
      var wait = fast ? 0 : Math.min(1400, 350 + (m.text || m.sys || '').length * 9);
      setTimeout(function () { addMsg(m, auto); next(); }, wait);
    })();
  }

  /* ---------- live calls (optional timed moments) ---------- */
  var TIMED = 'judgment-sim:timed', call = null;
  function timedOn() { try { return localStorage.getItem(TIMED) !== 'off'; } catch (e) { return true; } }
  function setTimed(on) { try { localStorage.setItem(TIMED, on ? 'on' : 'off'); } catch (e) {} }
  function callSecs() { return Math.max.apply(null, Object.keys(S.nodes).map(function (k) { return S.nodes[k].call ? (S.nodes[k].call.seconds || 25) : 0; })); }
  function hasCalls() { return Object.keys(S.nodes).some(function (k) { return S.nodes[k].call; }); }
  function stopCall() {
    if (!call) return;
    clearInterval(call.iv); document.removeEventListener('visibilitychange', call.vis);
    var bar = $('#callbar'); if (bar) bar.classList.add('ended');
    call = null;
  }
  function startCall(nid, node, tc, box) {
    stopCall();
    var who = S.cast[node.call.from], secs = node.call.seconds || 25, kind = node.call.kind === 'voice' ? 'Voice call' : 'Video call';
    box.classList.add('live');
    var cb = document.createElement('div'); cb.className = 'callbar'; cb.id = 'callbar';
    cb.innerHTML = '<span class="av" style="--c:' + who.color + '" aria-hidden="true">' + esc(who.initials) + '</span>' +
      '<span class="call-who"><b>' + esc(kind) + '</b> with ' + esc(who.name) + '<span class="vh">. Live: you have ' + secs + ' seconds to answer.</span></span>' +
      '<span class="call-t" id="callT" aria-hidden="true">0:' + (secs < 10 ? '0' : '') + secs + '</span>' +
      '<button class="call-off" id="callOff" type="button">No timer</button><div class="call-bar" aria-hidden="true"><i id="callI"></i></div>';
    box.appendChild(cb);
    var left = secs * 1000, last = performance.now(), warned = false;
    call = { iv: 0, vis: function () { last = performance.now(); } };
    document.addEventListener('visibilitychange', call.vis);
    call.iv = setInterval(function () {
      var now = performance.now(), dt = now - last; last = now;
      // The clock pauses while the tab is hidden or the notes sheet is open.
      if (document.hidden || ($('#sheet') && $('#sheet').open)) return;
      left -= dt;
      var sec = Math.max(0, Math.ceil(left / 1000));
      $('#callT').textContent = '0:' + (sec < 10 ? '0' : '') + sec;
      $('#callI').style.transform = 'scaleX(' + Math.max(0, left / (secs * 1000)) + ')';
      if (sec <= 5 && !warned) { warned = true; cb.classList.add('urgent'); var w = document.createElement('span'); w.className = 'vh'; w.setAttribute('role', 'status'); w.textContent = '5 seconds left.'; cb.appendChild(w); }
      if (left <= 0 && !busy) { stopCall(); pick(nid, tc); }
    }, 200);
    $('#callOff').onclick = function () {
      stopCall(); cb.querySelector('.call-t').textContent = 'No timer'; this.remove();
      var f = box.querySelector('.choice'); if (f) f.focus();
    };
  }

  function choices(nid, node) {
    var box = $('#choices');
    var list = (node.choices || []).filter(function (c) { return !c.timeout && (!c.show || c.show(st)); });
    // Shuffle what you could say, so the order never hints at the answer. Actions ("Check the
    // logs", "Back to your desk") keep their places, so the scenes you return to stay familiar.
    // pick() records the choice's index in the scenario, so rewind and saved runs are unaffected.
    var slots = [], says = [];
    list.forEach(function (c, i) { if (c.say) { slots.push(i); says.push(c); } });
    for (var j = says.length - 1; j > 0; j--) { var r = Math.floor(Math.random() * (j + 1)), x = says[j]; says[j] = says[r]; says[r] = x; }
    slots.forEach(function (i, k) { list[i] = says[k]; });
    // A live call: if the scene has a call and its timeout choice is available, the options sit inside a
    // call with a countdown. Run out of time and the timeout choice happens for you.
    var tc = node.call && timedOn() && (node.choices || []).filter(function (c) { return c.timeout && (!c.show || c.show(st)); })[0];
    if (tc) startCall(nid, node, tc, box);
    // Focus the prompt, not the first option, so no answer looks pre-selected.
    var q = document.createElement('div'); q.className = 'q'; q.tabIndex = -1; q.textContent = node.ask || 'Your move.'; box.appendChild(q);
    // "Your case": at the scenes where you argue with someone, show the evidence you have.
    // Missing pieces are unnamed slots, so the strip shows how strong your case is without giving away what to find.
    if (S.case && S.case.at.indexOf(nid) >= 0) {
      var got = S.case.pieces.filter(function (p) { return typeof p.has === 'function' ? p.has(st) : !!st.flags[p.flag]; });
      var miss = S.case.pieces.length - got.length;
      var cs = document.createElement('div'); cs.className = 'case';
      cs.innerHTML = '<span class="vh">Your case: ' + got.length + ' of ' + S.case.pieces.length + ' pieces of evidence' + (got.length ? ': ' + got.map(function (p) { return esc(p.label); }).join('; ') : '') + '.' + (miss ? ' ' + miss + ' not found.' : '') + '</span>' +
        '<span aria-hidden="true"><span class="case-lbl">Your case</span>' + got.map(function (p) { return '<span class="chip">' + esc(p.label) + '</span>'; }).join('') +
        new Array(miss + 1).join('<span class="chip gap">?</span>') + '</span>';
      box.appendChild(cs);
    }
    var keys = list.length <= 9;
    if (keys) { var h = document.createElement('p'); h.className = 'keyhint'; h.textContent = 'Press 1' + (list.length > 1 ? '–' + list.length : '') + ' to answer, or use ↑ ↓ and Enter.'; box.appendChild(h); }
    list.forEach(function (c, k) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'choice' + (c.does ? ' act' : '');
      b.innerHTML = (keys ? '<span class="key" aria-hidden="true">' + (k + 1) + '</span>' : '') + '<span class="lead">' + md(c.does || c.say) + '</span>' + (c.cost ? '<span class="cost">' + c.cost + ' min</span>' : '');
      if (keys) b.setAttribute('aria-keyshortcuts', String(k + 1));
      b.onclick = function () { if (!busy) { stopCall(); pick(nid, c); } };
      box.appendChild(b);
    });
    // Bring the options into view (on a phone they're often below the fold), then focus the prompt.
    setTimeout(function () {
      box.scrollIntoView({ block: box.offsetHeight > innerHeight ? 'start' : 'nearest', behavior: fast ? 'instant' : 'smooth' });
      q.focus({ preventScroll: true });
    }, 0);
  }

  // Keyboard: 1–9 picks an option; arrow keys, Home and End move between options.
  document.addEventListener('keydown', function (e) {
    var box = $('#choices');
    if (!box || busy || e.altKey || e.ctrlKey || e.metaKey || ($('#sheet') && $('#sheet').open)) return;
    var bs = Array.prototype.slice.call(box.querySelectorAll('.choice'));
    if (!bs.length || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return;
    if (/^[1-9]$/.test(e.key) && bs.length <= 9) {
      var b = bs[+e.key - 1];
      if (b) { e.preventDefault(); b.focus({ preventScroll: true }); b.click(); }
      return;
    }
    if (!box.contains(document.activeElement)) return;
    var i = bs.indexOf(document.activeElement), n = bs.length, to = -1;
    if (e.key === 'ArrowDown') to = i < 0 ? 0 : (i + 1) % n;
    else if (e.key === 'ArrowUp') to = i < 0 ? n - 1 : (i - 1 + n) % n;
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = n - 1;
    if (to >= 0) { e.preventDefault(); bs[to].focus(); }
  });

  // "Pull the trend" → "You pull the trend."; "Back to your desk" → "You go back to your desk.";
  // "Looks fine. Move on" → "You move on."; "Ship it. The unit tests pass" → "You ship it."
  function echo(d) {
    d = d.replace(/\s*\(.*\)$/, '');
    var parts = d.split(/\.\s+/);
    if (parts.length > 1) d = /^(Move|Go)\b/.test(parts[parts.length - 1]) ? parts[parts.length - 1] : parts[0];
    if (/^Back to /.test(d)) d = 'Go b' + d.slice(1);
    return 'You ' + d.charAt(0).toLowerCase() + d.slice(1) + '.';
  }
  // "They'll remember that": after a choice that moves someone's trust a lot (8 points or more),
  // one quiet line says they noticed. It never says which way, as at work.
  function remembered(before) {
    var who = Object.keys(st.trust).filter(function (k) {
      return S.cast[k] && !S.cast[k].hidden && Math.abs(st.trust[k] - before[k]) >= 8;
    }).map(function (k) { return S.cast[k].name.split(' ')[0]; });
    if (!who.length) return;
    var names = who.length === 1 ? who[0] : who.slice(0, -1).join(', ') + ' and ' + who[who.length - 1];
    var li = document.createElement('li'); li.className = 'sys remember';
    li.textContent = names + ' will remember that.';
    $('#feed').appendChild(li);
  }
  function pick(nid, c) {
    stopCall();
    $('#choices').innerHTML = ''; $('#choices').classList.remove('live');
    st.path.push({ at: st.t, node: nid, c: S.nodes[nid].choices.indexOf(c), text: c.say || c.does, tag: c.tag || '' });
    if (c.say) addMsg({ from: 'you', text: c.say });
    else if (c.line) addMsg({ sys: c.line });
    else if (!c.quiet) addMsg({ sys: echo(c.does) });
    st.t += c.cost || 0;
    lastPick = c;
    var before = S.remember ? JSON.parse(JSON.stringify(st.trust)) : null;
    if (c.effect) c.effect(st, api);
    if (before) remembered(before);
    var nx = typeof c.next === 'function' ? c.next(st) : c.next;
    go(nx);
  }

  /* ---------- rewind: replay from a turning point ---------- */
  // Rebuild the state at decision k by silently replaying the choices before it, exactly as
  // go()/pick() would. Returns the scene to resume at, or null if the run no longer fits the
  // scenario (for example, a run saved before the scenario was changed).
  function enterSilently(nid) {
    if (st.t >= S.deadline && S.nodes[nid] && !S.nodes[nid].final) nid = S.late;
    var node = S.nodes[nid];
    if (!node) return null;
    st.from = st.at || null; st.at = nid;
    st.visits[nid] = (st.visits[nid] || 0) + 1;
    if (node.enter) node.enter(st, api);
    var msgs = typeof node.msgs === 'function' ? node.msgs(st, api) : (node.msgs || []);
    var re = node.after && st.from && node.after[st.from];
    if (typeof re === 'function') re = re(st, api);
    if (re) msgs = [].concat(re, msgs);
    msgs.filter(Boolean).forEach(function (m) { if (m.note && st.notes.indexOf(m.note) < 0) st.notes.push(m.note); });
    return nid;
  }
  function rewindTo(path, k) {
    st = fresh();
    var nid = S.first;
    for (var i = 0; i < k; i++) {
      nid = enterSilently(nid);
      var step = path[i], node = nid && S.nodes[nid], c = node && node.choices[step.c];
      if (!c || step.node !== nid || (c.show && !c.show(st))) return null;
      st.path.push({ at: st.t, node: nid, c: step.c, text: c.say || c.does, tag: c.tag || '' });
      st.t += c.cost || 0;
      if (c.effect) c.effect(st, api);
      nid = typeof c.next === 'function' ? c.next(st) : c.next;
      if (nid === 'END') return null;
    }
    if (st.t >= S.deadline && S.nodes[nid] && !S.nodes[nid].final) nid = S.late;
    if (nid !== path[k].node) return null;
    st.rewound = true;
    return nid;
  }
  // The decisions worth rewinding to: things you said, not walking back to your desk.
  function turningPoints(path) {
    var out = [];
    path.forEach(function (p, k) {
      var c = S.nodes[p.node] && S.nodes[p.node].choices[p.c];
      if (c && c.say) out.push({ k: k, at: p.at, label: S.nodes[p.node].label, text: p.text });
    });
    return out;
  }

  /* ---------- debrief ---------- */
  // Scenarios colour their endings green (best), amber (partial) and red (worst); name the colour in words too.
  var OUTCOME_KIND = { '#1f7a4d': 'Good ending', '#a86a00': 'Mixed ending', '#b3362f': 'Poor ending' };
  // Trust bars grow, changes count up, marker dots fill in turn: about two seconds.
  // Any key, click or tap skips to the end. Off with reduced motion. Screen readers get the final values.
  function reveal() {
    var box = $('.debrief'); if (fast || !box) return;
    var bars = box.querySelectorAll('.trust .bar i'), cnts = box.querySelectorAll('.trust .cnt'), raf = 0, timer;
    box.classList.add('staged');
    Array.prototype.forEach.call(bars, function (b) { b.style.transition = 'none'; b.style.width = '0'; });
    void box.offsetWidth;
    Array.prototype.forEach.call(bars, function (b) { b.style.transition = 'width .9s cubic-bezier(.2,.7,.2,1) .15s'; b.style.width = b.dataset.w + '%'; });
    var t0 = performance.now();
    (function step(now) {
      var p = Math.max(0, Math.min(1, (now - t0 - 150) / 900));
      Array.prototype.forEach.call(cnts, function (c) { var v = Math.round(+c.dataset.d * p); c.textContent = (v > 0 ? '+' : '') + v; });
      if (p < 1) raf = requestAnimationFrame(step);
    })(t0);
    function finish() {
      cancelAnimationFrame(raf); clearTimeout(timer);
      box.classList.remove('staged');
      Array.prototype.forEach.call(bars, function (b) { b.style.transition = 'none'; b.style.width = b.dataset.w + '%'; });
      Array.prototype.forEach.call(cnts, function (c) { var v = +c.dataset.d; c.textContent = (v > 0 ? '+' : '') + v; });
      document.removeEventListener('keydown', finish, true); document.removeEventListener('pointerdown', finish, true);
    }
    document.addEventListener('keydown', finish, true); document.addEventListener('pointerdown', finish, true);
    timer = setTimeout(finish, 2400);
  }

  function debrief() {
    stopCall();
    var d = S.debrief(st, api), c = S.cast, runPath = st.path.slice();
    var points = S.rewind ? turningPoints(runPath) : [];
    if (!st.saved) { recordRun(d); st.saved = true; }
    var store = 'judgment-sim:' + S.id + ':reflect';
    var saved = {}; try { saved = JSON.parse(localStorage.getItem(store) || '{}'); } catch (e) {}
    var html = '<div class="panel debrief"><div class="eyebrow" style="font:800 .72rem var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--accent)">Debrief · ' + esc(S.title) + '</div>' +
      '<div class="outcome" style="--c:' + d.outcome.color + '">' + (OUTCOME_KIND[String(d.outcome.color).toLowerCase()] ? '<div class="kind">' + OUTCOME_KIND[String(d.outcome.color).toLowerCase()] + '</div>' : '') + '<h2>' + esc(d.outcome.title) + '</h2><p>' + md(d.outcome.text) + '</p></div>' +
      '<p class="legend small muted"><span class="key" style="--c:#1f7a4d"></span>Green: a good ending <span class="key" style="--c:#a86a00"></span>Amber: a mixed one <span class="key" style="--c:#b3362f"></span>Red: a poor one</p>' +
      '<h3>How people see you now</h3><p class="small muted">Hidden while you played, as it would be at work.</p><div class="trust">' +
      Object.keys(S.trust).map(function (k) {
        var v = st.trust[k], dlt = v - S.trust[k];
        var dt = (dlt > 0 ? '+' : '') + dlt;
        return '<div class="row"><span><b>' + esc(c[k].name) + '</b> <span class="muted small">' + esc(c[k].role) + '</span></span><div class="bar" role="img" aria-label="Trust ' + v + ' of 100"><i data-w="' + v + '" style="width:' + v + '%;background:' + c[k].color + '"></i></div><span class="delta ' + (dlt > 0 ? 'up' : dlt < 0 ? 'down' : 'flat') + '"><span class="cnt" aria-hidden="true" data-d="' + dlt + '">' + dt + '</span><span class="vh">' + dt + '</span></span></div>';
      }).join('') + '</div>' +
      '<h3>How you handled it</h3><p class="small muted">Behaviour markers, adapted from how airline and surgical teams are debriefed. Each is 0–3. They rate what you did, not how it turned out.</p><div class="markers">' +
      d.markers.map(function (m, mi) {
        return '<div class="marker"><div class="top"><span>' + esc(m.name) + '</span><span class="dots" role="img" aria-label="' + m.score + ' of 3">' + [1, 2, 3].map(function (n) { return '<i class="' + (n <= m.score ? 'on' : '') + '" style="--d:' + (0.5 + mi * 0.22 + n * 0.08).toFixed(2) + 's"></i>'; }).join('') + '</span></div><p>' + md(m.note) + '</p></div>';
      }).join('') + '</div>' +
      '<h3>Your path</h3><ol class="path">' + st.path.map(function (p) { return '<li><time>' + fmt(p.at) + '</time>' + md(p.text) + '</li>'; }).join('') + '</ol>' +
      (G ? '<section class="flow" id="flow" aria-labelledby="flow-h"></section>' : '') +
      '<h3>What an experienced ' + esc(S.expert || 'engineer') + ' did</h3><p class="small muted">At each turning point: your move, theirs, and why.</p><p class="legend small muted"><span class="key" style="--c:var(--good)"></span>Green: you did what the expert did <span class="key" style="--c:var(--warn)"></span>Amber: you did something different</p>' +
      d.experts.map(function (x) {
        return '<div class="expert ' + (x.match ? 'match' : 'miss') + '"><h4>' + esc(x.moment) + ' <span class="verdict">' + (x.match ? 'Matched' : 'Different') + '</span></h4><dl><dt>You</dt><dd>' + md(x.you) + '</dd><dt>Expert</dt><dd>' + md(x.expert) + '</dd><dt>Why</dt><dd>' + md(x.why) + '</dd></dl></div>';
      }).join('') +
      (S.objectives ? '<h3>' + esc(S.objectives.title || 'Exam objectives this touched') + '</h3>' + (S.objectives.note ? '<p class="small muted">' + md(S.objectives.note) + '</p>' : '') + '<ul class="objectives">' + S.objectives.items.map(function (o) { return '<li>' + md(o) + '</li>'; }).join('') + '</ul>' : '') +
      // Optional link onward (the OT track points to the paired ScriptedOT module). https links only.
      (S.further && /^https:\/\//.test(S.further.href) ? '<h3>Go deeper</h3><p class="further">' + md(S.further.text) + ' <a href="' + esc(S.further.href) + '">' + esc(S.further.label) + '</a></p>' : '') +
      (points.length ? '<h3 id="rw-h">Replay from a turning point</h3><p class="small muted">Go back to one of your decisions and try something else. Everything before it happens as you played it, and the new run is saved alongside this one.</p>' +
        '<ol class="rewind" aria-labelledby="rw-h">' + points.map(function (p) {
          return '<li><button type="button" class="rw" data-k="' + p.k + '"><span class="when">' + esc(fmt(p.at)) + ' · ' + esc(p.label) + '</span><span class="said">You said: “' + esc(p.text.replace(/\*/g, '').slice(0, 140)) + (p.text.length > 140 ? '…' : '') + '”</span></button></li>';
        }).join('') + '</ol><p class="small muted" id="rwMsg" role="status"></p>' : '') +
      '<h3>Reflect (no AI, a few minutes)</h3><div class="reflect">' +
      S.reflect.map(function (q, k) { return '<label for="r' + k + '">' + esc(q) + '</label><textarea id="r' + k + '" data-k="' + k + '">' + esc(saved[k] || '') + '</textarea>'; }).join('') +
      '<p class="small muted">Saved in this browser only. Nothing is sent anywhere.</p></div>' +
      '<div class="actions"><button class="btn" type="button" id="again">Play again</button><button class="btn ghost" type="button" id="dl">Download my debrief (.md)</button><a class="btn ghost" href="./">All scenarios</a></div></div>';
    $('#app').innerHTML = html;
    flowMount('last');
    window.scrollTo(0, 0);
    reveal();
    document.querySelectorAll('.reflect textarea').forEach(function (t) {
      t.addEventListener('input', function () { saved[t.dataset.k] = t.value; try { localStorage.setItem(store, JSON.stringify(saved)); } catch (e) {} });
    });
    $('#again').onclick = brief;
    document.querySelectorAll('.rewind .rw').forEach(function (b) {
      b.onclick = function () {
        var at = rewindTo(runPath, +b.dataset.k);
        if (!at) { $('#rwMsg').textContent = 'That run doesn’t match this version of the scenario any more, so it can’t be replayed. Play again instead.'; return; }
        play(at);
      };
    });
    $('#dl').onclick = function () {
      var lines = ['# Debrief: ' + S.title, '', '**Outcome:** ' + d.outcome.title, '', d.outcome.text, '', '## Trust'];
      Object.keys(S.trust).forEach(function (k) { lines.push('- ' + c[k].name + ': ' + st.trust[k] + ' (' + (st.trust[k] - S.trust[k] >= 0 ? '+' : '') + (st.trust[k] - S.trust[k]) + ')'); });
      lines.push('', '## Behaviour markers (0–3)'); d.markers.forEach(function (m) { lines.push('- ' + m.name + ': ' + m.score + '. ' + m.note.replace(/\*/g, '')); });
      lines.push('', '## Path'); st.path.forEach(function (p) { lines.push('- ' + fmt(p.at) + ' ' + p.text.replace(/\*/g, '')); });
      if (S.objectives) { lines.push('', '## ' + (S.objectives.title || 'Exam objectives this touched')); S.objectives.items.forEach(function (o) { lines.push('- ' + o.replace(/\*/g, '')); }); }
      if (S.further && /^https:\/\//.test(S.further.href)) lines.push('', '## Go deeper', S.further.text.replace(/\*/g, '') + ' ' + S.further.label + ': ' + S.further.href);
      lines.push('', '## Reflection'); S.reflect.forEach(function (q, k) { lines.push('', '**' + q + '**', '', saved[k] || '_(blank)_'); });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([lines.join('\n') + '\n'], { type: 'text/markdown' }));
      a.download = S.id + '-debrief.md'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    };
    $('.debrief h2').setAttribute('tabindex', '-1'); $('.debrief h2').focus();
  }

  brief();
})();
