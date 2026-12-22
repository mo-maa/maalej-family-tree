function contribute(){
 modal='contribute';
 const label=(action,i,en,ar,style='soft')=>b(action,icon(i,16)+tr(en,ar),style);
 dialog('<div dir="'+direction()+'"><div class="row between"><small>'+tr('The Maalej family','عائلة المعالج')+'</small>'+round('cancel','close','Close')+'</div>'+
 '<h2>'+tr('For the next generation','للأجيال القادمة')+'</h2>'+
 '<p>'+tr('Page 77 asks us to keep the tree up to date. Record births under either parent, correct a detail or save a memory with its source.','تدعونا الصفحة 77 إلى تحديث الشجرة. سجّل المواليد تحت اسم الأب أو الأم، أو صحّح معلومة أو احفظ ذكرى مع مصدرها.')+'</p>'+
 '<div class="contribActions">'+label('choose|birth','add','Record a birth','تسجيل مولود','solid')+label('choose|correction','edit','Correct a profile','تصحيح ملف')+label('choose|memory','book','Add a memory','إضافة ذكرى')+'</div>'+
 '<div class="proposalEntry"><div><h3>'+tr('Shared family tree','الشجرة المشتركة')+'</h3><p>'+tr('Prepare one proposed addition for review on GitHub.','جهّز اقتراحًا لإضافة فرد واحد لمراجعته على GitHub.')+'</p></div>'+label('proposal','branch','Propose a member','اقتراح فرد جديد','solid')+'</div>'+
 '<hr><h3>'+tr('Invite a relative','مشاركة العائلة')+'</h3><p>'+tr('Send just the blank form. It works offline in Arabic and English. Ask your relative to return their JSON file privately, then review it here before saving.','أرسل الاستمارة الفارغة فقط. تعمل دون إنترنت بالعربية والإنجليزية. اطلب من قريبك إعادة ملف JSON بشكل خاص ثم راجعه هنا قبل الحفظ.')+'</p>'+
 '<div class="contribActions">'+label('formfile','download','Blank form','استمارة فارغة')+'<button class="soft" id="loadFile">'+icon('list',16)+tr('Review a file','مراجعة ملف')+'</button><input accept=".json,application/json" id="updateFile" type="file" hidden></div><div id="fileError" role="alert"></div>'+
 '<hr><h3>'+tr('Pass on a copy','تسليم نسخة')+'</h3><p>'+tr('Changes stay in this browser. Save the archive with its photos and a GEDCOM file for genealogy software. Share only with the family’s permission.','تبقى التغييرات في هذا المتصفح. احفظ الأرشيف بصوره وملف GEDCOM لبرامج الأنساب. لا تشاركهما إلا بموافقة العائلة.')+'</p>'+
 '<div class="contribActions">'+label('export|html','download','Save archive','حفظ الأرشيف','solid')+label('export|ged','download','GEDCOM','GEDCOM')+b('page|77',icon('book',14)+tr('Page 77','ص 77'),'link')+moreProfiles()+'</div></div>','contribution');
 const inp=$('#updateFile');
 $('#loadFile').onclick=()=>inp.click();
 inp.onchange=async()=>{
  const file=inp.files[0]; if(!file)return;
  try{
   if(file.size>64000)throw Error();
   const obj=JSON.parse((await file.text()).replace(/^\ufeff/,''));
   const update=checkFamilyFile(obj);
   if(veil.contains(inp))selectRelative(update.type,update)
  }catch{
   if(veil.contains(inp))$('#fileError').textContent=tr('Choose a valid JSON file saved with the family form. Check names and dates.','اختر ملف JSON صحيحاً من استمارة العائلة وتحقّق من الأسماء والتواريخ.');
   inp.value=''
  }
 }
}
function downloadForm(){
 const encoded=$('#blankForm').textContent;
 if(!encoded)return toast('Blank form unavailable.');
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))],{type:'text/html;charset=utf-8'}));
 a.download='Family-update.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function familyDate(value){
 if(!value)return true;
 const m=/^(\d{4})(?:-(\d\d)-(\d\d))?$/.exec(value);
 if(!m||!+m[1])return false;
 const [y,mo,d]=[+m[1],+(m[2]||1),+(m[3]||1)];
 const test=new Date(0);test.setHours(0,0,0,0);test.setFullYear(y,mo-1,d);
 return test.getFullYear()===y&&test.getMonth()===mo-1&&test.getDate()===d&&test<=new Date()
}
function wrongOrder(born,died){
 if(!born||!died||!familyDate(born)||!familyDate(died))return false;
 const k=Math.min(born.length,died.length);return died.slice(0,k)<born.slice(0,k)
}
function checkFamilyFile(obj){
 const valid=test=>{if(!test)throw Error('Invalid family form')};
 valid(obj&&obj.format==='maalej-update-v1'&&['birth','correction','memory'].includes(obj.type));
 const data={type:obj.type};
 for(const [key,n] of Object.entries({reference:200,context:300,en:100,ar:100,born:10,died:10,note:3000,source:500,contributor:100})){
  const v=obj[key];valid(typeof v==='string'&&v.length<=n&&!/[\0\u202a-\u202e]/.test(v));data[key]=v.trim()
 }
 valid(data.reference&&(data.type==='birth'?data.en||data.ar:data.note));
 valid(familyDate(data.born)&&familyDate(data.died)&&!wrongOrder(data.born,data.died));
 if(data.type==='memory')valid(!data.en&&!data.ar&&!data.born&&!data.died);
 return data
}
function updateKind(type){
 return {birth:tr('Birth','مولود'),correction:tr('Correction','تصحيح'),memory:tr('Memory','ذكرى')}[type]
}
function selectRelative(type,item=null){
 modal='select';
 const birth=type==='birth';
 const title=birth?tr('Choose a parent','اختر الأب أو الأم'):tr('Choose a profile','اختر ملفاً');
 const details=item?'<dl>'+[
  [birth?tr('Parent','الأب أو الأم'):tr('Person','الشخص'),item.reference],
  [tr('Family connection','صلة القرابة'),item.context],
  [tr('Name','الاسم'),[item.en,item.ar].filter(Boolean).join(' · ')],
  [tr('Born','الميلاد'),item.born],[tr('Died','الوفاة'),item.died],
  [tr('Details','التفاصيل'),item.note],[tr('Source','المصدر'),item.source],[tr('From','من'),item.contributor]
 ].filter(x=>x[1]).map(([k,v])=>'<dt>'+k+'</dt><dd dir="auto">'+esc(v)+'</dd>').join('')+'</dl>':'';
 dialog('<div dir="'+direction()+'"><div class="row between">'+b('contribute',icon('left',15)+updateKind(type),'link')+round('cancel','close','Cancel')+'</div>'+details+'<h3>'+title+'</h3><p class="muted">'+tr('Check the family line to distinguish people with the same name. You can review the details before saving.','تحقّق من النسب للتمييز بين الأسماء المتشابهة. ستتمكن من المراجعة قبل الحفظ.')+'</p><input id="pickName" type="search" dir="auto" placeholder="'+tr('Search names or ancestors','البحث عن اسم أو جدّ')+'"><div id="pickList"></div></div>','contribution');
 const input=$('#pickName'),box=$('#pickList');
 input.value=item?.reference||'';
 function fill(){
  const query=input.value.trim(),choices=(query?matchPeople(query):[...new Set([...houseOrder.map(get),...recentChanges()])]).filter(p=>!(birth&&p.relatedTo));
  let limit=40;
  function display(){
   const rows=choices.slice(0,limit);
   box.innerHTML=rows.map(p=>rowPerson(p)).join('')||'<p>'+tr('No match. Try a shorter name.','لا توجد نتيجة. جرّب اسماً أقصر.')+'</p>';
   box.querySelectorAll('.personrow').forEach((el,i)=>{
    el.removeAttribute('data-go');el.onclick=()=>prepareFamilyChange(rows[i],type,item)
   });
   if(limit<choices.length){
    let more=document.createElement('button');more.className='soft wide';more.textContent=tr('More results','المزيد');more.onclick=()=>{limit+=40;display()};box.append(more)
   }
  }display()
 }
 input.oninput=fill;fill();if(!item)input.focus()
}
function prepareFamilyChange(person,type,item){
 const birth=type==='birth',p=birth?null:person;
 // The saved record needs a duplicate marker, not a second copy of an
 // imported note that would remain after the family edits or erases it.
 const signature=item?updateMarker(item):'';
 if(signature&&people.some(x=>x.received?.includes(signature))){
  return toast(tr('This family update was already saved.','سبق حفظ هذا التحديث.'))
 }
 editForm(p?.id||'',birth?person.id:'');
 const form=veil.querySelector('form'),f=form.elements;
 let review='<bdi>'+esc(name(person))+'</bdi> · '+updateKind(type);
 if(item){
  const prior=[];
  for(const k of ['en','ar','born','died']){
   if(!item[k])continue;
   if(f[k].value&&f[k].value!==item[k])prior.push(f[k].value+' → '+item[k]);
   f[k].value=item[k]
  }
  if(prior.length)review+='<div dir="auto">'+esc(prior.join(' · '))+'</div>';
  f.userSource.value=[p?.userSource,item.source,item.contributor].filter(Boolean).join(' · ');
  f.usernote.value=[p?.usernote,[item.note,item.context].filter(Boolean).join('\n')].filter(Boolean).join('\n\n');
  form.familySignature=signature;
 }
 form.insertAdjacentHTML('afterbegin','<div class="reviewHead">'+review+'</div>');
 if(type==='memory'){
  f.usernote.required=true;
  if(!item)f.usernote.focus();
 }
 if(birth){
  form.dataset.parentRequired='true';
  const dup=person.kids.filter(q=>[q.en,q.ar,q.given,...q.aliases||[]].some(v=>v&&[norm(f.en.value),norm(f.ar.value)].includes(norm(v))));
  if(dup.length){
   form.insertAdjacentHTML('afterbegin','<div class="reviewHead warning">'+tr('A child with this name already appears here. Check the profile before adding another.','يوجد طفل بهذا الاسم. تحقّق من الملف قبل إضافة آخر.')+peopleLinks(dup.map(q=>q.id))+'<label><input type="checkbox" required> '+tr('This is a different child','هذا طفل آخر')+'</label></div>')
  }
 }
 form.querySelector('[type="submit"]').textContent=tr('Save to my tree','حفظ في شجرتي');
 if(item)veil.querySelector('.dialog').scrollTop=0
}

function updateMarker(item){
 let left=2166136261,right=5381;
 for(const ch of JSON.stringify(item)){
  const cp=ch.codePointAt(0);
  left=Math.imul(left^cp,16777619);
  right=(Math.imul(right,33)^cp)>>>0
 }
 return 'v1-'+(left>>>0).toString(36)+'-'+right.toString(36)
}
