// Usage:
//   node tools/walk.js <scenario-id>           check every path reaches the debrief
//   node tools/walk.js <scenario-id> --graph   ...and write scenarios/<id>.graph.js for the flowchart
//
// Exhaustive walk with memoisation: two runs that reach the same node with the same
// state (time, flags, visits, trust, first choice) have identical futures, so their
// paths are counted once. Every distinct reachable state is still visited and debriefed.
// Keys sort flags, visits and trust, so the order things happened in doesn't split a state:
// checking the dashboard then the trace is the same state as the trace then the dashboard.
// (Safe because scenarios read only s.path[0], never the order of flags or later steps.)
// The walk mirrors go()/pick() in assets/engine.js, including the out-of-time redirect.
const fs = require('fs'), path = require('path');
const id = process.argv[2] || 'demo-at-3';
const writeGraph = process.argv.includes('--graph');
const root = path.join(__dirname, '..');
global.window = {};
eval(fs.readFileSync(path.join(root, 'scenarios', id + '.js'), 'utf8'));
const S = window.JS_SCENARIOS[id];
if (!S) { console.error('No scenario ' + id); process.exit(1); }

const memo = new Map(), nodes = new Set(), edges = new Map(), endingNode = {}, outcomeMeta = {};
let errors = [], ends = 0, trustBad = 0, best = -1, worst = 99;
const clone = st => JSON.parse(JSON.stringify(st));
const mkApi = st => ({ trust: (k, d) => { st.trust[k] = Math.max(0, Math.min(100, st.trust[k] + d)); }, fmt: m => m });
const sorted = o => Object.keys(o).sort().map(k => k + ':' + JSON.stringify(o[k])).join(',');
const key = (nid, st) => nid + '|' + st.at + '|' + st.t + '|' + sorted(st.flags) + '|' + sorted(st.visits) + '|' + sorted(st.trust) + '|' + (st.path[0] ? st.path[0].text : '');
const redirect = (nid, st) => (nid !== 'END' && st.t >= S.deadline && S.nodes[nid] && !S.nodes[nid].final) ? S.late : nid;

function arrive(st, nid) {
  if (nid === 'END') {
    ends++;
    try {
      const d = S.debrief(st, mkApi(st));
      if (!d.outcome || !d.outcome.title) throw new Error('no outcome');
      if (d.markers.length !== 5 || d.experts.length !== 6) throw new Error('marker/expert count');
      d.markers.forEach(m => { if (!(m.score >= 0 && m.score <= 3) || !m.note) throw new Error('bad marker ' + m.name); });
      d.experts.forEach(x => { if (!x.you || !x.expert || !x.why) throw new Error('empty expert field ' + x.moment); });
      Object.keys(S.trust).forEach(k => { if (st.trust[k] < 0 || st.trust[k] > 100) trustBad++; });
      const sc = d.markers.reduce((a, m) => a + m.score, 0);
      best = Math.max(best, sc); worst = Math.min(worst, sc);
      if (!st.flags.outcome) throw new Error('flags.outcome not set');
      outcomeMeta[st.flags.outcome] = { title: d.outcome.title, color: d.outcome.color };
    } catch (e) { errors.push(e.message + ' flags=' + JSON.stringify(st.flags)); }
    return 1;
  }
  nid = redirect(nid, st);
  const k = key(nid, st); if (memo.has(k)) return memo.get(k);
  const node = S.nodes[nid];
  if (!node) { errors.push('missing node ' + nid); return 0; }
  if (!node.label) errors.push('node has no label: ' + nid);
  nodes.add(nid);
  let n = 0;
  try {
    st.from = st.at || null; st.at = nid;
    st.visits[nid] = (st.visits[nid] || 0) + 1;
    const before = st.flags.outcome;
    if (node.enter) node.enter(st, mkApi(st));
    if (st.flags.outcome && st.flags.outcome !== before) endingNode[st.flags.outcome] = nid;
    let msgs = (typeof node.msgs === 'function' ? node.msgs(st, mkApi(st)) : (node.msgs || []));
    let re = node.after && st.from && node.after[st.from];
    if (typeof re === 'function') re = re(st, mkApi(st));
    if (re) msgs = [].concat(re, msgs);
    msgs = msgs.filter(Boolean);
    if (node.after) Object.keys(node.after).forEach(k => { if (!S.nodes[k]) throw new Error('after: no scene ' + k + ' in ' + nid); });
    msgs.forEach(m => { if (m.from && m.from !== 'you' && !S.cast[m.from]) throw new Error('unknown speaker ' + m.from); });
    const list = (node.choices || []).filter(c => !c.show || c.show(st));
    if (!list.length) throw new Error('dead end at ' + nid);
    list.forEach(c => {
      const s2 = clone(st), a2 = mkApi(s2);
      s2.path.push({ text: c.say || c.does });
      s2.t += c.cost || 0;
      if (c.effect) c.effect(s2, a2);
      const nx = typeof c.next === 'function' ? c.next(s2) : c.next;
      const to = redirect(nx, s2), ek = nid + '>' + to;
      if (!edges.has(ek)) edges.set(ek, new Set());
      edges.get(ek).add(node.choices.indexOf(c));
      n += arrive(s2, nx);
    });
  } catch (e) { errors.push(e.message + ' at ' + nid); }
  memo.set(k, n); return n;
}

