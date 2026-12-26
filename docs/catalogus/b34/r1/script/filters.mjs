import {pathToFileURL} from 'node:url';
const [a,b]=process.argv.slice(2);
const load=async r=>await import(pathToFileURL(r+'/src/data/species.js'));
const A=await load(a), B=await load(b);
const cats=[...new Set([...A.getCategories(),...B.getCategories()])];
const out={categorieen_voor:A.activeCategories(),categorieen_na:B.activeCategories(),per_categorie:{},sp046:{}};
for(const c of cats){const x=A.SPECIES.filter(s=>A.matchesSpeciesStatus(s,c)).map(s=>s.id).sort(), y=B.SPECIES.filter(s=>B.matchesSpeciesStatus(s,c)).map(s=>s.id).sort();
 out.per_categorie[c]={voor:x.length,na:y.length,gelijk:JSON.stringify(x)===JSON.stringify(y)};}
for(const [k,S] of [['voor',A],['na',B]]){const s=S.SPECIES.find(z=>z.id==='sp046');out.sp046[k]={category:s.category,statusExtra:s.statusExtra,statusAlso:s.statusAlso??null,months:s.months,breeding:s.breeding,frequency:s.frequency,status:s.status,statusLabel:s.statusLabel??null};}
out.alle_filteruitkomsten_gelijk=Object.values(out.per_categorie).every(v=>v.gelijk)&&JSON.stringify(out.categorieen_voor)===JSON.stringify(out.categorieen_na);
console.log(JSON.stringify(out,null,1));
