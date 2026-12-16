/* judgment-sim sync: move saved runs and reflections between browsers with a code you copy and paste.
   Nothing is sent anywhere: the code is made and read in this page. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var PRE = 'judgment-sim:', MAX_RUNS = 200;
  var ID = /^[a-z0-9-]{1,60}$/, KEY = /^[A-Za-z0-9_-]{1,40}$/;

  /* ---------- read and write this browser's progress ---------- */
  function readLocal() {
    var data = { v: 1, runs: {}, reflect: {} };
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i), m = /^judgment-sim:([a-z0-9-]+):(runs|reflect)$/.exec(k || '');
        if (!m) continue;
        var val = JSON.parse(localStorage.getItem(k) || 'null');
        if (m[2] === 'runs') { var r = cleanRuns(val); if (r.length) data.runs[m[1]] = r; }
        else { var f = cleanReflect(val); if (Object.keys(f).length) data.reflect[m[1]] = f; }
      }
    } catch (e) {}
    return data;
  }
  function write(id, kind, val) { try { localStorage.setItem(PRE + id + ':' + kind, JSON.stringify(val)); return true; } catch (e) { return false; } }

  /* ---------- validation: a pasted code is untrusted, so keep only well-formed fields ---------- */
  function str(v, max) { return typeof v === 'string' && v.length <= max ? v : null; }
  function int(v, lo, hi) { return typeof v === 'number' && v === Math.floor(v) && v >= lo && v <= hi ? v : null; }
  function cleanRun(r) {
    if (!r || typeof r !== 'object') return null;
    var at = str(r.at, 40);
    if (!at || isNaN(Date.parse(at))) return null;
    var run = {
      n: 0, at: at,
      outcome: str(r.outcome, 40) !== null && (r.outcome === '' || KEY.test(r.outcome)) ? r.outcome : '',
      title: str(r.title, 200) || '',
      color: typeof r.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(r.color) ? r.color : '#5b6672',
      score: int(r.score, 0, 15) !== null ? r.score : 0,
      markers: [], trust: {}, steps: []
    };
    (Array.isArray(r.markers) ? r.markers.slice(0, 10) : []).forEach(function (m) {
      if (m && str(m.name, 120) !== null && int(m.score, 0, 3) !== null) run.markers.push({ name: m.name, score: m.score });
    });
    if (r.trust && typeof r.trust === 'object') Object.keys(r.trust).slice(0, 10).forEach(function (k) {
      if (KEY.test(k) && int(r.trust[k], 0, 100) !== null) run.trust[k] = r.trust[k];
    });
    (Array.isArray(r.steps) ? r.steps.slice(0, 300) : []).forEach(function (s) {
      if (s && typeof s.n === 'string' && KEY.test(s.n) && int(s.c, 0, 50) !== null)
        run.steps.push({ n: s.n, c: s.c, at: str(s.at, 20) || '', text: str(s.text, 3000) || '' });
    });
    return run;
  }
  function cleanRuns(list) {
    return (Array.isArray(list) ? list : []).map(cleanRun).filter(Boolean);
  }
  function cleanReflect(o) {
    var out = {};
    if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).slice(0, 20).forEach(function (k) {
      if (/^\d{1,2}$/.test(k) && typeof o[k] === 'string' && o[k].length <= 20000 && o[k].trim()) out[k] = o[k];
    });
    return out;
  }
  function cleanData(d) {
    var out = { v: 1, runs: {}, reflect: {} };
    if (!d || typeof d !== 'object' || d.v !== 1) return null;
    Object.keys(d.runs || {}).slice(0, 100).forEach(function (id) { if (ID.test(id)) { var r = cleanRuns(d.runs[id]); if (r.length) out.runs[id] = r; } });
    Object.keys(d.reflect || {}).slice(0, 100).forEach(function (id) { if (ID.test(id)) { var f = cleanReflect(d.reflect[id]); if (Object.keys(f).length) out.reflect[id] = f; } });
    return out;
  }

  /* ---------- the code: "jsim1." + compressed JSON in URL-safe base64 ("jsim0." when the browser can't compress) ---------- */
  function b64(bytes) {
    var s = '', CH = 0x8000;
    for (var i = 0; i < bytes.length; i += CH) s += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unb64(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function pipe(bytes, stream) { return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
  var canZip = typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';
  function encode(data) {
    var bytes = new TextEncoder().encode(JSON.stringify(data));
    if (!canZip) return Promise.resolve('jsim0.' + b64(bytes));
    return pipe(bytes, new CompressionStream('deflate-raw')).then(function (z) { return 'jsim1.' + b64(z); });
  }
  function decode(code) {
    code = code.replace(/\s+/g, '');
    var m = /^jsim([01])\.([A-Za-z0-9_-]+)$/.exec(code);
    if (!m) return Promise.reject(new Error('That doesn’t look like a judgment-sim code. It should start with “jsim1.”.'));
    var bytes;
    try { bytes = unb64(m[2]); } catch (e) { return Promise.reject(new Error('The code is damaged. Copy it again, all of it.')); }
    var p = m[1] === '0' ? Promise.resolve(bytes)
      : canZip ? pipe(bytes, new DecompressionStream('deflate-raw'))
      : Promise.reject(new Error('This browser can’t read compressed codes. Try a current version of Chrome, Edge, Firefox or Safari.'));
    return p.then(function (b) {
      var d = cleanData(JSON.parse(new TextDecoder().decode(b)));
      if (!d) throw new Error('The code is from a different version, or damaged.');
      return d;
    }).catch(function (e) { throw /judgment-sim|browser|version/.test(e.message) ? e : new Error('The code is damaged. Copy it again, all of it.'); });
  }

  /* ---------- merge: runs combine by when they happened; reflections fill blanks, never overwrite ---------- */
  function runKey(r) { return r.at + '|' + r.outcome + '|' + r.score; }
  function merge(incoming) {
    var local = readLocal(), added = 0, filled = 0, kept = 0, failed = false;
    Object.keys(incoming.runs).forEach(function (id) {
      var mine = local.runs[id] || [], seen = {};
      mine.forEach(function (r) { seen[runKey(r)] = true; });
      var all = mine.slice();
      incoming.runs[id].forEach(function (r) { if (!seen[runKey(r)]) { seen[runKey(r)] = true; all.push(r); added++; } });
      all.sort(function (a, b) { return Date.parse(a.at) - Date.parse(b.at); });
      if (all.length > MAX_RUNS) all = [all[0]].concat(all.slice(-(MAX_RUNS - 1))); // keep the first run and the latest
      all.forEach(function (r, i) { r.n = i + 1; });
      if (!write(id, 'runs', all)) failed = true;
    });
    Object.keys(incoming.reflect).forEach(function (id) {
      var mine = local.reflect[id] || {}, theirs = incoming.reflect[id], changed = false;
      Object.keys(theirs).forEach(function (k) {
        if (!mine[k]) { mine[k] = theirs[k]; filled++; changed = true; }
        else if (mine[k] !== theirs[k]) kept++;
      });
      if (changed && !write(id, 'reflect', mine)) failed = true;
    });
    return { added: added, filled: filled, kept: kept, failed: failed };
  }

  /* ---------- page ---------- */
  function count(d) {
    var runs = 0, scen = {}, answers = 0;
    Object.keys(d.runs).forEach(function (id) { runs += d.runs[id].length; scen[id] = 1; });
    Object.keys(d.reflect).forEach(function (id) { answers += Object.keys(d.reflect[id]).length; scen[id] = 1; });
    return { runs: runs, scenarios: Object.keys(scen).length, answers: answers };
  }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function describe(c) {
    return plural(c.runs, 'run', 'runs') + ' across ' + plural(c.scenarios, 'scenario', 'scenarios') + ', and ' + plural(c.answers, 'reflection answer', 'reflection answers');
  }

  function refresh() {
    var d = readLocal(), c = count(d), out = $('#code');
    $('#have').textContent = c.runs || c.answers ? 'This browser has ' + describe(c) + '.' : 'Nothing saved in this browser yet. Play a scenario first, or paste a code below.';
    $('#copy').disabled = !(c.runs || c.answers);
    if (!(c.runs || c.answers)) { out.value = ''; $('#size').textContent = ''; return; }
    encode(d).then(function (code) {
      out.value = code;
      $('#size').textContent = code.length > 50000 ? 'The code is long (' + Math.round(code.length / 1000) + ' thousand characters). A notes app or email handles it better than a chat message.' : '';
    });
  }

  $('#copy').addEventListener('click', function () {
    var out = $('#code'), msg = $('#copyMsg');
    function done(ok) { msg.textContent = ok ? 'Copied. Paste it on your other device.' : 'Select the code above and copy it.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(out.value).then(function () { done(true); }, function () { out.select(); done(false); });
    else { out.select(); try { done(document.execCommand('copy')); } catch (e) { done(false); } }
  });

  $('#import').addEventListener('click', function () {
    var msg = $('#importMsg'), code = $('#paste').value.trim();
    if (!code) { msg.textContent = 'Paste a code first.'; $('#paste').focus(); return; }
    msg.textContent = 'Reading the code…';
    decode(code).then(function (d) {
      var c = count(d), r = merge(d);
      if (r.failed) { msg.textContent = 'This browser wouldn’t save it. Private windows and full storage can block saving.'; return; }
      msg.textContent = 'Merged. The code had ' + describe(c) + '. ' +
        (r.added ? plural(r.added, 'new run', 'new runs') + ' added' : 'No new runs (you had them all)') +
        (r.filled ? ', ' + plural(r.filled, 'reflection answer', 'reflection answers') + ' filled in' : '') + '.' +
        (r.kept ? ' Where both devices had a different answer to the same reflection question, this device’s answer was kept (' + r.kept + ').' : '');
      $('#paste').value = '';
      refresh();
    }, function (e) { msg.textContent = e.message; });
  });

  refresh();
})();
