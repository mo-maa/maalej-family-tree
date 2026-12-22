const spouses=base.evidence.filter(r=>r.pair).map(r=>r.ids);
const pics=p=>p.portrait?portraitImage(p):p.photo?'<img alt="" src="'+images.x[p.id]+'">':esc(short(p).split(' ').slice(0,2).map(t=>t[0]).join(''));
const avatar=(p,cl='')=>'<span class="avatar '+cl+' g'+p.group+'">'+pics(p)+'</span>';
const pageNumber=i=>tr('Page ','الصفحة ')+i;
const pageLink=i=>b('page|'+i,icon('book',15)+' '+pageNumber(i),'link');
const kinWord=k=>tr(k,({Mother:'الأم',Wife:'الزوجة',Son:'الابن',Husband:'الزوج',Parent:'الأب أو الأم',Child:'ابن أو ابنة'})[k]||k);
const kinOf=p=>tr(p.relationship+' of ',p.relationship==='Mother'?'والدة ':'زوجة ')+name(get(p.relatedTo));
const profileDates=p=>tr(dates(p),[p.born?'الميلاد '+arabicYear(p.born):'',p.died?'الوفاة '+arabicYear(p.died):''].filter(Boolean).join(' · '));
const profilePage=n=>tr(pageTitle(n),({
 1:'شجرة عائلة المعالج',3:'الدكتور محمد المعالج',5:'تقديم عبد القادر المعالج',6:'أوّل رسم في سنوات الدراسة',7:'من الورق إلى قاعدة البيانات',8:'أصول العائلة',9:'بيوتات صفاقس',10:'اسم المعلّى',11:'مقدّمة الطبعة الثانية',12:'أبناء الحاج امحمد الستة',14:'الأجيال الأولى',16:'الشجرة المرسومة',17:'فرع الحاج إبراهيم',18:'نسل الحاج إبراهيم',19:'أبناء إبراهيم وأحفاده',20:'شجرة الحاج إبراهيم',21:'فرع سعيد',22:'سعيد الأوّل وذرّيته',23:'الصادق بن سعيد الأوّل',24:'سعيد الثاني وأبناؤه',25:'سعيد الثاني وذرّيته',26:'عائلة عبد الرحمن',27:'نسل حسونة',28:'عائلة سعيد الأوّل',29:'فرع الحاج إحمد',30:'أبناء الحاج إحمد',31:'امحمد التاجر',32:'أبناء الحاج علي وأحفاده',33:'عائلة الحاج محمد',34:'ذرّية التاجر',35:'بقية ذرّية التاجر',36:'صور من الفرع الأوّل',37:'صور من الفرع الأوّل',38:'أسوار صفاقس',40:'البحث في بقية الفروع',41:'البحث عن الأقارب في القيروان',43:'الأخوان سالم وعلي',44:'لمحة عن الأخوين',45:'عائلة سالم',46:'حسين وذرّيته',47:'الانتقال إلى تونس',48:'عائلة علي',49:'نسل علي',50:'بقية ذرّية علي',51:'صور من ذرّية الأخوين',52:'بين أغصان الزيتون',53:'عائلة منصور الأوّل',54:'لقاء في القيروان',55:'ذرّية إحمد من فرع منصور',56:'ذرّية منصور',57:'نسل منصور',58:'حفل زفاف سنة 2017',59:'صور من فرع منصور',60:'فروع أخرى',61:'نسل امحمد',62:'حسين وعائلته',63:'عائلة سعيد',64:'نسل امحمد',65:'ذرّية الحاج إحمد',66:'نسل امحمد الأوّل',67:'ذرّية عبد اللطيف',68:'عائلة محمد',69:'ذرّية عبد العزيز',70:'فرع ساقية الدائر',71:'رسم وفاة الحاج امحمد',72:'وفاة محمد الطيب',73:'رسم ضيعة',74:'عقد معاوضة بصفاقس',75:'شهادات المساهمين',76:'قواعد بيانات العائلة',77:'نداء إلى الأجيال القادمة',78:'فهرس الحاج امحمد',80:'فهرس سالم وعلي',82:'فهرس منصور'
})[n]||'شجرة العائلة');
const familySource=()=>tr('Family account','رواية العائلة');
const memberNote=p=>tr(p.note,p.noteAr||p.note);
const personLink=id=>{let p=get(id);return p?b('person|'+id,avatar(p,'mini')+'<span dir="auto">'+esc(name(p))+'</span>','tag'):''};
const peopleLinks=ids=>'<div class="tags">'+ids.map(personLink).join('')+'</div>';
const storyBy=p=>stories.filter(s=>s.people.includes(p.id));
function rowPerson(p,desc){
 const path=p.family.slice(-4,-1).reverse().map(q=>firstName(q)).join(' · '),meta=desc??(p.relatedTo?[kinOf(p),profileDates(p)].filter(Boolean).join(' · '):[p.bookName?tr('In the book · Mohamed Amine','في الكتاب · محمد أمين'):path?tr('Via ','عبر ')+path:tr('Branch head','أصل الفرع'),profileDates(p),p.page?tr('p. ','ص ')+p.page:inFamily(p)?familySource():p.contribution?tr('Family contribution','مساهمة عائلية'):tr('Added','مُضاف')].filter(Boolean).join('  ·  '));
 return b('person|'+p.id,avatar(p)+'<span class="grow"><strong dir="auto">'+esc(name(p))+'</strong> <span class="translation" dir="auto">'+esc(other(p))+'</span><small>'+esc(meta)+'</small></span>'+icon('right',15),'personrow')
}
function closePanel(){panel.hidden=true;panel.innerHTML='';selection='';currentPlace=-1;hot='';schedule()}
function panelBase(inner,title=''){
 panel.dir=direction();panel.lang=lang;panel.innerHTML='<div class="panelTop">'+(title||'<span></span>')+round('dismiss','close',tr('Close panel','إغلاق اللوحة'))+'</div><div class="panelBody">'+inner+'</div>';panel.hidden=false;panel.scrollTop=0;tip.hidden=true;schedule()
}
function profile(id,which='Story'){
 const p=get(id);if(!p)return;
 if(p.privateProfile){privacySettings();return}
 currentPlace=-1;selection=id;tab=which;hov='';let par=get(p.parent),pa=p.family[0],path=p.family.map((q,i)=>b('person|'+q.id,'<span>'+esc(name(q))+'</span>',q===p?'sel':'')).join(icon('right',12));
 let pages=[...new Set([p.page,p.photo,...(p.also||[])])].filter(i=>i&&images.p[i]);
 const sources=pages.map(n=>b('page|'+n,'<img src="'+images.t[n]+'" alt=""><span><strong>'+esc(profilePage(n))+'</strong><small>'+pageNumber(n)+tr(' · 2018 edition',' · طبعة 2018')+'</small></span>'+icon('right',16),'sourcerow')).join('');
 const linked=people.filter(v=>v.relatedTo===p.id);
 const later=(p.references||[]).filter(k=>!base.sources[k].family&&!base.sources[k].record).map(k=>sourceLink(k,true)).join('');
 const kin=linked.map(v=>rowPerson(v,kinWord(v.relationship))).join('');
 const who=p.relatedTo?esc(kinOf(p)):tr('Generation ','الجيل ')+p.depth;
 const action=p.relatedTo?b('person|'+p.relatedTo,icon('branch')+' '+esc(name(get(p.relatedTo))),'solid'):b('locate|'+p.id,icon('branch')+tr(' Show in tree',' عرض في الشجرة'),'solid');
 let body='<div class="identity">'+(p.photo||p.portrait?b('media|x'+p.id,avatar(p,'large'),'',tr('View portrait','عرض الصورة')):avatar(p,'large'))+'<div><h2 dir="auto">'+esc(p.id==='b329'&&p.en==='Nabil'?tr(...base.bios.b329.title):name(p))+'</h2><span dir="auto" class="arab">'+esc(other(p))+'</span><small>'+who+(profileDates(p)?' · '+esc(profileDates(p)):'')+'</small></div></div>'+
 '<div class="actions">'+action+b('edit|'+p.id,icon('edit',15)+(base.publicEdition?tr(' Correct',' تصحيح'):tr(' Edit',' تعديل')),'soft')+'</div>'+
 options('tab',['Story','Family','Sources','Notes'],which)+(which==='Notes'?'':proofDesk.profileNote(p));
 const rel=storyBy(p).filter(isTimelineStory),geoLinks=places.map((x,i)=>x.people.includes(id)?b('place|'+i,icon('pin',15)+esc(tr(x.name,x.ar)),'tag'):'').join('');
 let portraitList=artifacts.filter(a=>a.ids.includes(id)&&a.group!=='Pages');
 let descend=b('focus|'+p.id,icon('fan',18)+tr(' Explore '+fmt(p.size-1)+' descendant'+(p.size===2?'':'s'),' عرض الذرّية · '+fmt(p.size-1))+icon('right',14),'branchbtn');
 if(which==='Story'){
  body+='<div class="kinEntry">'+b('roots|'+id,icon('layers',16)+tr('Ancestry','الأجداد'),'soft')+b('compare|'+id,icon('branch',16)+tr('Relationship','القرابة'),'soft')+'</div>';
  if(p.portrait)body+=bioStory(p);
  if(id==='b7')body+=memorialText();
  if(id==='b322')body+=grandFamily();
  if(id==='b329')body+=collaborationLink();
  body+=profileResearch(p,false);
  if(p.bookName)body+=b('page|'+p.page,icon('book',16)+'<span>'+tr('In the book','في الكتاب')+'</span> <bdi>'+esc(p.bookName.en)+'</bdi> · <bdi lang="ar">'+esc(p.bookName.ar)+'</bdi>'+icon('right',13),'printedName');
  if(!p.relatedTo)body+='<div class="trail">'+path+'</div>';
  if(!p.portrait&&id!=='b7'){
  if(p.note)body+='<p dir="auto">'+esc(memberNote(p))+'</p>';
  else if(lang==='ar')body+='<p>'+(par?'يرد اسم '+esc(name(p))+' تحت اسم '+esc(name(par))+' في فرع '+esc(name(pa))+'.'+(p.kids.length?' عدد الأبناء والبنات المسجّلين في الجيل التالي '+p.kids.length+'.':''):'يبدأ فرع مستقلّ في الشجرة باسم '+esc(name(p))+'.')+'</p>';
  else if(par)body+='<p>'+esc(p.en)+' appears under '+esc(par.en)+' in the '+esc(pa.en)+' branch.'+(p.kids.length?' The chart follows '+p.kids.length+' '+(p.kids.length===1?'child':'children')+' in the next generation.':'')+'</p>';
  else body+='<p>'+esc(p.en)+' heads an independent branch of the tree.</p>';
  }
  if(p.kids.length)body+=descend;
  if(kin)body+='<h3>'+tr('From the family notice','من نعي العائلة')+'</h3>'+kin;
  if(inFamily(p)&&fatherBranch(p))body+='<div class="row">'+familyCredit()+b('mine',icon('branch',15)+tr(' Nabil’s family',' عائلة نبيل'),'link')+'</div>';
  else if(inFamily(p))body+=b('tab|Sources',icon('book',15)+' '+familySource(),'link');
  else if(p.references?.length)body+='<div>'+sourceLink(p.references[0])+'</div>';
  if(p.context&&!p.portrait)body+='<p class="muted" dir="auto">'+esc(tr(p.context,p.contextAr||p.context))+'</p>';
  if(!p.portrait&&portraitList.length)body+='<h3>'+tr('Artifacts','صور ووثائق')+'</h3><div class="thumbs">'+portraitList.map(a=>b('media|'+a.key,'<img alt="'+esc(artTitle(a))+'" src="'+a.thumb+'">','',a.title)).join('')+'</div>';
  const lifeLinks=(p.born?eventLink('birth',p):'')+(hasDeath(p)?eventLink('death',p):'')+rel.map(s=>b('story|'+stories.indexOf(s),'<span><small>'+esc(storyWhen(s))+'</small>'+esc(storyTitle(s))+'</span>'+icon('right',15),'noteitem')).join('');
  if(lifeLinks)body+='<h3>'+tr('In the timeline','في التسلسل الزمني')+'</h3>'+lifeLinks;
  if(geoLinks)body+='<h3>'+tr('Places','الأماكن')+'</h3><div class="tags">'+geoLinks+'</div>';
  if(pages.length)body+='<h3>'+tr('From the book','من الكتاب')+'</h3>'+b('page|'+pages[0],'<img src="'+images.t[pages[0]]+'" alt=""><span><strong>'+esc(profilePage(pages[0]))+'</strong><small>'+pageNumber(pages[0])+'</small></span>'+icon('right',16),'sourcerow');
 }else if(which==='Family'){
  body+=b('compare|'+id,icon('branch',15)+tr(' Trace a relationship ',' تتبّع صلة القرابة ')+icon('right',14),'branchbtn trace');
  if(par)body+='<h3>'+(kin?tr('Father','الأب'):tr('Recorded parent','الأب أو الأم حسب السجلّ'))+'</h3>'+rowPerson(par);
  if(kin)body+='<h3>'+tr('From the family notice','من نعي العائلة')+'</h3>'+kin;
  if(p.relatedTo)body+='<h3>' +kinWord(p.relationship==='Mother'?'Son':'Husband')+'</h3>'+rowPerson(get(p.relatedTo));
  const pair=spouses.filter(arr=>arr.includes(id)).flat().filter(v=>v!==id);
  if(pair.length)body+='<h3>'+tr('Spouse','الزوج أو الزوجة')+'</h3>'+pair.map(k=>rowPerson(get(k))).join('');
  if(p.note)body+='<p dir="auto">'+esc(memberNote(p))+'</p>';
  if(p.kids.length)body+=descend;
  if(!p.relatedTo)body+='<h3>'+tr('Children','الأبناء والبنات')+' · '+p.kids.length+'</h3>'+p.kids.map(c=>rowPerson(c)).join('')+b('new|'+p.id,icon('add')+tr(' Add a child',' إضافة ابن أو ابنة'),'soft wide');
  if(par?.kids.length>1){
   const sibs=par.kids.filter(c=>c!==p);
   body+='<h3>'+tr('Siblings','الإخوة والأخوات')+' · '+sibs.length+'</h3>'+sibs.map(c=>rowPerson(c)).join('');
  }
  if(p.references?.length)body+=inFamily(p)?b('tab|Sources',icon('book',15)+' '+familySource(),'link'):sourceLink(p.references[0]);
  if(!p.relatedTo)body+='<h3>'+tr('Family line','سلسلة النسب')+'</h3><div class="trail">'+path+'</div>';
  const anchor=get(p.relatedTo)||p;
  body+=b('export|branch:'+anchor.id,icon('download',16)+tr('Download branch · GEDCOM','تنزيل الفرع · GEDCOM'),'soft wide')+
   '<p class="muted">'+tr('Includes ','يشمل الملف ')+'<bdi>'+esc(name(anchor))+'</bdi>'+tr(', recorded ancestors and descendants.',' والأسلاف والذرّية المسجّلين في الشجرة.')+'</p>';
 }else if(which==='Sources'){
  body+=profileResearch(p,true);
  if(p.contribution)body+='<h3>'+tr('Family contribution','مساهمة عائلية')+'</h3><p>'+tr('This entry was added to the shared tree after review. The source below records the change.','أُضيف هذا الملف إلى الشجرة المشتركة بعد المراجعة. يوثّق المصدر أدناه هذا التعديل.')+'</p>';
  if(p.userSource)body+='<h3>'+tr('Family source','مصدر من العائلة')+'</h3><p dir="auto">'+esc(p.userSource)+'</p>';
  if(inFamily(p))body+=familyCredit(true,p);
  if(base.bios[id]?.useDirectory){
   const card=base.notables.find(n=>n.profile===id);
   body+='<div class="figRefs">'+card.extra.map(sourceEntry).join('')+'</div>'
  }
  if(later)body+='<h3>'+tr('Profile sources','مصادر السيرة')+'</h3>'+later;
  if(p.portrait)body+=creditBlock(p)+b('portrait|'+id,icon('image')+tr('Replace portrait','تغيير الصورة'),'soft');
  if(p.context&&!p.portrait)body+='<p class="muted" dir="auto">'+esc(tr(p.context,p.contextAr||p.context))+'</p>';
  if(!p.documented&&!later&&!sources&&!p.userSource&&!inFamily(p))body+='<p>'+tr('This profile was added locally.','أُضيف هذا الملف على هذا الجهاز.')+'</p>';
  if(sources)body+='<h3>'+tr('Source pages','صفحات المصدر')+'</h3>'+sources+'<p class="muted">'+tr('Dr Mohamed Maalej, <span lang="ar">شجرة عائلة المعالج</span>. Sfax, second edition, January 2018. Names in Latin script are transliterations. Follow the arrows in the original chart to check each link.','الدكتور محمد المعالج، «شجرة عائلة المعالج»، صفاقس، الطبعة الثانية، جانفي 2018. نُقلت الأسماء من العربية إلى الأحرف اللاتينية. تتبّع الأسهم في الشجرة الأصلية للتحقّق من كلّ صلة.')+'</p>'
 }else body+='<h3>'+tr('Personal notes','ملاحظات شخصية')+'</h3><textarea id="personal" rows="7" dir="auto" placeholder="'+tr('Add a memory or a correction…','أضف ذكرى أو تصحيحًا…')+'">'+esc(p.usernote)+'</textarea><p class="muted">'+tr('Notes stay in this browser and are included in downloaded copies.','تُحفظ الملاحظات في هذا المتصفّح وتُدرج في النسخ المنزّلة.')+'</p>'+b('saveNote',tr('Save note','حفظ الملاحظة'),'solid wide');
 body+='<div class="privateLinks">'+b('protect|'+p.id,icon('shield',15)+tr('Request a privacy change','طلب تعديل الخصوصية'),'link')+'</div>';
 panelBase(body,p.page?pageLink(p.page):inFamily(p)?b('tab|Sources',icon('book',15)+' '+familySource(),'link'):p.references?.length?sourceLink(p.references[0]):'<small>'+tr('Added locally','أُضيف محليًا')+'</small>')
}
function placeCard(i){
 currentPlace=i;selection='';let q=places[i];if(!q)return;
 let hits=stories.filter(s=>s.place===q.name);
 let body='<h2>'+esc(tr(q.name,q.ar))+'</h2><div dir="auto" class="arab">'+esc(tr(q.ar,q.name))+'</div><p dir="auto">'+esc(lang==='ar'&&q.translation?q.translation:q.text)+'</p>'+(q.source?sourceLink(q.source):pageLink(q.page));
 if(q.people.length)body+='<h3>'+tr('People','الأشخاص')+'</h3>'+q.people.map(k=>rowPerson(get(k))).join('');
 if(hits.length)body+='<h3>'+tr('Events','الأحداث')+'</h3>'+hits.map(s=>'<div class="eventtext"><small>'+esc(storyWhen(s))+'</small><h4 dir="auto">'+esc(storyTitle(s))+'</h4><p dir="auto">'+esc(storySummary(s))+'</p>'+(s.source?sourceLink(s.source):pageLink(s.page))+'</div>').join('');
 panelBase(body,'<small>'+tr('Place in the family archive','من أماكن العائلة')+'</small>')
}
function hideModal(){veil.hidden=true;veil.innerHTML='';modal=''}
function dialog(content,cl=''){veil.dir=direction();veil.lang=lang;veil.innerHTML='<section class="dialog '+cl+'">'+content+'</section>';veil.hidden=false}
// Rank the match itself, then sort ties in the active language. A direct
// name match and a documented alias carry the same weight for every branch.
const profileCollators={en:new Intl.Collator('en',{sensitivity:'base',numeric:true}),ar:new Intl.Collator('ar',{sensitivity:'base',numeric:true})};
function compareNames(a,b){
 const compare=profileCollators[lang].compare;
 return compare(name(a),name(b))||compare(name(get(a.parent)||a),name(get(b.parent)||b))||compare(a.id,b.id);
}
function matchPeople(query,list=people){
 list=list.filter(p=>!p.privateProfile);
 let q=norm(query).replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).replace(/\b(ben|bin|bent|ibn)\b|(?:^|\s)(ابن|بن|بنت)(?=\s)/g,' ').trim(),words=q.split(/\s+/);
 if(!q)return [...list].sort(compareNames);
 let direct=[],result=[],other=[],last=[],fuzzy=[],similar=[];
 const alias=s=>s.replace(/m[ou]h[ae]mm?[ae]d/g,'mohamed').replace(/ahma?d|ahmet/g,'ahmed').replace(/ibraheem/g,'ibrahim').replace(/y[o]?[u]ss?[eu]f/g,'youssef').replace(/khadidja/g,'khadija').replace(/ة/g,'ه');
 const fold=alias(q.replace(/\s+/g,' '));let queryNoSurname=fold.replace(/(?:^| )(?:maalej|المعالج)(?= |$)/g,'').trim();if(!queryNoSurname)return [...list].sort(compareNames);
 for(let p of list){
  let names=norm([p.en,p.ar,p.bookName?.en,p.bookName?.ar].join(' ')),own=norm([names,p.born,p.died,p.page].join(' '));
  let paths=p.family.slice(-6).reverse();
  if([p.en,p.ar,short(p),p.bookName?.en,p.bookName?.ar,...(p.aliases||[])].some(n=>n&&(norm(n)===q||alias(norm(n))===queryNoSurname)))result.push(p);
  else if(words.length>1&&[paths.map(a=>short(a)).join(' '),paths.map(a=>a.ar).join(' ')].some(t=>(' '+alias(norm(t))+' ').startsWith(' '+queryNoSurname+' ')))direct.push(p);
  else if(words.every(w=>p.search.includes(w))){
   if(own.includes(words[0]))other.push(p);
   else if(names.includes(words.at(-1)))last.push(p)
  }else if(alias(names).includes(fold))similar.push(p);else if((norm(p.note).includes(q)||norm(p.noteAr).includes(q)))fuzzy.push(p)
 }
 return [result,direct,other,last,similar,fuzzy].flatMap(group=>group.sort(compareNames))
}
function search(pair=''){
 hideMenu();modal='search';dialog('<div class="finder">'+icon('search',22)+'<input type="search" dir="auto" id="query" autocomplete="off" placeholder="'+tr('Search names, ancestors or years','ابحث بالاسم أو باسم أحد الأجداد أو بالسنة')+'">'+round('cancel','close',tr('Close search','إغلاق البحث'))+'</div><div class="results"></div>','searchbox');
 let input=$('#query'),box=$('.results'),idx=-1;
 if(pair)input.placeholder=pair==='start'?tr('Choose the first person','اختر الشخص الأوّل'):tr('Find a relative of ','ابحث عن قريب لـ ')+name(get(pair));
 let limit=80;
 const display=(more=false)=>{idx=-1;let q=input.value.trim(),list=matchPeople(q).filter(p=>p.id!==pair),rows=list.slice(0,limit),sp=more?box.scrollTop:0;
 const hits=!pair&&q?publicMatches(q):'';
 box.innerHTML=hits+'<small>'+(q?tr(fmt(list.length)+' results','عدد النتائج '+fmt(list.length))+(list.length>limit?tr(' · '+limit+' shown',' · المعروض منها '+limit):''):tr('Name index · '+fmt(people.length)+' profiles','فهرس الأسماء · '+fmt(people.length)+' ملفًا'))+'</small>'+rows.map(p=>rowPerson(p)).join('')+(list.length||hits?'':'<p>'+tr('Try a shorter name, its Arabic spelling or a name from the previous generation.','جرّب جزءًا من الاسم أو اكتبه بالأحرف اللاتينية أو ابحث باسم أحد الوالدين.')+'</p>');if(rows.length<list.length){
  let moreButton=document.createElement('button');moreButton.className='soft wide';moreButton.textContent=tr('More results','المزيد من النتائج');moreButton.onclick=()=>{limit+=80;display(true)};box.append(moreButton)
 }
 box.scrollTop=sp;
 if(pair){
  box.querySelector('small').textContent=(pair==='start'?tr('First person','الشخص الأوّل'):tr('Relationship to ','صلة القرابة مع ')+name(get(pair)))+(q?tr(' · '+rows.length+' shown',' · عدد النتائج المعروضة '+rows.length):'');
  box.querySelectorAll('.personrow').forEach((el,i)=>{el.dataset.go=pair==='start'?'compare|'+rows[i].id:'connection|'+pair+','+rows[i].id})
 }
 };
 input.oninput=()=>{limit=80;display()};input.onkeydown=e=>{let r=$$('.results .personrow,.results .publicHit');if(e.key==='Enter')r[Math.max(0,idx)]?.click();
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();r[idx]?.classList.remove('current');idx=clamp(idx+(e.key==='ArrowDown'?1:-1),0,r.length-1);if(r[idx]){r[idx].classList.add('current');r[idx].scrollIntoView({block:'nearest'})}}};
 display();input.focus()
}
function directory(){
 let list=(focusID?people.filter(p=>(get(p.relatedTo)||p).family.includes(get(focusID))):[...people]);
 main.innerHTML='<div class="directory" dir="'+direction()+'" lang="'+lang+'"><h2>'+(focusID?esc(name(get(focusID)))+' · ':'')+tr('Name index','فهرس الأسماء')+'</h2><div class="finder">'+icon('search')+'<input type="search" dir="auto" placeholder="'+tr('Filter names, ancestors or years','تصفية حسب الاسم أو الأجداد أو السنة')+'"></div><div class="idx"></div></div>';
 let n=0,el=$('.idx'),q=$('.directory input');
 function fill(){let r=matchPeople(q.value,list);n=Math.min(n,Math.max(0,r.length-1));el.innerHTML='<div class="row between"><small>'+(r.length?'<bdi dir="ltr">'+(n+1)+'–'+Math.min(n+60,r.length)+'</bdi>'+tr(' of ',' من ')+fmt(r.length):tr('No results','لا توجد نتائج'))+'</small><div class="row">'+(n?'<button class="round prev" aria-label="'+tr('Previous page','الصفحة السابقة')+'">'+icon('left')+'</button>':'')+(n+60<r.length?'<button class="round next" aria-label="'+tr('Next page','الصفحة التالية')+'">'+icon('right')+'</button>':'')+'</div></div>'+r.slice(n,n+60).map(p=>rowPerson(p)).join('');for(let k of ['prev','next']){let z=$('.idx .'+k);if(z)z.onclick=()=>{n+=k==='next'?60:-60;fill();main.scrollTop=0}}}
 q.oninput=()=>{n=0;fill()};fill()
}
function editForm(id='',parent=''){
 const p=get(id)||{};let par=get(parent);modal='edit';
 const field=(k,l,required=false)=>'<label>'+l+'<input name="'+k+'" dir="auto" maxlength="'+(k==='userSource'?5000:100)+'"  value="'+esc(p[k])+'" '+(required?'required':'')+'></label>';
 const title=id?tr('Edit profile','تعديل الملف'):par?tr('Add a child','إضافة ابن أو ابنة'):tr('Add a family member','إضافة فرد من العائلة');
 dialog('<div class="row between"><h3 dir="auto">'+title+'</h3>'+round('cancel','close',tr('Cancel','إلغاء'))+'</div>'+(p.portrait?b('portrait|'+id,icon('image')+tr('Replace portrait','تغيير الصورة'),'link'):'')+'<form dir="'+direction()+'">'+field('en',tr('Name in Latin script','الاسم بالأحرف اللاتينية'))+field('ar',tr('Arabic name','الاسم بالعربية'))+'<div class="row">'+field('born',tr('Birth','الميلاد'))+field('died',tr('Death','الوفاة'))+'</div><small>'+tr('Year or full date','السنة أو التاريخ الكامل')+' · <bdi dir="ltr">YYYY &nbsp; / &nbsp; YYYY-MM-DD</bdi></small>'+(!id?'<div id="parentpick"></div>':'')+field('userSource',tr('Source for this update (optional)','مصدر التعديل (اختياري)'))+'<label>'+tr('Personal notes','ملاحظات شخصية')+'<textarea name="usernote" dir="auto" rows="3">'+esc(p.usernote)+'</textarea></label><p class="muted">'+tr('Saved in this browser. Download the interactive archive to transfer changes to another device.','يُحفظ التعديل في هذا المتصفح. يمكن تنزيل الأرشيف التفاعلي لنقل التعديلات إلى جهاز آخر.')+'</p><div class="editError" role="alert"></div><button class="solid wide" type="submit">'+tr('Save profile','حفظ الملف')+'</button></form>');
 function pickPar(){
  if(id)return;
  let cont=$('#parentpick');cont.innerHTML=par?'<label>'+tr('Parent','الأب أو الأم')+'</label>'+rowPerson(par)+'<button type="button" class="link resetpar">'+tr('Change parent','تغيير الأب أو الأم')+'</button>':'<label>'+(cont.closest('form').dataset.parentRequired?tr('Choose a parent','اختر الأب أو الأم'):tr('Parent · leave blank for a new branch','الأب أو الأم · اترك الحقل فارغًا لبدء فرع جديد'))+'<input type="search" placeholder="'+tr('Find a parent','ابحث عن الأب أو الأم')+'" autocomplete="off" dir="auto"></label><div class="paropts"></div>';
  if(par){cont.querySelector('.personrow').removeAttribute('data-go');$('.resetpar').onclick=()=>{par=null;pickPar()}}
  else{
   let u=cont.querySelector('input');u.oninput=()=>{
    let opts=u.value.trim()?matchPeople(u.value).filter(x=>!x.relatedTo).slice(0,30):[];$('.paropts').innerHTML=opts.map(q=>rowPerson(q)).join('')||(u.value.trim()?'<p>'+tr('No match. Try a shorter name.','لا توجد نتيجة. جرّب جزءًا من الاسم.')+'</p>':'');$$('.paropts button').forEach((el,i)=>{el.removeAttribute('data-go');el.onclick=()=>{par=opts[i];pickPar()}});u.setCustomValidity(u.value.trim()?tr('Select a parent from the results or clear this field.','اختر الأب أو الأم من النتائج، أو امسح محتوى الحقل.'):'')
   }
  }
 }
 pickPar();let form=veil.querySelector('form');form.onsubmit=e=>{
 e.preventDefault();
 let data=Object.fromEntries(new FormData(form));
 const error=message=>{$('.editError').textContent=message};
 for(const key of ['en','ar','born','died'])data[key]=data[key].trim();
 if(!data.en&&!data.ar)return error(tr('Enter a name in either language.','أدخل اسماً بالعربية أو بالأحرف اللاتينية.'));
 if(!data.en)data.en=data.ar;
 if(form.dataset.parentRequired&&!par)return error(tr('Choose a parent first.','اختر الأب أو الأم أولاً.'));
 for(const key of ['born','died']){
  data[key]=data[key].replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15));
  if(data[key]!==String(p[key]||'')&&!familyDate(data[key])&&!/^(?:c\. |~|about |abt )\d{4}\??$/i.test(data[key]))
   return error(tr('Use a valid year or date through today.','أدخل سنة أو تاريخاً صحيحاً حتى اليوم.'));
 }
 if(wrongOrder(data.born,data.died))return error(tr('Death cannot precede birth.','تاريخ الوفاة يسبق الميلاد.'));
 if(form.familySignature)data.received=[...p.received||[],form.familySignature];
 if(id&&p.given&&data.en!==p.en)data.given=data.en.split(' ')[0];
 if(id&&p.givenAr&&data.ar!==p.ar)data.givenAr=data.ar.split(' ')[0];
 let k=id||'u'+Date.now();
 const datesChanged=new Set(p.editedDates||[]);
 for(const key of ['born','died'])if((p[key]||'')!==data[key])datesChanged.add(key);
 if(p.deathSource)data.overrideDeath=true;
 data.editedDates=[...datesChanged];
 edits[k]={...(edits[k]||{}),...data,changedAt:new Date().toISOString(),...(!id?{id:k,newEntry:true,parent:par?.id||null}:{})};
 saveEdits();indexPeople();hideModal();if(!id)focusID='';render();profile(k);if(data.usernote)profile(k,'Notes')};
 form.elements[tr('en','ar')].focus()
}
function saveNote(){let id=selection,p=get(id);p.usernote=$('#personal').value;edits[id]={...edits[id],usernote:p.usernote,changedAt:new Date().toISOString()};saveEdits()}
// A hosted copy serves scans separately. Re-embed them in an offline download.
async function embeddedGraphics(){
 const copy={},queue=[];
 for(const [group,items] of Object.entries(images)){
  copy[group]={...items};
  for(const [key,url] of Object.entries(items))if(url.startsWith('media/'))queue.push({group,key,url})
 }
 if(queue.length){
  toast(tr('Preparing the offline archive…','جارٍ إعداد نسخة الأرشيف…'));
  const load=async()=>{
   while(queue.length){
    const {group,key,url}=queue.pop();
    const response=await fetch(url,{mode:'same-origin'});
    if(!response.ok)throw new Error('Missing scan');
    const blob=await response.blob();
    if(!blob.type.startsWith('image/'))throw new Error('Invalid scan');
    copy[group][key]=await new Promise((resolve,reject)=>{
     const reader=new FileReader();
     reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob)
    })
   }
  };
  await Promise.all(Array.from({length:6},load))
 }
 return copy
}
async function download(type){
 if(type==='print'){if(view!=='Summary')change('Summary');setTimeout(()=>window.print(),200);return}
 let text,ext=type,mime='text/plain;charset=utf-8',fileStem='Maalej';
 if(type==='branch'||type.startsWith('branch:')){
  const focus=get(type==='branch'?(focusID||(view==='Mine'?'b329':selection)):type.slice(7));
  if(!focus){toast(tr('Choose a profile and open Family to download a branch.','اختر ملفًا وافتح قسم العائلة لتنزيل الفرع.'));return}
  const anchor=get(focus.relatedTo)||focus;
  const line=new Set(people.filter(p=>anchor.family.includes(p)||p.family.includes(anchor)).map(p=>p.id));
  // A notice-only parent or spouse needs the referenced person in the same export.
  const selected=people.filter(p=>line.has(p.id)||line.has(p.relatedTo));
  const references=new Set(selected.flatMap(p=>p.references||[]));
  ext='ged';
  fileStem=anchor.id==='b329'?'Nabil-Maalej':'Maalej-'+anchor.id;
  text=makeGed(selected,Object.fromEntries(Object.entries(base.sources).filter(([k])=>references.has(k))));
 }else if(type==='ged')text=makeGed(people,base.sources);
 else if(type==='csv'){
  let cell=x=>{let s=String(x??'');return '"'+(/^[\s]*[=+@-]/.test(s)?"'":'')+s.replace(/"/g,'""')+'"'};
  text='\ufeff'+[['ID','Name','Arabic','Parent ID','Parent','Generation','Birth','Death','Page','Other pages','Notes','الملاحظات','Personal notes','Source supplied by family','Relationship','Related profile ID','Published sources','Book name','Arabic book name','Death recorded','Death record page','Reader eulogy'],...people.map(p=>[p.id,p.en,p.ar,p.parent,get(p.parent)?.en,p.depth,p.born,p.died,p.page,(p.also||[]).join(', '),[p.note,p.context].filter(Boolean).join(' '),[p.noteAr,p.contextAr].filter(Boolean).join(' '),p.usernote,[inFamily(p)?base.sources.family.title:'',p.userSource].filter(Boolean).join(' | '),p.relationship,p.relatedTo,(p.references||[]).map(k=>base.sources[k].url).filter(Boolean).join(' | '),p.bookName?.en,p.bookName?.ar,hasDeath(p)?'Yes':'',p.deathRecord?.page,p.eulogy])].map(r=>r.map(cell).join(',')).join('\r\n');mime='text/csv;charset=utf-8'
 }else{
  let records=people.map(({family,kids,search,size,height,depth,group,pic,newEntry,...p})=>p);
  let html=document.documentElement.cloneNode(true);for(let c of html.querySelectorAll('body > :not(script)')){c.innerHTML='';c.removeAttribute('style');if(!['MAIN','HEADER','FOOTER'].includes(c.tagName))c.hidden=true}
  html.querySelector('#privateLine')?.remove();
  html.querySelector('#dnaCredit')?.remove();
  try{
   const index=html.querySelector('#pageArchive');
   if(index?.dataset.file){
    index.textContent=JSON.stringify(await documentArchive.load()).replace(/<\//g,'<\\/');
    delete index.dataset.file
   }
   html.querySelector('#graphics').textContent=JSON.stringify(await embeddedGraphics())
  }
  catch{toast(tr('Could not download every scan. Check your connection and try again.','تعذّر تنزيل جميع الصور. تحقّق من الاتصال وحاول مجدّدًا.'));return}
  html.querySelector('#records').textContent=JSON.stringify({...base,people:records}).replace(/<\//g,'<\\/');
  html.querySelector('body > script:last-of-type').textContent=html.querySelector('body > script:last-of-type').textContent.replace(/const lskey='[^']*'/,"const lskey='maalej."+Date.now()+"'");
  text='<!doctype html>'+html.outerHTML;mime='text/html;charset=utf-8'
 }
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:mime}));a.download=fileStem+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}

const generationGap=(n,afterPreposition=false)=>n===1?'جيل واحد':n===2?(afterPreposition?'جيلين':'جيلان'):n+(n<11?' أجيال':' جيلًا');
function connection(a,bid){
 const p=get(a),q=get(bid);
 if(!p||!q)return;
 const common=p.family.filter(r=>q.family.includes(r)).at(-1),partners=spouses.some(link=>link.includes(a)&&link.includes(bid));
 let body='<div class="paired">'+personLink(a)+'<span>&amp;</span>'+personLink(bid)+'</div>';
 if(p.relatedTo||q.relatedTo){
  const start=get(p.relatedTo)||p,end=get(q.relatedTo)||q;
  const meet=start.family.filter(r=>end.family.includes(r)).at(-1);
  const links=[p,q].filter(r=>r.relatedTo);
  body+='<h2>'+tr('Family connections','صلات القرابة')+'</h2>'+links.map(r=>'<p>'+esc(name(r))+' '+esc(tr('is the '+r.relationship.toLowerCase()+' of '+name(get(r.relatedTo)),kinOf(r)))+'.</p>').join('');
  if(meet){
   const up=start.family.slice(meet.depth-1).reverse(),down=end.family.slice(meet.depth);
   const chain=[...up,...down].map((r,i)=>[r,i===0?(p.relatedTo?(p.relationship==='Mother'?'Son':'Husband'):''):i<up.length?'Parent':'Child']);
   if(p.relatedTo)chain.unshift([p,'']);
   if(q.relatedTo)chain.push([q,q.relationship]);
   body+='<div class="route">'+chain.map(([r,label])=>'<div>'+(label?'<small>'+kinWord(label)+'</small>':'')+rowPerson(r)+'</div>').join('')+'</div>';
  }else body+='<p>'+tr('No further link between these branches has been documented.','لم تُوثّق صلة أخرى بين هذين الفرعين.')+'</p>';
  body+=sourceLink(links[0].references[0])+b('compare|'+a,tr('Choose another relative','اختر قريبًا آخر'),'soft wide');
  return panelBase(body,b('person|'+a,icon('left',15)+esc(name(p)),'link'))
 }
 if(partners)body+='<p>'+tr('The book identifies these two people as spouses.','يذكر الكتاب أنّهما زوجان.')+'</p>';
 if(!common){
  body+='<h3>'+tr('No common ancestor recorded','لم يُسجّل جدّ مشترك')+'</h3><p>'+tr('The charts place these people in separate lines. Their earliest recorded ancestors are shown below. The family book leaves the connection open.','تضع الشجرة هذين الشخصين في فرعين مختلفين. يظهر أدناه أقدم جدّ مسجّل لكلّ منهما. لم يحدّد كتاب العائلة صلة بين الفرعين.')+'</p>'+rowPerson(p.family[0])+rowPerson(q.family[0]);
 }else{
  let x=p.depth-common.depth,y=q.depth-common.depth,u=Math.min(x,y),delta=Math.abs(x-y);
  const nth=n=>n+(n>10&&n<14?'th':({1:'st',2:'nd',3:'rd'}[n]||'th'));
  let label='';if(!x||!y)label=tr('Direct family line','نسب مباشر');
  else if(u===1&&delta===0)label=tr('Siblings','إخوة');
  else if([a,bid].includes('b7')&&[a,bid].includes('b335'))label=tr('Great-uncle and great-nephew','عمّ الأب وحفيد أخيه');
  else if(u===1)label=tr('Through a sibling’s line','قرابة عن طريق أخ أو أخت');
  else if(lang==='ar')label='قرابة عبر جدّ مشترك'+(delta?' · فارق الأجيال '+delta:'');
  else label=(['','First','Second','Third','Fourth','Fifth','Sixth'][u-1]||nth(u-1))+' cousins'+(delta?(', '+(['','once','twice'][delta]||delta+' times')+' removed'):'');
  body+='<h2>'+label+'</h2>';
  if([a,bid].includes('b7')&&[a,bid].includes('b335'))body+='<p dir="auto">'+tr('Abdelkader was the brother of Mohammed, Nabil’s father. Their father was Ahmed, son of Haj Ali.','عبد القادر هو أخو محمد والد نبيل. ووالدهما إحمد بن الحاج علي.')+'</p>';
  else if(!u){
   let desc=x?p:q,ancestor=x?q:p;
   body+='<p>'+esc(tr(ancestor.en+' is '+(delta===1?'the recorded parent of ':delta+' generations above ')+desc.en,
    delta===1?'تسجّل الشجرة '+name(ancestor)+' أحد والدي '+name(desc):'ينحدر '+name(desc)+' من '+name(ancestor)+'، والفارق بينهما '+generationGap(delta)))+'.</p>'
  }else if(x===1&&y===1)body+='<p>'+esc(tr(p.en+' and '+q.en+' are both listed as children of '+common.en,'تسجّل الشجرة '+name(p)+' و'+name(q)+' ضمن أبناء '+name(common)))+'.</p>';
  else if(lang==='ar')body+='<p>'+esc('يلتقي الفرعان عند '+name(common)+'، على بُعد '+generationGap(x,true)+' من '+name(p)+' و'+generationGap(y,true)+' من '+name(q))+'.</p>';
  else body+='<p>Both lines meet at '+esc(common.en)+', '+x+' generation'+(x===1?'':'s')+' above '+esc(p.en)+' and '+y+' above '+esc(q.en)+'.</p>';
  let path1=p.family.slice(common.depth-1).reverse(),path2=q.family.slice(common.depth);
  body+='<div class="route">'+[...path1,...path2].map((r,i)=>'<div class="'+(r===common?'junction':'')+'">'+(i?'<small>'+(i<path1.length?'↑ &nbsp; '+kinWord('Parent'):'↓ &nbsp; '+kinWord('Child'))+'</small>':'')+rowPerson(r,(r===common?(u?tr('Shared ancestor · ','جدّ مشترك · '):tr('Ancestor · ','أصل النسب · ')):'')+(r.page?pageNumber(r.page):inFamily(r)?familySource():r.contribution?tr('Family contribution','مساهمة عائلية'):tr('Added locally','أُضيف محليًا')))+'</div>').join('')+'</div>';
  body+='<p class="muted">'+tr('This path follows recorded parent links. The charts can omit a second parent or other connections.','يعتمد المسار على صلات النسب المسجّلة. قد لا تذكر الشجرة الوالد الآخر أو بعض صلات القرابة.')+'</p>'
 }
 body+=b('compare|'+a,tr('Choose another relative','اختر قريبًا آخر'),'soft wide');
 panelBase(body,b('person|'+a,icon('left',15)+esc(name(p)),'link'))
}
