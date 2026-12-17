#!/usr/bin/env node
/* Regenerates the claims section of docs/ot-practitioner-review.md from the OT scenario files.
   Everything up to and including the "Generated from the scenario files" line is kept as written.
   Usage: node tools/review-packet.js */
global.window = {}; const fs=require('fs'), path=require('path'); process.chdir(path.join(__dirname, '..'));
const ids=['finish-the-test','panel-says-closed','only-marta-knows','gauge-never-moves','cooling-at-3am','its-air-gapped','all-lights-green','twenty-amps','alarm-always-does-that','failover-test'];
const S={flags:{},visits:{hub:2},t:0,path:[]};
let out=[];
ids.forEach((id,i)=>{ eval(fs.readFileSync('scenarios/'+id+'.js','utf8')); const sc=window.JS_SCENARIOS[id];
  out.push(`\n## ${i+1}. ${sc.title}\n\n[Play it](https://clarkngo.github.io/judgment-sim/play.html?s=${id}) · ${sc.company}${sc.further?` · ScriptedOT: [${sc.further.label}](${sc.further.href})`:''}\n`);
  out.push('**Setting**\n'); (sc.setting||[]).concat(sc.brief||[]).forEach(p=>out.push('- [ ] '+p));
  out.push('\n**Evidence the player reads**\n');
  for (const [k,n] of Object.entries(sc.nodes)) { let m=n.msgs; if(typeof m==='function'){ try{m=m(JSON.parse(JSON.stringify(S)),{trust(){} })}catch(e){m=[]} }
    (m||[]).forEach(x=>{ if(x.evidence) out.push('- [ ] **'+(x.label||n.label)+'** ('+n.label+')\n\n  ```\n'+x.evidence.split('\n').map(l=>'  '+l).join('\n')+'\n  ```\n'+(x.note?'  Claim: '+x.note+'\n':'')); }); }
  out.push('**Rules the ending recommends**\n');
  const later=sc.nodes.later; const best=later&&later.choices.find(c=>c.tag==='rules'); if(best) out.push('- [ ] '+best.say+'\n');
  out.push('**Principles named in the debrief**\n'); (sc.objectives.items||[]).forEach(p=>out.push('- [ ] '+p)); out.push('');
});
const doc='docs/ot-practitioner-review.md', marker='Generated from the scenario files by `node tools/review-packet.js`; run it again after changing a scenario.\n';
const cur=fs.readFileSync(doc,'utf8'); const at=cur.indexOf(marker); if(at<0) throw new Error('marker missing in '+doc);
fs.writeFileSync(doc, cur.slice(0, at+marker.length)+out.join('\n')); console.log('wrote '+doc);
