// Bilingual records library. Only identified people have profile links.
const helix=()=>'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M5 2C5 13 19 11 19 22M19 2C19 13 5 11 5 22M5 3H19M7 7H17M7 17H17M5 21H19"/></svg>';
function crest(){
 let parts='';
 for(let i=0;i<8;i++)parts+='<g transform="rotate('+45*i+' 24 24)"><path d="M24 1 30 11 24 19 18 11Z" fill="'+(i%2?'#9d8b6a':'#383530')+'" stroke="#ffffff" stroke-width="1.2"/><path d="m24 5 2.5 6-2.5 4-2.5-4Z" fill="#e5dece"/></g>';
 return '<svg class="crest" width="44" height="44" viewBox="0 0 48 48" aria-hidden="true">'+parts+'<path d="m24 13 3 5 5-2-1 6 5 2-5 2 1 6-5-2-3 5-3-5-5 2 1-6-5-2 5-2-1-6 5 2Z" fill="#8f7c5e" stroke="#ffffff"/><circle cx="24" cy="24" r="5" fill="#222121" stroke="#ffffff" stroke-width="1.5"/></svg>'
}
function bookHeading(en,ar,h1,h1ar){
 return '<div class="researchHead"><div class="labelRule">'+crest()+'<span>'+tr(en,ar)+'</span>'+crest()+'</div><h1>'+tr(h1,h1ar)+'</h1></div>'
}
const recordLabels={
 all:['All records','كلّ الوثائق'],early:['Early history','الجذور'],archives:['Archives','الأرشيف'],
 family:['Family records','وثائق العائلة'],contracts:['Deeds & marriages','العقود والزواج'],
 reading:['Books & press','كتب وصحافة'],papers:['Publications','المنشورات'],lead:['Open leads','خيوط للبحث']
};
const workKinds={
 article:['Journal article','مقال علمي'],conference:['Conference paper','ورقة مؤتمر'],
 chapter:['Book chapter','فصل في كتاب'],patent:['Patent','براءة اختراع']
};
const authorName=(p,l)=>l==='ar'?p.ar+' المعالج':p.en+' Maalej';
const workGroup=r=>r.status==='bibliography'?'hal':r.publication.kind==='patent'?'patent':'research';
const workOrder={research:0,patent:1,hal:2};
function sortWorks(a,b){
 return workOrder[workGroup(a)]-workOrder[workGroup(b)]||(b.publication?.year??b.issued)-(a.publication?.year??a.issued)
}
const statusLabel=r=>r.section==='contracts'&&r.status==='evidence'&&r.pages&&r.topic==='marriage'?tr('Book reference','ذكر في الكتاب'):tr(...({catalogue:['Catalogue only','فهرس فقط'],bibliography:['Surname match','تطابق اللقب'],lead:['Unconfirmed lead','خيط بحث'],evidence:['Source cited','مذكور في مصدر'],context:['Context','سياق تاريخي']})[r.status]);
let filterDocs='all',findDoc='',recordKind='';
const recordFilters={
 all:[['','All results','كلّ النتائج'],['evidence','Source cited','مذكور في مصدر'],['context','Historical context','سياق تاريخي'],['lead','Open leads','خيوط للبحث'],['catalogue','Catalogues','فهارس'],['bibliography','Surname matches','تطابق اللقب']],
 archives:[['','All files','كلّ الملفات'],['sfaxPeriod','Sfax · 1598–1740','صفاقس · 1598–1740'],['habous','Habous','الأحباس']],
 reading:[['','All sources','جميع المصادر'],['book','Books','كتب'],['press','Press coverage','صحافة'],['catalogue','Catalogues','فهارس']],
 contracts:[['','All entries','جميع المداخل'],['deed','Deeds','العقود العقارية'],['marriage','Marriages','الزواج']],
 family:[['','All','الكلّ'],['notice','Notices & tributes','النعوات والتأبين'],['biography','Biographies','السير']],
 papers:[['','All works','كلّ الأعمال'],['research','Family publications','منشورات أفراد العائلة'],['patent','Patents','براءات الاختراع'],['hal','HAL catalogue','فهرس HAL']]
};
const halCountries=[['hal','All affiliations','جميع المؤسسات'],['tn','Tunisia','تونس'],['fr','France','فرنسا'],['both','Both countries','البلدان معًا']];
function matchKind(r,key){
 if(!key)return true;
 if(filterDocs==='all')return r.status===key;
 if(filterDocs==='archives')return key==='sfaxPeriod'?!!r.sfaxPeriod:key==='habous'&&!!r.habous;
 if(filterDocs==='family')return r.familyKind===key;
 if(filterDocs==='reading')return key==='catalogue'?r.status==='catalogue':r.reading===key;
 if(filterDocs==='contracts')return r.topic===key;
 if(filterDocs==='papers'){
  if(key==='both')return r.countries?.includes('fr')&&r.countries.includes('tn');
  if(key==='tn'||key==='fr')return r.countries?.includes(key);
  return workGroup(r)===key
 }
 return false
}
function recordFacets(candidates){
 const node=$('#recordFacets'),options=recordFilters[filterDocs]||[];
 const withinHAL=filterDocs==='papers'&&halCountries.some(([key])=>key===recordKind);
 const buttons=(items,active)=>items.map(([key,en,ar])=>{
  const n=candidates.filter(r=>matchKind(r,key)).length;
  return b('facet|'+key,tr(en,ar)+' <bdi>'+fmt(n)+'</bdi>',key===active?'isActive':'')
 }).join('');
 let focused=node.contains(document.activeElement)?document.activeElement.dataset?.go:'';
 node.innerHTML=buttons(options,withinHAL?'hal':recordKind)+(withinHAL?
  '<div class="halFilters" role="group" aria-label="'+tr('Institution locations','بلدان المؤسّسات')+'">'+buttons(halCountries,recordKind)+'</div>':'');
 node.querySelectorAll('button').forEach(btn=>{
  btn.setAttribute('aria-pressed',String(btn.classList.contains('isActive')));
  if(focused&&btn.dataset.go===focused){btn.focus({preventScroll:true});focused=''}
 })
}
function chooseRecordKind(value){
 recordKind=value;renderRecords();
 const y=$(filterDocs==='all'?'.queryRow':'.shelves').getBoundingClientRect().top;
 if(y<topbar.getBoundingClientRect().bottom)main.scrollTop+=y-topbar.getBoundingClientRect().bottom-10
}
const locText=r=>tr(r.locator,r.arLocator||r.locator);
function recordsOf(id){
 return base.evidence.filter(r=>r.section!=='profile'&&r.status==='evidence'&&r.ids.includes(id))
}
function referenceLink(r){
 return r.url?'<a class="recordSource" href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"><span dir="auto">'+esc(tr(r.source,r.arSource||r.source))+'</span>'+icon('expand',14)+'</a>':'<span class="recordSource">'+esc(tr(r.source,r.arSource||r.source))+'</span>'
}
function profileResearch(p,all){
 const groups=new Map();
 for(const item of recordsOf(p.id)){
  if(!groups.has(item.section))groups.set(item.section,[]);
  groups.get(item.section).push(item)
 }
 return [...groups].map(([shelf,items])=>{
  const label=tr(...recordLabels[shelf]);
  if(shelf==='papers')items.sort(sortWorks);
  if(!all)return b(shelf==='papers'?'authorWorks|'+p.id:'recordPage|'+items[0].index,icon('book',16)+label+' · '+fmt(items.length),'branchbtn researchBtn');
  return '<h3>'+label+'</h3>'+items.map(r=>b('recordPage|'+r.index,'<span><small>'+esc(locText(r))+'</small>'+esc(tr(r.title,r.arTitle))+'</span>'+icon('right',15),'noteitem')).join('')
 }).join('')
}
function documentAction(r){
 if(r.key==='teniour')return pageLink(71)+(recordKind==='habous'?'':b('habous',icon('list',16)+tr('Explore the habous records','تصفّح وثائق الأحباس'),'link'));
 if(r.second)return dnaSource(r.second,tr(...r.secondLabel));
 if(r.pages)return r.pages.map(pageLink).join('');
 const pages={0:71,1:71,2:11,3:8,4:12,6:31};
 const page=r.section==='early'?pages[r.index]:null;
 if(r.index===7)return b('scans',icon('list')+tr('Search 100 scans','البحث في 100 صورة'),'soft');
 if(r.index===6)return b('recordPage|19',icon('book')+tr('Register 1021','الدفتر 1021'),'link');
 if(r.key==='ghallal')return pageLink(5)+pageLink(32)+pageLink(34);
 if(r.page)return pageLink(r.page);
 if(r.ids.includes('b7'))return pageLink(5)+pageLink(32)+pageLink(37);
 return r.scan?b('media|x'+r.scan,icon('book',15)+tr('See front page','صفحة البراءة'),'link'):page?pageLink(page):r.ids.includes('b6')?pageLink(9):r.ids.includes('b335')?pageLink(32):''
}
function matchLibrary(r,section=filterDocs){
 if(r.section==='profile')return false;
 if(section==='reading')return !!r.reading;
 if(section==='early'&&r.key==='sfax1598')return true;
 if(section==='archives'&&r.habous)return true;
 if(section==='contracts')return ['marriage','deed'].includes(r.topic);
 if(section==='lead')return r.status==='lead';
 return section==='all'||r.section===section
}
// These counts describe overlapping subject collections. Search works on the original entries.
function collectionGuide(){
 const categories=[
  ['early','q16','Saïd, Ahmed and the search for a family connection','سعيد وإحمد والبحث عن صلة النسب'],
  ['family','q52','Family notices, remembrances and biographies','نعوات العائلة وكلمات التأبين والسير'],
  ['contracts','q73','Property, marriages and the relatives named in the documents','الملكيّة والزواج والأقارب المذكورون في العقود'],
  ['archives','q71','Sfax files from 1598–1740, endowments and registers','ملفّات صفاقس بين 1598 و1740 والأحباس والدفاتر'],
  ['reading','q38','Sfax histories, newspaper articles and interviews','تاريخ صفاقس والمقالات الصحفية والحوارات'],
  ['papers','patent3','Family authors, patents and a separate surname catalogue','منشورات أفراد العائلة والبراءات وفهرس مستقل لتطابق اللقب'],
  ['lead','q20','Names and connections still to be confirmed','أسماء وصلات تحتاج إلى التثبّت'],
  ['scans','q74','Browse the separate index of manuscript images','تصفّح الفهرس المستقلّ لصور المخطوطات']
 ];
 return '<nav class="collectionGuide" aria-label="'+tr('Browse by collection','تصفّح المجموعات')+'">'+categories.map(([key,thumb,en,ar])=>{
  const scans=key==='scans',label=scans?tr('Sfax manuscripts','مخطوطات صفاقس'):tr(...recordLabels[key]);
  const count=scans?base.scans.length:base.evidence.filter(r=>matchLibrary(r,key)).length;
  const image=images.x[thumb]||images.x.q38;
  return b(scans?'scans':'selectDocs|'+key,(image?'<img alt="" src="'+image+'">':'')+
   '<span><strong>'+label+'</strong><span>'+tr(en,ar)+'</span></span><bdi>'+fmt(count)+'</bdi>','collectionChoice')
 }).join('')+'</nav><p class="collectionHint">'+tr('Some records appear in several collections. Each appears once in the search results below.','ترد بعض الوثائق في أكثر من مجموعة وتظهر مرّة واحدة في نتائج البحث أدناه.')+'</p>'
}
function recordLibrary(){
 if(filterDocs==='index')return documentArchive.render();
 const intro=bookHeading('Sfax · Records','صفاقس · الوثائق',...recordLabels[filterDocs]);
 const f=Object.keys(recordLabels).map(k=>b('selectDocs|'+k,tr(...recordLabels[k]),filterDocs===k?'isActive':'')).join('')+b('archive|query',tr('Search archive','بحث في الأرشيف'));
 const overview=filterDocs==='all';
 const hint=overview?tr('Search all records by name, year or source','ابحث في الوثائق باسم أو سنة أو مصدر'):filterDocs==='papers'?tr('Search by author, title or year','ابحث باسم المؤلّف أو العنوان أو السنة'):tr('Search by name, date or keyword','ابحث بالاسم أو التاريخ أو الكلمة');
 main.innerHTML='<div class="library recordLibrary'+(overview?' recordHome':'')+'" dir="'+direction()+'">'+intro+
 '<nav class="shelves" aria-label="'+tr('Record categories','أقسام الوثائق')+'">'+f+'</nav>'+
 (overview?'':'<div id="recordFacets"></div>')+'<div class="queryRow"><div class="finder">'+icon('search',18)+'<input id="docFinder" type="search" dir="auto" value="'+esc(findDoc)+'" placeholder="'+hint+'"></div>'+b('bib',icon('download',16)+tr('Sources','المصادر'),'link')+'</div><div id="spot"></div>'+(overview?'<div id="recordFacets"></div>':'')+'<div class="indexNote" aria-live="polite"></div><div class="evidenceList"></div>'+
 '<div class="bookEnd">'+b('contribute',icon('add')+tr('Contribute a family record','إضافة وثيقة عائلية'),'soft')+b('view|DNA',helix()+tr('Explore DNA','الحمض النووي'),'solid')+'</div></div>';
 $('.shelves').querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.classList.contains('isActive'))));
 $('#docFinder').setAttribute('aria-label',$('#docFinder').placeholder);
 $('#docFinder').oninput=e=>{findDoc=e.target.value;renderRecords()};
 renderRecords()
}
// Keep the dated finding separate from the catalogues still awaiting inspection.
function sfaxLink(){
 return b('sfaxPeriod',icon('list',16)+tr('Browse 18 Sfax files','تصفّح ملفّات صفاقس الـ18'),'link')
}
function researchFile(file){
 const hosted=base.publicEdition&&typeof location!=='undefined'&&location.protocol!=='file:';
 return (hosted?'./':'https://maalejfamily.themaalej.chatgpt.site/')+file
}
function sfaxReport(){
 return dnaSource(researchFile('Maalej-Said-Ahmed.pdf')+tr('','#page=3'),tr('Research report · PDF','تقرير البحث · PDF'))
}
function sfaxPanel(){
 const catalogue='https://search.archives.nat.tn/ar/ANTthekira/?Thakra%5Bquery%5D=%D8%B5%D9%81%D8%A7%D9%82%D8%B3&Thakra%5Brange%5D%5Bdatedebut%5D=1598%3A1740';
 return '<article class="sourceIntro sfaxPanel"><h2>'+tr('Sfax between 1598 and 1740','صفاقس بين 1598 و1740')+'</h2>'+
 '<p><strong>'+tr('No family connection has been established between Saïd and Ahmed.','لم تثبت بعد صلة نسب بين سعيد وإحمد.')+'</strong> '+
 tr('Of 318 entries in Tunisia’s National Archives catalogue with a start date in this period, 18 refer to Sfax. None names a Maalej in the description. The catalogue offers no scans of these files.',
 'وجدنا في فهرس الأرشيف الوطني التونسي 318 تسجيلة تبدأ تواريخها في هذه الفترة، منها 18 تذكر صفاقس. لم نجد لقب المعالج في أوصافها، ولا يتيح الفهرس صورًا لهذه الوثائق.')+'</p>'+
 '<p>'+tr('The first three files contain five deeds from 1706 to 1730. Look for names in the property boundaries, witness lists and notes on the back. The other files may extend past 1740. Dates and item counts describe each whole file.',
 'تضمّ الملفّات الثلاثة الأولى خمسة رسوم من 1706 إلى 1730. يُبحث عن الأسماء في حدود الأملاك وقائمات الشهود وما كُتب على ظهر كلّ رسم. وقد تتجاوز بقيّة الملفّات سنة 1740. تخصّ التواريخ والأعداد كامل الملفّ.')+'</p>'+
 '<div class="docActions">'+sfaxReport()+dnaSource(researchFile('Sfax-1598-1740.csv'),tr('File index · CSV','فهرس الملفّات · CSV'))+
 dnaSource(researchFile('Sfax-deeds-request-ar.pdf'),tr('Arabic request · PDF','طلب نسخ الرسوم · PDF'))+
 dnaSource(researchFile('Sfax-deeds-request-ar.txt'),tr('Editable request · TXT','نصّ الطلب · TXT'))+
 dnaSource(catalogue,tr('National Archives','الأرشيف الوطني'))+'</div></article>'
}
function spotlight(){
 if(filterDocs==='all')return '<div class="recordsFinding"><p>'+tr('A legal opinion from 1598 names Saïd Maalej of Sfax. No record yet connects him to Ahmed, father of Haj M’hamed.','ذُكر سعيد المعالج في نصّ عن صفاقس سنة 1598. ولم تثبت بعد صلة نسب بينه وبين إحمد والد الحاج امحمد.')+'</p><div class="discoveryLinks">'+
  b('recordPage|'+base.evidence.find(r=>r.key==='sfax1598').index,icon('book',16)+tr('Saïd of Sfax · 1598','سعيد من صفاقس · 1598'),'link')+
  sfaxLink()+b('habous',icon('list',16)+tr('Sfax habous records','وثائق أحباس صفاقس'),'link')+medinaLink()+'</div></div>'+collectionGuide();
 if(filterDocs==='reading'){
  if(recordKind==='press')return '<article class="sourceIntro"><h2>'+tr('A publisher at the book fair','ناشر في معرض الكتاب')+'</h2><p>'+tr('In 2017, Mohamed Salah Maalej called for days set aside for publishing professionals. A year later, his name appeared on the programme as moderator of a day for Tunisian publishers. Follow the two articles to see how his role developed.','في سنة 2017 دعا محمد صالح المعالج إلى تخصيص أيّام لمهنيّي النشر. وبعد سنة ورد اسمه في البرنامج منشّطًا ليوم الناشرين التونسيين. تتبّعوا دوره من خلال المقالين.')+'</p>'+peopleLinks(['a111'])+'</article>';
  if(recordKind==='catalogue')return '<article class="sourceIntro"><h2>'+tr('Books to consult in a library','كتب للمراجعة في المكتبة')+'</h2><p>'+tr('These titles concern Sfax families. Their catalogue entries give no view of the pages. A photograph of the index or a page naming the family would help establish what each book says.','تتناول هذه المؤلّفات عائلات صفاقس، ولا تعرض الفهارس صفحاتها. تفيد صورة من الكشّاف أو لصفحة تذكر العائلة في توثيق ما ورد فيها.')+'</p></article>';
  return '<article class="sourceIntro"><h2>'+tr('Forty Maalej households in 1885','أربعون أسرة من عائلة المعالج سنة 1885')+'</h2><p>'+tr('A Tunisian almanac lists Ahmed Maalej among the town sheikhs of Sfax in 1878–79. A second source names Sheikh Ahmed Maalej at the head of 40 households in 1885. Neither entry gives his father’s name. Compare both with the family account on page 9.','يذكر تقويم تونسي لسنة 1296هـ أحمد المعالج ضمن مشايخ بلد صفاقس. وفي جدول عن سنة 1885 يرِد الشيخ أحمد المعالج على رأس أربعين أسرة. لم يذكر المصدران اسم أبيه. قارنوا ذلك بما جاء في الصفحة 9 من كتاب العائلة.')+'</p><div class="docActions">'+pageLink(9)+dnaSource(base.evidence.find(r=>r.url?.includes("AAlexandrina-036191/page/n169/")).url,tr('Read table 37','اقرأ الجدول 37'))+'</div></article>'
 }
 if(filterDocs==='contracts'){
  const count=base.evidence.filter(r=>r.pages&&r.topic==='marriage'&&r.section==='contracts').length;
  if(recordKind==='marriage')return '<article class="sourceIntro"><h2>'+tr('A wedding in the Mansour branch','زفاف في فرع منصور')+'</h2><p>'+tr('Chokri and Marwa Chaabane married on 15 August 2017. Their wedding is one of the few with a full date in the book. The index collects '+fmt(count)+' references to marriages. Some mention several spouses. Follow the page links to see exactly what the family recorded.','تزوّج شكري من مروى شعبان في 15 أوت 2017. وهو من الزيجات القليلة التي دوّن الكتاب تاريخها كاملًا. يجمع الفهرس '+fmt(count)+' إشارة إلى الزواج في الكتاب، وقد تضمّ الإشارة الواحدة أكثر من زوج أو زوجة. افتحوا الصفحات للاطّلاع على النصّ الأصلي.')+'</p>'+pageLink(58)+'</article>';
  return '<article class="highDoc">'+b('page|73','<img alt="'+tr('Handwritten deed of sale','رسم بيع بخط اليد')+'" src="'+images.x.q73+'"><span>'+icon('expand',15)+tr('Page 73','الصفحة 73')+'</span>','manuscript')+
   '<div><small>'+tr('Sfax · 4 March 1952','صفاقس · 4 مارس 1952')+'</small><h2>'+tr('Two branches sign a deed','فرعان يجتمعان في عقد بيع')+'</h2><p>'+tr('Hédi ben Salem sold a farm to Mohamed ben Ibrahim. The scribe named each man’s father and grandfather, giving us a way to find both families in the book.','باع الهادي بن سالم ضيعة لمحمد بن إبراهيم. ودوّن الكاتب اسم والد كلّ منهما وجدّه، ممّا يساعد على تتبّع الفرعين في الكتاب.')+'</p><div class="docActions">'+pageLink(73)+b('scans',icon('list')+tr('Browse 100 Sfax scans','تصفّح 100 وثيقة مصوّرة من صفاقس'),'soft')+'</div></div></article>'
 }
 if(filterDocs==='papers'&&halCountries.some(([key])=>key===recordKind)){
  return '<p class="libraryHint">'+tr('These works share the Maalej surname. A family connection is unconfirmed. The country filters use the institutions of all coauthors.','تحمل هذه الأعمال لقب المعالج ولم تتأكّد صلة أصحابها بالعائلة. يشمل التصنيف الجغرافي مؤسّسات جميع المؤلّفين المشاركين.')+'</p>'
 }
 if(filterDocs==='early')return '<article class="highDoc">'+b('page|71','<img src="'+images.x.q71+'" alt="'+tr('Copy of Haj M’hamed’s death record','نسخة من وفاة الحاج امحمد')+'"><span>'+icon('expand',15)+tr('Page 71','صفحة 71')+'</span>','manuscript')+
 '<div><small>'+tr('A branch in the Sfax family book','فرع من عائلة المعالج بصفاقس')+'</small><h2>'+tr('Who was Ahmed’s father?','من هو والد إحمد؟')+'</h2><p>'+tr('An 1873 copy of a death record names Haj M’hamed as the son of Ahmed Maalej. Ahmed is the earliest named ancestor in this branch. The book gives two estimates for Ahmed’s birth, 1730 and about 1740.','تسمّي نسخة وفاة نُقلت سنة 1873 الحاج امحمد بن إحمد المعالج. وإحمد هو أقدم جدّ معروف بالاسم في هذا الفرع. يورد الكتاب تقديرين لسنة ولادته، 1730 ونحو 1740.')+'</p><p>'+tr('<strong>No record yet connects Saïd of Sfax in 1598 to Ahmed.</strong> The Sfax catalogue points to five deeds from 1706–1730. A division of Ahmed’s estate or an earlier deed for the orchard could identify his father.','<strong>لم تثبت بعد صلة نسب بين سعيد المعالج المذكور سنة 1598 وإحمد.</strong> وجدنا في الفهرس خمسة رسوم بين 1706 و1730. وقد يذكر رسم قسمة تركة إحمد أو حجّة أقدم للجنان اسم والده.')+'</p><div class="docActions">'+sfaxLink()+sfaxReport()+b('focus|founder',icon('branch')+tr('Ahmed’s descendants','ذرّية إحمد'),'soft')+'</div></div></article>';
 if(filterDocs==='archives'&&recordKind==='sfaxPeriod')return sfaxPanel();
 if(filterDocs==='archives'&&recordKind==='habous'){
  const site=researchFile('');
  return '<article class="sourceIntro"><h2>'+tr('The search for the family orchard','البحث عن جنان العائلة')+'</h2><p>'+
   tr('The family copy points to an orchard, possibly on Téniour road. We checked 118 Sfax applications published on 6 May 1958. None identifies the Maalej endowment. The commission’s files may still contain the older deed showing how Haj M’hamed acquired the land.',
   'تشير وثيقة العائلة إلى جنان قد يكون على ثنيّة تنيور. راجعنا 118 مطلبًا لولاية صفاقس نُشرت في 6 ماي 1958 ولم نجد بينها ما يثبت صلته بحبس المعالج. وقد تحفظ ملفّات اللجنة رسمًا أقدم يبيّن كيف انتقل الملك إلى الحاج امحمد.')+
   '</p><div class="docActions">'+pageLink(71)+dnaSource(site+'habous.html'+tr('','#ar'),tr('Search 118 notices and 50 archive leads','ابحث في 118 إعلانًا و50 إحالة أرشيفية'))+
   dnaSource(site+'Maalej-Sfax-habous.pdf',tr('Orchard report & Arabic request · PDF','تقرير الجنان ومطلب البحث · PDF'))+sfaxLink()+'</div></article>'
 }
 if(filterDocs==='archives')return '<article class="sourceIntro"><h2>'+tr('The households of Sfax','عائلات صفاقس في الدفاتر')+'</h2><p>'+tr('Register 1021 lists adult men in Sfax and the surrounding villages and tribes. It has no date in the national catalogue. Compare the names of fathers and sons with the family book before linking a household to a branch.','يحصي الدفتر 1021 الذكور البالغين بمدينة صفاقس والقرى والعروش التابعة لها. ولا يحدّد الفهرس الوطني له تاريخًا. تُقارن أسماء الآباء والأبناء بكتاب العائلة قبل إلحاق أيّ بيت بفرع من الشجرة.')+'</p><div class="docActions">'+b('recordPage|19',icon('book')+tr('Register 1021','الدفتر 1021'),'link')+b('guide',icon('download')+tr('Archive request · PDF','طلب وثائق · PDF'),'soft')+b('scans',icon('list')+tr('Search 100 scans','البحث في 100 صورة'),'link')+'</div></article>';
 if(filterDocs==='lead')return '<article class="sourceIntro"><h2>'+tr('What would confirm a match?','ما الذي يثبت تطابق الهوية؟')+'</h2><p>'+tr('Look for a parent, spouse, known occupation or date that distinguishes the person from others with the same name. These leads have no effect on the family tree or its GEDCOM files.','ابحث عن اسم أحد الوالدين أو الزوج أو مهنة معروفة أو تاريخ يميّز الشخص عن سميّه. لا تغيّر خيوط البحث هذه الشجرة ولا ملفات الأنساب.')+'</p></article>';
 return ''
}
function matchesRecord(r,terms){
 if(!terms.length)return true;
 // An ancestor's name is useful for a deed search, but is not an author credit.
 const people=r.ids.map(id=>{
  const p=get(id);
  if(!p)return '';
  return r.publication?[authorName(p,'en'),authorName(p,'ar'),...(p.aliases||[])].join(' '):p.search
 });
 const hay=norm([r.title,r.arTitle,...recordLabels[r.section],r.source,r.arSource,r.locator,r.arLocator,r.ar,r.text,
  // A date in an archive search URL is a filter, not a date on every document.
  r.sfaxPeriod?'':r.url,
  r.habous?'habous waqf الأحباس الحبس وقف أوقاف':'',r.publication?.title,...(workKinds[r.publication?.kind]||[]),...people].join(' '));
 return terms.every(w=>hay.includes(w))
}
function renderRecords(){
 const query=norm(findDoc.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)));
 const terms=query?query.split(' '):[];
 const candidates=base.evidence.filter(r=>matchLibrary(r)&&matchesRecord(r,terms));
 recordFacets(candidates);
 const access=['all','archives','lead'].includes(filterDocs)?documentArchive.teaser():'';
 $('#spot').innerHTML='<div class="proofBanner"><span>'+tr('A record can identify someone whose place in the family is still unknown.','قد تسمّي الوثيقة شخصًا لم يُعرف موقعه في الشجرة بعد.')+'</span>'+proofDesk.btn()+'</div>'+access+(query?'':spotlight());
 if(access)documentArchive.preview();
 const rows=candidates.filter(r=>matchKind(r,recordKind));
 if(filterDocs==='reading')rows.sort((a,b)=>Number(b.section==='reading')-Number(a.section==='reading')||Number(b.reading==='book')-Number(a.reading==='book'));
 if(filterDocs==='early'||filterDocs==='all'){
  const featured=['sfax1598','sfaxConsultation','tunis6090','jdey1837','ghurab'];
  const rank=r=>featured.includes(r.key)?featured.indexOf(r.key):featured.length;
  rows.sort((a,b)=>rank(a)-rank(b))
 }
 if(filterDocs==='archives'&&recordKind==='sfaxPeriod')rows.sort((a,b)=>a.priority-b.priority);
 else if(filterDocs==='archives')rows.sort((a,b)=>Number(!!b.habous&&!!b.key)-Number(!!a.habous&&!!a.key));
 if(filterDocs==='family')rows.sort((a,b)=>tr(a.title,a.arTitle).localeCompare(tr(b.title,b.arTitle),lang));
 if(filterDocs==='papers')rows.sort(sortWorks);
 if(filterDocs==='all')rows.sort((a,b)=>Number(a.status==='bibliography')-Number(b.status==='bibliography'));
 $('.indexNote').textContent=(filterDocs==='all'?tr('Library records','وثائق المكتبة'):tr('Results','النتائج'))+' · '+fmt(rows.length);
 $('.evidenceList').innerHTML=rows.map((r,i)=>{
  const linked=r.status==='evidence'?r.ids:[];
  const thumb=r.scan?b('media|x'+r.scan,'<img alt="" src="'+images.x[r.scan]+'">','docImage',tr('Open patent','عرض البراءة')):'';
  const kind=r.publication?tr(...workKinds[r.publication.kind]):statusLabel(r);
  const category=filterDocs==='all'?'<span class="fileSection">'+tr(...recordLabels[r.section])+'</span>':'';
  let label='';
  if(filterDocs==='all'&&r.status==='bibliography'&&(!i||rows[i-1].status!=='bibliography')){
   label='<h2 class="collectionTitle">'+tr('HAL catalogue','فهرس HAL')+'</h2><p class="libraryHint">'+tr('The authors share the Maalej surname. Their connection to the family is unconfirmed.','يحمل المؤلّفون لقب المعالج، ولم تثبت صلتهم بالعائلة.')+'</p>'
  }
  if(filterDocs==='papers'&&!recordKind&&(!i||workGroup(rows[i-1])!==workGroup(r))){
   const group=workGroup(r),[,en,ar]=recordFilters.papers.find(([key])=>key===group);
   label='<h2 class="collectionTitle">'+tr(en,ar)+'</h2>';
   if(group==='hal')label+='<p class="libraryHint">'+tr('These authors share a surname with the family. Their place in the tree is unconfirmed.','يتشارك هؤلاء المؤلّفون لقب المعالج مع العائلة، ولم تتأكّد صلتهم بالشجرة.')+'</p>'
  }
  const work=r.publication?'<div class="workTitle" dir="ltr" lang="en">'+esc(r.publication.title)+'</div>':'';
  const heading=filterDocs==='papers'&&!recordKind?'h3':'h2';
  return label+'<article id="item'+r.index+'" class="evidenceRow '+r.status+'"><div class="fileNum"><small dir="ltr">'+String(r.index+1).padStart(2,'0')+'</small>'+thumb+'</div><div class="fileBody"><div class="fileMeta">'+category+'<strong>'+kind+'</strong><span dir="auto">'+esc(locText(r))+'</span></div><'+heading+' dir="auto">'+esc(tr(r.title,r.arTitle))+'</'+heading+'>'+work+'<p dir="auto">'+esc(tr(r.text,r.ar))+'</p>'+(linked.length?peopleLinks(linked):'')+'<div class="docActions">'+referenceLink(r)+documentAction(r)+(/^FPC-(?:A-0137-0077|D-0150-0003)/.test(r.locator||'')?medinaLink():'')+(r.key==='sfax1598'?proofDesk.trail('said'):'')+'</div></div></article>'
 }).join('')||'<p>'+tr('No results. Try another category or a shorter name.','لم نجد نتيجة. جرّب قسمًا آخر أو جزءًا من الاسم.')+'</p>'
}
function setRecords(section,query='',kind=''){
 if((filterDocs==='index'||view==='Proof')&&section==='all'&&typeof history!=='undefined'&&location.protocol!=='file:')history.pushState(null,'','#records'+tr('','-ar'));
 filterDocs=section;findDoc=query;recordKind=kind;change('Records')
}
function jumpDocument(i){
 const r=base.evidence[i];if(!r)return;
 if(r.section==='profile')return showFigure(base.notables.findIndex(n=>n.profile===r.ids[0]));
 if(r.sfaxPeriod)setRecords('archives','','sfaxPeriod');
 else if(r.habous&&r.key)setRecords('archives','','habous');
 else setRecords(r.key==='sfax1598'?'early':r.section);
 const el=$('#item'+i);if(!el)return;
 main.scrollTop=Math.max(0,main.scrollTop+el.getBoundingClientRect().top-(innerWidth<760?120:105));
 el.classList.add('foundDoc')
}
function saveBibliography(){
 const list=[['Record','Status','Title','العنوان','Source','Reference','URL','Summary','الملخص','Profiles'],...base.evidence.map(r=>[r.index+1,r.status,r.title,r.arTitle,r.source,r.locator,r.url,r.text,r.ar,r.status==='evidence'?r.ids.map(id=>get(id).en).join(' · '):''])];
 const csv=list.map(row=>row.map(v=>{let s=String(v??'');return '"'+(/^[\s]*[=+@-]/.test(s)?"'":'')+s.replace(/"/g,'""')+'"'}).join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
 a.download='Maalej-sources.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function saveAttachment(id,mime,name){
 const payload=$('#'+id).textContent;
 const data=Uint8Array.from(atob(payload),v=>v.charCodeAt(0));
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:mime}));a.download=name;
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function scanIndex(){
 const rows=base.scans;
 const modeNames={D:['Whole page','صفحة كاملة'],R:['Selected passages','مقاطع مختارة'],T:['Thumbnail','معاينة مصغّرة']};
 modal='scanlog';
 dialog('<div dir="'+direction()+'"><div class="row between"><small>'+tr('Internet Archive · Sfax','أرشيف الإنترنت · صفاقس')+'</small>'+round('cancel','close','Close')+'</div><h2>'+tr('100 files, 90 distinct scans','100 ملف و90 صورة مختلفة')+'</h2>'+
 '<p>'+tr('These observations are provisional. Each row links to an online image for a closer reading. No scan has been linked to the family.','هذه ملاحظات أولية بالإنجليزية. يفتح كل رابط صورة الوثيقة على الإنترنت لقراءتها. لم تثبت صلة أي صورة بالعائلة.')+'</p>'+
 '<div class="scanToolbar"><input type="search" id="scanFilter" placeholder="'+tr('Search a file or word','اسم الملف أو كلمة')+'"><select id="scanLevel" aria-label="'+tr('Review method','طريقة المراجعة')+'"><option value="">'+tr('All files','كل الملفات')+'</option>'+Object.keys(modeNames).map(k=>'<option value="'+k+'">'+tr(...modeNames[k])+'</option>').join('')+'</select>'+b('scanCSV',icon('download',16)+' CSV','link')+'</div><div class="scanList"></div></div>','scanDialog');
 function showScans(){
  let query=norm($('#scanFilter').value),level=$('#scanLevel').value;
  let filtered=rows.filter(x=>(!level||level===x.level)&&norm(x.label+' '+x.note).includes(query));
  $('.scanList').innerHTML='<small>'+filtered.length+' / '+rows.length+'</small>'+filtered.map(v=>'<article><small>'+tr(...modeNames[v.level])+'</small> <bdi>'+esc(v.label)+'</bdi><p dir="auto">'+esc(v.note)+'</p><div class="docActions">'+dnaSource(v.view,tr('View scan','عرض الصورة'))+dnaSource(v.original,tr('Original TIFF','الملف الأصلي'))+(v.same?'<small>'+tr('Duplicate of ','مطابقة لصورة ')+esc(v.same)+'</small>':'')+'</div></article>').join('');
  $('.scanList').scrollTop=0
 }
 $('#scanLevel').onchange=showScans;
 $('#scanFilter').oninput=showScans;
 showScans()
}
