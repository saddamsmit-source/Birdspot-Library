// B33-R1 vergelijkingsdiff: node cmpdiff.mjs <voor-root> <na-root>
import {pathToFileURL} from 'node:url';
const [a,b]=process.argv.slice(2);
const A=(await import(pathToFileURL(a+'/src/features/species/guideComparisons.js'))).GUIDE_COMPARISONS;
const B=(await import(pathToFileURL(b+'/src/features/species/guideComparisons.js'))).GUIDE_COMPARISONS;
const out={blokken_voor:A.length,blokken_na:B.length,labels_gelijk:JSON.stringify(A.map(x=>x.label))===JSON.stringify(B.map(x=>x.label)),wijzigingen:[]};
A.forEach((x0,i)=>{const x={birds:[],rows:[],...x0}, y={birds:[],rows:[],...B[i]};
  const sx=JSON.stringify({...x,rows:undefined,birds:undefined}), sy=JSON.stringify({...y,rows:undefined,birds:undefined});
  if(sx!==sy) out.wijzigingen.push({blok:x.label,veld:'overig'});
  if(x.birds.length!==y.birds.length||x.rows.length!==y.rows.length) out.wijzigingen.push({blok:x.label,veld:'structuur'});
  x.birds.forEach((bd,j)=>{for(const k of Object.keys({...bd,...y.birds[j]})) if(bd[k]!==y.birds[j][k]) out.wijzigingen.push({blok:x.label,veld:`birds[${j}].${k}`,soort:bd.id,voor:bd[k],na:y.birds[j][k]});});
  x.rows.forEach((r,j)=>{const s=y.rows[j]; if(r.label!==s.label) out.wijzigingen.push({blok:x.label,veld:`rows[${j}].label`});
    r.values.forEach((v,k)=>{if(v!==s.values[k]) out.wijzigingen.push({blok:x.label,veld:`rows[${j}] '${r.label}' kolom ${k} (${(x.birds[k]||{}).id})`,voor:v,na:s.values[k]});});});
});
console.log(JSON.stringify(out,null,1));
