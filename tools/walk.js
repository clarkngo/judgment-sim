// Usage: node tools/walk.js <scenario-id>   (large scenarios: node --max-old-space-size=8192 tools/walk.js <id>)
// Exhaustive walk with memoisation: two runs that reach the same node with the same
// state (time, flags, visits, trust, first choice) have identical futures, so we count
// their paths once. Every distinct reachable state is still visited and debriefed.
const fs = require('fs'), path = require('path');
const id = process.argv[2] || 'demo-at-3';
const root = path.join(__dirname, '..');
global.window = {};
eval(fs.readFileSync(path.join(root, 'scenarios', id + '.js'), 'utf8'));
const S = window.JS_SCENARIOS[id];
const memo = new Map(); let errors = [], nodes = new Set(), ends = 0, trustBad = 0;
let best = -1, worst = 99, outcomes = {};
const clone = st => JSON.parse(JSON.stringify(st));
const mkApi = st => ({ trust: (k, d) => { st.trust[k] = Math.max(0, Math.min(100, st.trust[k] + d)); }, fmt: m => m });
const key = (nid, st) => nid + '|' + st.t + '|' + JSON.stringify(st.flags) + '|' + JSON.stringify(st.visits) + '|' + JSON.stringify(st.trust) + '|' + (st.path[0] ? st.path[0].text : '');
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
      best = Math.max(best, sc); worst = Math.min(worst, sc); outcomes[st.flags.outcome] = 1;
    } catch (e) { errors.push(e.message + ' flags=' + JSON.stringify(st.flags)); }
    return 1;
  }
  if (st.t >= S.deadline && S.nodes[nid] && !S.nodes[nid].final) nid = S.late;
  const k = key(nid, st); if (memo.has(k)) return memo.get(k);
  const node = S.nodes[nid];
  if (!node) { errors.push('missing node ' + nid); return 0; }
  nodes.add(nid);
  let n = 0;
  try {
    st.visits[nid] = (st.visits[nid] || 0) + 1;
    if (node.enter) node.enter(st, mkApi(st));
    const msgs = (typeof node.msgs === 'function' ? node.msgs(st, mkApi(st)) : (node.msgs || [])).filter(Boolean);
    msgs.forEach(m => { if (m.from && m.from !== 'you' && !S.cast[m.from]) throw new Error('unknown speaker ' + m.from); });
    const list = (node.choices || []).filter(c => !c.show || c.show(st));
    if (!list.length) throw new Error('dead end at ' + nid);
    list.forEach(c => {
      const s2 = clone(st), a2 = mkApi(s2);
      s2.path.push({ text: c.say || c.does });
      s2.t += c.cost || 0;
      if (c.effect) c.effect(s2, a2);
      n += arrive(s2, typeof c.next === 'function' ? c.next(s2) : c.next);
    });
  } catch (e) { errors.push(e.message + ' at ' + nid); }
  memo.set(k, n); return n;
}
const trust = {}; Object.keys(S.trust).forEach(k => trust[k] = S.trust[k]);
const paths = arrive({ t: S.start, trust, flags: {}, path: [], notes: [], visits: {} }, S.first);
const unreached = Object.keys(S.nodes).filter(n => !nodes.has(n));
console.log(JSON.stringify({ id, paths, distinctStates: memo.size, distinctEndings: ends, nodesReached: nodes.size, nodesDefined: Object.keys(S.nodes).length, unreached, errorCount: errors.length, errors: errors.slice(0, 5), trustOutOfRange: trustBad, best, worst, outcomes: Object.keys(outcomes) }));
