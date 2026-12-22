// A private submission never enters the tree, local edits, downloads or GitHub.
const familyInbox = (() => {
 const endpoint = '/api/contributions';
 const production = () => location.origin === 'https://maalej.org';
 const network = { mode:'same-origin', credentials:'omit', redirect:'error', cache:'no-store', referrerPolicy:'strict-origin' };
 const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
 const labels = {
  name:['Your name','اسمك'], email:['Email for replies','البريد الإلكتروني للردّ'],
  reference:['Person, branch or record','الشخص أو الفرع أو الوثيقة'],
  member:['Proposed full name','الاسم الكامل للفرد المقترح'],
  relationship:['Relationship to the person or branch above','صلة القرابة بالشخص أو الفرع المذكور'],
  claim:['What should the family know?','ما الذي تودّ إبلاغ العائلة به؟'],
  source:['Source or family account (optional)','المصدر أو الرواية العائلية (اختياري)'],
  files:['Supporting files (optional)','المرفقات (اختياري)']
 };
 const titles = {
  claim:['Share a document, claim or correction','تقديم وثيقة أو معلومة أو تصحيح'],
  member:['Suggest a family member','اقتراح فرد من العائلة']
 };
 const unavailable = () => tr('Online submissions are unavailable. Nothing has been sent. Use the offline forms or contact ',
    'الإرسال عبر الموقع غير متاح. لم يُرسل شيء. استخدم الاستمارات المحلية أو راسل ') + 'admin@maalej.org';
 const invalid = () => tr('Check your entries and files. Use JPG, PNG or a plain PDF scan with a simple filename. Remove links, forms and password protection.',
    'راجع البيانات والملفات. اختر صورة JPG أو PNG أو نسخة PDF ممسوحة باسم بسيط من دون روابط أو نماذج أو كلمة مرور.');

 async function configuration(){
  if(!production()) return null;
  try {
   const res = await fetch(endpoint, {...network, signal:AbortSignal.timeout(8000)});
   if(!res.ok) return null;
   const info = await res.json();
   return info.enabled === true && typeof info.siteKey === 'string' && /^[\w-]+$/.test(info.siteKey) ? info.siteKey : null;
  } catch { return null }
 }

 function checkFiles(files){
  const patterns = {'image/jpeg':/\.jpe?g$/i,'image/png':/\.png$/i,'application/pdf':/\.pdf$/i};
  if(files.length>3 || files.reduce((n,f)=>n+f.size,0)>2621440) throw Error('size');
  for(const f of files){
   if(!f.size || !Object.hasOwn(patterns,f.type) || !patterns[f.type].test(f.name) ||
      !/^[\p{L}\p{M}\p{N} _.,()+’'-]{1,100}$/u.test(f.name) || f.name.startsWith('.') ||
      f.name.includes('..') || f.name!==f.name.trim()) throw Error('type');
  }
 }

 async function encodeFile(file){
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary='';
  for(let i=0;i<bytes.length;i+=16384) binary+=String.fromCharCode(...bytes.subarray(i,i+16384));
  return {name:file.name,type:file.type,data:btoa(binary)};
 }

 async function send(fields, files, token){
  if(!production() || !token) return {error:'challenge'};
  let submission;
  try {
   checkFiles(files);
   submission = {...fields,files:await Promise.all(files.map(encodeFile))};
  } catch { return {error:'files'} }
  try {
   const res=await fetch(endpoint,{...network,method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({submission,token}),signal:AbortSignal.timeout(35000)});
   if(res.status===429) return {error:'rate'};
   if(res.status===413 || res.status===422) return {error:'files'};
   if(res.status===403) return {error:'challenge'};
   const data=await res.json();
   if(res.status===503 && (data?.enabled===false || ['verification','storage'].includes(data?.error)))
    return {error:'unavailable'};
   const id=typeof data?.id==='string' && uuid.test(data.id) ? data.id : '';
   if(res.status===201 && id && ['accepted','unconfirmed'].includes(data.notification))
    return {id, notification:data.notification};
   return {error:'unknown',id};
  } catch { return {error:'unknown'} }
 }

 function choices(){
  const item = k => '<button type="button" data-inbox-kind="'+k+'">'+icon(k==='member'?'branch':'edit',20)+
    '<span>'+tr(...titles[k])+'</span>'+icon(lang==='ar'?'left':'right',16)+'</button>';
  return '<section class="inboxIntro"><h3>'+icon('shield',18)+tr('Private review','مراجعة خاصة')+'</h3><p>'+
   tr('Send a claim, a family connection or supporting documents to the archive owner. Nothing is published automatically.',
      'أرسل معلومة أو صلة قرابة أو وثائق إلى المشرف على الأرشيف لمراجعتها. لا يُنشر شيء تلقائيًا.')+
   '</p>'+item('claim')+item('member')+'<p class="inboxContact">'+
   tr('Correspondence','للمراسلة')+' · <a dir="ltr" href="mailto:admin@maalej.org">admin@maalej.org</a></p></section>';
 }

 let scriptReady;
 function loadChallenge(){
  if(window.turnstile) return Promise.resolve(window.turnstile);
  if(!scriptReady) scriptReady=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   const fail=()=>{clearTimeout(timer);script.remove();scriptReady=null;reject(Error('challenge'))};
   const timer=setTimeout(fail,12000);
   script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
   script.async=true;
   script.onerror=fail;
   script.onload=()=>{
    if(!window.turnstile) return fail();
    clearTimeout(timer);script.remove();resolve(window.turnstile)
   };
   document.head.append(script);
  });
  return scriptReady;
 }

 function open(kind,id){
  const proposing=kind==='member';
  const field=(key,len,required=true)=>'<label>'+tr(...labels[key])+'<input type="'+(key==='email'?'email':'text')+
    '" dir="'+(key==='email'?'ltr':'auto')+'" name="'+key+'" maxlength="'+len+'" '+(required?'required':'')+'></label>';
  ufModal(tr(...titles[kind]),
   '<button type="button" class="link" id="privateBack">'+tr('All contribution options','كل طرق المساهمة')+'</button>'+
   '<form id="privateCompose" autocomplete="off" method="post"><p class="inboxNote" id="privateAvailability" role="status"></p>'+
   field('reference',200)+(proposing?field('member',150)+field('relationship',150):'')+
   '<label>'+tr(...labels.claim)+'<textarea dir="auto" required name="claim" maxlength="3000" rows="4" placeholder="'+
   tr('Include relevant dates, places and any uncertainty.','اذكر التواريخ والأماكن وما لست متأكدًا منه.')+'"></textarea></label>'+
   field('source',500,false)+
   '<label class="inboxFiles">'+tr(...labels.files)+'<input type="file" name="files" multiple accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" aria-describedby="privateLimit"></label>'+
   '<small id="privateLimit">'+tr('Choose up to 3 files together (2.5 MiB total). JPG, PNG or plain scanned PDF. Remove sensitive metadata before sharing.',
   'اختر حتى ٣ ملفات معًا (٢٫٥ ميبيبايت إجمالًا). صور JPG أو PNG أو مسح PDF بسيط. احذف البيانات الوصفية الحسّاسة قبل المشاركة.')+'</small>'+
   '<button type="button" id="privateClear" class="link" hidden>'+tr('Clear files','إزالة الملفات')+'</button>'+
   '<div class="ufPair">'+field('name',100)+field('email',254)+'</div>'+
   '<p class="ufPrivacy">'+tr('Only the archive owner reviews submissions. Please omit identity papers, genetic data and private details about children. Files are stored privately. Cloudflare checks for bots at review. Email alerts contain only a reference number.',
   'يراجع المشرف على الأرشيف وحده المساهمات. تجنّب وثائق الهوية والبيانات الجينية والتفاصيل الخاصة بالأطفال. تُحفظ الملفات بخصوصية. تتحقّق Cloudflare من أنّك لست روبوتًا عند المراجعة. لا يتضمّن إشعار البريد سوى الرقم المرجعي.')+'</p>'+
   '<label class="ufTick"><input type="checkbox" name="consent" required><span>'+
   tr('I have permission to share these details and files for private review. Publication requires separate approval.',
   'لديّ إذن بمشاركة هذه المعلومات والملفات للمراجعة الخاصة. يتطلّب النشر موافقة منفصلة.')+'</span></label>'+
   '<p class="ufError" role="alert"></p><button type="submit" class="solid">'+tr('Review before sending','مراجعة قبل الإرسال')+'</button></form>');
  const form=$('#privateCompose'), back=$('#privateBack'), clear=$('#privateClear'), status=$('#privateAvailability');
  const f=form.elements, error=form.querySelector('.ufError');
  const person=id && get(id);
  if(person && !person.privateProfile) f.reference.value=name(person);
  back.onclick=()=>openContribution('',id);
  clear.onclick=()=>{f.files.value='';clear.hidden=true;error.textContent=''};
  f.files.onchange=()=>{clear.hidden=!f.files.files.length;error.textContent=''};
  const config=configuration();
  config.then(key=>{status.textContent=key?'':unavailable()});
  form.onsubmit=e=>{
   e.preventDefault();
   const fields={kind,consent:f.consent.checked};
   for(const key of Object.keys(labels)){
    if(key==='files')continue;
    fields[key]=f.namedItem(key)?.value.trim() || '';
    if(f.namedItem(key)?.required && !fields[key]){
     error.textContent=tr('Fill in every required field.','أكمل جميع الحقول المطلوبة.');f.namedItem(key).focus();return
    }
   }
   const files=Array.from(f.files.files);
   try { checkFiles(files) } catch(e){
    error.textContent=e.message==='size'?tr('Choose up to 3 files under 2.5 MiB in total.','اختر حتى ٣ ملفات لا يتجاوز مجموعها ٢٫٥ ميبيبايت.'):invalid();
    f.files.focus();return
   }
   if(!fields.consent)return;
   error.textContent='';
   review(form,back,fields,files,config);
  };
 }

 function review(form,back,fields,files,config){
  const panel=document.createElement('section');
  panel.id='privateReview';
  const entries=Object.keys(labels).map(k=>{
   const value=k==='files'?files.map(fi=>fi.name+' ('+Math.ceil(fi.size/1024)+' KiB)').join('\n'):fields[k];
   return value?'<dt>'+tr(...labels[k])+'</dt><dd dir="auto">'+esc(value)+'</dd>':''
  }).join('');
  panel.innerHTML='<h3 tabindex="-1">'+tr('Review your contribution','راجع مساهمتك')+'</h3><dl class="ufDetails">'+entries+'</dl>'+
   '<div class="inboxChallenge"></div><p role="status" tabindex="-1" id="privateStatus">'+tr('Checking availability…','جارٍ التحقّق من الخدمة…')+'</p>'+
   '<div class="ufActions"><button type="button" id="privateEdit" class="soft">'+tr('Edit','تعديل')+'</button>'+
   '<button type="button" id="privateSend" class="solid" disabled>'+tr('Send privately','إرسال خاص')+'</button></div>';
  form.hidden=back.hidden=true;
  form.after(panel);
  const edit=$('#privateEdit'), submit=$('#privateSend'), message=$('#privateStatus'), frame=veil.querySelector('.ufModal');
  frame.scrollTop=0;panel.querySelector('h3').focus({preventScroll:true});
  let widget, token='', busy=false, done=false;
  const watcher=new MutationObserver(()=>{if(!panel.isConnected)cleanup()});
  watcher.observe(veil,{childList:true,subtree:true});
  function keepOpen(event){
   if(!panel.isConnected || !busy)return;
   if(event.type==='click' ? event.target===veil || event.target.closest('[data-go="cancel"]') :
      event.key==='Escape'||((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k')){
    event.stopPropagation();event.preventDefault();message.focus()
   }
  }
  function cleanup(){
   window.removeEventListener('keydown',keepOpen,true);
   veil.removeEventListener('click',keepOpen,true);
   watcher.disconnect();
   if(widget!==undefined){try{window.turnstile?.remove(widget)}catch{/* already removed */}}
   widget=undefined;token='';
  }
  edit.onclick=()=>{
   if(busy)return;
   cleanup();panel.remove();form.hidden=back.hidden=false;
   form.elements.reference.focus({preventScroll:true});frame.scrollTop=0;
  };
  const failChallenge=()=>{
   if(busy||done)return;
   token='';submit.disabled=true;
   message.textContent=tr('Verification failed or expired. Choose Edit and review again.','تعذّر التحقّق أو انتهت صلاحيته. اختر تعديل ثم راجع المساهمة مجدّدًا.');
  };
  config.then(async sitekey=>{
   if(!panel.isConnected)return;
   if(!sitekey){message.textContent=unavailable();return}
   message.textContent=tr('Complete the security check to send.','أكمل التحقّق لإرسال المساهمة.');
   try {
    const challenge=await loadChallenge();
    if(!panel.isConnected)return;
    widget=challenge.render(panel.querySelector('.inboxChallenge'),{
     sitekey,action:'contribution',language:lang,size:'compact',
     callback:value=>{
      if(!panel.isConnected||busy||done)return;
      token=value;submit.disabled=!token;
      message.textContent=tr('Only the archive owner will receive this contribution.','سيتلقّى المشرف على الأرشيف وحده هذه المساهمة.');
     },
     'expired-callback':failChallenge,'error-callback':failChallenge,'timeout-callback':failChallenge
    });
   } catch {failChallenge()}
  });
  submit.onclick=async()=>{
   if(!token||busy||done)return;
   busy=true;edit.disabled=submit.disabled=true;
   message.textContent=tr('Sending privately… Keep this window open.','جارٍ الإرسال الخاص… اترك النافذة مفتوحة.');
   window.addEventListener('keydown',keepOpen,true);
   veil.addEventListener('click',keepOpen,true);
   message.focus({preventScroll:true});
   const result=await send(fields,files,token);
   cleanup();
   if(!panel.isConnected)return;
   busy=false;
   if(result.error){
    const messages={
     files:invalid(),challenge:tr('Verification failed. Edit and review again.','تعذّر التحقّق. عدّل المساهمة وراجعها مجدّدًا.'),
     unavailable:tr('Private intake is unavailable. Nothing was saved. Please try later or contact admin@maalej.org.',
      'خدمة الاستلام الخاص غير متاحة. لم يُحفظ شيء. حاول لاحقًا أو راسل admin@maalej.org.'),rate:tr('Too many attempts. Please try later.','محاولات كثيرة. حاول لاحقًا.'),
     unknown:tr('Receipt could not be confirmed. Before resending, check with admin@maalej.org.','تعذّر تأكيد الاستلام. قبل تكرار الإرسال، تواصل مع admin@maalej.org.')
    };
    message.textContent=messages[result.error]+(result.id?' '+result.id:'');
    edit.disabled=false;message.scrollIntoView({block:'nearest'});return
   }
   done=true;
   const accepted=result.notification==='accepted';
   ufModal(tr('Received for private review','تمّ الاستلام للمراجعة الخاصة'),
    '<div id="privateReceipt"><p>'+tr('Keep this reference for correspondence. Your submission has not been published.',
     'احتفظ بالرقم المرجعي للمراسلة. لم تُنشر مساهمتك.')+'</p><bdi dir="ltr">'+esc(result.id)+'</bdi><p>'+
    (accepted?tr('The notification was accepted for delivery.','قُبل إشعار المشرف للإرسال.'):
     tr('Your submission is saved, but the email alert is unconfirmed. Please contact admin@maalej.org with this reference instead of resending.',
      'حُفظت المساهمة لكن لم يتأكّد إرسال التنبيه. راسل admin@maalej.org بالرقم المرجعي دون تكرار الإرسال.'))+'</p></div>'+
     b('cancel',tr('Done','تمّ'),'solid'));
  };
 }
 return {choices,open};
})();
