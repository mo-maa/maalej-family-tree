// The page index is independent of tree profiles and the curated family records.
const documentArchive=(()=>{
 const collections={
  ibn:['Ibn ʿAẓẓūm · Legal opinions','عظّوم · الأجوبة والفهارس'],
  sae:['Tunis · 1591–1600','تونس · 1591–1600'],
  acts:['1598 · Manuscript and print','1598 · المخطوط والمطبوع'],
  ahm:['Tunis · 1736–1740','تونس · 1736–1740'],
  alm:['Tunisian almanac · 1296 AH','النزهة الخيرية · 1296 هـ'],
  gaz:['Al-Ra’id al-Tunisi','الرائد التونسي'],
  ant:['Tunisian National Archives','الأرشيف الوطني التونسي'],
  jd99:['Jeddah · Pilgrimage and waqf','جدّة · الحجّ والأوقاف'],
  jd89:['Jeddah · North African residents','جدّة · المقيمون من بلاد المغرب'],
  uq:['Umm al-Qura · Saudi gazette','أمّ القرى · الجريدة الرسمية السعودية'],
  jd86:['Jeddah · Correspondence','جدّة · المراسلات'],
  ot:['Ottoman archive references','مراجع الأرشيف العثماني'],
  tr:['Turkish publications','منشورات تركية'],
  fr:['French archive guides','أدلّة الأرشيف الفرنسي'],
  book:['Grandchamp · Volume I','غرانشان · الجزء الأول'],
  deed:['Sfax · Deed survey','صفاقس · مسح الرسوم'],
  reference:['Other printed references','مراجع مطبوعة أخرى']
 };
 const levels={
  checked:['Passage checked','مقطع مدقّق'],ocr:['Machine reading','قراءة آلية'],
  htr:['Handwriting · machine reading','خطّ يدوي · قراءة آلية'],
  catalogue:['Catalogue only','وصف فهرسي فقط'],guide:['Archive guide','دليل أرشيفي'],
  abstract:['Published description','وصف منشور'],visual:['Visual survey','معاينة بصرية'],
  reference:['Reference','مرجع'],locator:['Reference only','إحالة فقط'],empty:['No text extracted','لم يُستخرج نصّ']
 };
 const modes={selected:['Selections','مختارات'],all:['All entries','كلّ المداخل'],review:['Needs review','للمراجعة'],checked:['Checked passages','مقاطع مدقّقة'],catalogue:['Catalogue only','الفهارس فقط']};
 const trails={
  said:['Saïd of Sfax','سعيد من صفاقس','ibn-3718 ibn-3719 ibn-3720 ibn-3844 GC1-1598-39 GC1-1598-40'],
  trade:['The Sfax charters','عقود الملاحة بصفاقس','ahm-0123 ahm-0124 ahm-0144 ahm-0156 ahm-0169 ahm-0170'],
  sheikhs:['Sheikhs of Sfax','مشايخ صفاقس','alm-103 ref-5 ant-3495425 ant-3495434 ant-3496374'],
  medina:['Medina · key records','المدينة · الوثائق الأساسية','ant-3496374 jd89-0047 uq-382-2 chantre-1932 jd99-0090 jd99-0574 uq-502-2 ant-3492808 uq-686-8 uq-602-2'],
  passage:['Passenger lists','قوائم الركّاب','uq-221-2 jd99-0055 ant-3499844 ant-3499876 jd99-0090 uq-382-2 chantre-1932 uq-384-2 anom-16h-96 jd99-0574 ant-3492554 ant-3499837'],
  residence:['Residents of Medina','المقيمون بالمدينة','jd89-0046 jd89-0047 jd99-0359 ant-3541995 uq-502-2 ant-3492808 uq-602-2 uq-686-1 uq-686-8 uq-694-4'],
  waqf:['Endowment registers','دفاتر الأوقاف','jd99-0380 ant-3541987 jd99-0403 jd99-0400 ant-3541995 ant-3545785 ant-3578550 ant-3570024 OT-173-010 jd99-0318 jd99-0325 jd99-0358 jd99-0359 jd89-0047 jd99-0398 uq-484-5 uq-485-3 uq-502-2']
 };
 // Interpretive notes are separate from the archive’s reviewed transcriptions.
 const medinaNotes={
  'jd99-0574':['A return passenger with a different surname','راكب آخر في قائمة العودة','The first entry on the Phrygie list of 26 April 1933 reads “Djouadou M’hamed ben Ahmed”. The surname differs. This list covers only 21 people given free passage home. It cannot tell us whether either Maalej returned.','يرد في أوّل قائمة باخرة «فريجيا» المؤرّخة في 26 أفريل 1933 اسم «Djouadou M’hamed ben Ahmed». يختلف اللقب عن معالج. وتقتصر القائمة على 21 شخصًا عادوا مجّانًا فلا نعرف منها إن كان أحد الرجلين قد عاد.'],
  'jd99-0398':['A receipt for two years of payments','وصل الصرّة عن سنتين','A Saudi receipt dated 13 March 1934 acknowledges 100,000 francs for 1932 and 1933. It records the transfer without naming individual beneficiaries.','يثبت وصل سعودي بتاريخ 13 مارس 1934 تسلّم مائة ألف فرنك عن سنتي 1932 و1933. لم يذكر الوصل أسماء المنتفعين.']
 };
 const medinaContext=new Set([trails.residence,trails.passage,trails.medina].flatMap(t=>t[2].split(' ')).concat(['jd99-0398','jd99-0325','jd99-0358','jd99-0403']));
 const groups=Object.values(trails).map(t=>t[2].split(' ')).flat();
 const names=['ibn-3718','alm-103','ant-3495425','ant-3495434','ant-3496374','ant-3557478','ref-5','ref-8','ref-9','ref-10','ibn-3844'];
 const variants=[
  ['maalej','maallej','maalij','maaledj','maalech','maaledge','mualij','moualej','mualaj','معالج','المعالج'],
  ['sfax','esfax','esfaxe','sfaks','safakus','صفاقس'],['medina','medine','المدينة','المدينه'],
  ['foria','floria','فوريا','فلوريا'],['hamdi','حمدي'],
  ['mecque','mecca','مكة'],['jeddah','djeddah','جدة'],['waqf','wakf','ouaqf','habous','وقف','اوقاف','احباس'],
  ['djouini','الجويني'],['said','سعيد'],['ahmed','ahmad','احمد'],['mohamed','mohammed','muhammad','محمد']
 ];
 const fold=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/\p{M}|[ـʿʾ’‘']/gu,'').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).replace(/ى/g,'ي').replace(/ı/g,'i').replace(/\s+/g,' ').trim();
 const queryTerms=q=>fold(q).split(' ').filter(Boolean).map(t=>variants.find(a=>a.includes(t))||[t]);
 const fits=(s,g)=>g.some(t=>s.includes(t));
 const labels=(a)=>tr(a[0],a[1]);
 let cache, pending, rows, found=[],timer,request=0;
 const batch=10;
 let mode='selected',collection='',trail='',page=0;
 const facts=()=>base.archiveFacts||{};
 const flag=()=>'<span class="auditLabel">'+tr('Needs review','للمراجعة')+'</span>';
 const btn=(key,en,ar)=>b('archive|'+key,icon('book',16)+esc(tr(en,ar)),'link archiveLink');
 function fromParams(params){
  const p=new URLSearchParams(params);
  collection=p.get('collection')||'';if(!Object.hasOwn(collections,collection))collection='';
  trail=p.get('trail')||'';if(!Object.hasOwn(trails,trail))trail='';
  mode=p.get('mode')||'';if(!Object.hasOwn(modes,mode))mode=findDoc||collection||trail?'all':'selected';
  page=Math.max(0,Math.min(facts().total||0,(parseInt(p.get('page'),10)||1)-1))
 }
 function url(){
  const p=new URLSearchParams();
  if(findDoc)p.set('q',findDoc);
  if(mode!=='selected')p.set('mode',mode);
  if(collection)p.set('collection',collection);
  if(trail)p.set('trail',trail);
  if(page)p.set('page',page+1);
  return '#archive-search'+tr('','-ar')+(p.toString()?'?'+p:'')
 }
 function remember(){
  if(view==='Records'&&filterDocs==='index'&&typeof history!=='undefined'&&location.protocol!=='file:')history.replaceState(null,'',url())
 }
 function open(key){
  const q=key==='query'?findDoc:'';
  fromParams('');
  mode=q?'all':key==='review'?'review':'selected';
  if(Object.hasOwn(trails,key)){trail=key;mode='all'}
  findDoc=q;
  if(typeof history!=='undefined'&&location.protocol!=='file:'){
   // Keep the preceding story or history page reachable with Back.
   if(view!=='Medina'&&view!=='Proof'&&(view!=='Records'||filterDocs!=='index')){
    const prev=view==='Timeline'?'stories':view==='History'?'history':filterDocs==='archives'?'archives':'records';
    const search=view==='Timeline'?eventQuery:q;
    history.replaceState(null,'','#'+prev+tr('','-ar')+(search?'?q='+encodeURIComponent(search):''))
   }
   history.pushState(null,'',url())
  }
  setRecords('index',findDoc)
 }
 async function load(){
  if(cache)return cache;
  if(!pending)pending=(async()=>{
   const source=$('#pageArchive');
   let records;
   if(source.dataset.file){
    const res=await fetch(source.dataset.file);
    if(!res.ok)throw Error('Archive unavailable');
    records=await res.json()
   }else records=JSON.parse(source.textContent);
   if(records.length!==facts().total)throw Error('Incomplete archive');
   return records
  })();
  try{cache=await pending;return cache}finally{pending=null}
 }
 async function prepare(){
  if(rows)return;
  const list=await load();if(rows)return;
  rows=list.map(r=>{
   const f=r.feature;
   const first=fold([r.id,r.reference,r.date,r.names,r.note,...(f?f.slice(1):[]),...(r.review||[]),...(medinaNotes[r.id]||[])].join(' '));
   const weight=names.includes(r.id)?names.indexOf(r.id):f?20+Math.max(0,groups.indexOf(r.id)):r.level==='checked'?100:r.level==='catalogue'?110:r.level==='htr'?140:125;
   return {r,first,weight}
  }).sort((a,b)=>a.weight-b.weight)
 }
 // Normalize the long machine readings only on the first full-text search.
 async function search(q,kind,group,path,ticket){
  await prepare();
  const terms=queryTerms(q),ids=path?trails[path][2].split(' '):null;
  const priority=[],extras=[];
  for(let i=0;i<rows.length;i++){
   if(ticket!==request)return [];
   let item=rows[i],r=item.r;
   if(group&&r.collection!==group||ids&&!ids.includes(r.id))continue;
   if(kind==='selected'&&!r.feature||kind==='review'&&!r.review||kind==='checked'&&r.level!=='checked'||kind==='catalogue'&&r.level!=='catalogue')continue;
   const left=terms.filter(g=>!fits(item.first,g));
   if(!left.length)priority.push(r);
   else if(r.text||r.terms){
    if(item.full===undefined){
     item.full=fold(r.text||r.terms);
     if(i%100===0)await new Promise(resolve=>setTimeout(resolve,0))
    }
    if(left.every(g=>fits(item.full,g)))extras.push(r)
   }
  }
  const results=priority.concat(extras);
  return ids?results.sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id)):results
 }
 function teaser(){
  const count=fmt(facts().total||0);
  return '<section class="archiveLaunch" aria-label="'+tr('Search archive','البحث في الأرشيف')+'"><div><h2>'+tr('Search the archive','البحث في الأرشيف')+'</h2><p id="archiveBlurb">'+tr(count+' entries from manuscripts, newspapers, registers and catalogues.',count+' مدخلًا من مخطوطات وجرائد ودفاتر وفهارس.')+'</p></div><div class="archiveButtons">'+b('archive|query',icon('search',16)+tr('Search archive','بحث في الأرشيف'),'solid')+b('archive|review',tr('Needs review','للمراجعة')+' · '+fmt(facts().review||0),'link')+'</div></section>'
 }
 // Only the editorial Arabic title and summary on these cards use the family name.
 // Keep the original index, extracted text and quotations (including alm-103) intact.
 const familyFeatures=new Set(['GC1-1598-39','GC1-1598-40','ibn-3718','ant-3496374',
  'ant-3495434','ant-3495425','ant-3557478','ant-3578550']);
 function featureText(r,i){
  const ar=r.feature[i+1];
  return tr(r.feature[i],familyFeatures.has(r.id)?ar.replace('المعالج','معالج'):ar)
 }
 function displayNote(r){
  if(r.id==='ref-5')return r.note.replace('الشيخ أحمد المعالج','الشيخ أحمد معالج');
  if(r.id==='ref-8')return r.note.replace('محمد بن محمود المعالج','محمد بن محمود معالج');
  if(r.collection==='ant')return r.note?.replace('لا يَرِد اسم المعالج في هذه التسجيلة','لا يَرِد اسم معالج في هذه التسجيلة');
  return r.note
 }
 function preview(){
  if(timer)clearTimeout(timer);const ticket=++request;
  const q=findDoc,el=$('#archiveBlurb');
  if(!q.trim()||!el||typeof document==='undefined'||!$('#pageArchive')?.dataset||!$('#pageArchive')?.id)return;
  el.textContent=tr('Searching the archive…','جارٍ البحث في الأرشيف…');
  timer=setTimeout(async()=>{
   try{
    const matches=await search(q,'all','','',ticket);
    if(ticket!==request||!el.isConnected)return;
    const first=matches[0];
    el.textContent=tr('Archive results','نتائج الأرشيف')+' · '+fmt(matches.length)+(first?.feature?' · '+featureText(first,1):'')
   }catch{if(ticket===request)el.textContent=tr('Open the archive to retry the search.','افتح الأرشيف لإعادة البحث.')}
  },210)
 }
 function mark(s,terms){
  if(!terms.length)return esc(s);
  return String(s).split(/(\s+|[،.,()؛:·])/u).map(word=>terms.some(g=>fits(fold(word),g))?'<mark>'+esc(word)+'</mark>':esc(word)).join('')
 }
 function excerpt(text,terms){
  const s=text.replace(/\s+/g,' ');let first=0;
  if(terms.length){
   const t=fold(s);
   const positions=terms.flat().map(q=>t.indexOf(q)).filter(i=>i>=0);
   if(positions.length)first=Math.max(0,Math.min(...positions)-68)
  }
  return (first?'… ':'')+mark(s.slice(first,first+210),terms)+(s.length>first+210?' …':'')
 }
 const link=(url,label)=>url?'<a class="arcSource" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+label+icon('expand',14)+'</a>':'';
 function card(r,terms){
  const f=r.feature,cat=r.level==='catalogue',g=r.collection;
  const note=medinaNotes[r.id];
  const title=note?tr(note[0],note[1]):f?featureText(r,1):r.reference;
  const heading=f?'':r.id;
  const thumb=r.plate?'<a class="arcPlate" target="_blank" rel="noopener noreferrer" href="'+esc(r.source)+'"><img src="'+esc(images.x[r.plate])+'" loading="lazy" alt="'+esc(title)+'"></a>':'';
  const notes=[r.names,displayNote(r)].filter(Boolean).map(s=>'<p class="arcOriginal" dir="auto">'+mark(s,terms)+'</p>').join('');
  const extra=r.text&&!cat&&(!r.note||terms.length&&terms.some(t=>!fits(fold([r.note,r.names,title].join(' ')),t)&&fits(fold(r.text),t)));
  const caution=r.rejected?tr('Reading ruled out','قراءة مستبعدة'):r.review?tr('Needs review','للمراجعة'):'';
  const scope=r.id==='jd99-0574'?tr('Different surname','لقب مختلف'):(r.medinaEvidence||medinaContext.has(r.id)&&!r.review)?tr('Context only','للسياق فقط'):'';
  const body=note?'<p>'+mark(tr(note[2],note[3]),terms)+'</p>':f?'<p>'+mark(featureText(r,3),terms)+'</p>':'';
  let warning=r.level==='htr'||(g==='sae'||g==='ahm')?tr('Handwriting recognition can misread names. Check the scan.','قد تُخطئ القراءة الآلية للخطّ اليدوي في الأسماء. راجع الصورة.'):tr('The extracted text may contain errors.','قد يحتوي النص المستخرج على أخطاء.');
  return '<article class="arcEntry'+(thumb?' illustrated':'')+'" data-entry="'+esc(r.id)+'"><div class="arcMeta"><span>'+labels(collections[g])+'</span><bdi>'+esc(r.date)+'</bdi><span>'+labels(levels[r.level])+'</span>'+(scope?'<span class="arcScope">'+scope+'</span>':'')+(caution?'<span class="auditLabel">'+caution+'</span>':'')+'</div>'+
   '<div class="arcBody"><div><h2 dir="auto">'+mark(title,terms)+'</h2><div class="arcLocator"><bdi dir="ltr">'+esc(f||note?r.reference+' · '+r.id:heading)+'</bdi></div>'+body+
   (r.review?'<p class="arcQuestion">'+esc(labels(r.review))+'</p>':'')+
   (f&&notes?'<details><summary>'+tr('Source notes and names','ملاحظات المصدر والأسماء')+'</summary>'+notes+'</details>':notes)+
   (r.limited&&!note?'<p class="arcFine">'+tr('Personal correspondence is indexed by reference. Identifying details are omitted.','فُهرست المراسلات الشخصية حسب المرجع وحُجبت التفاصيل التي تحدّد الهوية.')+'</p>':'')+
   (cat?'<p class="arcFine">'+tr('The link opens the catalogue. Use the title and file number to find this entry.','يفتح الرابط الفهرس. استعمل العنوان ورقم الملفّ لتحديد التسجيلة.')+'</p>':'')+
   (extra?'<p class="arcExtract" dir="auto">'+excerpt(r.text,terms)+'</p>':'')+
   (r.text&&!cat?'<details class="arcText"><summary>'+tr('Read extracted text','قراءة النصّ المستخرج')+'</summary><p class="arcFine">'+warning+'</p><pre dir="auto">'+mark(r.text,terms)+'</pre></details>':'')+
   '<div class="arcLinks">'+link(r.source,cat?tr('Find in Thèkra','البحث في ذاكرة'):['fr','ot','tr','reference'].includes(g)?tr('Open source','المصدر'):tr('View scan','عرض الوثيقة'))+
   link(r.image,tr('Full image','الصورة الكاملة'))+link(r.related,g==='deed'?tr('Original TIFF','الأصل TIFF'):tr('Printed summary','الملخّص المطبوع'))+
   link(r.chart,tr('View the chart','عرض الرسم البياني'))+proofDesk.row(r.id)+(r.review?b('archiveEvidence|'+r.id,tr('Contribute evidence','إضافة دليل'),'link'):'')+'</div></div>'+thumb+'</div></article>'
 }

 function controls(){
  const all=Object.entries(modes).map(([id,l])=>'<button type="button" data-mode="'+id+'" aria-pressed="'+(mode===id&&!trail)+'">'+labels(l)+(id==='review'?' · '+fmt(facts().review):id==='all'?' · '+fmt(facts().total):'')+'</button>').join('');
  const paths=Object.entries(trails).map(([id,t])=>'<button type="button" data-trail="'+id+'" aria-pressed="'+(trail===id)+'">'+labels(t)+'</button>').join('');
  $('#arcFilters').innerHTML='<div class="arcModes">'+all+'</div><div class="arcTrails">'+paths+'</div>';
  $('#arcSource').value=collection;
  $('#medinaSummary').innerHTML=['medina','passage','residence'].includes(trail)?medinaFinding(true):''
 }
 function paint(){
  const n=found.length, last=Math.max(1,Math.ceil(n/batch));
  page=Math.max(0,Math.min(page,last-1));remember();
  const start=page*batch,limit=Math.min(n,start+batch),terms=queryTerms(findDoc);
  const status=trail?labels(trails[trail]):labels(modes[mode]);
  $('#arcCount').textContent=status+' · '+(n?fmt(start+1)+'–'+fmt(limit)+tr(' of ',' من ')+fmt(n):tr('No matches','لا نتائج'));
  $('#arcResults').innerHTML=found.slice(start,limit).map(r=>card(r,terms)).join('')||
   '<p>'+tr('Try a shorter spelling or clear the filters. A missing result does not rule out a name.','جرّب جزءًا من الاسم أو ألغِ التصفية. غياب النتيجة لا ينفي ورود الاسم في الوثيقة.')+'</p>';
  $('#arcPages').innerHTML=last===1?'':'<button data-step="-1" '+(!page?'disabled':'')+'>'+tr('Previous','السابق')+'</button><bdi>'+fmt(page+1)+' / '+fmt(last)+'</bdi><button data-step="1" '+(page===last-1?'disabled':'')+'>'+tr('Next','التالي')+'</button>'
 }
 function update(delay=0){
  if(timer)clearTimeout(timer);
  const ticket=++request;
  controls();remember();
  const message=$('#arcCount');
  message.textContent=tr('Searching…','جارٍ البحث…');
  $('#arcPages').innerHTML='';$('#arcResults').innerHTML='';
  timer=setTimeout(async()=>{
   try{
    const result=await search(findDoc,mode,collection,trail,ticket);
    if(ticket!==request||!message.isConnected)return;
    found=result;paint()
   }catch(err){
    if(ticket!==request||!message.isConnected)return;
    console.error(err);
    message.textContent=tr('Could not load the archive.','تعذّر تحميل الأرشيف.');
    $('#arcResults').innerHTML='<button type="button" class="soft" data-retry>'+tr('Try again','حاول مجدّدًا')+'</button>'
   }
  },delay)
 }
 function render(){
  const collectionOptions=Object.entries(collections).map(([id,n])=>'<option value="'+id+'">'+labels(n)+' · '+fmt(facts().counts[id])+'</option>').join('');
  main.innerHTML='<div class="library recordLibrary archiveDesk" dir="'+direction()+'">'+
   bookHeading('Sfax · Records','صفاقس · الوثائق','Search the archive','البحث في الأرشيف')+
   '<div class="arcTop">'+b('selectDocs|all',icon('book',16)+tr('All records','كلّ الوثائق'),'link')+
   '<span>'+tr('Diplomatic correspondence, books, newspapers, registers and catalogues.','مراسلات دبلوماسية وكتب وجرائد ودفاتر وفهارس.')+'</span></div>'+
   '<div class="arcForm"><label class="finder">'+icon('search',18)+'<input id="docFinder" type="search" dir="auto" value="'+esc(findDoc)+'" aria-label="'+tr('Search the archive','ابحث في الأرشيف')+'" placeholder="'+tr('Name, place, date or reference','اسم أو مكان أو تاريخ أو مرجع')+'"></label>'+
   '<div class="arcSelect"><select id="arcSource" aria-label="'+tr('Collection','المجموعة')+'"><option value="">'+tr('All collections','كلّ المجموعات')+'</option>'+collectionOptions+'</select>'+icon('down',16)+'</div>'+
   '<button class="link" data-reset>'+tr('Reset','إعادة ضبط')+'</button></div>'+
   '<nav id="arcFilters" aria-label="'+tr('Browse the archive','تصفّح الأرشيف')+'"></nav>'+
   proofDesk.btn()+'<details class="arcHelp"><summary>'+tr('What counts as a match?','ما الذي تعنيه نتيجة البحث؟')+'</summary><p>'+
   tr('Search includes titles, notes, alternate spellings and machine readings. Try Maalej, Muʿālij or معالج. A person’s name may appear in several sources or in an explanation of a rejected reading. Each result counts one entry.','يشمل البحث العناوين والملاحظات واختلاف التهجئة والقراءات الآلية. جرّب معالج أو Maalej أو Muʿālij. قد يظهر الاسم في مصادر عدّة أو في شرح قراءة مستبعدة. تُحسب كل تسجيلة مرّة.')+
   '</p><p>'+tr('A check applies only to the passage described. A review flag marks a question of identity or kinship. File dates cover the documents in a folder. They do not establish when a person held office. Some entries give references only.','يخصّ التدقيق المقطع المذكور وحده. تشير علامة المراجعة إلى سؤال في الهويّة أو القرابة. تخصّ تواريخ الملفّ الوثائق التي يحتويها ولا تحدّد مدّة تولّي المنصب. تقتصر بعض المداخل على المراجع.')+'</p></details>'+
   '<div id="medinaSummary"></div><div class="arcLine"><h2 id="arcCount" tabindex="-1" aria-live="polite"></h2>'+b('contribute',icon('add',15)+tr('Contribute a record','إضافة وثيقة'),'link')+'</div>'+
   '<div id="arcResults"></div><div id="arcPages"></div></div>';
  const input=$('#docFinder');
  input.oninput=()=>{findDoc=input.value;page=0;if(mode==='selected')mode='all';update(180)};
  $('#arcSource').onchange=e=>{collection=e.target.value;page=0;trail='';mode='all';update()};
  $('.archiveDesk').onclick=e=>{
   const target=e.target.closest('button');if(!target)return;
   const d=target.dataset;
   if('step'in d){page+=Number(d.step);paint();$('#arcCount').focus({preventScroll:true});$('#arcCount').scrollIntoView({block:'start'});return}
   if('reset'in d){collection='';trail='';mode='all';findDoc=input.value='';input.focus()}
   else if('mode'in d){mode=d.mode;trail='';if(mode==='selected'){collection='';findDoc=input.value=''}}
   else if('trail'in d){trail=d.trail;collection='';mode='all';findDoc=input.value=''}
   else if(!('retry'in d))return;
   page=0;update();
   if(d.mode||d.trail)$('#arcFilters').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true})
  };
  update()
 }
 function contribute(id){
  const entry=found.find(r=>r.id===id&&r.review);
  if(!entry)return;
  openContribution('evidence');
  const form=$('#ufCompose');
  form.elements.reference.value=(entry.id+' · '+entry.reference).slice(0,200);
  form.elements.details.focus()
 }
 const description=(group,level)=>labels(collections[group])+' · '+labels(levels[level]);
 return {btn,flag,teaser,preview,fromParams,open,render,load,contribute,description}
})();

