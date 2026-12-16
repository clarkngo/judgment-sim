// Walk several scenarios at once, one process per scenario, a few at a time.
//   node tools/walk-all.js                  every scenario
//   node tools/walk-all.js --changed        only scenarios changed since main (all of them if
//                                           the engine or the walker changed)
//   node tools/walk-all.js --graph          ...and regenerate each flowchart graph
//   node tools/walk-all.js a b c            just these ids
// Exits non-zero if any walk reports errors, unreached scenes, or a best score below 15.
const { spawn, execSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const root = path.join(__dirname, '..');
const args = process.argv.slice(2);
const graph = args.includes('--graph');
let ids = args.filter(a => !a.startsWith('--'));
const all = fs.readdirSync(path.join(root, 'scenarios')).filter(f => f.endsWith('.js') && !f.endsWith('.graph.js')).map(f => f.slice(0, -3));

if (args.includes('--changed')) {
  let files = [];
  try { files = execSync('git diff --name-only main...HEAD; git diff --name-only; git diff --name-only --cached', { cwd: root }).toString().split('\n').filter(Boolean); } catch (e) {}
  const core = files.some(f => f === 'assets/engine.js' || f.startsWith('tools/'));
  ids = core ? all : all.filter(id => files.includes('scenarios/' + id + '.js'));
}
if (!ids.length) ids = args.includes('--changed') ? [] : all;
if (!ids.length) { console.log('No scenarios changed.'); process.exit(0); }

// Big walks use several GB each; keep the number running at once modest.
const slots = Math.max(1, Math.min(ids.length, Math.floor(os.totalmem() / 2 ** 30 / 4), os.cpus().length - 1));
const queue = ids.slice(), results = [];
let running = 0, failed = false;
const t0 = Date.now();

function next() {
  if (!queue.length) { if (!running) done(); return; }
  const id = queue.shift(); running++;
  const started = Date.now();
  const p = spawn(process.execPath, ['--max-old-space-size=8192', path.join(__dirname, 'walk.js'), id].concat(graph ? ['--graph'] : []), { cwd: root });
  let out = '';
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
  p.on('close', code => {
    running--;
    let r = null; try { r = JSON.parse(out.split('\n').find(l => l.startsWith('{'))); } catch (e) {}
    const ok = code === 0 && r && r.errorCount === 0 && !r.unreached.length && r.best === 15 && r.worst === 0;
    if (!ok) failed = true;
    const secs = ((Date.now() - started) / 1000).toFixed(0);
    console.log((ok ? 'ok   ' : 'FAIL ') + id.padEnd(22) + (r ? (r.paths.toLocaleString() + ' paths, ' + r.nodesReached + '/' + r.nodesDefined + ' scenes, best ' + r.best + ', worst ' + r.worst + ', ' + r.errorCount + ' errors') : out.trim().slice(0, 200)) + '  (' + secs + ' s)');
    if (!ok && r && r.errors.length) console.log('     ' + r.errors.join('\n     '));
    next();
  });
}
function done() {
  console.log((failed ? 'Some walks failed.' : 'All ' + ids.length + ' walks clean.') + ' ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s with ' + slots + ' at a time.');
  process.exit(failed ? 1 : 0);
}
for (let i = 0; i < slots; i++) next();
