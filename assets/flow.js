/* judgment-sim flowchart: draws a scenario's graph (scenarios/<id>.graph.js) as a
   left-to-right timeline in SVG. Scenes you keep returning to (a desk, an incident)
   become shaded phase panels; endings line up in one column. Scenes unlock as you reach
   them, and the runs you select are highlighted. No dependencies. Used by assets/engine.js. */
(function () {
  'use strict';
  var BW = 160, BH = 52, GX = 64, GY = 18, PAD = 24, DW = 10, PP = 12, PT = 30, PG = 40;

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
  // desk") are not drawn as lines. The rest form a DAG, put in columns by longest path
  // from the first scene, so a scene always sits right of everything that can lead to it.
  // All endings share one column. A scene that two or more loops return to is a phase:
  // it and the scenes on those loops get a shaded panel.
  function layout(G) {
    var ids = Object.keys(G.nodes), fwd = {}, rev = {}, back = {}, state = {}, layer = {}, indeg = {}, topo = [];
    ids.forEach(function (i) { fwd[i] = []; rev[i] = []; indeg[i] = 0; });
    G.edges.forEach(function (e) { if (e.to !== 'END' && fwd[e.from] && fwd[e.to] && fwd[e.from].indexOf(e.to) < 0) fwd[e.from].push(e.to); });
    (function dfs(u) {
      state[u] = 1;
      fwd[u].forEach(function (v) { if (state[v] === 1) back[u + '>' + v] = 1; else if (!state[v]) dfs(v); });
      state[u] = 2;
    })(G.first);
    ids.forEach(function (u) { fwd[u].forEach(function (v) { if (!back[u + '>' + v]) { indeg[v]++; rev[v].push(u); } }); });
    var q = ids.filter(function (i) { return !indeg[i]; });
    while (q.length) { var u = q.shift(); topo.push(u); fwd[u].forEach(function (v) { if (!back[u + '>' + v] && --indeg[v] === 0) q.push(v); }); }
    ids.forEach(function (i) { if (topo.indexOf(i) < 0) topo.push(i); });
    var isEnd = function (n) { return !!G.nodes[n].ending; }, E = 0;
    function place(min) {
      topo.forEach(function (n) { layer[n] = Math.max(min(n), rev[n].reduce(function (a, p) { return Math.max(a, layer[p] + 1); }, 0)); });
    }
    place(function () { return 0; });
    ids.forEach(function (n) { if (isEnd(n)) E = Math.max(E, layer[n]); });
    place(function (n) { return isEnd(n) ? E : 0; });

    // Phases: for each scene with 2+ loops back into it, the scenes on those loops.
    var phase = {}, phases = [];
    var hubs = {};
    Object.keys(back).forEach(function (k) { var h = k.split('>')[1], f = k.split('>')[0]; (hubs[h] = hubs[h] || []).push(f); });
    Object.keys(hubs).forEach(function (h) {
      if (phase[h] !== undefined) return;
      var mem = {}; mem[h] = 1;
      hubs[h].forEach(function (f) {
        var st = [f];
        while (st.length) { var n = st.pop(); if (mem[n] || layer[n] <= layer[h] || isEnd(n) || phase[n] !== undefined) continue; mem[n] = 1; rev[n].forEach(function (p) { st.push(p); }); }
      });
      var list = Object.keys(mem);
      if (list.length < 3) return;
      var pi = phases.length; phases.push({ hub: h, label: G.nodes[h].label, nodes: list });
      list.forEach(function (n) { phase[n] = pi; });
    });

    // Long edges get a waypoint in every column they cross, so they route between boxes.
    var nL = Math.max.apply(null, ids.map(function (i) { return layer[i]; })) + 1, layers = [], h = {}, preds = {}, routes = {};
    for (var li = 0; li < nL; li++) layers.push([]);
    ids.forEach(function (i) { layers[layer[i]].push(i); h[i] = BH; preds[i] = []; });
    G.edges.forEach(function (e) {
      var ek = e.from + '>' + e.to;
      if (e.to === 'END' || !h[e.from] || !h[e.to] || back[ek] || routes[ek]) return;
      var chain = [e.from], ph = phase[e.from] !== undefined && phase[e.from] === phase[e.to] ? phase[e.from] : undefined;
      for (var l = layer[e.from] + 1; l < layer[e.to]; l++) {
        var d = '~' + ek + '~' + l; h[d] = DW; preds[d] = [chain[chain.length - 1]]; layers[l].push(d); chain.push(d);
        if (ph !== undefined) phase[d] = ph;
      }
      preds[e.to].push(chain[chain.length - 1]); chain.push(e.to);
      routes[ek] = chain;
    });
    // Order each column by the average height of its parents, keep each phase together,
    // then pack it around them, with extra room around phase panels.
    var pos = {};
    layers.forEach(function (L, li) {
      var bc = {}, seq = L.slice();
      L.forEach(function (n) {
        var ys = preds[n].filter(function (p) { return pos[p]; }).map(function (p) { return pos[p].y; });
        bc[n] = ys.length ? ys.reduce(function (a, b) { return a + b; }, 0) / ys.length : 0;
      });
      L.sort(function (a, b) { return bc[a] - bc[b] || seq.indexOf(a) - seq.indexOf(b); });
      var out = [], done = {};
      L.forEach(function (n) {
        if (done[n]) return;
        if (phase[n] === undefined) { out.push(n); done[n] = 1; return; }
        L.forEach(function (m) { if (!done[m] && phase[m] === phase[n]) { out.push(m); done[m] = 1; } });
      });
      L.splice.apply(L, [0, L.length].concat(out));
      var gaps = L.map(function (n, k) {
        if (!k) return 0;
        var a = phase[L[k - 1]], b = phase[n];
        return a === b ? GY : GY + PG + (b !== undefined ? PT : 0);
      });
      var total = L.reduce(function (a, n, k) { return a + h[n] + gaps[k]; }, 0);
      var mid = L.reduce(function (a, n) { return a + bc[n]; }, 0) / L.length, y = mid - total / 2;
      L.forEach(function (n, k) { y += gaps[k]; pos[n] = { x: PAD + li * (BW + GX) + BW / 2, y: y + h[n] / 2 }; y += h[n]; });
    });
    // Phase panels: one padded block per column, joined across the gaps between columns.
    phases.forEach(function (ph, pi) {
      var cols = {};
      Object.keys(pos).forEach(function (n) {
        if (phase[n] !== pi) return;
        var c = Math.round((pos[n].x - PAD - BW / 2) / (BW + GX)), t = pos[n].y - h[n] / 2, b = pos[n].y + h[n] / 2;
        cols[c] = cols[c] ? { t: Math.min(cols[c].t, t), b: Math.max(cols[c].b, b) } : { t: t, b: b };
      });
      var keys = Object.keys(cols).map(Number).sort(function (a, b) { return a - b; });
      ph.rects = [];
      keys.forEach(function (c, k) {
        var x = PAD + c * (BW + GX) - PP, top = cols[c].t - PP - (k ? 0 : PT);
        ph.rects.push({ x: x, y: top, w: BW + PP * 2, h: cols[c].b + PP - top });
        var nx = keys[k + 1];
        if (nx === c + 1) {
          var t2 = Math.max(top, cols[nx].t - PP), b2 = Math.min(cols[c].b + PP, cols[nx].b + PP);
          if (b2 > t2) ph.rects.push({ x: x + BW + PP * 2 - 1, y: t2, w: GX - PP * 2 + 2, h: b2 - t2 });
        }
      });
      ph.labelAt = { x: PAD + keys[0] * (BW + GX), y: cols[keys[0]].t - PP - PT + 19 };
    });
    var minY = Infinity, maxY = -Infinity;
    Object.keys(pos).forEach(function (n) { minY = Math.min(minY, pos[n].y - h[n] / 2); maxY = Math.max(maxY, pos[n].y + h[n] / 2 + 16); });
    phases.forEach(function (ph) { ph.rects.forEach(function (r) { minY = Math.min(minY, r.y); maxY = Math.max(maxY, r.y + r.h); }); });
    var dy = PAD - minY;
    Object.keys(pos).forEach(function (n) { pos[n].y += dy; });
    phases.forEach(function (ph) { ph.rects.forEach(function (r) { r.y += dy; }); ph.labelAt.y += dy; });
    return { pos: pos, back: back, routes: routes, phase: phase, phases: phases, W: PAD * 2 + nL * BW + (nL - 1) * GX, H: maxY - minY + PAD * 2 };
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
    var out = [], edges = [];
    // Phase panels underneath everything, then edges, then boxes.
    L.phases.forEach(function (ph) {
      var known = ph.nodes.some(function (n) { return seen.nodes[n]; }), act = ph.nodes.some(function (n) { return on.nodes[n]; });
      out.push('<path class="fc-phase' + (act ? ' on' : '') + '" d="' + ph.rects.map(function (r) { return 'M' + r.x + ' ' + r.y + 'h' + r.w + 'v' + r.h + 'h' + -r.w + 'z'; }).join('') + '"/>');
      out.push('<text class="fc-phlbl" x="' + ph.labelAt.x + '" y="' + ph.labelAt.y + '">' + esc((known ? G.nodes[ph.hub].label : '?').toUpperCase()) + '</text>');
    });
    Object.keys(L.routes).forEach(function (ek) {
      var ids = L.routes[ek], pts = ids.map(function (id) { return P[id]; }), cnt = on.edges[ek] || 0;
      var cls = 'fc-edge' + (cnt ? ' on' : seen.edges[ek] ? ' seen' : ' locked');
      var d = 'M' + (pts[0].x + BW / 2) + ' ' + pts[0].y;
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i], x1 = a.x + BW / 2, x2 = b.x - BW / 2, dx = (x2 - x1) / 2;
        d += ' C' + (x1 + dx) + ' ' + a.y + ' ' + (x2 - dx) + ' ' + b.y + ' ' + x2 + ' ' + b.y;
        if (i < pts.length - 1) d += ' L' + (b.x + BW / 2) + ' ' + b.y;
      }
      edges.push({ on: !!cnt, s: '<path class="' + cls + '" stroke-width="' + (cnt ? Math.min(6, 2 + (cnt - 1) * 0.8) : 1.2) + '" d="' + d + '"/>' });
    });
    // Highlighted edges last among edges, so they sit on top of the faint ones.
    edges.sort(function (a, b) { return a.on - b.on; }).forEach(function (e) { out.push(e.s); });
    Object.keys(G.nodes).forEach(function (n) {
      var p = P[n], g = G.nodes[n], end = g.ending && G.endings[g.ending];
      var isSeen = !!seen.nodes[n], isOn = !!on.nodes[n], x = p.x - BW / 2, y = p.y - BH / 2;
      var cls = 'fc-node' + (isOn ? ' on' : isSeen ? ' seen' : ' locked') + (end ? ' end' : '') + (n === G.first ? ' first' : '');
      out.push('<g class="' + cls + '" data-n="' + esc(n) + '">');
      out.push('<rect x="' + x + '" y="' + y + '" width="' + BW + '" height="' + BH + '" rx="6"/>');
      if (end && isSeen) out.push('<rect class="fc-stripe" x="' + x + '" y="' + y + '" width="7" height="' + BH + '" rx="3" style="fill:' + end.color + '"/>');
      var cx = p.x + (end && isSeen ? 3 : 0);
      if (end) out.push('<text class="fc-cap" x="' + cx + '" y="' + (y + 13) + '" text-anchor="middle"' + (isSeen ? ' style="fill:' + end.color + '"' : '') + '>ENDING</text>');
      else if (n === G.first) out.push('<text class="fc-cap" x="' + cx + '" y="' + (y + 13) + '" text-anchor="middle">START</text>');
      var lines = isSeen ? wrap(end ? end.title : g.label, 23) : ['?'];
      var top = y + BH / 2 + (end || n === G.first ? 7 : 4) - (lines.length - 1) * 7;
      lines.forEach(function (t, i) { out.push('<text class="fc-lbl" x="' + cx + '" y="' + (top + i * 14) + '" text-anchor="middle">' + esc(t) + '</text>'); });
      if (isOn && (single ? on.order[n] : on.nodes[n] > 1)) {
        var badge = single ? String(on.order[n]) : '×' + on.nodes[n];
        out.push('<circle class="fc-badge" cx="' + (x + 2) + '" cy="' + (y + 2) + '" r="11"/><text class="fc-badget" x="' + (x + 2) + '" y="' + (y + 6) + '" text-anchor="middle">' + badge + '</text>');
      }
      // Returns to an earlier scene: inside a phase, a ↩ beside the box (the panel says
      // where); elsewhere, a tag under the box naming the scene.
      if (isSeen) {
        var backs = [];
        G.edges.forEach(function (e) {
          if (e.from !== n || e.to === 'END' || !P[e.to] || !L.back[n + '>' + e.to]) return;
          var ek = n + '>' + e.to; if (!seen.edges[ek]) return;
          backs.push({ to: e.to, label: G.nodes[e.to].label, on: !!on.edges[ek] });
        });
        var inPh = backs.filter(function (b) { return L.phase[n] !== undefined && L.phases[L.phase[n]].hub === b.to; });
        var other = backs.filter(function (b) { return inPh.indexOf(b) < 0; });
        if (inPh.length) out.push('<text class="fc-back' + (inPh.some(function (b) { return b.on; }) ? ' on' : '') + '" x="' + (x + BW + 5) + '" y="' + (p.y + 4) + '">↩</text>');
        if (other.length) {
          var t = other.map(function (b) { return b.label; }).join(', ');
          out.push('<text class="fc-back' + (other.some(function (b) { return b.on; }) ? ' on' : '') + '" x="' + p.x + '" y="' + (y + BH + 13) + '" text-anchor="middle">↩ ' + esc(t.length > 26 ? t.slice(0, 25) + '…' : t) + '</text>');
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
