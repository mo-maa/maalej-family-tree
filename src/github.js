// A proposal is a local draft. Keep the parent's name and ancestry out of its file.
function githubProposal(){
 modal='proposal';
 const parents=base.people.filter(p=>!p.privateProfile&&!p.relatedTo&&!p.id.startsWith('u'));
 const byId=new Map(parents.map(p=>[p.id,p]));
 const line=p=>{
  const path=[];
  while(p && !path.includes(p)){path.push(p);p=byId.get(p.parent)}
  return path;
 };
 const paths=parents.map(person=>{
  const family=line(person);
  const words=p=>norm([p.en,p.ar,p.id,p.given,p.givenAr,...p.aliases||[]].join(' '));
  return {person,family,own:words(person),search:family.map(words).join(' ')};
 });
 const evidence={
  source:{limit:220,label:['Source','المصدر'],
   hint:['Name the publication or archive and give its date if known.','اذكر اسم المطبوع أو المجموعة الأرشيفية وتاريخها إن عُرف.']},
  locator:{limit:200,label:['Page or reference','موضع الدليل'],
   hint:['Give the page, folio, entry number or shelfmark.','حدّد الصفحة أو الورقة أو رقم الرسم أو رمز الحفظ.']},
  relationshipEvidence:{limit:500,label:['Evidence of parentage','دليل البنوّة'],
   hint:['How did you identify both people? Which words or details link them as parent and child?','كيف حدّدت هويّة الشخصين؟ ما العبارة أو التفاصيل التي تثبت صلة البنوّة بينهما؟']},
  deathEvidence:{limit:300,label:['Evidence of death','دليل الوفاة'],
   hint:['What confirms that both people have died? Leave unknown years blank.','ما الذي يثبت وفاة الشخصين؟ اترك خانة السنة فارغة إذا جهلت تاريخ الوفاة.']},
  conflicts:{limit:400,label:['Conflicts and uncertainties','التعارضات والشكوك'],
   hint:['Which namesakes, dates or other explanations did you check? What remains uncertain?','ما حالات تشابه الأسماء أو اختلاف التواريخ أو التفسيرات الأخرى التي راجعتها؟ وما الذي بقي محلّ شكّ؟']}
 };
 const draft={en:'',ar:'',born:'',died:''};
 for(const key of Object.keys(evidence))draft[key]='';
 const id='m-'+Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>x.toString(16).padStart(2,'0')).join('');
 const file=id+'.json',year=new Date().getUTCFullYear();
 let parent,query='',step=1,arabic=lang==='ar';
 const t=(en,ar)=>arabic?ar:en;
 const display=p=>t(p.en,p.ar)||p.en||p.ar;
 const pair=p=>'<bdi>'+esc(display(p))+'</bdi> <bdi class="proposalSecond">'+esc(t(p.ar,p.en))+'</bdi>';
 const familyText=record=>record.family.slice(1).reverse().map(p=>'<bdi>'+esc(display(p))+'</bdi>').join(arabic?' ‹ ':' › ');
 const summary=record=>'<span class="proposalName">'+pair(record.person)+'</span><span class="proposalPath">'+(familyText(record)||t('First generation','الجيل الأول'))+'</span>';
 const act=(key,text,style='link')=>'<button type="button" class="'+style+'" id="proposal'+key+'">'+text+'</button>';
 const primary=(key,text)=>act(key,text,'solid');
 function layout(body){
  const back=step===1?b('contribute',t('Contribute','المساهمة'),'link'):act('Back',t('Back','رجوع'));
  dialog('<div id="proposal" lang="'+t('en','ar')+'" dir="'+t('ltr','rtl')+'">'+
   '<div class="row between">'+back+'<div class="row">'+act('Lang',t('عربي','English'))+round('cancel','close',t('Close','إغلاق'))+'</div></div>'+
   '<div class="proposalStage">'+icon('branch',15)+t('GitHub · Step ','GitHub · الخطوة ')+step+t(' of 3',' من 3')+'</div>'+
   '<h2 tabindex="-1" id="proposalTitle">'+[t('Choose a parent','اختر الأب أو الأم'),t('Propose a family member','اقتراح فرد من العائلة'),t('Review your proposal','مراجعة الاقتراح')][step-1]+'</h2>'+body+'</div>','proposalDialog');
  const shell=$('.proposalDialog');
  shell.setAttribute('role','dialog');shell.setAttribute('aria-modal','true');shell.setAttribute('aria-labelledby','proposalTitle');
  $('#proposalLang').onclick=()=>{arabic=!arabic;show(step)};
  if(step>1)$('#proposalBack').onclick=()=>show(step-1);
  $('#proposalTitle').focus({preventScroll:true});
 }
 function choose(){
  layout('<p>'+t('Use public sources to propose a deceased adult. Choose a parent who has also died. Search by name, ancestor or ID and check the family line. Keep private records and living relatives off GitHub.','اقترح شخصًا بالغًا متوفّى بالاستناد إلى مصادر علنية. اختر أباه أو أمّه على أن يكون من تختاره متوفّى أيضًا. ابحث بالاسم أو باسم أحد الأجداد أو بالمعرّف وتحقّق من النسب. لا تنشر وثائق خاصة أو بيانات الأحياء على GitHub.')+'</p>'+
   '<label for="proposalSearch">'+t('Parent in the tree','الأب أو الأم في الشجرة')+'</label><input type="search" id="proposalSearch" autocomplete="off" dir="auto" placeholder="'+t('Name in English or Arabic','الاسم بالعربية أو الإنجليزية')+'">'+
   '<div id="proposalCount" aria-live="polite"></div><div id="proposalList"></div>');
  const search=$('#proposalSearch'),list=$('#proposalList');
  search.value=query;
  function update(){
   query=search.value;
   const q=norm(query),parts=q.split(' ').filter(w=>w&&!['maalej','المعالج'].includes(w));
   const score=r=>r.person.id===query.trim()?-1:[r.person.en,r.person.ar].some(n=>norm(n)===q)?0:r.own.startsWith(q)?1:r.own.includes(q)?2:3;
   const found=paths.filter(r=>parts.every(w=>r.search.includes(w)));
   if(q&&parts.length)found.sort((a,b)=>score(a)-score(b));
   $('#proposalCount').textContent=found.length?t('Matching profiles · ','الملفات المطابقة · ')+fmt(found.length):t('No match. Try a shorter name.','لا توجد نتيجة. جرّب اسمًا أقصر.');
   list.replaceChildren();
   let shown=0;
   function more(){
    for(const r of found.slice(shown,shown+20)){
     const el=document.createElement('button'),p=r.person;
     el.type='button';el.className='proposalChoice';el.dataset.parent=p.id;
     el.innerHTML='<span>'+summary(r)+'</span><span class="proposalRef"><bdi>'+esc(p.id)+'</bdi>'+(p.page?'<br>'+t('p. ','ص ')+esc(p.page):'')+'</span>'+icon(t('right','left'),15);
     el.onclick=()=>{parent=r;show(2)};
     list.append(el);shown++;
    }
    if(shown<found.length){
     const next=document.createElement('button');
     next.className='soft';next.textContent=t('More results','المزيد من النتائج');
     next.onclick=()=>{next.remove();more()};list.append(next)
    }
   }
   more();
  }
  search.oninput=update;update();
 }
 const selected=()=>'<div class="proposalParent"><div><small>'+t('Parent','الأب أو الأم')+' · <bdi>'+esc(parent.person.id)+'</bdi></small>'+summary(parent)+'</div>'+act('Change',t('Change','تغيير'))+'</div>';
 const digits=s=>s.replace(/[٠-٩۰-۹]/g,ch=>String(ch.charCodeAt(0)%16));
 const clean=s=>s.trim().normalize('NFC');
 // Match the comparisons in src/members.py without treating estimates as exact years.
 const plain=s=>s.normalize('NFKD').toLowerCase().replace(/[\p{M}ـ]/gu,'').replace(/[ىئ]/g,'ي').replace(/ة/g,'ه').replace(/ٱ/g,'ا');
 const folded=s=>plain(s).replace(/\s+معالج\s*$/u,'').replace(/[^\p{L}]/gu,'').replace(/^(.+)(?:maalej|المعالج)$/,'$1');
 const getYear=s=>/^\d{4}$/.test(s)?Number(s):0;
 function issues(){
  const {en,ar,born,died}=draft;
  if(!/\p{Script=Latin}/u.test(en)||!/^[\p{Script=Latin}\u0300-\u036F .’'ʻʼʿʾ-]+$/u.test(en))
   return ['en',t('Enter the name in Latin letters.','أدخل الاسم بالحروف اللاتينية.')];
  if(!/[ء-غف-يٱپچڤڨگ]/.test(ar)||!/^[ء-غـ-ي\u064B-\u065F\u0670ٱپچڤڨگ -]+$/u.test(ar))
   return ['ar',t('Enter the name in Arabic letters.','أدخل الاسم بالحروف العربية.')];
  for(const k of ['born','died'])if(draft[k]&&(!/^[1-9]\d{3}$/.test(draft[k])||+draft[k]>year))
   return [k,t('Use a year from 1000 to ','أدخل سنة بين 1000 و')+year+'.'];
  if(born&&died&&born>died)return ['died',t('Death cannot precede birth.','لا يمكن أن تسبق الوفاة الميلاد.')];
  const earliest=parent.family.reduceRight((n,p)=>getYear(p.born)||n+1,0)+1;
  const last=getYear(parent.person.died);
  const latest=Math.min(+died||year,last?last+1:year);
  if((+born||earliest)<earliest||(+born||earliest)>latest)
   return [born?'born':'died',t('Check the years against the parent’s dates.','تحقّق من السنتين بمقارنتهما بتواريخ الأب أو الأم.')];
  const sensitive=/\b(?:d[. -]?n[. -]?a|adn|genom(?:e|ic|ique)?|genetic\w*|genetique\w*|haplo(?:group|type)\w*|ystr|ydna|mtdna|snp|rs\d{3,}|ancestrydna|23\s*and\s*me|myheritage|ftdna|gedmatch|[acgt]{16,}|phone|cellphone|mobile|whats\s*app|e[- ]?mail|address|adresse|telephone|tel|passport|social security|national id)\b|الحمض\s*النووي|تحليل\s*وراثي|مورثات|جين(?:ات|ي[هة]?)(?![\u0600-\u06ff])|سلال[هة]\s*جيني|هاتف|جوال|عنوان|بريد\s*(?:الالكتروني|الكتروني)|واتساب|واتس\s*اب|بطاق[هة]\s*التعريف|جواز\s*السفر/i;
  const markup=/[<>@\x60\\{}]|(?:https?|ftp|data|javascript|vbscript|mailto|tel|file)\s*:|\/\/|www\.|[\p{L}\p{N}_-]+\.(?:[a-z]{2,63}|تونس|مصر|المغرب|الجزائر)(?![\p{L}\p{N}_])|&#|&(?:lt|gt|colon|commat);|\bon[a-z]+\s*=|\]\(|\$\(|^[-=+]/iu;
  // Keep a dated publication reference intact. Only skip dates in the phone-number check.
  const isoDate=/(?<!\p{Nd})[12]\p{Nd}{3}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\p{Nd}|3[01])(?!\p{Nd})/gu;
  for(const k of ['en','ar',...Object.keys(evidence)]){
   const text=plain(draft[k]);
   if(sensitive.test(text)||markup.test(text)||/(?:\p{Nd}[ .\/()–—-]*){7}/u.test(text.replace(isoDate,' '))||/[\p{C}\p{Z}]/u.test(draft[k].replace(/ /g,'')))
    return [k,t('Use one line of plain text. Remove private details, long numbers, links and formatting.','اكتب نصًا عاديًا في سطر واحد. احذف البيانات الخاصة والأرقام الطويلة والروابط والتنسيق.')];
   if(evidence[k]){
    const size=[...draft[k]].length,max=evidence[k].limit;
    if(size<3||size>max||!/\p{L}/u.test(text))
     return [k,t('Enter 3–'+max+' characters including a letter.','اكتب من 3 إلى '+max+' محرفًا بينها حرف على الأقلّ.')];
   }
  }
 }
 function duplicates(){
  const keys=[folded(draft.en),folded(draft.ar)].filter(Boolean);
  return parents.filter(p=>p.parent===parent.person.id&&[p.en,p.ar,p.bookName?.en,p.bookName?.ar,...p.aliases||[]].some(s=>s&&keys.includes(folded(s))));
 }
 function details(){
  function input(k,label,props){
   return '<label>'+label+'<input name="'+k+'" value="'+esc(draft[k])+'" '+props+'></label>';
  }
  function evidenceField(k){
   const {label,hint,limit}=evidence[k];
   const attrs='name="'+k+'" dir="auto" required minlength="3" maxlength="'+limit+'" aria-describedby="hint-'+k+'"';
   const field=limit>220?'<textarea rows="3" '+attrs+'>'+esc(draft[k])+'</textarea>':
    '<input '+attrs+' value="'+esc(draft[k])+'">';
   return '<label>'+t(...label)+' <small>· '+t('up to '+limit,'حتى '+limit+' محرفًا')+'</small>'+field+'</label>'+
    '<p class="proposalHelp" id="hint-'+k+'">'+t(...hint)+'</p>';
  }
  const date='dir="ltr" inputmode="numeric" maxlength="10" placeholder="'+t('Optional','اختياري')+'"';
  layout(selected()+'<form id="proposalForm" novalidate autocomplete="off">'+
   '<div class="proposalFields">'+input('en',t('Name in Latin letters','الاسم بالحروف اللاتينية'),'dir="ltr" maxlength="100" required')+
   input('ar',t('Name in Arabic','الاسم بالعربية'),'dir="rtl" lang="ar" maxlength="100" required')+
   input('born',t('Birth year','سنة الميلاد'),date)+input('died',t('Death year','سنة الوفاة'),date)+'</div>'+
   '<h3>'+t('Evidence for review','الأدلّة للمراجعة')+'</h3>'+
   '<p class="proposalHelp">'+t('Complete all five fields in English or Arabic. Use one line per field with at least three characters including a letter. Keep links and extra citations for the pull request.','أكمل الحقول الخمسة بالعربية أو الإنجليزية. اكتب في كلّ حقل سطرًا واحدًا من ثلاثة محارف على الأقلّ بينها حرف. أضف الروابط والمراجع الأخرى في طلب الدمج.')+'</p>'+
   Object.keys(evidence).map(evidenceField).join('')+
   '<div id="proposalDuplicate" role="status"></div><div id="proposalError" role="alert"></div>'+
   '<button type="submit" class="solid">'+t('Review proposal','مراجعة الاقتراح')+icon(t('right','left'))+'</button></form>');
  $('#proposalChange').onclick=()=>show(1);
  const form=$('#proposalForm'),warn=$('#proposalDuplicate'),error=$('#proposalError');
  function read(){
   for(const k of Object.keys(draft)){
    const text=form.elements[k].value;
    draft[k]=k==='born'||k==='died'?digits(text):text;
   }
   error.textContent='';
   for(const field of form.querySelectorAll('[aria-invalid]'))field.removeAttribute('aria-invalid');
   const same=duplicates();
   warn.innerHTML=same.length?'<strong>'+t('Possible duplicate under this parent','اسم مشابه لدى الأب أو الأم')+'</strong>'+same.map(p=>'<div>'+pair(p)+' · <bdi>'+esc(p.id)+'</bdi>'+(getYear(p.born)?' · '+getYear(p.born):'')+'</div>').join('')+t('Check the name and birth year before continuing.','تحقّق من الاسم وسنة الميلاد قبل المتابعة.'):'';
  }
  form.oninput=read;read();
  form.onsubmit=e=>{
   e.preventDefault();read();
   for(const k of Object.keys(draft))draft[k]=clean(draft[k]);
   const problem=issues();
   if(problem){
    const field=form.elements[problem[0]];
    field.setAttribute('aria-invalid','true');
    (field.closest('.proposalFields')||field.closest('label')).after(error);
    error.textContent=problem[1];field.focus();return
   }
   if(duplicates().some(p=>!draft.born||!getYear(p.born)||+draft.born===getYear(p.born))){
    warn.after(error);
    error.textContent=t('A matching child is already listed. Check the parent or request a correction.','يوجد ابن أو ابنة بالاسم نفسه. تحقّق من الأب أو الأم أو اطلب تصحيحًا.');return
   }
   show(3)
  };
 }
 function review(){
  const member={id,parent:parent.person.id,en:draft.en,ar:draft.ar};
  for(const k of Object.keys(evidence))member[k]=draft[k];
  if(draft.born)member.born=draft.born;
  if(draft.died)member.died=draft.died;
  const row=(label,value)=>value?'<dt>'+label+'</dt><dd><bdi>'+esc(value)+'</bdi></dd>':'';
  layout(selected()+'<dl>'+row(t('New member','الفرد الجديد'),member.en)+row(t('Arabic','بالعربية'),member.ar)+row(t('Born','الميلاد'),member.born)+row(t('Died','الوفاة'),member.died)+'</dl>'+
   '<h3>'+t('Evidence for review','الأدلّة للمراجعة')+'</h3>'+
   Object.keys(evidence).map(k=>'<div><strong>'+t(...evidence[k].label)+'</strong><p dir="auto">'+esc(member[k])+'</p></div>').join('')+
   '<p class="proposalPrivacy">'+t('Check that both people are deceased adults and all evidence is public. Omit living relatives, children and private details. GitHub keeps a history of uploads. Downloading sends nothing and leaves the tree unchanged.','تأكّد من أنّ الشخصين بالغان متوفّيان وأنّ الأدلّة علنية. احذف بيانات الأحياء والأطفال وكلّ معلومة خاصة. يحتفظ GitHub بسجلّ الملفات المرفوعة. لا يرسل التنزيل أيّ بيانات ولا يغيّر الشجرة.')+'</p>'+
   primary('Save',icon('download')+t('Download proposal','تنزيل الاقتراح'))+'<div id="proposalSaved" role="status"></div>'+
   '<h3>'+t('Send it for review','إرسال الاقتراح للمراجعة')+'</h3><ol><li>'+t('This repository is public. Fork it first. Publish a proposal only for a deceased person documented by a public source.','المستودع عامّ. أنشئ نسخة منه أولًا، وانشر فقط اقتراحًا لمتوفّى تثبت وفاته بمصدر علنيّ.')+'</li><li>'+t('In your fork, upload only ','في نسختك ارفع فقط الملفّ ')+
   '<bdi>'+file+'</bdi>'+t(' to ',' إلى مجلد ')+'<bdi>members/</bdi>.</li><li>'+
   t('Choose “Create a new branch” and commit the file there.','اختر «Create a new branch» لإنشاء فرع جديد واحفظ الملف فيه.')+'</li><li>'+
   t('Open a pull request to main for review by @momaa-msft. Include any public links or further citations in the request.','افتح طلب دمج (Pull request) إلى فرع main ليراجعه المشرف. أضف الروابط العلنية والمراجع الأخرى في الطلب.')+'</li></ol>'+
   '<a target="_blank" rel="noopener noreferrer" href="https://github.com/momaa-msft/maalej-family-tree/tree/main/members">'+t('Open the members folder','فتح مجلد الأفراد على GitHub')+' ↗</a>');
  $('#proposalChange').onclick=()=>show(1);
  $('#proposalSave').onclick=()=>{
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([JSON.stringify(member,null,2)+'\n'],{type:'application/json;charset=utf-8'}));
   a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   $('#proposalSaved').textContent=t('Download started. Check your downloads for ','بدأ التنزيل. ابحث في مجلد التنزيلات عن ')+file;
  };
 }
 function show(n){step=n;[choose,details,review][n-1]()}
 show(1)
}
