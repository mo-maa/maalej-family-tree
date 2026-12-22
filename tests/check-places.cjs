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
assert.equal(all.filter(c=>c.inSurvey).length,14);
assert.equal(all.reduce((n,c)=>n+(c.historic||0),0),8038);
assert.equal(geoRow('be').estimate,5);
assert.equal(geoRow('AU').estimate,null);
assert.equal(geoRow('TN').estimate,3400);
assert.equal(geoRow('TN').oneIn,3600);
assert.equal(geoRow('SA').historic,231);
assert.equal(geoRow('SA').estimate,null);
assert.equal(new Set(all.flatMap(x=>x.members)).size,base.notables.length);
assert.equal(geoPeople(geoRow('CA')).unindexed,2);
assert.equal(geoPeople(geoRow('DE')).items.filter(p=>p.label==='Walid Maalej').length,1);
for(const r of worldIndex.records){
 assert(/^https:\/\//.test(r.url)&&r.title&&r.titleAr&&geoRow(r.country));
 assert(!r.profile||get(r.profile)&&!get(r.profile).privateProfile);
}
for(lang of ['en','ar']){
 $('#geoFind').value='';$('#geoHigh').checked=false;geoActive='TN';geoSource='main';geoZoom='world';view='Places';geoView();
 assert(archiveHome.toString().includes('view|Places'));
 assert(browseTabs().includes('view|Places'));
 assert(main.innerHTML.includes('geoPreview'));assert($('#geoMap').innerHTML.includes('<path'));assert($('#geoPreview').innerHTML.includes('3,400'));
 assert.equal(geoList().length,19);
 $('#geoHigh').checked=true;$('#geoHigh').onchange();
 assert.equal(geoList().map(x=>x.c.code).sort().join(','),'CA,DE,FR,SA,TN,US');
 for(const r of geoList())assert(r.records>0);
 $('#geoHigh').checked=false;
 run('geoSource','forebears');
 assert($('#geoPreview').innerHTML.includes('7,166'));
 for(const k of ['name','indexed','unindexed','records','count','freq'])run('geoSort',k);
 $('#geoFind').value='ألمانيا';$('#geoFind').oninput();assert.equal(geoList()[0].c.code,'DE');
 $('#geoFind').value='Burnaby';$('#geoFind').oninput();assert.equal(geoList()[0].c.code,'CA');
 $('#geoFind').value='';$('#geoFind').oninput();
 for(const c of all){
  const v=geoPeople(c);assert.equal(v.linked+v.unindexed,v.n);
  run('geoCountry',c.code);assert(veil.innerHTML.includes(geoLabel(c)));assert(!veil.innerHTML.includes('undefined'));
  for(const r of v.records)assert(veil.innerHTML.includes(esc(r.url)));
  for(const x of v.items){if(x.profile)assert(get(x.profile)&&!get(x.profile).privateProfile)}
  hideModal()
 }
 run('geoZoom','near');assert($('#geoMap').innerHTML.includes('408 55'));
 geoDownload();
 assert(geoStats().includes('26'));
 openContribution();assert(veil.innerHTML.includes('CONTRIBUTING.md'));hideModal();
 run('proposal');assert($('#proposalSearch'));assert(veil.innerHTML.includes('proposalList'));hideModal()
}
console.log(all.map(c=>{let a=geoPeople(c);return [c.code,a.n,a.linked,a.unindexed,a.records.length].join('/')}).join(' '));
`,ctx);
download.text().then(s=>{assert.equal(s.split('\r\n').length,20);console.log('Verified English and Arabic country details, evidence, source switching, filtering, CSV and contribution entry points.')});

