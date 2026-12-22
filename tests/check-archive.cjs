// Run against the standalone build or the site. No browser or network is required.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict'),path=require('node:path');
const file=process.argv[2]||'dist/Maalej.html';
const html=fs.readFileSync(file,'utf8'),nodes=new Map();
const element=()=>({id:'',isConnected:true,dataset:{},style:{},value:'',innerHTML:'',setAttribute(){},contains(){return false},focus(){},scrollIntoView(){},querySelectorAll:()=>[],querySelector:()=>element()});
function node(k){if(!nodes.has(k))nodes.set(k,element());return nodes.get(k)}
for(const id of ['records','graphics','pageArchive']){
 const m=html.split('id="'+id+'"')[1].split('</script>')[0];
 const item=node('#'+id);item.id=id;item.textContent=m.slice(m.indexOf('>')+1);
 if(m.startsWith(' data-file'))item.dataset.file=m.match(/data-file="([^"]+)"/)[1]
}
const external=node('#pageArchive').dataset.file;
const body=external?fs.readFileSync(path.join(path.dirname(file),external),'utf8'):node('#pageArchive').textContent;
const list=JSON.parse(body),ids=new Set(list.map(r=>r.id));
assert.equal(ids.size,3882);assert.equal(list.length,ids.size);
assert.equal(list.filter(r=>r.review).length,12);assert.equal(list.filter(r=>r.feature).length,27);
assert.equal(list.filter(r=>r.id.match(/^(jd99|jd86|ahm|sae)-/)).length,1521);
for(const row of list){
 assert(row.source.startsWith('https://'));
 assert(!row.people&&!row.ids);
 if(row.limited)assert(!row.names&&!row.text&&!row.image)
}
let calls=0,error;
const test={archiveIds:[...ids],console:{log:console.log,error:e=>error=e},assert,URLSearchParams,Path2D:class{},Image:class{},
 setTimeout,clearTimeout,document:{activeElement:element(),querySelector:node,querySelectorAll:()=>[],addEventListener(){},fonts:{ready:{then(){}}}},
 location:{hash:'#records',protocol:'https:'},innerWidth:1366,innerHeight:800,
 history:{replaceState(a,b,url){test.location.hash=url},pushState(a,b,url){test.location.hash=url}},
 fetch:async f=>{calls++;assert.equal(f,external);return{ok:true,json:async()=>JSON.parse(body)}},
 wait:async()=>{for(let i=0;i<600;i++){if(error)throw error;if(node('#arcResults').innerHTML)return;await new Promise(r=>setTimeout(r,10))}throw Error('Archive timeout')},
 verify:()=>assert.equal(calls,external?1:0),noFetch:()=>assert.equal(calls,0)
};
const js=html.split('<script>').at(-1).split('\ninit();')[0];
vm.runInNewContext(js+String.raw`
(async()=>{
 let visit;
 globalThis.window={addEventListener:(evt,fn)=>{if(evt==='hashchange')visit=fn}};
 restorePortraits=()=>{};
 change=screen=>{view=screen;if(screen==='Medina')return medinaView();if(screen==='History')return historyView();if(screen==='Proof')return proofDesk.render();assert.equal(screen,'Records');recordLibrary()};
 init();
 assert($('#spot').innerHTML.includes('archive|query'));noFetch();
 const jump=async hash=>{location.hash=hash;visit();await wait()};
 const results=()=>$('#arcResults').innerHTML;
 const entries=()=>Array.from(results().matchAll(/data-entry="([^"]+)"/g),m=>m[1]);
 const click=async d=>{$('.archiveDesk').onclick({target:{closest:()=>({dataset:d})}});await wait()};
 for(const affix of ['','-ar']){
  location.hash='#medina'+affix;visit();assert.equal(view,'Medina');
  assert.equal(lang,affix?'ar':'en');
  assert(!main.innerHTML.includes('undefined'));
  for(const term of ['FPC D 150/3/2','FPC A 137/32/2','FPC A 137/77/3','هاجر','medinaRequest','medinaClue','1877','1932','1929','1937','archive|medina','proof|medina','page|9','page|34'])assert(main.innerHTML.includes(term),term);
  for(const [_,act,id] of main.innerHTML.matchAll(/data-go="(proofSource|person|media|recordPage|page)\|([^"]+)"/g)){
    if(act==='person')assert(get(id)&&!get(id).privateProfile);
    if(act==='media')assert(artifacts.some(a=>a.key===id));
    if(act==='recordPage')assert(base.evidence[id]);
    if(act==='page')assert(images.p[id]);
    if(act==='proofSource')assert(archiveIds.includes(id),id)
  }
  run('chapter','journeys');assert.equal(view,'History');
  assert(main.innerHTML.includes('data-go="medina"'));
  run('medina');assert.equal(view,'Medina');assert.equal(location.hash,'#medina'+affix);
  assert.equal(base.proof.length,6);
  for(const c of base.proof){
   location.hash='#proof'+affix+'?case='+c.key;visit();
   assert.equal(view,'Proof');assert.equal(lang,affix?'ar':'en');
   assert(main.innerHTML.includes(esc(tr(...c.conclusion))));
   assert(!main.innerHTML.includes('undefined'));
   for(const ref of c.sources){
    const action=ref.archive?'proofSource|'+ref.archive:'page|'+ref.page;
    assert(main.innerHTML.includes('data-go="'+action+'"'));
   }
  }
  assert(proofDesk.profileNote(get('root1')).includes('proof|ahmed'));
  assert(proofDesk.profileNote(get('b6')).includes('proof|ali'));
  assert(proofDesk.profileNote(get('b16')).includes(tr('unassessed','لم يُقيّم بعد')));
  assert(rootsSingle(get('b6')).includes('proof|ali'));
  assert(rootsComparison(get('root1'),get('founder')).includes('proof|ahmed'));
  run('proof','said');assert(location.hash.endsWith('?case=said'));
  run('proofSource','ibn-3718');await wait();
  assert.equal(entries()[0],'ibn-3718');
  assert(results().includes('proof|said'));
  await jump('#archive-search'+affix);
  assert.equal(lang,affix?'ar':'en');assert.equal(entries().length,10);
  assert(!results().includes('undefined'));assert(!results().includes('person|'));
  assert(results().includes('archiveEvidence|ibn-3718'));
  const old=openContribution;
  openContribution=kind=>{assert.equal(kind,'evidence');$('#ufCompose').elements={reference:{},details:{focus(){}}}};
  run('proofContribute','said');assert.equal($('#ufCompose').elements.reference.value,tr(...base.proof.find(c=>c.key==='said').question));
  run('archiveEvidence','ibn-3718');assert($('#ufCompose').elements.reference.value.includes('3718'));openContribution=old;
  await click({mode:'review'});assert($('#arcCount').textContent.includes('12'));
  await click({step:'1'});assert.equal(entries().length,2);assert(location.hash.includes('page=2'));
  await click({reset:''});assert($('#arcCount').textContent.includes('3,882'));
  for(const [topic,amount] of Object.entries({said:6,trade:6,sheikhs:5,medina:9,waqf:10})){
   run('archive',topic);await wait();assert.equal(entries().length,amount,topic);
   assert(!results().includes('person|'));assert(!results().includes('undefined'));
   assert(location.hash.includes('trail='+topic))
  }
  await jump('#archive-search'+affix+'?collection=ahm&q=Esfaxe');
  assert.equal(entries().length,5);assert(entries().includes('ahm-0156'));
  await jump('#archive-search'+affix+'?q=٣٤٩٩٨٤٤');assert.deepEqual(entries(),['ant-3499844']);
  for(const q of ['المعالج','Muʿālij','Maalej']){
   await jump('#archive-search'+affix+'?q='+q);
   assert.deepEqual(entries().slice(0,2),['ibn-3718','alm-103']);
  }
  await jump('#archive-search'+affix+'?q=absent_search_2fd');assert.equal(entries().length,0);
  const input=$('#docFinder');input.value='3499876';input.oninput();input.value='3495425';input.oninput();await wait();assert.deepEqual(entries(),['ant-3495425']);
  for(const year of [1598,1739,1878,1885,1929,1932,1935]){
   const story=stories.find(s=>s.year===year&&s.archiveTrail);
   const item=storyEntry(story);assert(!item.includes('undefined'));assert(item.includes('archive|'+story.archiveTrail));
   if(story.needsReview)assert(item.includes('auditLabel'));
   if(story.plate)assert(!story.people.length&&!item.includes('person|'))
  }
  historyView();for(const topic of ['said','trade','sheikhs','medina','waqf'])assert(main.innerHTML.includes('archive|'+topic))
 }
 verify();console.log('Verified the native archive, bilingual navigation, filters, evidence links and review flags.')
})()
`,test).catch(err=>{console.error(err);process.exitCode=1});

