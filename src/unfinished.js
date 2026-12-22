// These stories stop at the last detail the sources can establish.
const openQuestions=[
 {key:'father',person:'founder',art:'q71',page:71,records:[2,4],pages:[5,8],
  period:['Sfax · 18th century','صفاقس · القرن الثامن عشر'],
  title:['Where did Ahmed Maalej come from?','من أين جاء جدّنا إحمد المعالج؟'],
  context:['The book’s foreword names the copyist of an 1828 manuscript as Mohamed, son of Haj Mohamed, grandson of Ahmed. We have yet to see that manuscript. An 1873 copy of Haj M’hamed’s death record gives us the same father and son. Neither source names Ahmed’s parents or his birthplace.',
   'يذكر تقديم الكتاب أن ناسخ مخطوط سنة 1828 هو محمد بن الحاج محمد بن إحمد المعالج. ولم نعاين المخطوط بعد. وفي نسخة من حجّة وفاة الحاج امحمد استُخرجت سنة 1873 نجد اسم أبيه إحمد مرّة أخرى. ولا يذكر أيّ من المصدرين أبوَي إحمد أو مكان مولده.'],
  trail:['Some relatives recall a journey from the Hejaz through El Hamma. Others speak of Yemen. We have yet to find a document that connects Ahmed to either account.',
   'تتوارث بعض الأسر رواية عن القدوم من الحجاز مرورًا بالحامّة، وتروي أخرى أنّ الأصل من اليمن. ما زلنا نبحث عن وثيقة تربط إحمد بإحدى الروايتين.'],
  seek:['Look for an early marriage contract or the deed establishing Haj M’hamed’s endowment. Does it give Ahmed’s father’s name or a place of origin? Maalej and Mualij are both spellings of المعالج.',
   'ابحثوا في عقود الزواج القديمة أو في رسم تحبيس الحاج امحمد. هل يرد اسم والد إحمد أو موطنه؟ قد يُكتب لقب المعالج بالحروف اللاتينية بصيغتَي Maalej وMualij.'],
  caption:['Haj M’hamed’s death record, copied in 1873','حجّة وفاة الحاج امحمد، نسخة سنة 1873'],
  subject:['Ahmed Maalej','إحمد المعالج'],
  prompt:['Share a clue about Ahmed','شارك بمعلومة عن إحمد']},
 {key:'medina',person:'b10',art:'p31',page:31,records:[],pages:[9,31,32,34],
  period:['Sakiet Ezzit · 1932','ساقية الزيت · 1932'],
  title:['What became of the sheikh in Medina?','ماذا حلّ بالشيخ في المدينة المنوّرة؟'],
  context:['The family history dates Haj Mohamed Maalej’s departure to 1932. His successor in Sakiet Ezzit, Ali, was both his sister’s son and his daughter’s husband.',
   'يؤرّخ كتاب العائلة هجرة الحاج محمد المعالج إلى المدينة المنوّرة بسنة 1932. وخلفه في المشيخة علي، ابن أخته وزوج ابنته.'],
  trail:['Haj Mohamed’s son bore the same name. To identify the traveller, look for his father’s name, Ahmed, or a mention of his daughter Aïchoucha. Where did he stay in Medina, and did he ever return?',
   'كان للحاج محمد ابن يحمل اسمه. ولتمييز المسافر نبحث عن اسم أبيه إحمد أو ذكر ابنته عيشوشة. أين أقام في المدينة وهل عاد إلى تونس؟'],
  seek:['Do you have a letter sent from Medina after 1932, a postmarked envelope or a recollection of his journey? A date, a neighbourhood or the name of a host would help us follow his story.',
   'هل بقيت لديكم رسالة من المدينة المنوّرة بعد سنة 1932، أو ظرف يحمل ختم البريد، أو رواية عن رحلته؟ قد يساعدنا تاريخ أو اسم حيّ أو اسم مَن استضافه على تتبّع أخباره.'],
  caption:['Haj Mohamed appears beneath Sheikh Ahmed on the left of the chart','يظهر اسم الحاج محمد تحت اسم الشيخ إحمد في يسار المشجّرة'],
  subject:['Haj Mohamed Maalej','الحاج محمد المعالج'],
  prompt:['Share a clue about the sheikh','شارك بمعلومة عن الشيخ']}
];
// Keep the original packet keys readable when an archivist opens an earlier submission.
const previousQuestionKeys=new Set(['olive','branches','handwriting','said']);
const familyRequestKinds={
 birth:['Birth','مولود'],marriage:['Marriage','زواج'],photo:['Photograph','صورة'],
 correction:['Correction','تصحيح'],memory:['Memory','ذكرى'],evidence:['Research lead','خيط بحث'],privacy:['Privacy request','طلب خصوصية']
};
const familyRequestName=key=>tr(...familyRequestKinds[key]);
function unfinishedView(){
 const story=q=>{
  const pageAvailable=n=>!base.privatePages?.includes(n)&&images.p[n];
  const src=q.art==='q71'?images.x.q71:pageAvailable(q.page);
  const visual=src?'<figure>'+b('media|'+q.art,
   '<img alt="'+esc(tr(...q.caption))+'" src="'+src+'"><span>'+icon('expand',15)+tr('Page ','الصفحة ')+q.page+'</span>',
   'ufPlate',tr('Open original','عرض الأصل')+' · '+tr(...q.caption))+
   '<figcaption>'+tr(...q.caption)+'</figcaption></figure>':'';
  const records=q.records.map(i=>base.evidence.find(r=>r.index===i)).filter(Boolean)
   .map(r=>b('recordPage|'+r.index,icon('book',15)+esc(tr(r.title,r.arTitle)),'link')).join('');
  const pages=q.pages.filter(pageAvailable).map(pageLink).join('');
  const profile=get(q.person)&&!get(q.person).privateProfile?b('person|'+q.person,icon('branch',16)+esc(tr(...q.subject)),'link'):'';
  return '<article class="ufQuestion '+(visual?'ufPictured ':'')+'uf-'+q.key+'" aria-labelledby="uf-'+q.key+'">'+
   '<div class="ufTitle"><small>'+tr(...q.period)+'</small><h2 id="uf-'+q.key+'">'+tr(...q.title)+'</h2></div>'+visual+
   '<div class="ufBody"><p>'+tr(...q.context)+'</p><p>'+tr(...q.trail)+'</p>'+(q.key==='medina'?medinaLink():proofDesk.btn('ahmed',tr('Weigh the early evidence','مراجعة أدلّة النسب الأولى')))+
    '<div class="ufSearch"><h3>'+tr('What to look for','ما نبحث عنه')+'</h3><p>'+tr(...q.seek)+'</p></div>'+
    '<div class="ufActions"><button type="button" class="solid" data-uf-reply="'+q.key+'">'+icon('edit',16)+tr(...q.prompt)+'</button>'+profile+'</div>'+
    '<details class="ufRead"><summary>'+tr('Sources for this story','مصادر الحكاية')+'</summary><div>'+pages+'</div>'+records+'</details></div></article>'
 };
 main.innerHTML='<div class="library unfinishedPage" dir="'+direction()+'">'+
 bookHeading('Sfax · Family research','صفاقس · البحث العائلي','The Unfinished Tree','الشجرة التي لم تكتمل')+
 '<p class="ufPrelude">'+tr('A father’s name in an old deed could take us back a generation. A letter from Medina could tell us what happened after 1932.','قد يكشف لنا اسم الأب في عقد قديم جيلًا أسبق من أجدادنا، وقد تخبرنا رسالة من المدينة المنوّرة بما جرى بعد سنة 1932.')+'</p>'+
 '<div class="ufList">'+openQuestions.map(story).join('')+'</div></div>';
 $$('.ufList [data-uf-reply]').forEach(btn=>btn.onclick=()=>openContribution('evidence','',btn.dataset.ufReply))
}

