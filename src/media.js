const pageNames={1:'The Maalej family tree',3:'Dr Mohamed Maalej',5:'A foreword by Abdelkader Maalej',6:'A schoolboy’s first drawing',7:'From paper to a database',8:'What is known of the family’s origins?',9:'Households in Sfax',10:'The name Al Mualla',11:'Preface to the second edition',12:'The six children of Haj M’hamed',14:'The early generations',16:'The painted family tree',17:'Haj Ibrahim’s branch',18:'The line of Haj Ibrahim',19:'Children and grandchildren of Ibrahim',20:'The illustrated tree of Haj Ibrahim',21:'Saïd’s branch',22:'Saïd I and his descendants',23:'Sadok, son of Saïd I',24:'Saïd II and his children',25:'Saïd II and his descendants',26:'Abderrahman’s family',27:'The line of Hassouna',28:'The family of Saïd I',29:'Haj Ahmed’s branch',30:'The children of Haj Ahmed',31:'M’hamed the merchant',32:'Haj Ali’s children and grandchildren',33:'Haj Mohamed’s family',34:'The merchant’s descendants',35:'More descendants of the merchant',36:'Portraits from the first branch',37:'Portraits from the first branch',38:'The walls of Sfax',40:'Researching the other branches',41:'Tracing relatives in Kairouan',43:'The brothers Salem and Ali',44:'An overview of the two brothers',45:'Salem’s family',46:'Houcine and descendants',47:'A move to Tunis',48:'Ali’s family',49:'The line of Ali',50:'Further descendants of Ali',51:'Portraits of the brothers’ descendants',52:'Among the olive branches',53:'The family of Mansour I',54:'A reunion in Kairouan',55:'Ahmed’s descendants in the Mansour branch',56:'Descendants of Mansour',57:'The line of Mansour',58:'A wedding in 2017',59:'Portraits from the Mansour branch',60:'Other branches',61:'The line of M’hamed',62:'Houcine and his family',63:'The family of Saïd',64:'The line of M’hamed',65:'The descendants of Haj Ahmed',66:'The line of M’hamed I',67:'The descendants of Abdellatif',68:'The family of Mohamed',69:'The descendants of Abdelaziz',70:'A branch in Sakiet Eddaïer',71:'Haj M’hamed’s death record',72:'The death of Mohamed Taïeb',73:'A deed for a farm',74:'An exchange deed from Sfax',75:'Voices of the contributors',76:'The family databases',77:'A request to future generations',78:'Index divider · Haj M’hamed',80:'Index divider · Salem and Ali',82:'Index divider · Mansour'};
const pageTitle=n=>pageNames[n]||'Family tree';
const captions={
 71:['Copy issued in 1873','Copy of the death record of the reciter Haj M’hamed, son of Ahmed Maalej, the ancestor who established the endowment. This copy was issued in 1873, after the deaths of his sons Haj Ibrahim and Haj Ahmed.','نسخة من وفاة القارئ الحاج امحمد بن إحمد المعالج وهو الجد المحبس مستخرجة بعد موت ابنيه الحاج إبراهيم والحاج إحمد مستخرجة سنة 1873'],
 72:['10 March 1907','Death record of the reciter Mohamed Taïeb, son of Haj Ibrahim, son of Haj M’hamed, son of Ahmed Maalej, on Saturday, 10 March 1907. The witnesses were the merchant Hammouda, son of Ali, son of Haj Ahmed, and Habib, brother of Sheikh Ali, son of Ali, son of Mohamed, son of the merchant M’hamed, son of Haj M’hamed, son of Ahmed Maalej.','حجة وفاة القارئ محمد الطيب بن الحاج إبراهيم بن الحاج امحمد بن إحمد المعالج يوم السبت 10 مارس 1907 وشهد على ذلك التاجر حمودة بن علي بن الحاج إحمد، والحبيب (أخ الشيخ علي) بن علي بن محمد بن التاجر امحمد بن الحاج امحمد بن إحمد المعالج'],
 73:['1952','Photograph of a contract for the sale of a plot of farmland by Hédi ben Salem Maalej to the author’s father, Mohamed ben Ibrahim Maalej, for 100 د, as written in the caption. The author draws attention to the calligraphy in pen and ink.','صورة من عقد بيع بورة (ضيعة) من الهادي بن سالم المعالج إلى والدي محمد بن إبراهيم المعالج بـ 100 د انظروا إلى الخط الجميل بالريشة والمحبرة 1952'],
 74:['Undated caption','An exchange deed from Sfax, described as the oldest document in the National Archives. A legal opinion on replacing one endowed property with another.','رسم معاوضة من صفاقس، أقدم وثيقة في الأرشيف الوطني. اجتهاد فقهي في تعويض حبس بحبس آخر']
};
const descriptions={
 1:'Dr Mohamed Maalej’s second edition of the Sfax family history, dated January 2018. The tree on its cover is also at the centre of this chart.',
 7:'The author estimated that a legible paper drawing would need to be more than five metres wide. He chose WinGenealogic 2005 to store names and relationships instead.',
 8:'The author compares stories about a healer, the Hejaz and Yemen. He says explicitly that he lacks documentary evidence for the family’s origins.',
 10:'The author lists Latin spellings of Al Mualla while exploring one theory about the family name. He does not establish a link to the Maalej family.',
 11:'Relatives in Tunisia and abroad helped correct the first edition and trace several branches. The author cautions that the branches may never converge on a single ancestor.',
 14:'This overview follows Ahmed’s line through Haj M’hamed. The fuller charts in the following pages supply additional names.',
 16:'The drawing places Haj M’hamed near the trunk. The broad divisions carry the names of his sons, with their families written along the smaller branches.',
 20:'Starting with Ahmed at the foot of the tree, follow the trunk through Haj M’hamed and Haj Ibrahim to Mohamed Taïeb. The author’s own name appears beside the year 1939.',
 32:'Haj Ali’s family spans this page. The upper branches include the households of Ahmed, Fatma, Khadija, Mennana, Aïchoucha and Sheikh Ali. The lower boxes bring together later generations.',
 38:'The caption identifies the walls of Sfax and credits a 1956 edition of Dans la lumière des cités tunisiennes. The author quotes the same book on page 77.',
 40:'Mohamed thanks the relatives who helped him search for a connection between the branches. One contributor, his brother Mohsen, asked patients with the family name about their relatives.',
 44:'The overview marks a possible third son with a question mark. The interactive chart follows the two brothers the author could confirm.',
 52:'This photograph of a man among olive branches separates two sections of the book. The author writes about the olive groves of Sfax on page 77.',
 74:'The author included this deed as an example of a legal record from Sfax. His caption names no Maalej relative.',
 76:'The book describes three databases. It explains how a child can appear in more than one line when both parents belong to the Maalej family. The database lists themselves are absent from this copy.'
};
const mediaGroups={all:['All artifacts','كلّ المقتنيات'],Documents:['Documents','وثائق'],Drawings:['Drawings','رسوم'],Photographs:['Photographs','صور فوتوغرافية'],Portraits:['Portraits','صور شخصية'],Pages:['Pages','صفحات'],restored:['Restorations','ترميم الصور']};
const artTitle=a=>a.group==='Portraits'?tr(a.title,name(get(a.ids[0]))):a.record?tr(a.title,a.record.arTitle):profilePage(a.page);
const descriptionAr={
 1:'هذه هي الطبعة الثانية من كتاب شجرة عائلة المعالج بصفاقس، الصادرة في جانفي 2018. وتظهر شجرة الغلاف في وسط الرسم التفاعلي.',
 7:'قدّر المؤلّف أنّ عرض الرسم الورقيّ سيتجاوز خمسة أمتار حتى تُقرأ الأسماء بوضوح. فاختار برنامج WinGenealogic 2005 لحفظها مع صلات القرابة.',
 8:'يعرض المؤلّف روايات عن مُعالج وعن الحجاز واليمن. ويصرّح بأنّه لا يملك وثائق تثبت أصل العائلة.',
 10:'يذكر المؤلّف طرق كتابة اسم المعلّى بالحروف اللاتينية في سياق البحث في أصل اللقب، دون إثبات صلة بعائلة المعالج.',
 11:'ساهم أقارب في تونس وخارجها في تصحيح الطبعة الأولى وتتبّع فروع عدّة. وينبّه المؤلّف إلى احتمال تعذّر جمع الفروع في جدّ واحد.',
 14:'يبيّن الرسم نسب إحمد وذرّيته من ابنه الحاج امحمد. وتَرِد أسماء أخرى في مشجّرات الصفحات الموالية.',
 16:'يقع اسم الحاج امحمد قرب الجذع، وتحمل الفروع الكبيرة أسماء أبنائه وتتوزّع عائلاتهم على الأغصان الصغيرة.',
 20:'يبدأ النسب بإحمد عند أسفل الشجرة ثمّ يمرّ بالحاج امحمد والحاج إبراهيم وصولًا إلى محمد الطيب. ويظهر اسم المؤلّف بجانب سنة 1939.',
 32:'تجمع هذه الصفحة فروع أبناء الحاج علي. في أعلاها أسماء إحمد وفاطمة وخديجة ومنّانة وعيشوشة والشيخ علي، وتظهر الأجيال التالية في المربّعات أدناه.',
 38:'يذكر التعليق أسوار صفاقس وينسب الصورة إلى طبعة سنة 1956 من كتاب «Dans la lumière des cités tunisiennes». واقتبس المؤلّف من الكتاب نفسه في الصفحة 77.',
 40:'يشكر محمد أقاربه الذين ساعدوه على تقصّي الصلة بين الفروع. وكان أخوه محسن يسأل المرضى الذين يحملون لقب العائلة عن أقاربهم.',
 44:'وُضعت علامة استفهام عند اسم ابن ثالث محتمل. تتبّع الرسم التفاعلي الأخوين اللذين تثبّت منهما المؤلّف.',
 52:'تفصل صورة رجل بين أغصان الزيتون بين قسمين من الكتاب. ويكتب المؤلّف عن غابات الزيتون بصفاقس في الصفحة 77.',
 74:'أورد المؤلّف هذا العقد نموذجًا للوثائق العدليّة في صفاقس. ولا يذكر التعليق اسم أحد من العائلة.',
 76:'يصف الكتاب ثلاث قواعد بيانات ويبيّن كيف يمكن أن يظهر الابن أو البنت في أكثر من فرع إذا كان الوالدان من عائلة المعالج. ولا تتضمّن هذه النسخة قوائم القواعد نفسها.'
};
function buildArtifacts(){
 artifacts=[];
 for(let n of [16,38,52,71,72,73,74,20,1]){
  let s=stories.find(r=>!r.source&&r.page===n),ids=s?.people||({16:['root1','a1','a100','b1','b2'],20:['a1','a2','a3','a4','a5'],1:['a5']}[n]||[]);
  artifacts.push({key:'q'+n,page:n,title:pageTitle(n),group:n>=71?'Documents':n===38||n===52?'Photographs':'Drawings',thumb:images.x['q'+n],image:images.x['q'+n],ids})
 }
 for(let [id,p] of people.filter(x=>x.photo).map(p=>[p.id,p]).sort((a,b)=>a[1].photo-b[1].photo))artifacts.push({key:'x'+id,title:p.en.replace(/ Maalej$/,'')+' Maalej',page:p.photo,thumb:images.x[id],image:images.x[id],ids:[id],group:'Portraits'});
 for(const id of Object.keys(base.bios)){
  const x=base.bios[id];
  const caption=['b329','b335'].includes(id)?['Portrait Photo . p N/A','صورة شخصية . ص غير متوفّرة']:x.credit;
  artifacts.push({key:'x'+id,title:x.title[0],thumb:images.x[id],image:images.x[id],ids:[id],group:'Portraits',modern:true,credit:caption})
 }
 for(const r of base.evidence.filter(x=>x.scan)){
  artifacts.push({key:'x'+r.scan,title:r.title,thumb:images.x[r.scan],image:images.x[r.scan],ids:r.ids,group:'Documents',modern:true,record:r,credit:[r.locator,r.locator]})
 }
 for(let n of Object.keys(images.p).map(Number).filter(n=>!base.privatePages?.includes(n)))artifacts.push({key:'p'+n,page:n,title:pageTitle(n),thumb:images.t[n],image:images.p[n],ids:[...new Set([...stories.filter(s=>!s.source&&s.page===n).flatMap(s=>s.people),...people.filter(p=>p.photo===n).map(p=>p.id)])],group:'Pages'})
}
function selectedArt(a){
 return mode==='all'||a.group===mode||mode==='restored'&&colorPhotos.has(a.key)
}
function gallery(){
 main.style.setProperty('--sc',scale);
 let items=artifacts.filter(selectedArt);
 const sections=mediaGroups;
 const choices=Object.keys(sections);
 const tabs='<div class="category">'+choices.map(t=>b('category|'+t,tr(...sections[t]),mode===t?'selected':'')).join('')+'</div>';
 if(mode==='restored'){
  main.innerHTML='<div class="collection album" dir="'+direction()+'">'+tabs+restoredPhotos(items)+'</div>';
  if(filter==='Gallery')bindWipe();
  return
 }
 main.innerHTML='<div class="collection" dir="'+direction()+'">'+tabs+'<div class="'+(filter==='Gallery'?'grid':'catalog')+'">'+items.map(a=>{
 const title=artTitle(a);
 let cap=esc(title),sub=a.modern?tr(...a.credit):tr(...sections[a.group])+tr(' · p. ',' · ص ')+a.page;
 return b('media|'+a.key,'<img loading="lazy" src="'+a.thumb+'" alt="'+cap+'"><span>'+cap+'<small>'+sub+'</small></span>','item',cap+' · '+sub)
 }).join('')+'</div></div>'
}
let sequence=[],artIndex=0,rotation=0,imgK=1,ix=0,iy=0,iw,ih;
function openViewer(key){
 if(key[0]==='p'&&protectedPage(key.slice(1)))return;
 sequence=artifacts.filter(a=>view!=='Artifacts'||selectedArt(a));
 if(!sequence.find(a=>a.key===key))sequence=artifacts;
 artIndex=sequence.findIndex(a=>a.key===key);if(artIndex<0)return;
 displayPrint=view==='Artifacts'&&mode==='restored'?'compare':'scan';
 viewer.hidden=false;viewer.className=innerWidth<760?'narrow':'';showArt()
}
function stepImage(dir){artIndex=(artIndex+dir+sequence.length)%sequence.length;showArt()}
function closeViewer(){viewer.hidden=true;viewer.innerHTML=''}
function showArt(){
 let a=sequence[artIndex],n=a.page,pp=a.group==='Portraits'?get(a.ids[0]):null;
 if(!colorPhotos.has(a.key)||displayPrint==='mono'&&!monoVersions[a.key])displayPrint='scan';
 let s=stories.filter(t=>!t.source&&t.page===n),caption=captions[n];
 const kind=caption?tr(caption[0],({71:'نسخة صادرة سنة 1873',72:'10 مارس 1907',73:'1952',74:'تعليق بلا تاريخ'})[n]):tr(...mediaGroups[a.group]);
 let body='<small>'+esc(kind)+' · '+pageNumber(n)+'</small><h2 dir="auto">'+esc(artTitle(a))+'</h2>';
 if(a.record){
  let r=a.record;
  body='<small>'+esc(r.locator)+'</small><h2 dir="auto">'+esc(tr(r.title,r.arTitle))+'</h2><p dir="auto">'+esc(tr(r.text,r.ar))+'</p>'+referenceLink(r);
 }else if(a.modern){
  const info=base.bios[pp.id];
  body='<small>'+tr('Portrait','صورة شخصية')+'</small><h2 dir="auto">'+esc(tr(...info.title))+'</h2><p dir="auto">'+tr(...info.intro)+'</p>'+creditBlock(pp)+sourceLink(info.source)+'<div>'+b('portrait|'+pp.id,icon('image')+tr('Replace portrait','تغيير الصورة'),'viewSource')+'</div>';
 }else if(pp){
  let chain=pp.family.slice(-3).reverse();
  body+='<div class="arab" dir="rtl">'+esc(chain.map(r=>r.ar).join(' بن '))+'</div><p>'+esc(chain.map(r=>r.en).join(' ben '))+'</p>'+(pp.note?'<p>'+esc(memberNote(pp))+'</p>':'');
 }
 else{
  if(descriptions[n])body+='<p dir="auto">'+esc(tr(descriptions[n],descriptionAr[n]))+'</p>';
  for(let t of s)body+='<p dir="auto">'+esc(storySummary(t))+'</p>';
  if(n===72)body+='<p class="subtle">'+tr('The caption pairs Saturday with 10 March 1907. That date fell on a Sunday in the Gregorian calendar.','يذكر التعليق يوم السبت 10 مارس 1907. ويوافق هذا التاريخ يوم الأحد في التقويم الميلادي.')+'</p>'
 }
 if(colorPhotos.has(a.key))body+='<p class="printCaution">'+tr('The color restoration is an AI interpretation. Check the original scan for facial features, clothing and other historical details.','الترميم الملوّن اجتهاد بالذكاء الاصطناعي. ارجع إلى الصورة الأصلية للتثبّت من ملامح الوجه واللباس وسائر التفاصيل التاريخية.')+'</p>';
 if(a.ids.length)body+=peopleLinks(a.ids);
 if(a.group==='Pages'||a.group==='Portraits')body+=b('protect|'+(pp?.id||''),icon('shield',15)+tr('Privacy request','طلب خصوصية'),'viewSource');
 if(a.group==='Pages'&&base.english[n]){
  body+='<details class="translationBlock"><summary>'+icon('book',16)+tr(' Read in English ',' قراءة الترجمة الإنجليزية ')+icon('down',15)+'</summary><div class="reading" dir="ltr" lang="en">'+esc(base.english[n]).trim().split(/\n\s*\n/g).map(t=>'<p>'+t+'</p>').join('')+'</div></details>';
 }
 if(!a.modern&&a.group!=='Pages')body+=b('page|'+n,icon('book',16)+' '+pageNumber(n),'viewSource');
 if(caption)body+='<hr><h3 dir="auto">'+tr('Caption from the 2018 book','تعليق من كتاب العائلة لسنة 2018')+'</h3>'+(lang==='en'?'<p>'+esc(caption[1])+'</p>':'')+'<p dir="rtl" lang="ar">«'+esc(caption[2])+'»</p><small dir="auto">'+tr('The Arabic caption is quoted from the book. The English text summarizes it.','النص العربي منقول من الكتاب، يرافقه ملخّص بالإنقليزية.')+'</small>';
 else for(let t of s)body+='<blockquote dir="auto">'+esc(t.ar)+'</blockquote>';
 if(a.group==='Pages'){
  let profiles=people.filter(p=>p.page===n&&!a.ids.includes(p.id));
  if(profiles.length)body+='<hr><h3>'+tr('On this page · ','في هذه الصفحة · ')+profiles.length+'</h3>'+peopleLinks(profiles.map(p=>p.id));
  let objects=artifacts.filter(t=>t.page===n&&t.group!=='Pages');
  if(objects.length)body+='<div class="thumbs">'+objects.map(t=>b('media|'+t.key,'<img src="'+t.thumb+'" alt="'+esc(artTitle(t))+'">')).join('')+'</div>'
 }
 viewer.innerHTML='<div class="vbar"><small>'+String(artIndex+1).padStart(3,'0')+' &nbsp; / &nbsp; '+sequence.length+'</small>'+restorationControls(a)+'<div class="row">'+round('rotate','rotate','Rotate page')+round('info','info','Show or hide details')+round('closeView','close','Close artifact')+'</div></div><div class="vbody"><div class="stage"><div id="sheet">'+printFrame(a)+'</div>'+round('step|-1','left','Previous artifact')+round('step|1','right','Next artifact')+'<div class="vcaption"><div><h3>'+esc(artTitle(a))+'</h3><small aria-live="polite">'+(colorPhotos.has(a.key)?printLabel(a):a.modern?tr(...a.credit):tr('Maalej · Sfax, 2018 · p. ','المعالج · صفاقس، 2018 · ص ')+n)+'</small></div><div class="zoom">'+b('piczoom|0.7',icon('minus'),'','Zoom out')+b('piczoom|0','100%','pict','Fit page')+b('piczoom|1.43',icon('add'),'','Zoom in')+'</div></div></div><div class="details" dir="'+direction()+'">'+body+'</div></div>';
 let sh=$('#sheet');rotation=0;loadArtImage();
 let translation=$('.translationBlock');if(translation)translation.ontoggle=()=>{fitImage();if(translation.open)translation.scrollIntoView({block:'start',behavior:'smooth'})};
 sh.onwheel=e=>{e.preventDefault();imageZoom(Math.exp(clamp(-e.deltaY*.0025,-.5,.5)))};
 sh.ondblclick=()=>imageZoom(imgK>1.5?0:2.3);
 const pointers=new Map();let distance=()=>{let [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 sh.onpointerdown=e=>{sh.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})};
 sh.onpointermove=e=>{if(!pointers.has(e.pointerId))return;let p=pointers.get(e.pointerId),di=pointers.size===2?distance():0;ix+=(e.clientX-p.x)/pointers.size;iy+=(e.clientY-p.y)/pointers.size;p.x=e.clientX;p.y=e.clientY;if(di)imageZoom(distance()/di);else imgStyle()};
 sh.onpointerup=sh.onpointercancel=e=>pointers.delete(e.pointerId)
}
function imgStyle(){let el=$('#sheet .photoMat')||$('#sheet img');if(!el)return;
 el.style.width=iw+'px';el.style.height=ih+'px';el.style.transform='translate(-50%,-50%) translate('+ix+'px,'+iy+'px) scale('+imgK+') rotate('+rotation+'deg)';$('.pict').textContent=Math.round(imgK*100)+'%'}
function fitImage(){
 const sh=$('#sheet'),mat=$('#sheet .photoMat'),im=$('#sheet img');
 const w=mat?Number(mat.dataset.aspect):im?.naturalWidth,h=mat?1:im?.naturalHeight;
 if(!sh||!w||!h)return;
 const turn=rotation%180,k=Math.min(Math.max(1,sh.clientWidth-(innerWidth<760?12:105))/(turn?h:w),Math.max(1,sh.clientHeight-18)/(turn?w:h));
 iw=w*k;ih=h*k;ix=iy=0;imgK=1;imgStyle()
}
function imageZoom(f){if(!f)return fitImage();let n=clamp(imgK*f,.55,10);ix*=n/imgK;iy*=n/imgK;imgK=n;imgStyle()}