Object.keys(S.nodes).forEach(k => {
  const n = S.nodes[k];
  if (!n.call) return;
  if (!S.cast[n.call.from]) errors.push(k + '.call: unknown caller ' + n.call.from);
  if (!(n.choices || []).some(c => c.timeout)) errors.push(k + '.call: needs a choice with timeout: true');
});
if (S.case) {
  S.case.at.forEach(n => { if (!S.nodes[n]) errors.push('case.at: no scene ' + n); });
  S.case.pieces.forEach(p => { if (!p.label || (!p.flag && typeof p.has !== 'function')) errors.push('case piece needs a label and a flag or has()'); });
}
const trust = {}; Object.keys(S.trust).forEach(k => trust[k] = S.trust[k]);
const paths = arrive({ t: S.start, trust, flags: {}, path: [], notes: [], visits: {} }, S.first);
const unreached = Object.keys(S.nodes).filter(n => !nodes.has(n));
console.log(JSON.stringify({ id, paths, distinctStates: memo.size, distinctEndings: ends, nodesReached: nodes.size, nodesDefined: Object.keys(S.nodes).length, unreached, errorCount: errors.length, errors: errors.slice(0, 5), trustOutOfRange: trustBad, best, worst, outcomes: Object.keys(outcomeMeta) }));

if (writeGraph) {
  if (errors.length) { console.error('Not writing a graph: fix the errors first.'); process.exit(1); }
  const G = {
    first: S.first,
    nodes: {},
    edges: [...edges].map(([k, cs]) => { const [from, to] = k.split('>'); return { from, to, c: [...cs].sort() }; }),
    endings: {}
  };
  Object.keys(S.nodes).filter(n => nodes.has(n)).forEach(n => { G.nodes[n] = { label: S.nodes[n].label }; });
  Object.keys(outcomeMeta).forEach(o => {
    G.endings[o] = Object.assign({ node: endingNode[o] }, outcomeMeta[o]);
    if (endingNode[o]) G.nodes[endingNode[o]].ending = o;
  });
  const out = '/* Generated by `node tools/walk.js ' + id + ' --graph`. Do not edit; regenerate after changing the scenario. */\n' +
    "(window.JS_GRAPHS = window.JS_GRAPHS || {})['" + id + "'] = " + JSON.stringify(G) + ';\n';
  fs.writeFileSync(path.join(root, 'scenarios', id + '.graph.js'), out);
  console.log('wrote scenarios/' + id + '.graph.js: ' + Object.keys(G.nodes).length + ' scenes, ' + G.edges.length + ' edges, ' + Object.keys(G.endings).length + ' endings');
}
