/* judgment-sim flowchart: draws a scenario's graph (scenarios/<id>.graph.js) as layered
   SVG, unlocking scenes you have reached and highlighting the runs you select.
   No dependencies. Used by assets/engine.js. */
(function () {
  'use strict';
  var BW = 160, BH = 52, GX = 22, GY = 70, PAD = 24, DW = 14;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // Word-wrap to two lines of about 23 characters.
  function wrap(text, max) {
    var words = String(text).split(/\s+/), lines = [''];
    words.forEach(function (w) {
      var cur = lines[lines.length - 1];
      if ((cur + ' ' + w).trim().length <= max) lines[lines.length - 1] = (cur + ' ' + w).trim();
      else lines.push(w);
    });
    if (lines.length > 2) { lines = lines.slice(0, 2); lines[1] = lines[1].replace(/.?$/, '…'); }
    return lines;
  }

  // Story order: edges that loop back (found by depth-first search, e.g. "back to your
  // desk") are drawn as a tag, not a line. The rest form a DAG, layered by longest path
  // from the first scene, so a scene always sits below everything that can lead to it.
  function layout(G) {
    var ids = Object.keys(G.nodes), fwd = {}, back = {}, state = {}, layer = {}, indeg = {};
    ids.forEach(function (i) { fwd[i] = []; indeg[i] = 0; });
    G.edges.forEach(function (e) { if (e.to !== 'END' && fwd[e.from] && fwd[e.to]) fwd[e.from].push(e.to); });
    (function dfs(u) {
      state[u] = 1;
      fwd[u].forEach(function (v) { if (state[v] === 1) back[u + '>' + v] = 1; else if (!state[v]) dfs(v); });
      state[u] = 2;
    })(G.first);
    ids.forEach(function (u) { fwd[u].forEach(function (v) { if (!back[u + '>' + v]) indeg[v]++; }); });
    var q = ids.filter(function (i) { return !indeg[i]; });
    q.forEach(function (i) { layer[i] = 0; });
    while (q.length) {
      var u = q.shift();
      fwd[u].forEach(function (v) {
        if (back[u + '>' + v]) return;
        layer[v] = Math.max(layer[v] || 0, layer[u] + 1);
        if (--indeg[v] === 0) q.push(v);
      });
    }
    // Long edges get a waypoint in every layer they cross, so they route between boxes
    // instead of running behind them (the usual layered-graph technique).
    ids.forEach(function (i) { if (layer[i] === undefined) layer[i] = 0; });
    var nL = Math.max.apply(null, ids.map(function (i) { return layer[i]; })) + 1, layers = [], w = {}, preds = {}, routes = {};
    for (var li = 0; li < nL; li++) layers.push([]);
    ids.forEach(function (i) { layers[layer[i]].push(i); w[i] = BW; preds[i] = []; });
    G.edges.forEach(function (e) {
      var ek = e.from + '>' + e.to;
      if (e.to === 'END' || !w[e.from] || !w[e.to] || back[ek] || routes[ek]) return;
      var chain = [e.from];
      for (var l = layer[e.from] + 1; l < layer[e.to]; l++) {
        var d = '~' + ek + '~' + l; w[d] = DW; preds[d] = [chain[chain.length - 1]]; layers[l].push(d); chain.push(d);
      }
      preds[e.to].push(chain[chain.length - 1]); chain.push(e.to);
      routes[ek] = chain;
    });
    // Order each layer by the average position of its parents, then pack it around them.
    var pos = {};
    layers.forEach(function (L, li) {
      var bc = {}, seq = L.slice();
      L.forEach(function (n) {
        var xs = preds[n].filter(function (p) { return pos[p]; }).map(function (p) { return pos[p].x; });
        bc[n] = xs.length ? xs.reduce(function (a, b) { return a + b; }, 0) / xs.length : 0;
      });
      L.sort(function (a, b) { return bc[a] - bc[b] || seq.indexOf(a) - seq.indexOf(b); });
      var total = L.reduce(function (a, n) { return a + w[n]; }, 0) + (L.length - 1) * GX;
      var mid = L.reduce(function (a, n) { return a + bc[n]; }, 0) / L.length, x = mid - total / 2;
      L.forEach(function (n) { pos[n] = { x: x + w[n] / 2, y: PAD + li * (BH + GY) }; x += w[n] + GX; });
    });
    var minX = Infinity, maxX = -Infinity;
    Object.keys(pos).forEach(function (n) { minX = Math.min(minX, pos[n].x - w[n] / 2); maxX = Math.max(maxX, pos[n].x + w[n] / 2); });
    Object.keys(pos).forEach(function (n) { pos[n].x += PAD - minX; });
    return { pos: pos, back: back, routes: routes, W: maxX - minX + PAD * 2, H: PAD * 2 + nL * BH + (nL - 1) * GY };
  }

  // What a set of runs covers: scenes, edges (with counts) and first-visit order.
  function coverage(runs) {
    var nodes = {}, edges = {}, order = {}, k = 0;
    runs.forEach(function (r) {
      var seq = r.steps.map(function (s) { return s.n; });
      seq.forEach(function (n, i) {
        if (!(n in order)) order[n] = ++k;
        if (seq.indexOf(n) === i) nodes[n] = (nodes[n] || 0) + 1;
        if (i > 0) { var ek = seq[i - 1] + '>' + n; edges[ek] = (edges[ek] || 0) + 1; }
      });
    });
    return { nodes: nodes, edges: edges, order: order };
  }

  /* render(G, allRuns, shownRuns, single) -> svg markup.
     allRuns unlock scenes; shownRuns are highlighted. single: number the steps. */
  function render(G, allRuns, shown, single) {
    var L = layout(G), P = L.pos, seen = coverage(allRuns), on = coverage(shown);
    var out = [];
    // Forward edges first, so boxes draw over them.
    Object.keys(L.routes).forEach(function (ek) {
      var pts = L.routes[ek].map(function (id) { return P[id]; }), cnt = on.edges[ek] || 0;
      var cls = 'fc-edge' + (cnt ? ' on' : seen.edges[ek] ? ' seen' : ' locked');
      var d = 'M' + pts[0].x + ' ' + (pts[0].y + BH);
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i], y1 = a.y + BH, y2 = b.y, dy = (y2 - y1) / 2;
        d += ' C' + a.x + ' ' + (y1 + dy) + ' ' + b.x + ' ' + (y2 - dy) + ' ' + b.x + ' ' + y2;
        if (i < pts.length - 1) d += ' L' + b.x + ' ' + (b.y + BH);
      }
      out.push('<path class="' + cls + '" stroke-width="' + (cnt ? Math.min(6, 2 + (cnt - 1) * 0.8) : 1.2) + '" d="' + d + '"/>');
    });
    // Highlighted edges last among edges, so they sit on top of the faint ones.
    out.sort(function (a, b) { return (a.indexOf(' on"') > 0) - (b.indexOf(' on"') > 0); });
    Object.keys(G.nodes).forEach(function (n) {
      var p = P[n], g = G.nodes[n], end = g.ending && G.endings[g.ending];
      var isSeen = !!seen.nodes[n], isOn = !!on.nodes[n], x = p.x - BW / 2, y = p.y;
      var cls = 'fc-node' + (isOn ? ' on' : isSeen ? ' seen' : ' locked') + (end ? ' end' : '');
      var stroke = end && isSeen ? ' style="stroke:' + end.color + '"' : '';
      out.push('<g class="' + cls + '" data-n="' + esc(n) + '">');
      out.push('<rect x="' + x + '" y="' + y + '" width="' + BW + '" height="' + BH + '" rx="9"' + stroke + '/>');
      if (end) out.push('<text class="fc-cap" x="' + p.x + '" y="' + (y + 13) + '" text-anchor="middle"' + (isSeen ? ' style="fill:' + end.color + '"' : '') + '>ENDING</text>');
      var lines = isSeen ? wrap(end ? end.title : g.label, 23) : ['?'];
      var top = y + BH / 2 + (end ? 7 : 4) - (lines.length - 1) * 7;
      lines.forEach(function (t, i) { out.push('<text class="fc-lbl" x="' + p.x + '" y="' + (top + i * 14) + '" text-anchor="middle">' + esc(t) + '</text>'); });
      if (isOn && (single ? on.order[n] : on.nodes[n] > 1)) {
        var badge = single ? String(on.order[n]) : '×' + on.nodes[n];
        out.push('<circle class="fc-badge" cx="' + (x + 2) + '" cy="' + (y + 2) + '" r="11"/><text class="fc-badget" x="' + (x + 2) + '" y="' + (y + 6) + '" text-anchor="middle">' + badge + '</text>');
      }
      // Returns to an earlier scene, as a tag under the box.
      if (isSeen) {
        var backs = [];
        G.edges.forEach(function (e) {
          if (e.from !== n || e.to === 'END' || !P[e.to] || !L.back[n + '>' + e.to]) return;
          var ek = n + '>' + e.to; if (!seen.edges[ek]) return;
          backs.push({ label: G.nodes[e.to].label, on: !!on.edges[ek] });
        });
        if (backs.length) {
          var t = backs.map(function (b) { return b.label; }).join(', ');
          out.push('<text class="fc-back' + (backs.some(function (b) { return b.on; }) ? ' on' : '') + '" x="' + p.x + '" y="' + (y + BH + 15) + '" text-anchor="middle">↩ ' + esc(t.length > 26 ? t.slice(0, 25) + '…' : t) + '</text>');
        }
      }
      out.push('</g>');
    });
    return '<svg class="fc" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + L.W + ' ' + L.H + '" width="' + L.W + '" height="' + L.H + '" focusable="false" aria-hidden="true">' + out.join('') + '</svg>';
  }

  function stats(G, runs) {
    var c = coverage(runs), found = {};
    runs.forEach(function (r) { if (r.outcome) found[r.outcome] = (found[r.outcome] || 0) + 1; });
    return {
      scenes: Object.keys(G.nodes).filter(function (n) { return c.nodes[n]; }).length,
      scenesTotal: Object.keys(G.nodes).length,
      found: found,
      endingsTotal: Object.keys(G.endings).length,
      endingsFound: Object.keys(G.endings).filter(function (k) { return found[k]; }).length
    };
  }

  window.JSFlow = { render: render, stats: stats, coverage: coverage };
})();
