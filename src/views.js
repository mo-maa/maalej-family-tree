const sourceAnchor=(s,full=false)=>s.tribute?'<span class="ref recordRef">'+tr('Family tribute in Arabic · February 2026','كلمة تأبين بالعربية نقلتها العائلة · فيفري 2026')+'</span>':s.family?'<span class="ref">'+tr('Family account','رواية العائلة')+'</span>': '<a class="ref'+(full?' recordRef':'')+'" href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"><span>'+(full?'<b dir="auto">'+esc(s.title)+'</b>':'')+esc([s.publisher,s.date].filter(Boolean).join(' · '))+'</span>'+icon('expand',15)+'</a>';
const sourceLink=(key,full=false)=>sourceAnchor(base.sources[key],full);
// The book's ar field contains a short original quotation, not the full summary.
const updateAr={
 cairo:{title:'انتخاب محمد صالح المعالج في القاهرة',proof:'يذكر كتاب العائلة دور محمد صالح في قطاع النشر. ويستعمل المقال الصحفي الصيغة اللاتينية «Mohamed Saleh» ويشير إلى منصبه السابق في الاتحاد التونسي. وتورد قوائم مجلس إدارة اتحاد الناشرين العرب اسمه بالعربية واسم دار النشر «كنوز».'},
 zouheir:{title:'في ذكرى زهير المعالج',proof:'تتطابق الصفحة 26 مع النعي في اسم والده الطاهر وأسماء أبنائه وسيم ومحمد الطاهر وهاني وإخوته وأخواته الستة. والتاريخ الوارد في النعي هو تاريخ نشره، أمّا يوم الوفاة بالتحديد فغير معلوم.'}
};
const arabicYear=d=>String(d).replace(/^c[.]\s*/,'نحو ');
const storyWhen=s=>tr(s.when,s.arWhen||arabicYear(s.when).replace(/\b(Jan|Feb|Nov)\b/g,m=>({Jan:'جانفي',Feb:'فيفري',Nov:'نوفمبر'}[m])));
const storyTitle=s=>tr(s.title,s.arTitle||updateAr[s.source]?.title||s.title);
const storySummary=s=>tr(s.text,s.arSummary||(s.source&&s.ar)||s.text);
function reviewedMembers(){
 const members=people.filter(p=>p.contribution).sort((a,b)=>name(a).localeCompare(name(b),lang));
 if(!members.length)return '';
 return '<details class="review additions" dir="'+direction()+'" open><summary>'+
  tr('Reviewed additions','إضافات اعتمدتها العائلة')+' · '+fmt(members.length)+'</summary>'+
  members.map(p=>rowPerson(p,tr('Recorded parent · ','الأب أو الأم · ')+name(get(p.parent)))).join('')+'</details>';
}
const archiveTrails={
 said:['Compare the 1598 sources','قارن مصادر سنة 1598'],trade:['Read the five charters','اقرأ العقود الخمسة'],
 sheikhs:['Compare the sheikhs’ records','قارن وثائق المشيخة'],medina:['Explore the Medina records','وثائق المدينة المنوّرة'],
 waqf:['Trace the registers','تتبّع الدفاتر']
};
function storyEvidence(s){
 return s.archiveTrail?'<div class="citationGroup">'+(s.needsReview?documentArchive.flag():'')+documentArchive.btn(s.archiveTrail,...archiveTrails[s.archiveTrail])+proofDesk.trail(s.archiveTrail)+'</div>':''
}
function storyEntry(s){
 if(s.plate){
  const control='archive|'+s.archiveTrail;
  return '<article class="citedStory" id="story-'+stories.indexOf(s)+'"><div class="year">'+esc(storyWhen(s))+'</div>'+
   b(control,'<img loading="lazy" src="'+images.x[s.plate]+'" alt="'+esc(storyTitle(s))+'">','storyImage arcPhoto')+
   '<div class="copy">'+(!s.needsReview?'<p class="arcContext">'+tr('Historical context','سياق تاريخي')+'</p>':'')+
   '<h2>'+esc(storyTitle(s))+'</h2><p>'+esc(storySummary(s))+'</p>'+storyEvidence(s)+'</div></article>'
 }
 // A source may mention a name without identifying anyone on the tree.
 if(s.citation){
  const record=base.evidence.find(r=>r.key===s.citation);
  return '<article id="story-'+stories.indexOf(s)+'" class="citedStory"><div class="year">'+esc(storyWhen(s))+'</div>'+
   '<div class="storyImage"><div class="sourceQuotation" lang="ar" dir="rtl">'+crest()+'<span>«'+esc(s.excerpt)+'»</span><small>كتاب الأجوبة · ص 307</small></div></div>'+
   '<div class="copy"><h2>'+esc(storyTitle(s))+'</h2><p>'+esc(storySummary(s))+'</p><div class="row">'+
   b('recordPage|'+record.index,icon('book',16)+tr('View record','عرض الوثيقة'),'link')+
   dnaSource(record.url,tr('Read page 307','اقرأ الصفحة 307'))+'</div>'+storyEvidence(s)+'</div></article>'
 }
 let img=s.scan?'x'+s.scan:s.image||({3:'xa5',6:s.year===1994?'xa4':'q20',9:s.year===1932?'p31':'q38',75:s.year===2002?'xa107':'p1',58:'xd19',54:'xd17',71:'q71',72:'q72',73:'q73'}[s.page]||'p'+s.page);
 let placeIndex=places.findIndex(q=>s.place===q.name);
 let media=b('media|'+img,'<img loading="lazy" class="'+(s.career?s.image:'')+'" src="'+(img[0]==='p'?images.t[img.slice(1)]:images.x[img[0]==='x'?img.slice(1):img])+'" alt="'+esc(s.digitization?tr('The painted family tree on page 16','شجرة العائلة المرسومة في الصفحة 16'):s.source&&!s.career?(s.image?tr('Family portrait from page 37','صورة عائلية من الصفحة 37'):tr('Family chart on page ','شجرة العائلة في الصفحة ')+s.page):storyTitle(s))+'">','storyImage');
 let byline=s.source?sourceLink(s.source):'';
 if(s.source&&base.sources[s.source]?.record)byline=b('recordPage|'+s.source.slice(3),icon('book')+tr('View record','عرض الوثيقة'),'link');
 let proof=s.proof?'<details class="proof"><summary dir="auto">'+tr('Evidence for this match','أدلّة تطابق الهوية')+'</summary><p>'+esc(tr(s.proof,s.arProof||updateAr[s.source]?.proof||s.proof))+'</p>'+b('page|'+s.page,icon('book',15)+tr(' Compare page ',' قارن بالصفحة ')+s.page+' · 2018','link')+'</details>':'';
 let info=s.digitization?b('about',icon('book',15)+tr('About the archive','عن الأرشيف'),'link'):!s.source&&s.page?pageLink(s.page):'';
 return '<article id="story-'+stories.indexOf(s)+'"><div class="year">'+esc(storyWhen(s))+'</div>'+media+
 '<div class="copy"><h2 dir="auto">'+esc(storyTitle(s))+'</h2><p dir="auto" lang="'+lang+'">'+esc(storySummary(s))+'</p>'+
 peopleLinks(s.people)+'<div class="row">'+byline+info+(placeIndex===-1?'':b('place|'+placeIndex,icon('pin',14)+esc(lang==='ar'?places[placeIndex].ar:s.place),'link'))+'</div>' +storyEvidence(s)+(s.year===1932?medinaLink():'')+proof+'</div></article>'
}