// Packets never post to a server or write to the published tree.
const familyPacketVersion='maalej-contribution-v2';
const familyPacketLimits={kind:20,question:32,id:80,reference:200,partner:200,en:100,ar:100,date:10,details:3000,source:500,contributor:100};
function checkFamilyPacket(raw){
 const valid=test=>{if(!test)throw Error('Invalid contribution')};
 valid(raw&&raw.format===familyPacketVersion&&raw.consent===true);
 const result={format:familyPacketVersion,consent:true};
 for(const [key,max] of Object.entries(familyPacketLimits)){
  const field=raw[key];
  valid(typeof field==='string'&&field.length<=max&&!/[\u0000\u202a-\u202e]/.test(field));
  result[key]=field.trim()
 }
 const {kind,id,reference,question,details,date}=result;
 valid(Object.hasOwn(familyRequestKinds,kind)&&reference&&details);
 valid(!id||/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(id));
 valid(!question||(kind==='evidence'&&(openQuestions.some(q=>q.key===question)||previousQuestionKeys.has(question))));
 valid(kind==='privacy'||result.source);
 valid(kind!=='birth'||result.en||result.ar);
 valid(kind!=='marriage'||result.partner);
 valid(['birth','marriage'].includes(kind)?familyDate(date):!date);
 valid(typeof raw.image==='string'&&raw.image.length<=6000000);
 if(raw.image)valid(['photo','evidence'].includes(kind)&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(raw.image));
 if(kind==='photo')valid(raw.image);
 valid(kind==='birth'||(!result.en&&!result.ar));
 valid(kind==='marriage'||!result.partner);
 result.image=raw.image;
 return result
}
function familyPacketDownload(packet,filename){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify(packet,null,2)],{type:'application/json'}));
 a.download=filename+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function familyPicture(file){
 if(!file||file.size>8*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error();
 let picture,localUrl;
 if(typeof createImageBitmap==='function')picture=await createImageBitmap(file);
 else{
  picture=new Image();localUrl=URL.createObjectURL(file);picture.src=localUrl;
  try{await picture.decode()}finally{URL.revokeObjectURL(localUrl)}
 }
 try{
  const ratio=Math.min(1,2000/Math.max(picture.width,picture.height)),canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(picture.width*ratio));canvas.height=Math.max(1,Math.round(picture.height*ratio));
  const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(picture,0,0,canvas.width,canvas.height);
  return canvas.toDataURL('image/jpeg',.87)
 }finally{picture.close?.()}
}
function ufModal(title,content){
 modal='familyRequest';
 dialog('<div dir="'+direction()+'" role="dialog" aria-modal="true" aria-labelledby="ufHeading"><div class="row between"><small>'+tr('Maalej family archive','أرشيف آل المعالج')+'</small>'+round('cancel','close','Close')+'</div><h2 id="ufHeading" tabindex="-1">'+title+'</h2>'+content+'</div>','ufModal');
 $('#ufHeading').focus({preventScroll:true});
 veil.querySelector('.ufModal').onkeydown=e=>{
  if(e.key!=='Tab')return;
  const active=[...veil.querySelectorAll('button,input,textarea,select,summary,a[href],iframe')].filter(el=>!el.disabled&&el.tabIndex>=0&&el.getClientRects().length);
  if(!active.length)return;
  if(e.shiftKey&&[active[0],$('#ufHeading')].includes(document.activeElement)){e.preventDefault();active.at(-1).focus()}
  else if(!e.shiftKey&&document.activeElement===active.at(-1)){e.preventDefault();active[0].focus()}
 }
}
function openContribution(kind='',id='',question=''){
 if(kind==='photograph')kind='photo';
 if(!Object.hasOwn(familyRequestKinds,kind)){
  const choices=Object.keys(familyRequestKinds).filter(k=>k!=='privacy').map(k=>'<button type="button" data-uf-kind="'+k+'">'+icon(({birth:'add',marriage:'branch',photo:'image',correction:'edit',memory:'book',evidence:'search'})[k],19)+familyRequestName(k)+'</button>').join('');
  const owner=base.publicEdition?'':'<details class="ufPrivate"><summary>'+tr('Review a private contribution','مراجعة مساهمة خاصة')+'</summary><p>'+tr('Choose the JSON file a relative sent you. Review it before preparing any change.','اختر ملف JSON الذي تسلّمته من قريبك. راجع محتواه قبل إعداد أي تعديل.')+'</p><input type="file" aria-label="JSON" id="ufInbox" accept=".json,application/json"><p id="ufInboxError" role="alert"></p><button id="ufLegacy" type="button" class="soft">'+tr('Local edits & older forms','تعديلات محلية واستمارات سابقة')+'</button></details>';
  ufModal(tr('Contribute to the tree or archive','ساهم في الشجرة أو الأرشيف'),familyInbox.choices()+'<hr><h3>'+tr('Offline family forms','استمارات عائلية دون اتصال')+'</h3><p>'+tr('These forms create a file on your device. Share it privately yourself. They do not send anything.','تُنشئ هذه الاستمارات ملفًا على جهازك. شاركه بنفسك بصفة خاصة. لا تُرسل الاستمارات أي شيء.')+'</p><div class="ufChoices">'+choices+'</div><div class="ufMinor"><button type="button" class="link" data-uf-kind="privacy">'+familyRequestName('privacy')+'</button>'+b('view|Unfinished',tr('See open questions','الأسئلة المفتوحة'),'link')+'</div>'+owner+'<details class="ufPrivate"><summary>'+tr('Public project on GitHub','المشروع العلني على GitHub')+'</summary>'+geoOpen(true)+'</details>');
  veil.querySelectorAll('[data-inbox-kind]').forEach(btn=>btn.onclick=()=>familyInbox.open(btn.dataset.inboxKind,id));
  veil.querySelectorAll('[data-uf-kind]').forEach(btn=>btn.onclick=()=>openContribution(btn.dataset.ufKind,id));
  if(!base.publicEdition){
   $('#ufLegacy').onclick=()=>contribute();
   $('#ufInbox').onchange=ufLoadPacket
  }
  return
 }
 const q=kind==='evidence'&&openQuestions.find(item=>item.key===question);
 const person=id&&get(id);
 const field=(key,title,required=true,extra='')=>'<label>'+title+'<input type="text" dir="auto" name="'+key+'" maxlength="'+familyPacketLimits[key]+'" '+(required?'required':'')+' '+extra+'></label>';
 const birth=kind==='birth',privacy=kind==='privacy',photo=['photo','evidence'].includes(kind);
 const ref=birth?tr('Parent’s name and branch','اسم الأب أو الأم والفرع'):kind==='marriage'?tr('One spouse’s name','اسم أحد الزوجين'):privacy?tr('Profile or page concerned','الملف أو الصفحة المعنيّة'):tr('Person, page or place','الشخص أو الصفحة أو المكان');
 const detail=privacy?tr('Which information should be hidden or corrected?','ما المعلومات المطلوب حجبها أو تصحيحها؟'):kind==='correction'?tr('What appears now and what should it say?','ما المعلومة الحاليّة وما تصحيحها؟'):birth?tr('Family connection and notes','صلة القرابة وملاحظات'):kind==='memory'?tr('What do you remember?','ماذا تتذكّر؟'):kind==='photo'?tr('Who is pictured? When and where?','من في الصورة؟ متى وأين التُقطت؟'):tr('What can you tell us?','ما الذي تعرفه؟');
 ufModal(familyRequestName(kind),'<button type="button" id="ufChoose" class="link">'+tr('Change category','تغيير النوع')+'</button>'+
  (q?'<p class="ufAsk">'+tr(...q.title)+'</p>':'')+
  '<form id="ufCompose" autocomplete="off">'+field('reference',ref)+
  (birth?'<div class="ufPair">'+field('en',tr('Child’s name in Latin letters','اسم المولود باللاتينية'),false)+field('ar',tr('Child’s name in Arabic','اسم المولود بالعربية'),false)+'</div><small>'+tr('Use either script or both.','يكفي أحد الاسمين.')+'</small>':'')+
  (kind==='marriage'?field('partner',tr('Other spouse’s name','اسم الطرف الآخر في عقد الزواج')):'')+
  (birth||kind==='marriage'?field('date',tr('Year or date, if known','السنة أو التاريخ إن عُرف'),false,'placeholder="YYYY / YYYY-MM-DD"'):'')+
  '<label>'+detail+'<textarea dir="auto" required name="details" maxlength="3000" rows="3"></textarea></label>'+
  (privacy?'':field('source',tr('Source or person who told you','المصدر أو مَن روى لك المعلومة')))+
  (photo?'<label>'+tr('Photo','الصورة')+(kind==='evidence'?tr(' (optional)',' (اختياري)'):'')+' · JPG, PNG, WebP · 8 MB<input id="ufPicture" type="file" accept="image/jpeg,image/png,image/webp" '+(kind==='photo'?'required':'')+'></label><small>'+tr('Only a resized JPEG copy is included. Keep the original.','يُرفق الملفّ بنسخة JPEG مصغّرة. احتفظ بالأصل.')+'</small>':'')+
  field('contributor',tr('Your name (optional)','اسمك (اختياري)'),false)+
  '<p class="ufPrivacy">'+tr('Leave out contact details, identity papers, DNA data and private details about children. The file is unencrypted.','تجنّب بيانات الاتّصال ووثائق الهويّة والبيانات الجينيّة والتفاصيل الخاصّة بالأطفال. الملف غير مشفّر.')+'</p>'+
  '<label class="ufTick"><input type="checkbox" name="consent" required><span>'+tr('I may share this information for private family review. Publication needs separate permission.','يحقّ لي مشاركة هذه المعلومات للمراجعة العائلية الخاصة. يتطلّب النشر موافقة منفصلة.')+'</span></label>'+
  '<p class="ufError" role="alert"></p><button type="submit" class="solid">'+tr('Review before saving','مراجعة قبل الحفظ')+'</button></form>');
 const compose=$('#ufCompose'),f=compose.elements,feedback=compose.querySelector('.ufError');
 $('#ufChoose').onclick=()=>openContribution('',id);
 const initial=person?[name(person),...person.family.slice(0,-1).reverse().slice(0,3).map(name)].join(' · '):q?tr(...q.title):'';
 f.reference.value=initial;
 compose.onsubmit=async e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(compose)),button=compose.querySelector('button[type="submit"]');
  const raw={format:familyPacketVersion,consent:f.consent.checked,image:''};
  for(const k of Object.keys(familyPacketLimits))raw[k]=(data[k]||'').trim();
  raw.kind=kind;raw.id=person&&initial===f.reference.value?id:'';raw.question=q?q.key:'';
  raw.date=raw.date.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15));
  if(!familyDate(raw.date)){feedback.textContent=tr('Use a past year or a valid date such as 1952-03-04.','أدخل سنة سابقة أو تاريخًا صحيحًا مثل 1952-03-04.');return}
  if(birth&&!raw.en&&!raw.ar){feedback.textContent=tr('Enter the child’s name.','أدخل اسم المولود.');return}
  feedback.textContent='';button.disabled=true;
  try{
   const file=compose.querySelector('input[type=file]')?.files[0];
   if(file)raw.image=await familyPicture(file);
   if(!veil.contains(compose))return;
   const item=checkFamilyPacket(raw);
   ufPreview(item,compose)
  }catch{feedback.textContent=tr('Check the required fields and photo size. Use a readable JPG, PNG or WebP.','تحقّق من البيانات المطلوبة وحجم الصورة. استعمل ملف JPG أو PNG أو WebP صالحًا.')}
  finally{button.disabled=false}
 }
}
function ufReviewDetails(item){
 const subject=item.kind==='birth'?tr('Parent','الأب أو الأم'):item.kind==='marriage'?tr('Spouse','الطرف الأوّل'):tr('Regarding','الموضوع');
 const q=openQuestions.find(x=>x.key===item.question);
 const entries=[
  [tr('Question','السؤال'),q&&tr(...q.title)],[subject,item.reference],[tr('Profile ID','رمز الملفّ'),item.id],
  [tr('Name','الاسم'),[item.en,item.ar].filter(Boolean).join(' · ')],[tr('Other spouse','الطرف الثاني'),item.partner],
  [tr('Date','التاريخ'),item.date],[tr('Details','التفاصيل'),item.details],
  [tr('Source','المصدر'),item.source],[tr('Contributor','المساهم'),item.contributor]
 ];
 return '<dl class="ufDetails">'+entries.filter(([label,value])=>value).map(([label,value])=>'<dt>'+label+'</dt><dd dir="auto">'+esc(value)+'</dd>').join('')+'</dl>'+
  (item.image?'<img class="ufPhoto" alt="'+tr('Submitted photograph','الصورة المُرفقة')+'" src="'+item.image+'">':'')
}
function ufPreview(item,compose){
 const preview=document.createElement('div');
 preview.className='ufPreview';
 preview.innerHTML=ufReviewDetails(item)+'<p class="ufAsk">'+tr('Check every detail. Anyone with this file can read it. Keep it private.','تأكّد من كلّ معلومة. يستطيع كلّ من يحصل على الملف قراءته، فاحتفظ به بصفة خاصّة.')+'</p>'+
  '<div class="ufActions"><button type="button" id="ufEdit" class="soft">'+tr('Edit','تعديل')+'</button><button type="button" id="ufSave" class="solid">'+icon('download',16)+tr('Download for review','تنزيل للمراجعة')+'</button></div><div id="ufReceipt" role="status"></div>';
 const choice=$('#ufChoose'),frame=veil.querySelector('.ufModal');
 compose.hidden=true;choice.hidden=true;compose.after(preview);
 frame.scrollTop=0;
 $('#ufEdit').focus({preventScroll:true});
 $('#ufEdit').onclick=()=>{
  preview.remove();compose.hidden=false;choice.hidden=false;
  compose.elements.reference.focus();frame.scrollTop=0
 };
 $('#ufSave').onclick=()=>{
  familyPacketDownload(item,'Maalej-private-review');
  const receipt=$('#ufReceipt');
  receipt.innerHTML='<p>'+tr('Send the downloaded JSON file privately to Mohammed Maalej using a channel you already trust. This site has not received it. Only the family archivist can publish a change.','أرسل ملف JSON الذي نزّلته إلى محمد المعالج عبر وسيلة خاصة تثق بها. لم يتلقّ الموقع الملف. يتولّى المشرف على الأرشيف وحده نشر التعديلات.')+'</p>'+b('cancel',tr('Done','تمّ'),'soft');
  receipt.scrollIntoView({block:'nearest'})
 }
}
async function ufLoadPacket(event){
 if(base.publicEdition)return;
 const input=event.target,file=input.files[0],error=$('#ufInboxError');
 if(!file)return;
 error.textContent='';input.disabled=true;
 try{
  if(file.size>6500000)throw Error();
  const item=checkFamilyPacket(JSON.parse((await file.text()).replace(/^\ufeff/,'')));
  if(item.image){
   const picture=new Image();picture.src=item.image;await picture.decode();
   if(!picture.naturalWidth||Math.max(picture.naturalWidth,picture.naturalHeight)>2000)throw Error()
  }
  if(veil.contains(input))ufReview(item)
 }catch{
  error.textContent=tr('Select a valid contribution file. For a previous version, use Local edits & older forms.','اختر ملف مساهمة صالحًا. للنسخ السابقة، استعمل التعديلات المحلية والاستمارات السابقة.')
 }finally{input.value='';input.disabled=false}
}
function ufReview(item){
 if(base.publicEdition)return;
 ufModal(tr('Review','مراجعة')+' · '+familyRequestName(item.kind),
  '<p>'+tr('Verify the source and identity privately. Approval accepts the source into the private archive. Each relationship still needs a separate evidence review. No decision here publishes or changes the website.','تحقّق من المصدر والهويّة بصفة خاصّة. تخصّ الموافقة حفظ المصدر في الأرشيف الخاصّ. وتخضع كلّ صلة نسب لمراجعة مستقلّة. لا يؤدّي أيّ قرار هنا إلى النشر أو تعديل الموقع.')+'</p>'+
  ufReviewDetails(item)+'<label>'+tr('Review note (optional)','ملاحظة المراجعة (اختياري)')+'<textarea id="ufReviewNote" dir="auto" maxlength="1200"></textarea></label>'+
  '<label class="ufTick"><input type="checkbox" id="ufChecked"><span>'+tr('I checked the identity, source and permission for private use.','تحقّقت من الهويّة والمصدر وإذن الاستعمال الخاصّ.')+'</span></label>'+
  '<div class="ufActions"><button type="button" class="soft" id="ufDecline">'+tr('Decline','رفض')+'</button><button type="button" class="solid" id="ufAccept" disabled>'+tr('Approve for private use','قبول للاستعمال الخاصّ')+'</button></div>');
 $('#ufChecked').onchange=e=>{$('#ufAccept').disabled=!e.target.checked};
 function decide(accept){
  if(accept&&!$('#ufChecked').checked)return;
  const decision={format:'maalej-decision-v1',decision:accept?'approved-private':'declined',time:new Date().toISOString(),reviewNote:$('#ufReviewNote').value.trim(),packet:item};
  const canApply=accept&&['birth','memory','correction'].includes(item.kind);
  const guidance=!accept?tr('This contribution was declined. You can save the decision privately.','رُفضت المساهمة. يمكنك حفظ القرار بصفة خاصة.'):
    item.kind==='privacy'?tr('Apply the requested restriction at the source and check the public copy after publication. Keep this request private.','طبّق طلب الخصوصية في المصدر وتحقّق من النسخة العامّة بعد النشر. احتفظ بهذا الطلب بصفة خاصة.'):
    canApply?tr('Check the matching profile in your local tree before saving. For a shared change, prepare a separate proposal with permission.','تأكّد من تطابق الملف في شجرتك المحلية قبل الحفظ. لإدراج التغيير في الشجرة المشتركة جهّز اقتراحًا منفصلًا بإذن أصحاب الشأن.'):
     tr('Save the reviewed file with your private records. Add the verified details to the archive separately after checking publication rights.','احفظ الملف المُراجع مع وثائقك الخاصّة. أدرج التفاصيل المتحقّق منها في الأرشيف على حدة بعد التثبّت من حقوق النشر.');
  ufModal(accept?tr('Approved for private use','قُبلت للاستعمال الخاصّ'):tr('Declined','رُفضت'),'<p>'+guidance+'</p><div class="ufActions"><button type="button" id="ufDecision" class="solid">'+tr('Save private decision','حفظ القرار الخاصّ')+'</button>'+
   (canApply?'<button type="button" id="ufLocal" class="soft">'+tr('Review in my local tree','مراجعة في شجرتي المحلية')+'</button>':'')+
   (accept&&item.image?'<button type="button" id="ufExportPhoto" class="soft">'+tr('Save photograph','حفظ الصورة')+'</button>':'')+'</div>');
  $('#ufDecision').onclick=()=>familyPacketDownload(decision,'Maalej-private-decision');
  if(accept&&item.image)$('#ufExportPhoto').onclick=()=>{const a=document.createElement('a');a.href=item.image;a.download='Maalej-review.jpg';a.click()};
  if(canApply)$('#ufLocal').onclick=()=>{
   const updated=checkFamilyFile({format:'maalej-update-v1',type:item.kind,reference:item.reference,context:'',note:item.details,
    en:item.kind==='birth'?item.en:'',ar:item.kind==='birth'?item.ar:'',born:item.kind==='birth'?item.date:'',died:'',source:item.source,contributor:item.contributor});
   selectRelative(item.kind,updated);
   // A visual lineage separator is not part of the name search vocabulary.
   const search=$('#pickName');
   if(search&&updated.reference.includes(' · ')){
    search.value=updated.reference.split(' · ')[0];search.oninput()
   }
  }
 }
 $('#ufDecline').onclick=()=>decide(false);
 $('#ufAccept').onclick=()=>decide(true)
}
