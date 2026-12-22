// Run with Node on a built edition. No network or browser needed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'dist/index.html','utf8'), nodes=new Map();
function element(){return {dataset:{},style:{},classList:{add(){},remove(){}},value:'',checked:false,focus(){},setAttribute(){},replaceChildren(){},append(){},querySelector:node,querySelectorAll:()=>[],getBoundingClientRect(){return {width:1140,height:710}}}}
function node(k){if(!nodes.has(k))nodes.set(k,element());return nodes.get(k)}
for(const k of ['records','graphics','dnaCredit','privateLine']){
 const part=html.split('id="'+k+'">')[1];if(part)node('#'+k).textContent=part.split('</script>')[0];else nodes.set('#'+k,null)
}
const script=html.split('<script>').at(-1).split('\ninit();')[0];
let download;
const ctx={assert,console,URLSearchParams,Blob,crypto:require('node:crypto').webcrypto,
 URL:{createObjectURL(b){download=b;return 'blob:local'},revokeObjectURL(){}},setTimeout(){},document:{querySelector:node,querySelectorAll:()=>[],createElement:()=>({...element(),click(){}}),documentElement:{}},innerWidth:1230,innerHeight:850,Image:class{}};
vm.runInNewContext(script+String.raw`
indexPeople();
assert.equal(worldIndex.countries.length,19);
const all=worldIndex.countries;
assert.equal(worldIndex.records.length,36);
assert.equal(all.filter(c=>c.register).length,8);
assert.equal(all.filter(c=>c.register?.kind==='count').length,3);
assert.equal(geoResult(geoRow('TN')),'6 / 1,301');
assert.equal(geoResult(geoRow('SA')),'1 / 1,413');
assert.equal(geoResult(geoRow('FR')),'1 / 3,320,918');
assert.equal(geoRate(geoRow('FR').register),'0.00003%');
assert.equal(geoRate(geoRow('TN').register),'0.46%');
assert.equal(geoRow('EE').register.kind,'listed');
for(const c of all){
 assert(!('historic' in c || 'estimate' in c || 'inSurvey' in c));
 const r=c.register;
 if(r){
  assert(r.url.startsWith('https://')&&r.period&&r.source&&r.en&&r.ar&&r.descriptionAr&&r.description);
  assert(r.kind==='count'?r.hits>0&&r.hits<=r.size:r.hits==null&&r.size==null);
 }
}
assert.equal(new Set(all.flatMap(x=>x.members)).size,base.notables.length);
assert.equal(geoPeople(geoRow('CA')).unindexed,2);
assert.equal(geoPeople(geoRow('DE')).items.filter(p=>p.label==='Walid Maalej').length,1);
for(const r of worldIndex.records){
 assert(/^https:\/\//.test(r.url)&&r.title&&r.titleAr&&geoRow(r.country));
 assert(!r.profile||get(r.profile)&&!get(r.profile).privateProfile);
}
for(lang of ['en','ar']){
 $('#geoFind').value='';$('#geoHigh').checked=false;geoActive='TN';geoZoom='world';view='Places';geoView();
 assert(archiveHome.toString().includes('view|Places'));
 assert(browseTabs().includes('view|Places'));
 assert(main.innerHTML.includes('geoPreview'));assert($('#geoMap').innerHTML.includes('<path'));assert($('#geoPreview').innerHTML.includes('6 / 1,301'));
 assert.equal(geoList().length,19);
 $('#geoHigh').checked=true;$('#geoHigh').onchange();
 assert.equal(geoList().map(x=>x.c.code).sort().join(','),'CA,CH,EE,FR,GB,SA,TN,US');
 for(const {c} of geoList())assert($('#geoTable').innerHTML.includes(esc(c.register.url)));
 $('#geoHigh').checked=false;
 for(const k of ['name','indexed','unindexed','records','scope','public'])run('geoSort',k);
 $('#geoFind').value='ألمانيا';$('#geoFind').oninput();assert.equal(geoList()[0].c.code,'DE');
 $('#geoFind').value='Burnaby';$('#geoFind').oninput();assert.equal(geoList()[0].c.code,'CA');
 $('#geoFind').value='';$('#geoFind').oninput();
 for(const c of all){
  const v=geoPeople(c);assert.equal(v.linked+v.unindexed,v.n);
  run('geoCountry',c.code);assert(veil.innerHTML.includes(geoLabel(c)));assert(!veil.innerHTML.includes('undefined'));
  assert(veil.innerHTML.includes(geoScope(c)));
  if(c.register)assert(veil.innerHTML.includes(esc(c.register.url))&&veil.innerHTML.includes(geoResult(c)));
  assert(v.n||v.records.length||c.register);
  for(const r of v.records)assert(veil.innerHTML.includes(esc(r.url)));
  for(const x of v.items){if(x.profile)assert(get(x.profile)&&!get(x.profile).privateProfile)}
  hideModal()
 }
 run('geoZoom','near');assert($('#geoMap').innerHTML.includes('408 55'));
 geoOrder='public';geoDesc=true;geoDownload();
 assert(geoStats().includes('26'));
 openContribution();assert(veil.innerHTML.includes('CONTRIBUTING.md'));hideModal();
 run('proposal');assert($('#proposalSearch'));assert(veil.innerHTML.includes('proposalList'));hideModal()
}
lang='en';geoDownload();
console.log(all.map(c=>{let a=geoPeople(c);return [c.code,a.n,a.linked,a.unindexed,a.records.length].join('/')}).join(' '));
`,ctx);
download.text().then(s=>{assert.equal(s.split('\r\n').length,20);assert(s.includes('OECT')&&s.includes('"1301"')&&s.includes('Listed without count')&&!s.includes('undefined'));console.log('Verified English and Arabic country details, evidence, register measurements, filtering, CSV and contribution entry points.')});

