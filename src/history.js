// The map marks named places in the accounts. It does not reconstruct exact routes.
const familyHistory=(()=>{
 const towns={
  sfax:[10.7603,34.7406,'Sfax','صفاقس'],
  tunis:[10.1815,36.8065,'Tunis','تونس العاصمة'],
  kairouan:[10.0963,35.6781,'Kairouan','القيروان'],
  sakiet:[10.7703,34.8025,'Sakiet Ezzit','ساقية الزيت'],
  medina:[39.6111,24.4672,'Medina','المدينة المنوّرة']
 };
 const coastCache=new Map();
 function coast(wide,xy){
  if(coastCache.has(wide))return coastCache.get(wide);
  const raw=$('#coast')?.textContent;
  if(!mapData&&raw)mapData=JSON.parse(raw);
  if(!mapData)return '';
  const [west,south,east,north]=wide?[4,16,46,44]:[7,33,14,38];
  let d='';
  for(const [[a,b,c,f],points] of mapData){
   if(c<west||a>east||f<south||b>north)continue;
   let path='',px,py;
   for(let i=0;i<points.length;i+=2){
    const [x,y]=xy(points[i]/1000,points[i+1]/1000);
    if(i&&Math.abs(px-x)+Math.abs(py-y)<.7)continue;
    path+=(path?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);
    px=x;py=y;
   }
   d+=path+'Z';
  }
  coastCache.set(wide,d);
  return d
 }
 function chart(entry){
  const wide=entry.id==='medina';
  const xy=wide?((lon,lat)=>[280+(lon-25)*12.8,190-(lat-30)*15.4]):((lon,lat)=>[280+(lon-10.5)*92,190-(lat-35.7)*113]);
  const points=[entry.from,entry.id];
  const [[x,y],[u,v]]=points.map(key=>xy(...towns[key]));
  const cx=(x+u)/2+(wide?0:entry.id==='tunis'?95:-50),cy=(y+v)/2-(wide?112:8);
  const link='<path d="M'+x+' '+y+'Q'+cx+' '+cy+' '+u+' '+v+'" fill="none" stroke="#93402d" stroke-linecap="round" stroke-width="3" stroke-dasharray="6 7"/>';
  const pins=points.map(key=>{
   const [px,py]=xy(...towns[key]);
   const label=esc(tr(...towns[key].slice(2)));
   const style='left:'+px/5.6+'%;top:'+py/3.8+'%';
   return '<div class="journeyPin '+key+'" data-town="'+key+'" style="'+style+'"><i></i><span dir="'+direction()+'">'+label+'</span></div>'
  }).join('');
  const land=coast(wide,xy);
  const sea=tr('Mediterranean Sea','البحر المتوسّط');
  return '<figure><div class="journeyChart" dir="ltr">'+
   '<svg viewBox="0 0 560 380" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+
   '<defs><pattern id="seaRipple" width="40" height="16" patternUnits="userSpaceOnUse"><path d="M0 8q10 -4 20 0t20 0" fill="none" stroke="#598282" opacity=".18"/></pattern>'+
   '<pattern id="chartGrid" width="74" height="74" patternUnits="userSpaceOnUse"><path d="M0 74V0H74" fill="none" stroke="#675339" stroke-dasharray="3 4" opacity=".25"/></pattern>'+
   '<linearGradient id="chartSand" x2=".7" y2=".8"><stop stop-color="#f7f0db"/><stop offset=".58" stop-color="#f5e9ce"/><stop offset="1" stop-color="#e4cfaa"/></linearGradient>'+
   '<path id="chartCoast" d="'+land+'"/></defs>'+
   '<rect width="560" height="380" fill="#c8deda"/><rect width="560" height="380" fill="url(#seaRipple)"/>'+
   '<use href="#chartCoast" fill="none" stroke="#63928e" stroke-width="13" opacity=".15"/><use href="#chartCoast" fill="none" stroke="#659892" stroke-width="6" opacity=".31"/>'+
   '<use href="#chartCoast" fill="url(#chartSand)" stroke="#907952" stroke-width="1" stroke-linejoin="round"/>'+
   '<rect width="560" height="380" fill="url(#chartGrid)"/>'+link+
   '<g transform="translate(53 53)" fill="#795f3c" stroke="#795f3c" stroke-width=".9"><circle r="20" fill="#fff9e7" opacity=".8"/><circle r="16" fill="none"/>'+
   [0,90,180,270].map(deg=>'<g transform="rotate('+deg+')"><path d="M0 -27L5 0H-5Z" fill="#fff8db"/><path d="M0 -27V0H-5Z"/></g>').join('')+
   '<circle r="3" fill="#fff9e7"/></g>'+
   (!wide?'<g transform="translate(453 191)" fill="#376766" stroke="#376766" stroke-width="1.4"><path d="M-37 0H38L24 10H-25Z"/><path d="M-1 1V-64M-21 -51L33 -8" fill="none"/><path d="M-8 -42Q-8 -19 -27 -7L27 -11Z" fill="#fff9e2"/><path d="M-34 16q9 -3 18 0t18 0t18 0t18 0" fill="none"/></g>':'')+
   '<rect x="7" y="7" width="546" height="366" fill="none" stroke="#886a49" opacity=".46"/>'+
   '</svg><span class="journeyNorth">'+tr('N','ش')+'</span><span dir="'+direction()+'" class="journeySea '+(wide?'wideSea':'')+'">'+sea+'</span>'+pins+
   '</div><figcaption>'+esc(tr(...entry.note))+'</figcaption></figure>'
 }
 // The story is continuous. Changing the map never hides the text.
 const routes=[
  {id:'kairouan',from:'sakiet',note:['Mohamed and his mother Fatma went to Kairouan around 1900.','رحل محمد وأمّه فاطمة إلى القيروان نحو سنة 1900.']},
  {id:'medina',from:'sakiet',note:['Haj Mohamed ben Ahmed · The accounts give 1927 and 1932. Neither date has been confirmed.','الحاج محمد بن أحمد · تذكر الروايتان سنتي 1927 و1932. لم يُحسم تاريخ الرحلة.']},
  {id:'tunis',from:'sfax',note:['Most of this branch moved to Tunis in the early 1950s. Habib returned to Sfax.','انتقل أغلب أفراد هذا الفرع إلى العاصمة في أوائل الخمسينيّات. وعاد الحبيب إلى صفاقس.']}
 ];
 let selected='kairouan';
 function mapPanel(){
  const controls=routes.map(r=>'<button type="button" data-journey="'+r.id+'" aria-pressed="'+(r.id===selected)+'" aria-controls="familyRoute">'+tr(...towns[r.id].slice(2))+'</button>').join('');
  return '<div class="journeyAtlas"><div class="journeyChooser" role="group" aria-label="'+tr('Choose a destination on the map','اختر وجهة على الخريطة')+'">'+controls+'</div>'+
   '<div id="familyRoute" aria-live="polite" aria-atomic="true">'+chart(routes.find(r=>r.id===selected))+'</div></div>'
 }
 function selectRoute(ev){
  const btn=ev.target.closest('[data-journey]');
  if(!btn)return;
  const r=routes.find(route=>route.id===btn.dataset.journey);
  if(!r)return;
  selected=r.id;
  $$('.journeyChooser button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.journey===selected)));
  $('#familyRoute').innerHTML=chart(r)
 }
 function scan(page,en,ar,cl){
  const image=images.x['q'+page],title=tr(en,ar);
  if(!image||base.privatePages?.includes(page))return '';
  return '<figure class="storyPrint '+cl+'">'+b('media|q'+page,
   '<img loading="lazy" style="aspect-ratio:'+({71:'1217/2391',38:'1641/1077',16:'1641/1269'})[page]+'" src="'+image+'" alt="'+esc(title)+'"><i>'+icon('expand',16)+'</i>',
   'storyEnlarge',tr('Enlarge','تكبير')+' · '+title)+'<figcaption>'+title+' '+pageLink(page)+'</figcaption></figure>'
 }
 function notes(pages,extra=''){
  const links=pages.filter(n=>images.p[n]&&!base.privatePages?.includes(n)).map(pageLink).join('');
  return '<details class="storyNotes"><summary>'+tr('Sources','المصادر')+'</summary><div>'+links+'</div>'+extra+'</details>'
 }
 function relative(id,en,ar){
  const p=get(id),label=tr(en,ar);
  return p&&!p.privateProfile?b('person|'+id,esc(label),'storyName',tr('Open profile','عرض الملفّ')+' · '+label):esc(label)
 }
 const text=orchardText;
 const chapters=[
  ['introduction','Introduction','مقدّمة'],
  ['origins','What the elders said','روايات الكبار'],
  ['lineage','The paternal line','السلالة الأبويّة'],
  ['early','Saïd of Sfax, 1598','سعيد المعالج سنة 1598'],
  ['family','Ahmed and the orchard','أحمد والجنان'],
  ['office','Forty households','أربعون أسرة'],
  ['journeys','The road to Medina','الطريق إلى المدينة'],
  ['archive','Drawing the tree','رسم الشجرة'],
  ['accounts','Weighing the accounts','موازنة الروايات'],
  ['sources','Sources','المصادر'],
  ['appendix','The claim of 1873','دعوى سنة 1873']
 ];
 function jump(key,label,cls=''){
  return '<a class="'+cls+'" href="'+sectionURL('History','?chapter='+key)+'" data-go="chapter|'+key+'">'+label+'</a>'
 }
 function contents(){
  const label=tr('Contents','المحتويات');
  const list=chapters.map(([key,en,ar],n)=>jump(key,'<span>'+String(n+1).padStart(2,'0')+'</span>'+tr(en,ar))).join('');
  return '<nav class="orchardIndex" aria-label="'+label+'" data-era="contents">'+
   '<h2>'+label+'</h2><button type="button" aria-controls="orchardChapters" aria-expanded="false">'+
   label+icon('down',16)+'</button><div id="orchardChapters">'+list+'</div></nav>'
 }
 // Only the essay’s text, emphasis and numbered source references are allowed.
 function inline(copy){
  const profile=copy.includes('{contributor}')&&!discreet&&$('#dnaCredit')?.textContent;
  const person=profile?get(JSON.parse(profile).profile):null;
  const author=person&&!person.privateProfile?tr(person.en,person.ar):tr('a family member','أحد أفراد العائلة');
  return esc(copy)
   .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>')
   .replace(/\[([^\]]+)\]\(person:([a-z0-9]+)\)/g,(_,label,id)=>relative(id,label,label))
   .replace(/\[([^\]]+)\]\((ref\d+)\)/g,(_,label,ref)=>{
    const url=text.links[ref];
    if(url?.startsWith('page:'))return b('page|'+url.slice(5),label,'storyName');
    if(url?.startsWith('#')){
     const [hash,params]=url.split('?');
     const to=hash+tr('',hash==='#'?'ar':'-ar')+(params?'?'+params:'');
     return '<a href="'+esc(to)+'">'+label+'</a>'
    }
    if(!url?.startsWith('https://'))return label;
    return '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+label+'</a>'
   }).replace('{contributor}','<bdi>'+esc(author)+'</bdi>')
 }
 const line=pair=>inline(tr(...pair));
 function paras(section,first=1,end){
  return text[section].slice(first,end).map((p,i)=>'<p data-read="'+section+'-'+(first+i)+'">'+line(p)+'</p>').join('')
 }
 function section(key,content){
  const n=chapters.findIndex(([id])=>key===id)+1;
  return '<section class="orchardChapter" data-era="'+key+'" aria-labelledby="orchard-'+key+'">'+
   '<div class="folio"><span>'+String(n).padStart(2,'0')+'</span>'+jump('contents',tr('Contents','المحتويات')+icon('down',14))+'</div>'+
   '<h2 id="orchard-'+key+'">'+line(text[key][0])+'</h2>'+content+'</section>'
 }
 function opening(){
  const photo=tr('Olive harvest, colorized from page 52','جني الزيتون، تلوين لصورة من الصفحة 52');
  const deed=tr('The orchard claim, 1873 · Page 71','دعوى الجنان سنة 1873 · الصفحة 71');
  return '<div class="orchardHero" data-era="top"><div class="orchardHeading">'+
   '<div class="orchardPlace">'+oliveSprig()+tr('Sfax &nbsp; · &nbsp; Tunisia','صفاقس &nbsp; · &nbsp; تونس')+oliveSprig()+'</div>'+
   '<h1 id="storyTitle">'+tr('The Orchard on the Téniour Road','الجنان على ثنيّة تنيور')+'</h1>'+
   '<p>'+tr('A history of the Maalej of Sfax','من تاريخ آل المعالج في صفاقس')+'</p>'+
   '<div class="orchardBy"><bdi dir="ltr">@Ameen</bdi><span>·</span><time datetime="2026-12-22">'+tr('December 22, 2026','22 ديسمبر 2026')+'</time></div>'+
   '</div><figure class="orchardPlates"><div>'+
   b('media|q52','<img fetchpriority="high" src="'+(images.x.colour3||images.x.q52)+'" alt="'+photo+'">','harvestPlate',tr('Open original photograph','عرض الصورة الأصليّة'))+
   b('media|q71','<img fetchpriority="high" src="'+images.x.q71+'" alt="'+deed+'"><i>'+icon('expand',15)+'</i>','deedPlate',tr('Enlarge the 1873 claim','تكبير وثيقة سنة 1873'))+
   '</div><figcaption>'+tr('Olive harvest, colorized','جني الزيتون، صورة ملوّنة')+' · '+jump('appendix',tr('Read the 1873 claim','اقرأ دعوى سنة 1873'))+'</figcaption></figure></div>'
 }
 const tools=(...links)=>'<div class="orchardTools">'+links.join('')+'</div>';
 const trail=key=>documentArchive.btn(key,...archiveTrails[key]);
 function graphic(title,rows,caption,cls=''){
  return '<figure class="orchardChart '+cls+'"><h3>'+title+'</h3><ol>'+rows+'</ol><figcaption>'+caption+'</figcaption></figure>'
 }
 function bar(name,value,width,highlight,ratio=''){
  return '<li'+(highlight?' class="isFamily"':'')+'><span>'+name+'</span><i aria-hidden="true"><i style="width:'+width+'%"></i></i>'+
   '<bdi dir="ltr">'+value+'</bdi>'+(ratio?'<small>'+ratio+'</small>':'')+'</li>'
 }
 function paternalChart(){
  const rows=samples.filter(s=>s[0]!=='Iberia').map(([en,ar,,,n,total])=>{
   const pct=100*n/total;
   return bar(en==='Oran'?tr('Oran, Algeria','وهران، الجزائر'):tr(en,ar),pct.toFixed(1)+'%',pct,en==='Tunisia',n+tr(' of ',' من ')+total)
  }).join('');
  return graphic(tr('E-M183 in six study samples','السلالة E-M183 في ستّ عيّنات'),rows,
   tr('Share of men carrying the marker in each sample, from west to east. ','نسبة الرجال حاملي العلامة في كلّ عيّنة من الغرب إلى الشرق. ')+
   '<a href="'+researchPaper+'" target="_blank" rel="noopener noreferrer">'+tr('Solé-Morata et al., 2017 · Table 1','سولي موراتا وآخرون، 2017 · الجدول 1')+'</a>','samplesChart')
 }
 function households(){
  const source=base.evidence.find(r=>r.url?.includes('AAlexandrina-036191/page/n169/')||r.locator?.includes('AAlexandrina-036191/page/n169/'));
  const list=[
   ['Kharrat','الخرّاط',50],['Maalej','المعالج',40],['Zouari','الزواري',40],['Kammoun','كمّون',30],['Triki','التريكي',30],
   ['Ayadi','العيّادي',25],['Damak','دمّق',25],['Fakhfakh','الفخفاخ',25],['Fourati','الفراتي',19],['Cheikhrouhou','شيخ روحه',15],
   ['Mnif','منيف',15],['Smaoui','السماوي',15],['Chaabouni','الشعبوني',12],['Charfi','الشرفي',10],['Megdiche','مقديش',10],
   ['Siala','سيالة',10],['Mezghanni','المزغنّي',9],['Sellami','السلامي',8],['Zahhaf','الزحّاف',8],['Zribi','الزريبي',5]
  ];
  return graphic(tr('401 households in 20 families of Sfax','401 أسرة من عشرين عائلة صفاقسيّة'),
   list.map(([en,ar,n])=>bar(tr(en,ar),n,n*2,en==='Maalej')).join(''),
   tr('The Maalej and Zouari families shared second place. French Residency count of 1885, revised in 1890. ','تقاسم آل المعالج وآل الزواري المرتبة الثانية. إحصاء الإقامة الفرنسيّة لسنة 1885، نُقّح سنة 1890. ')+
   (source?b('recordPage|'+source.index,tr('Mekni, 1996 · Table 37','المكني، 1996 · الجدول 37'),'storyName'):''),'householdChart')
 }
 function diagram(){
  function node(id,en,ar,notesEn,notesAr,children=''){
   const party=id==='a2'||id==='a100';
   const title=id==='daughters'?relative('fatouma','Fatouma','فطومة')+tr(' and ',' و')+relative('amna','Amna','آمنة'):relative(id,en,ar);
   return '<li><div'+(party?' class="inClaim"':'')+'>'+title+'<small>'+tr(notesEn,notesAr)+'</small></div>'+
    (children?'<ul>'+children+'</ul>':'')+'</li>'
  }
  const family=node('daughters','','','Daughters, excluded from the endowment','ابنتاه، لم يشملهما الحبس')+
   node('b1','Haj Ahmed','الحاج أحمد','Died by early 1845','توفّي بحلول مطلع 1845')+
   node('a1','Haj Ibrahim','الحاج إبراهيم','Died on pilgrimage in the Hejaz by early 1845','توفّي حاجًّا بالحجاز قبل شهادة 1845',
    node('a2','Mohamed Taïeb','محمد الطيب','Claimant, great-grandfather of the tree’s author','صاحب الدعوى، الجدّ الأعلى لمؤلّف الشجرة'))+
   node('a100','Saïd','سعيد','Seller, uncle and stepfather of Mohamed Taïeb','البائع وعمّ محمد الطيب وزوج أمّه')+
   node('b2','M’hamed the merchant','امحمد التاجر','Possible copyist of the 1828 manuscript','لعلّه ناسخ مخطوط سنة 1828',
    node('b13','Mohamed','محمد','Line of Sheikhs Ali and Salah','من نسله الشيخان علي وصالح')+
    node('b3','Sheikh Ahmed','الشيخ أحمد','Possibly the sheikh of 1878. Father of Haj Mohamed ben Ahmed.','لعلّه شيخ سنة 1878، والد الحاج محمد بن أحمد.'));
  const trunk=node('founder','Ahmed Maalej','أحمد المعالج','Born around 1730 or 1740','وُلد نحو 1730 أو 1740',
   node('root1','Haj M’hamed','الحاج امحمد','The endower, husband of Khadija Maalej and Aouicha Ayadi. Died by early 1845.','المحبّس، زوج خديجة المعالج وعويشة العيّادي. توفّي بحلول مطلع 1845.',family));
  return '<figure class="claimTree"><h3>'+tr('Four generations, one orchard','أربعة أجيال وجنان واحد')+'</h3>'+
   '<ul>'+trunk+'</ul><p>'+tr('In 1873 Mohamed Taïeb challenged Saïd’s sale. The margin appears to record a dismissal in 1876.','اعترض محمد الطيب على بيع عمّه سعيد سنة 1873. ويبدو أنّ الهامش يسجّل إسقاط الدعوى سنة 1876.')+'</p>'+
   '<figcaption>'+tr('The two parties appear in blue. Selected descendants from the family book.','طرفا الدعوى باللون الأزرق. فروع مختارة من كتاب العائلة.')+
   tools(pageLink(8),pageLink(12),pageLink(71),b('focus|root1',icon('branch',16)+tr('Explore this branch','تصفّح هذا الفرع'),'link'))+'</figcaption></figure>'
 }
 function accounts(){
  const [labels,...rows]=text.traditions.map(pair=>tr(...pair));
  const list=rows.map(([title,...cells])=>'<div><h3>'+esc(title)+'</h3><dl>'+cells.map((s,i)=>
   '<dt>'+esc(labels[i+1])+'</dt><dd>'+esc(s)+'</dd>').join('')+'</dl></div>').join('');
  return section('accounts',paras('accounts',1,2)+'<div class="traditionList">'+list+'</div>'+paras('accounts',2)+
   '<ul class="orchardLeads">'+text.leads.map(pair=>'<li>'+line(pair)+'</li>').join('')+'</ul>'+
   '<blockquote class="orchardEnd">'+oliveSprig()+line(text.ending[0])+'</blockquote>'+
   tools(b('roots',icon('search',16)+tr('Find your roots','اكتشف جذورك'),'soft'),b('view|Unfinished',icon('branch',16)+tr('Open questions','أسئلة مفتوحة'),'link'),
    b('view|Timeline',icon('clock',16)+tr('Family timeline','التسلسل الزمني'),'link')))
 }
 function sources(){
  return section('sources',paras('sources')+text.bibliography.map(([label,...sources])=>
   '<div class="sourceGroup"><h3>'+line(label)+'</h3><ul>'+sources.map(pair=>'<li>'+line(pair)+'</li>').join('')+'</ul></div>').join(''))
 }
 function appendix(){
  const titles=['الورثة','التحبيس','المستحقّون','التحصين','البيع','الطلب','الهامش'];
  const entries=text.deed.map(([en,ar],i)=>{
   const english='<div lang="en" dir="ltr">'+inline(en)+'</div>';
   const arabic='<div lang="ar" dir="rtl"><strong>'+titles[i]+'</strong> '+esc(ar)+'</div>';
   return '<div class="deedPair" data-read="deed-'+i+'">'+tr(english+arabic,arabic+english)+'</div>'
  });
  return section('appendix',paras('appendix')+
   tools(b('media|q71',icon('expand',16)+tr('Enlarge the original scan','تكبير صورة الوثيقة'),'soft'),pageLink(71),proofDesk.trail('death-copy'))+
   '<div class="deedColumns"><div>'+tr('English translation','النصّ العربي كما قُرئ')+'</div><div>'+tr('Arabic as read','الترجمة الإنجليزيّة')+'</div></div>'+
   entries.join('')+tools(jump('top',tr('Back to the title','العودة إلى العنوان')),b('contribute',icon('add',16)+tr('Contribute a correction','اقترح تصحيحًا'),'link')))
 }
 function evidence(){
  const row=base.evidence.find(r=>r.key==='sfax1598');
  return '<figure class="orchardExcerpt"><a href="'+esc(row.url)+'" target="_blank" rel="noopener noreferrer">'+
   '<img loading="lazy" width="1620" height="317" src="'+images.x.said1598+'" alt="'+tr('Saïd Maalej of Sfax in the printed text','سعيد المعالج من صفاقس في النصّ المطبوع')+'"></a>'+
   '<blockquote lang="ar" dir="rtl">«سعيد المعالج من صفاقس»</blockquote><figcaption>'+
   tr('Ibn ʿAẓẓūm, <cite>Kitāb al-Ajwiba</cite> · Vol. 10, p. 307','ابن عظّوم، كتاب الأجوبة · ج 10، ص 307')+'</figcaption></figure>'+
   tools(b('recordPage|'+row.index,icon('book',16)+tr('The 1598 record','وثيقة سنة 1598'),'link'),trail('said'),proofDesk.trail('said'))
 }
 function chaptersBody(){
  const orchard=base.evidence.find(r=>r.key==='teniour');
  return '<div class="orchardBody">'+
   '<div class="orchardLead" data-era="introduction">'+paras('opening',0)+'</div>'+
   section('origins',paras('origins')+notes([5,8,10]))+
   section('lineage',paras('lineage',1,2)+paternalChart()+paras('lineage',2))+
   section('early',paras('early',1,3)+evidence()+paras('early',3)+
    '<p class="readingNote">'+tr('No document yet links Saïd of Sfax to Ahmed, the earliest named ancestor of this branch.','لم تثبت بعد صلة نسب بين سعيد المعالج من صفاقس وأحمد، أقدم جدّ معروف بالاسم في هذا الفرع.')+'</p>'+
    tools(sfaxLink(),trail('trade'),pageLink(40)))+
   section('family',paras('family',1,3)+'<div data-era="documents">'+
    scan(71,'The claim and its marginal note.','نصّ الدعوى وما كُتب بهامشها.','deedInset')+paras('family',3,6)+'</div>'+
    diagram()+paras('family',6)+tools(jump('appendix',tr('Compare the Arabic and English texts','قارن النصّ العربي بالترجمة الإنجليزيّة')),
     proofDesk.trail('ahmed'),orchard?b('recordPage|'+orchard.index,icon('book',15)+tr('Orchard records','وثائق الجنان'),'link'):'')+notes([5,8,9,12,71,72]))+
   section('office',paras('office',1,3)+
    '<figure class="orchardExcerpt"><img loading="lazy" width="1020" height="381" src="'+images.x.sheikhs+'" alt="'+tr('Si Ahmed Maalej among the sheikhs of Sfax','سي أحمد المعالج ضمن مشايخ صفاقس')+'"><figcaption>'+
    tr('State almanac · 1296 AH, page 101','تقويم الدولة · 1296 هـ، ص 101')+'</figcaption></figure>'+
    tools(documentArchive.flag(),trail('sheikhs'))+paras('office',3,4)+scan(38,'The walls of Sfax in a 1956 publication.','أسوار صفاقس في مؤلّف صدر سنة 1956.','wallInset')+
    paras('office',4,5)+households()+paras('office',5)+notes([9,40,41]))+
   section('journeys',paras('journeys',1,3)+
    '<p class="readingNote">'+tr('The traveler in these accounts is Haj Mohamed ben Ahmed. His son was Haj Mohamed ben Mohamed. No passenger list or residence record has yet confirmed the father’s arrival in Medina.',
    'المسافر في هاتين الروايتين هو الحاج محمد بن أحمد. أمّا ابنه فهو الحاج محمد بن محمد. ولم نجد بعد في قوائم الركّاب أو سجلات الإقامة ما يثبت وصول الأب إلى المدينة المنوّرة.')+'</p>'+
    tools(medinaLink(),trail('medina'),trail('waqf'))+paras('journeys',3,5)+mapPanel()+paras('journeys',5)+
    notes([9,31,32,34,41,47,53,54],'<p>'+tr('The map joins reported endpoints. The routes are unknown. Coastlines from Natural Earth.','تصل الخريطة بين نقطة الانطلاق والوجهة بحسب الروايات. المسالك مجهولة. خطوط السواحل من Natural Earth.')+'</p>'))+
   section('archive',paras('archive',1,2)+scan(16,'The painted family tree.','مشجّرة العائلة المرسومة باليد.','treeInset')+
    '<div data-era="digital">'+paras('archive',2)+'</div>'+notes([1,6,7,9,11,40,75]))+
   accounts()+sources()+appendix()+'</div>'
 }
 return function renderHistory(){
  main.innerHTML='<article class="journey orchard" dir="'+direction()+'" lang="'+lang+'" aria-labelledby="storyTitle">'+opening()+
   '<div class="orchardReading">'+contents()+chaptersBody()+'</div></article>';
  $('.journeyChooser').onclick=selectRoute;
  const toggle=$('.orchardIndex button');
  toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));
  const links=$$('.orchardIndex a');
  const sections=$$('.orchardLead,.orchardChapter');
  let current=-1;
  main.onscroll=()=>{
   const next=sections.findIndex(el=>el.getBoundingClientRect().bottom>142);
   if(current===next)return;
   links[current]?.removeAttribute('aria-current');
   links[next]?.setAttribute('aria-current','location');
   current=next
  };
  // Only intercept simple chapter clicks. A reader can still open or copy a link.
  $('.orchard').onclick=e=>{
   const link=e.target.closest('a[data-go^="chapter|"]');
   if(!link)return;
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return e.stopPropagation();
   e.preventDefault()
  }
 }
})();
function historyView(){familyHistory()}
function openChapter(key){
 if(!/^(top|contents|introduction|origins|lineage|early|family|documents|office|journeys|archive|digital|accounts|sources|appendix)$/.test(key))return;
 if(view!=='History')change('History');
 const target=$('[data-era="'+key+'"]');
 if(!target)return;
 if(key==='contents')$('.orchardIndex button').setAttribute('aria-expanded','true');
 if(key==='top')main.scrollTop=0;
 if(key!=='top')target.scrollIntoView?.({block:'start'});
 target.setAttribute('tabindex','-1');
 target.focus?.({preventScroll:true})
}
// When switching languages in the middle of the essay, keep the same passage.
function translateHistory(){
 const selector='.orchard [data-read],.orchardChapter h2,.sourceGroup,.traditionList>div,.orchardLeads li,.orchardBody figure,.journeyAtlas';
 const marks=$$(selector);
 const index=main.scrollTop&&$('.orchardBody').getBoundingClientRect().top<=150?marks.findIndex(el=>el.getBoundingClientRect().bottom>150):-1;
 lang=lang==='ar'?'en':'ar';
 if(location.protocol!=='file:')history.replaceState(null,'',sectionURL('History',location.hash.includes('?chapter=')?'?'+location.hash.split('?')[1]:''));
 render();
 if(index>=0){
  const next=$$(selector)[index];
  next?.scrollIntoView({block:'start'})
 }
}
