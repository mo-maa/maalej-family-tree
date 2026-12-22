// Run against the standalone build or the site. No browser or network is required.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict'),path=require('node:path');
const file=process.argv[2]||'dist/index.html';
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
// Pin the reviewed archive and the three linked research downloads to this release.
if(external){
 const digest=data=>require('node:crypto').createHash('sha256').update(data).digest('hex');
 const archiveHash=digest(body);
 assert.equal(archiveHash,'5adcf0d5f58a62d7fc8c374b536ce5e9d4ac9cf3cb68857359f1b525d5657808');
 assert.equal(external,'archive-'+archiveHash.slice(0,16)+'.json');
 const downloads={
  'Maalej-Medina-1932.pdf':'72bbd12dc62a338a5574e649718773b29b25ff4f1875ca4a8ed1e477565d04af',
  'Maalej-Medina-sources.csv':'4a390eb54a22d87ef9fa667ea13a93a61d70a7118237b102c50b4bfe9a894d16',
  'Medina-enquiry-ar.txt':'47c065a6d48d74a83f4d8fc248db7d2a35adc589169fb450bd8856059e1d802e'
 };
 for(const [name,expected] of Object.entries(downloads))
  assert.equal(digest(fs.readFileSync(path.join(path.dirname(file),name))),expected,name);
}
const list=JSON.parse(body),ids=new Set(list.map(r=>r.id));
assert.equal(ids.size,3897);assert.equal(list.length,ids.size);
assert.equal(list.filter(r=>r.review).length,12);assert.equal(list.filter(r=>r.feature).length,43);
assert.equal(list.filter(r=>r.id.match(/^(jd99|jd86|ahm|sae)-/)).length,1521);
for(const row of list){
 assert(row.source.startsWith('https://'));
 assert(!row.people&&!row.ids);
 if(row.limited)assert(!row.names&&!row.text&&!row.image)
}
let calls=0,error;
const byCollection={};
for(const row of list)(byCollection[row.collection]??=[]).push(row.id);
assert.equal(Object.keys(byCollection).length,17);
const newGroups={
 uq:['uq-221-2','uq-382-2','uq-384-2','uq-484-5','uq-485-3','uq-502-2','uq-602-2','uq-686-1','uq-686-8','uq-694-4'],
 jd89:['jd89-0046','jd89-0047']
};
for(const [key,expected] of Object.entries(newGroups))assert.deepEqual(byCollection[key],expected);
const test={byCollection,newGroups,sourceOf:id=>list.find(r=>r.id===id).source,archiveIds:[...ids],console:{log:console.log,error:e=>error=e},assert,URLSearchParams,Path2D:class{},Image:class{},
 setTimeout,clearTimeout,document:{activeElement:element(),querySelector:node,querySelectorAll:()=>[],addEventListener(){},fonts:{ready:{then(){}}}},
 location:{hash:'#records',protocol:'https:'},innerWidth:1024,innerHeight:664,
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
  location.hash='#records'+affix;visit();
  const checkAllRecords=()=>{
   assert.equal(filterDocs,'all');
   assert.equal(lang,affix?'ar':'en');
   const spot=$('#spot').innerHTML;
   assert(!spot.includes('medinaFinding')&&!spot.includes('<aside'));
   assert(!spot.includes('The search for Haj Mohamed ben Ahmed')&&!/البحث عن الحاج محمد بن أحمد (?:ال)?معالج/.test(spot));
   for(const part of ['archive|query','recordsFinding','sfaxPeriod','habous','collectionGuide'])assert(spot.includes(part),part);
   assert($('.evidenceList').innerHTML.includes('data-go="medina"'))
  };
  checkAllRecords();
  $('#docFinder').oninput({target:{value:'1598'}});
  assert(!$('#spot').innerHTML.includes('medinaFinding'));
  $('#docFinder').oninput({target:{value:''}});
  checkAllRecords();
  location.hash='#medina'+affix;visit();assert.equal(view,'Medina');
  for(const term of ['archive|passage','archive|residence','proofSource|uq-382-2','proofSource|uq-686-8','proofSource|jd89-0047','385','1932','1938'])assert(main.innerHTML.includes(term),term);
  assert.equal(lang,affix?'ar':'en');
  assert(!main.innerHTML.includes('undefined'));
  for(const term of ['FPC D 150/3/2','FPC A 137/32/2','FPC A 137/77/3','هاجر','medinaRequest','medinaClue','1877','1932','1929','1937','archive|medina','proof|medina','page|9','page|34'])assert(main.innerHTML.includes(term),term);
  for(const term of ['person|b10','person|b594','jd89-0047','uq-382-2','ant-3492808','uq-686-8','Djouadou','Maalej-Medina-1932.pdf','medinaVerdict',tr('Still unconfirmed','ما لم يثبت بعد')])assert(main.innerHTML.includes(term),term);
  for(const file of ['Maalej-Medina-1932.pdf','Maalej-Medina-sources.csv','Medina-enquiry-ar.txt']){
   assert(main.innerHTML.includes('href="./'+file+'"'),file)
  }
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
  await click({reset:''});assert($('#arcCount').textContent.includes('3,897'));
  for(const [topic,amount] of Object.entries({said:6,trade:6,sheikhs:5,medina:10,passage:12,residence:10,waqf:18})){
   run('archive',topic);await wait();assert.equal(entries().length,Math.min(10,amount),topic);
   if(['medina','residence','passage'].includes(topic)){
    const summary=$('#medinaSummary').innerHTML;
    assert(summary.includes(tr('Journey unconfirmed','الرحلة بانتظار التوثيق')));
    assert(summary.includes('medinaFinding')&&!summary.includes('<aside'));
    assert(summary.includes('data-go="medina"')&&summary.includes('proof|medina'));
   }else assert.equal($('#medinaSummary').innerHTML,'');
   if(amount>10){await click({step:'1'});assert.equal(entries().length,amount-10,topic)}
   assert(!results().includes('person|'));assert(!results().includes('undefined'));
   assert(location.hash.includes('trail='+topic))
  }
  for(const q of ['Foria','Floria','فوريا','فلوريا']){
   await jump('#archive-search'+affix+'?q='+q);
   assert(entries().includes('uq-382-2'));assert(entries().includes('chantre-1932'));
   assert(results().includes(tr('Context only','للسياق فقط')))
  }
  await jump('#archive-search'+affix+'?q=jd99-0574');
  assert(results().includes(tr('Different surname','لقب مختلف')));assert(!results().includes('person|'));
  // Check every page against the actual index, including both new collections.
  let seen=0;
  for(const [key,expected] of Object.entries(byCollection)){
   await jump('#archive-search'+affix+'?collection='+key);
   assert.equal($('#arcSource').value,key);
   const actual=[];
   for(let i=0;i<expected.length;i+=10){
    if(i)await click({step:'1'});
    actual.push(...entries());
    assert(!results().includes('undefined'),key);
   }
   assert.deepEqual(actual.sort(),Array.from(expected).sort(),key);
   seen+=actual.length;
  }
  assert.equal(seen,3897);
  for(const [key,expected] of Object.entries(newGroups)){
   const label=key==='uq'?tr('Umm al-Qura','أمّ القرى'):tr('North African residents','المقيمون من بلاد المغرب');
   for(const id of expected){
    await jump('#archive-search'+affix+'?collection='+key+'&q='+id);
    assert.deepEqual(entries(),[id],id);
    assert(results().includes(label),id);
    assert(results().includes('href="'+esc(sourceOf(id))+'"'),id);
   }
  }
  await jump('#archive-search'+affix+'?collection=ahm&q=Esfaxe');
  assert.equal(entries().length,5);assert(entries().includes('ahm-0156'));
  await jump('#archive-search'+affix+'?q=٣٤٩٩٨٤٤');assert.deepEqual(entries(),['ant-3499844']);
  for(const q of ['معالج','المعالج','Muʿālij','Maalej']){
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
  assert.equal(norm('معالج'),norm('المعالج'));
  assert.equal(norm('معالج'),norm('Maalej'));
  assert.notEqual(norm('معالج'),norm('معاليج'));
  assert.notEqual(norm('معالجة'),norm('معالج'));
  assert.equal(get('founder').ar,'إحمد معالج');
  assert.equal(get('b335').ar,'محمد نبيل محمد معالج');
  assert.equal(get('b7').ar,'عبد القادر معالج');
  assert(base.evidence.find(r=>r.key==='sfax1598').ar.includes('«مع أخي زوجته سعيد المعالج من صفاقس»'));
  historyView();for(const topic of ['said','trade','sheikhs','medina','waqf'])assert(main.innerHTML.includes('archive|'+topic))
 }
 verify();console.log('Verified all 3,897 rows in 17 collections in both languages, 12 uq/jd89 ID searches per language, Medina links, navigation and review flags.')
})()
`,test).catch(err=>{console.error(err);process.exitCode=1});

