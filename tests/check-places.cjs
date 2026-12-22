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
 $('#geoFind').value='';$('#geoLinked').checked=false;$('#geoHigh').checked=false;geoActive='TN';geoZoom='world';view='Places';geoView();
 assert(!archiveHome.toString().includes('view|Places'));
 assert(!popup.toString().includes('view|Places'));
 assert(!browseTabs().includes('view|Places'));
 assert(main.innerHTML.includes('geoPreview')&&main.innerHTML.includes('geoHistory'));
 assert(main.innerHTML.includes('data-go="medina"')&&main.innerHTML.includes(tr('Kairouan','القيروان')));
 assert($('#geoMap').innerHTML.includes('<path')&&$('#geoMap').innerHTML.includes('geoChoose'));
 assert($('#geoPreview').innerHTML.includes(tr('Great Mosque Street','نهج الجامع الكبير')));
 assert($('#geoPreview').innerHTML.includes('geoStory|0'));
 assert(![main.innerHTML,$('#geoTable').innerHTML,$('#geoPreview').innerHTML].join('').includes(geoScope(geoRow('TN'))));
 assert(!$('#geoPreview').innerHTML.includes('6 / 1,301'));
 assert.equal(geoList().length,19);assert.equal(geoList()[0].c.code,'TN');
 $('#geoLinked').checked=true;$('#geoLinked').onchange();
 assert.equal(geoList().map(x=>x.c.code).sort().join(','),'AE,DE,EG,FR,SA,TN,US');
 $('#geoLinked').checked=false;
 $('#geoHigh').checked=true;$('#geoHigh').onchange();
 assert.equal(geoList().map(x=>x.c.code).sort().join(','),'CA,CH,EE,FR,GB,SA,TN,US');
 for(const {c} of geoList())assert($('#geoTable').innerHTML.includes(esc(c.register.url)));
 assert(!$('#geoMeaning').hidden&&$('#geoTable').innerHTML.includes('6 / 1,301'));
 $('#geoLinked').checked=true;$('#geoLinked').onchange();
 assert.equal(geoList().map(x=>x.c.code).sort().join(','),'FR,SA,TN,US');
 $('#geoLinked').checked=false;$('#geoHigh').checked=false;$('#geoHigh').onchange();
 assert($('#geoMeaning').hidden&&!$('#geoTable').innerHTML.includes(geoScope(geoRow('TN'))));
 for(const k of ['name','indexed','unindexed','records','scope','public'])run('geoSort',k);
 $('#geoFind').value='ألمانيا';$('#geoFind').oninput();assert.equal(geoList()[0].c.code,'DE');
 $('#geoFind').value='Burnaby';$('#geoFind').oninput();assert.equal(geoList()[0].c.code,'CA');
 $('#geoFind').value='';$('#geoFind').oninput();
 for(const c of all){
  const v=geoPeople(c);assert.equal(v.linked+v.unindexed,v.n);
  run('geoCountry',c.code);assert(veil.innerHTML.includes(geoLabel(c)));assert(!veil.innerHTML.includes('undefined'));
  assert(!$('#geoPreview').innerHTML.includes('undefined'));
  if(c.register){
   assert(veil.innerHTML.includes(geoScope(c))&&veil.innerHTML.includes(esc(c.register.url))&&veil.innerHTML.includes(geoResult(c)));
   assert(veil.innerHTML.includes('<details class="geoRegister">'));
   assert(!$('#geoPreview').innerHTML.includes(esc(c.register.url)))
  }
  if(c.sites.length)for(const i of c.sites){
   assert(places[i].translation&&veil.innerHTML.includes('geoStory|'+i));
  }
  assert(v.n||v.records.length||c.register);
  for(const r of v.records)assert(veil.innerHTML.includes(esc(r.url)));
  for(const x of v.items){if(x.profile)assert(get(x.profile)&&!get(x.profile).privateProfile)}
  hideModal()
 }
 run('geoZoom','near');assert($('#geoMap').innerHTML.includes('408 55'));
 $('#geoChoose').onchange({target:{value:'CA'}});
 assert.equal(geoActive,'CA');assert.equal(geoZoom,'world');assert($('#geoPreview').innerHTML.includes(geoLabel(geoRow('CA'))));
 geoOrder='public';geoDesc=true;geoDownload();
 assert(geoStats().includes('26'));
 openContribution();assert(veil.innerHTML.includes('CONTRIBUTING.md'));hideModal();
 run('proposal');assert($('#proposalSearch'));assert(veil.innerHTML.includes('proposalList'));hideModal()
}
lang='en';geoDownload();
console.log(all.map(c=>{let a=geoPeople(c);return [c.code,a.n,a.linked,a.unindexed,a.records.length].join('/')}).join(' '));
`,ctx);
download.text().then(s=>{assert.equal(s.split('\r\n').length,20);assert(s.includes('OECT')&&s.includes('"1301"')&&s.includes('Listed without count')&&!s.includes('undefined'));console.log('Verified English and Arabic country details, evidence, register measurements, filtering, CSV and contribution entry points.')});

