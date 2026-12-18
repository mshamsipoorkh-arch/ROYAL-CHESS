import{mkdir,readFile,writeFile}from'node:fs/promises';import{join}from'node:path';
const root=process.cwd(),m=JSON.parse(await readFile(join(root,'training/legend-training-profiles.json'),'utf8')),model={schema_version:1,method:'exact-position-supervised-move-frequency',source:'PGN Mentor player game archives',max_positions_per_profile:4000,profiles:{}};
for(const p of m.profiles){
 const file=join(root,'training/data/processed',p.id+'.jsonl'),rows=(await readFile(file,'utf8')).split(/\r?\n/).filter(Boolean).map(JSON.parse),positions={};
 for(const row of rows){const key=row.fen.split(' ').slice(0,4).join(' '),moves=positions[key]||(positions[key]={});moves[row.uci]=(moves[row.uci]||0)+1;}
 const ranked=Object.entries(positions).sort((a,b)=>Object.values(b[1]).reduce((s,n)=>s+n,0)-Object.values(a[1]).reduce((s,n)=>s+n,0)).slice(0,4000);
 const compact=Object.fromEntries(ranked.map(([fen,moves])=>[fen,Object.fromEntries(Object.entries(moves).sort((a,b)=>b[1]-a[1]).slice(0,3))]));
 const report=JSON.parse(await readFile(file.replace(/\.jsonl$/,'.manifest.json'),'utf8'));
 model.profiles[p.id]={positions:compact,training_positions:rows.length,unique_positions:Object.keys(positions).length,policy_positions:Object.keys(compact).length,source_games:report.matched_games};
 console.log(p.id+': '+rows.length+' positions; policy '+Object.keys(compact).length);
}
await mkdir(join(root,'training/models'),{recursive:true});await writeFile(join(root,'training/models/legend-policy.json'),JSON.stringify(model),'utf8');console.log('Nine-profile compact imitation policy generated.');
