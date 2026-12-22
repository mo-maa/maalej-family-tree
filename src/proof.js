// Evidence status belongs to one proposition. A checked text, profile or
// accepted contribution never gives every claim about that person a status.
const proofDesk=(()=>{
 let key='';
 const cases=()=>base.proof||[];
 const copy=x=>esc(tr(...x));
 const labels={
  supported:['Supported · review pending','مؤيّد بقرائن · قيد المراجعة'],
  open:['Open question','سؤال مفتوح'],rejected:['Reading ruled out','قراءة مستبعدة'],
  conflict:['Conflicting evidence','تعارض الأدلّة'],proved:['Established in this project','ثابت وفق مراجعة المشروع'],
  recorded:['Recorded · unassessed','مسجّل · لم يُقيّم بعد'],
  original:['Original record','وثيقة أصلية'],authored:['Authored account','رواية مؤلّفة'],derivative:['Copy or description','نسخة أو وصف'],
  primary:['Firsthand information','معلومة عن مشاهدة'],secondary:['Secondhand information','معلومة منقولة'],unknown:['Informant unknown','المُخبِر غير معلوم'],
  direct:['Direct evidence','دليل مباشر'],indirect:['Indirect evidence','دليل غير مباشر'],negative:['Significant absence','غياب ذو دلالة'],context:['Context','سياق']
 };
 const label=k=>copy(labels[k]);
 const btn=(id='',text=tr('How we assess evidence','كيف نقيّم الأدلّة'))=>b('proof|'+id,icon('book',15)+text,'link proofLink');
 const caseFor=id=>cases().find(c=>c.key===id);
 const trail=id=>caseFor(id)?btn(id,tr('Read the assessment','اقرأ التقييم')):'';
 const row=id=>cases().filter(c=>c.sources.some(s=>s.archive===id)).map(c=>trail(c.key)).join('');
 const match=(p,q)=>cases().find(c=>c.relation&&c.relation[0]===p.id&&c.relation[1]===q.id&&p.parent===q.id);
 function parentAssessment(p){
  const parent=get(p.parent),claim=parent&&match(p,parent);
  return claim?label(claim.status):''
 }
 function profileNote(p){
  const par=get(p.parent);
  const primary=par&&match(p,par),other=cases().filter(c=>c.subject===p.id||c.relation?.[1]===p.id);
  if(!par&&!other.length&&!p.relatedTo)return '';
  const title=par?tr('Parent link','صلة النسب'):p.relatedTo?tr('Family link','صلة عائلية'):tr('Related questions','أسئلة ذات صلة');
  return '<div class="proofNote"><strong>'+title+(par||p.relatedTo?' · '+label(primary?.status||'recorded'):'')+'</strong>'+
   (primary?btn(primary.key,copy(primary.question)):par||p.relatedTo?btn():'')+
   other.map(c=>btn(c.key,copy(c.question))).join('')+'</div>'
 }
 function chain(lines){
  const pairs=lines.flatMap(path=>path.slice(1).map((q,i)=>[path[i],q]));
  if(!pairs.length)return '';
  const items=pairs.map(([a,d])=>{
   const claim=match(a,d)||match(d,a);
   const names=[a,d].map(p=>'<bdi>'+esc(name(p))+'</bdi>').join(' · ');
   return '<li>'+names+'<br>'+(claim?btn(claim.key,label(claim.status)):label('recorded'))+'</li>'
  });
  const count=pairs.filter(([a,d])=>(match(a,d)||match(d,a))?.status==='proved').length;
  return '<details class="proofChain"><summary>'+tr('Evidence for each link','أدلّة كلّ صلة')+' · '+
   tr(count+' of '+pairs.length+' established',count+' من '+pairs.length+' ثبتت بالمراجعة')+'</summary><ol>'+items.join('')+'</ol>'+btn()+'</details>'
 }
 const url=()=>'#proof'+tr('','-ar')+(key?'?case='+key:'');
 function select(id){key=caseFor(id)?.key||''}
 function open(id){
  select(id);
  if(typeof history!=='undefined'&&location.protocol!=='file:'){
   if(view==='Records'&&filterDocs!=='index')history.replaceState(null,'','#records'+tr('','-ar')+(findDoc?'?q='+encodeURIComponent(findDoc):''));
   if(view==='History'||view==='Timeline')history.replaceState(null,'','#'+(view==='History'?'history':'stories')+tr('','-ar'));
   if(location.hash!==url())history.pushState(null,'',url())
  }
  change('Proof');
  if(key){$('#assessment')?.focus?.({preventScroll:true});$('#assessment')?.scrollIntoView?.({block:'start'})}
 }
 const link=(href,title)=>'<a target="_blank" rel="noopener noreferrer" href="'+href+'">'+title+' ↗</a>';
 function method(){
  const steps=[
   ['Search broadly','توسيع البحث','Define one question. Log the collections, years, variant names, gaps and unsuccessful searches. Explain where a missing entry would have been expected.','حدّد سؤالًا واحدًا وسجّل المجموعات والسنوات وصيغ الأسماء والثغرات والبحوث التي لم تثمر. بيّن متى كان يُنتظر ورود الاسم.'],
   ['Cite each fact','توثيق كلّ معلومة','Give the creator, title, date, repository, series and exact file, page or image. Quote the words that matter. Distinguish what you saw from what a catalogue, index or machine reading reports.','اذكر المنشئ والعنوان والتاريخ وجهة الحفظ والسلسلة ورقم الملفّ أو الصفحة أو الصورة. انقل العبارة المهمّة وميّز ما عاينته عمّا نقله فهرس أو قراءة آلية.'],
   ['Compare the evidence','مقارنة الأدلّة','Ask who supplied each fact and how they knew it. Compare names, relatives, occupation, place and chronology. Trace copies to their common source. Several independent clues can make a case even without a direct statement.','مَن قدّم المعلومة وكيف عرفها؟ قارن الأسماء والأقارب والمهنة والمكان وتسلسل الأحداث. ارجع بالنُسخ إلى أصلها المشترك. قد تكفي قرائن مستقلّة متضافرة وإن غاب التصريح المباشر.'],
   ['Resolve conflicts','حلّ التعارض','Explain competing readings, incompatible dates and possible namesakes. Keep the claim open while a material conflict remains.','فسّر اختلاف القراءات وتعارض التواريخ واحتمال تشابه الأسماء. يبقى السؤال مفتوحًا ما دام التعارض المؤثّر قائمًا.'],
   ['Write a conclusion','تعليل النتيجة','Show why the evidence answers this particular question and address other plausible explanations. Each generation, identity and event needs its own reasoning.','بيّن كيف تجيب الأدلّة عن السؤال وناقش التفسيرات الأخرى المحتملة. لكلّ جيل وهوية وواقعة تعليل مستقلّ.']
  ];
  return '<details class="proofMethod"><summary>'+tr('The five tests of genealogical proof','المعايير الخمسة لإثبات النسب')+'</summary><ol>'+
   steps.map(([en,ar,e,a])=>'<li><strong>'+tr(en,ar)+'</strong><p>'+tr(e,a)+'</p></li>').join('')+'</ol><p>'+
   tr('A surname or a shared Y haplogroup alone cannot identify an ancestor. DNA needs consent, a specific question and documentary context. Keep genetic data out of public submissions.','لا يكفي اشتراك اللقب أو السلالة الأبوية لتعيين جدّ بعينه. تتطلّب دراسة الحمض النووي موافقة وسؤالًا محدّدًا ووثائق للمقارنة. لا تضع بيانات وراثية في المساهمات العلنية.')+'</p><p>'+
   tr('The project follows the Genealogical Proof Standard. An established finding requires a dated maintainer review of all five tests. This is a project decision. Each lineage society makes its own admission decisions.','يسترشد المشروع بمعيار إثبات الأنساب. يتطلّب اعتماد نتيجة مراجعة مؤرّخة من المشرف للمعايير الخمسة. هذا قرار خاصّ بالمشروع، ولكلّ جمعية أنساب شروط قبولها.')+
   '</p><div class="proofRefs">'+link('https://turnerpublishing.com/products/genealogy-standards-second-edition-revised',tr('BCG · Genealogy Standards','مجلس اعتماد الباحثين في الأنساب · معايير الأنساب'))+
   link('https://genealogical.com/2020/10/26/family-history-standards-by-elizabeth-shown-mills/',tr('Mills · Five elements of proof','ميلز · عناصر الإثبات الخمسة'))+
   link('https://genealogical.com/2021/10/25/meeting-lineage-society-requirements-part-2-standards/',tr('Lineage society requirements','شروط جمعيات الأنساب'))+
   link('https://thegeneticgenealogist.com/wp-content/uploads/2015/01/Genetic-Genealogy-Standards.pdf#page=3',tr('Genetic genealogy standards · PDF','معايير الأنساب الجينية · PDF'))+'</div></details>'
 }
 function citation(s){
  const ref=s.page?pageLink(s.page):b('proofSource|'+s.archive,icon('book',14)+'<bdi>'+esc(s.reference||s.archive)+'</bdi>','link');
  return '<li>'+(s.collection?'<div class="proofRef">'+documentArchive.description(s.collection,s.level)+'</div>':'')+ref+'<p>'+copy(s.observation)+'</p><small>'+[s.form,s.information,s.evidence].map(label).join(' · ')+'</small></li>'
 }
 function assessment(c){
  const section=(en,ar,k)=>'<h3>'+tr(en,ar)+'</h3><p>'+copy(c[k])+'</p>';
  return '<article id="assessment" tabindex="-1"><div class="proofStatus '+c.status+'">'+label(c.status)+'</div><h2>'+copy(c.question)+'</h2>'+
   '<p class="proofAnswer">'+copy(c.conclusion)+'</p>'+section('What we checked','نطاق البحث','search')+
   '<h3>'+tr('Sources and readings','المصادر والقراءات')+'</h3>'+
   (c.sources.some(s=>s.page)?'<p class="proofBook">'+tr('Book pages refer to Mohamed Maalej, The Maalej Family Tree, 2nd edition (Sfax, 2018).','تحيل أرقام الصفحات إلى كتاب محمد المعالج، شجرة عائلة المعالج، الطبعة الثانية (صفاقس، 2018).')+'</p>':'')+
   '<ol class="proofCites">'+c.sources.map(citation).join('')+'</ol>'+
   section('How the evidence fits','مقارنة الأدلّة','analysis')+section('Conflicts and limits','التعارض وحدود الدليل','conflicts')+
   section('What would help','ما يفيد البحث','next')+(c.key==='medina'?'<div>'+medinaLink()+'</div>':'')+b('proofContribute|'+c.key,icon('add')+tr('Contribute a source','قدّم مصدرًا'),'soft')+'</article>'
 }
 function render(){
  const current=caseFor(key)||cases()[0];
  main.innerHTML='<div class="library recordLibrary proofPage" dir="'+direction()+'" lang="'+lang+'">'+
   bookHeading('Sfax · Family records','صفاقس · وثائق العائلة','Evidence & proof','الأدلّة وإثبات النسب')+
   '<div class="arcTop">'+b('selectDocs|all',icon('return')+tr('All records','كلّ الوثائق'),'link')+documentArchive.btn('','Search the archive','البحث في الأرشيف')+'</div>'+
   '<p class="proofIntro">'+tr('A record can name someone without telling us where they belong in the tree. We assess one claim at a time. Existing links remain recorded and unassessed until reviewed. A checked passage means we checked the wording.','قد تسمّي الوثيقة شخصًا دون أن تحدّد موقعه في الشجرة. نقيّم كلّ مسألة على حدة. تبقى الصلات الموروثة مسجّلة دون تقييم حتى نراجعها. وعبارة «مقطع مدقّق» تخصّ قراءة النصّ.')+'</p>'+
   method()+(current?'<div class="proofLayout"><nav aria-label="'+tr('Research questions','أسئلة البحث')+'"><h2>'+tr('Case studies','مسائل بحثية')+'</h2>'+
   cases().map(c=>'<button type="button" data-go="proof|'+c.key+'" aria-current="'+(c===current?'true':'false')+'"><span>'+label(c.status)+'</span>'+copy(c.question)+'</button>').join('')+
   '</nav>'+assessment(current)+'</div>':'')+'</div>'
 }
 function contribute(id){
  const c=caseFor(id);if(!c)return;
  openContribution('evidence');
  const form=$('#ufCompose');
  if(form?.elements?.details){
   form.elements.reference.value=tr(...c.question).slice(0,200);
   form.elements.details.focus()
  }
 }
 return {select,open,render,btn,trail,row,parentAssessment,profileNote,chain,url,contribute}
})();
