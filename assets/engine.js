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

  if (!S) { $('#app').innerHTML = '<div class="panel brief"><h1>Scenario not found</h1><p><a href="./">Back to all scenarios</a></p></div>'; return; }
  document.title = S.title + ' · judgment-sim';

  var st, busy = false;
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

  /* ---------- brief ---------- */
  function brief() {
    st = fresh();
    var c = S.cast;
    $('#app').innerHTML =
      '<div class="panel brief"><div class="eyebrow">Scenario · ' + esc(S.length) + '</div><h1>' + esc(S.title) + '</h1>' +
      S.setting.map(function (p) { return '<p>' + md(p) + '</p>'; }).join('') +
      '<div class="private"><b>Your private brief</b>' + S.brief.map(function (p) { return '<p>' + md(p) + '</p>'; }).join('') + '</div>' +
      '<h2 style="font-size:1.1rem">Who’s involved</h2><div class="cast" style="padding:0"><ul>' +
      Object.keys(c).filter(function (k) { return !c[k].hidden; }).map(function (k) {
        return '<li><span class="av" style="--c:' + c[k].color + '" aria-hidden="true">' + esc(c[k].initials) + '</span><span>' + esc(c[k].name) + '<small>' + esc(c[k].role) + '</small>' + (c[k].history ? '<span class="hist">' + md(c[k].history) + '</span>' : '') + '</span></li>';
      }).join('') + '</ul></div>' +
      '<p class="rules">How it works: every choice takes time, and the clock doesn’t stop. You won’t see a score while you play. People react to what you do, and they remember. At the end you get a debrief: what happened, how you handled it, and what an experienced engineer did at each turning point.</p>' +
      '<div class="actions"><button class="btn" id="go" type="button">Start at ' + fmt(S.start) + '</button><a class="btn ghost" href="./">All scenarios</a></div></div>';
    $('#go').onclick = play;
    $('#go').focus({ preventScroll: true });
  }

  /* ---------- play ---------- */
  function play() {
    var c = S.cast;
    $('#app').innerHTML =
      '<div class="stage"><section class="panel feedwrap" aria-label="Conversation"><div class="feedhead"><span>#' + esc(S.channel) + '</span><span class="chan">' + esc(S.company) + '</span></div>' +
      '<ol class="feed" id="feed" aria-live="polite" aria-relevant="additions"></ol><div class="typing" id="typing" aria-hidden="true"></div>' +
      '<div class="choices" id="choices" role="group" aria-label="Your options"></div></section>' +
      '<aside class="side" aria-label="Status"><div class="panel clock"><div class="now" id="now"></div><div class="left" id="left"></div><div class="bar" id="bar"><i></i></div></div>' +
      '<div class="panel notes"><h2>Your notes</h2><ul id="notes" hidden></ul><p class="empty" id="noteEmpty">Evidence you find goes here.</p></div>' +
      '<div class="panel cast"><h2>People</h2><ul>' + Object.keys(c).filter(function (k) { return !c[k].hidden; }).map(function (k) {
        return '<li><span class="av" style="--c:' + c[k].color + '" aria-hidden="true">' + esc(c[k].initials) + '</span><span>' + esc(c[k].name) + '<small>' + esc(c[k].role) + '</small></span></li>';
      }).join('') + '</ul></div></aside></div>';
    tick();
    go(S.first);
  }

  function tick() {
    var total = S.deadline - S.start, used = Math.min(total, st.t - S.start), left = S.deadline - st.t;
    $('#now').textContent = fmt(Math.min(st.t, S.deadline + 120));
    $('#left').textContent = left > 0 ? left + ' minutes to ' + S.deadlineLabel : S.deadlineLabel + ' has started';
    $('#bar i').style.width = (100 * used / total) + '%';
    $('#bar').classList.toggle('late', left <= 15);
  }

  function addMsg(m) {
    var feed = $('#feed'), li = document.createElement('li');
    if (m.sys) { li.className = 'sys'; li.innerHTML = md(m.sys); }
    else if (m.evidence) {
      li.className = 'evid'; li.innerHTML = '<div class="lbl">' + esc(m.label || 'Evidence') + (m.note ? ' · added to your notes' : '') + '</div><pre tabindex="0">' + esc(m.evidence) + '</pre>';
      if (m.note) note(m.note);
    } else {
      var who = m.from === 'you' ? { name: 'You', initials: 'YOU', color: '#2a5bd7', role: '' } : S.cast[m.from];
      li.className = 'msg' + (m.from === 'you' ? ' you' : '');
      li.innerHTML = '<span class="av" style="--c:' + who.color + '" aria-hidden="true">' + esc(who.initials) + '</span><div class="body"><div class="who">' + esc(who.name) + '<small>' + fmt(st.t) + '</small></div><div class="txt">' + md(m.text) + '</div></div>';
    }
    feed.appendChild(li);
    li.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  }
  function note(n) {
    if (st.notes.indexOf(n) >= 0) return;
    st.notes.push(n);
    var ul = $('#notes'), li = document.createElement('li'); li.textContent = n; ul.appendChild(li);
    ul.hidden = false; $('#noteEmpty').hidden = true;
  }

  function go(nid) {
    if (nid === 'END') return debrief();
    if (st.t >= S.deadline && S.nodes[nid] && !S.nodes[nid].final) nid = S.late;
    var node = S.nodes[nid];
    st.visits[nid] = (st.visits[nid] || 0) + 1;
    if (node.enter) node.enter(st, api);
    tick();
    var msgs = typeof node.msgs === 'function' ? node.msgs(st, api) : (node.msgs || []);
    msgs = msgs.filter(Boolean);
    $('#choices').innerHTML = '';
    busy = true;
    var i = 0;
    (function next() {
      if (i >= msgs.length) { $('#typing').textContent = ''; busy = false; return choices(nid, node); }
      var m = msgs[i++];
      var who = m.from && m.from !== 'you' ? S.cast[m.from].name : null;
      $('#typing').textContent = who ? who + ' is typing…' : '';
      var wait = fast ? 0 : Math.min(1400, 350 + (m.text || m.sys || '').length * 9);
      setTimeout(function () { addMsg(m); next(); }, wait);
    })();
  }

  function choices(nid, node) {
    var box = $('#choices');
    var list = (node.choices || []).filter(function (c) { return !c.show || c.show(st); });
    // Focus the prompt, not the first option, so no answer looks pre-selected.
    var q = document.createElement('div'); q.className = 'q'; q.tabIndex = -1; q.textContent = node.ask || 'Your move.'; box.appendChild(q);
    setTimeout(function () { q.focus({ preventScroll: true }); }, 0);
    list.forEach(function (c, k) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'choice' + (c.does ? ' act' : '');
      b.innerHTML = '<span class="lead">' + md(c.does || c.say) + '</span>' + (c.cost ? '<span class="cost">' + c.cost + ' min</span>' : '');
      b.onclick = function () { if (!busy) pick(nid, c); };
      box.appendChild(b);
    });
  }

  function pick(nid, c) {
    $('#choices').innerHTML = '';
    st.path.push({ at: st.t, node: nid, text: c.say || c.does, tag: c.tag || '' });
    if (c.say) addMsg({ from: 'you', text: c.say });
    else if (!c.quiet) addMsg({ sys: 'You ' + c.does.charAt(0).toLowerCase() + c.does.slice(1).replace(/\s*\(.*\)$/, '') + '.' });
    st.t += c.cost || 0;
    if (c.effect) c.effect(st, api);
    var nx = typeof c.next === 'function' ? c.next(st) : c.next;
    go(nx);
  }

  /* ---------- debrief ---------- */
  function debrief() {
    var d = S.debrief(st, api), c = S.cast;
    var store = 'judgment-sim:' + S.id + ':reflect';
    var saved = {}; try { saved = JSON.parse(localStorage.getItem(store) || '{}'); } catch (e) {}
    var html = '<div class="panel debrief"><div class="eyebrow" style="font:800 .72rem var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--accent)">Debrief · ' + esc(S.title) + '</div>' +
      '<div class="outcome" style="--c:' + d.outcome.color + '"><h2>' + esc(d.outcome.title) + '</h2><p>' + md(d.outcome.text) + '</p></div>' +
      '<h3>How people see you now</h3><p class="small muted">Hidden while you played, as it would be at work.</p><div class="trust">' +
      Object.keys(S.trust).map(function (k) {
        var v = st.trust[k], dlt = v - S.trust[k];
        return '<div class="row"><span><b>' + esc(c[k].name) + '</b> <span class="muted small">' + esc(c[k].role) + '</span></span><div class="bar" role="img" aria-label="Trust ' + v + ' of 100"><i style="width:' + v + '%;background:' + c[k].color + '"></i></div><span class="delta ' + (dlt > 0 ? 'up' : dlt < 0 ? 'down' : 'flat') + '">' + (dlt > 0 ? '+' : '') + dlt + '</span></div>';
      }).join('') + '</div>' +
      '<h3>How you handled it</h3><p class="small muted">Behaviour markers, adapted from how airline and surgical teams are debriefed. Each is 0–3. They rate what you did, not how it turned out.</p><div class="markers">' +
      d.markers.map(function (m) {
        return '<div class="marker"><div class="top"><span>' + esc(m.name) + '</span><span class="dots" role="img" aria-label="' + m.score + ' of 3">' + [1, 2, 3].map(function (n) { return '<i class="' + (n <= m.score ? 'on' : '') + '"></i>'; }).join('') + '</span></div><p>' + md(m.note) + '</p></div>';
      }).join('') + '</div>' +
      '<h3>Your path</h3><ol class="path">' + st.path.map(function (p) { return '<li><time>' + fmt(p.at) + '</time>' + md(p.text) + '</li>'; }).join('') + '</ol>' +
      '<h3>What an experienced engineer did</h3><p class="small muted">At each turning point: your move, theirs, and why. Green where you matched.</p>' +
      d.experts.map(function (x) {
        return '<div class="expert ' + (x.match ? 'match' : 'miss') + '"><h4>' + esc(x.moment) + '</h4><dl><dt>You</dt><dd>' + md(x.you) + '</dd><dt>Expert</dt><dd>' + md(x.expert) + '</dd><dt>Why</dt><dd>' + md(x.why) + '</dd></dl></div>';
      }).join('') +
      '<h3>Reflect (no AI, a few minutes)</h3><div class="reflect">' +
      S.reflect.map(function (q, k) { return '<label for="r' + k + '">' + esc(q) + '</label><textarea id="r' + k + '" data-k="' + k + '">' + esc(saved[k] || '') + '</textarea>'; }).join('') +
      '<p class="small muted">Saved in this browser only. Nothing is sent anywhere.</p></div>' +
      '<div class="actions"><button class="btn" type="button" id="again">Play again</button><button class="btn ghost" type="button" id="dl">Download my debrief (.md)</button><a class="btn ghost" href="./">All scenarios</a></div></div>';
    $('#app').innerHTML = html;
    window.scrollTo(0, 0);
    document.querySelectorAll('.reflect textarea').forEach(function (t) {
      t.addEventListener('input', function () { saved[t.dataset.k] = t.value; try { localStorage.setItem(store, JSON.stringify(saved)); } catch (e) {} });
    });
    $('#again').onclick = brief;
    $('#dl').onclick = function () {
      var lines = ['# Debrief: ' + S.title, '', '**Outcome:** ' + d.outcome.title, '', d.outcome.text, '', '## Trust'];
      Object.keys(S.trust).forEach(function (k) { lines.push('- ' + c[k].name + ': ' + st.trust[k] + ' (' + (st.trust[k] - S.trust[k] >= 0 ? '+' : '') + (st.trust[k] - S.trust[k]) + ')'); });
      lines.push('', '## Behaviour markers (0–3)'); d.markers.forEach(function (m) { lines.push('- ' + m.name + ': ' + m.score + '. ' + m.note.replace(/\*/g, '')); });
      lines.push('', '## Path'); st.path.forEach(function (p) { lines.push('- ' + fmt(p.at) + ' ' + p.text.replace(/\*/g, '')); });
      lines.push('', '## Reflection'); S.reflect.forEach(function (q, k) { lines.push('', '**' + q + '**', '', saved[k] || '_(blank)_'); });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([lines.join('\n') + '\n'], { type: 'text/markdown' }));
      a.download = S.id + '-debrief.md'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    };
    $('.debrief h2').setAttribute('tabindex', '-1'); $('.debrief h2').focus();
  }

  brief();
})();
