// Dates belong to people. A notice's publication date belongs to its source.
let eventQuery='';
const eventReverse={Births:true,Deaths:true,Stories:false};
const isTimelineStory=s=>!s.career&&s.source!=='zouheir'&&s.timeline!==false;
const hasDeath=p=>Boolean(p.died||p.deathRecord);
const unknownDate=()=>tr('Date unknown','تاريخ غير معلوم');
function eventDate(value){
 if(!value)return unknownDate();
 const s=String(value);
 if(/^\d{4}-\d\d-\d\d$/.test(s))return new Date(s+'T00:00Z').toLocaleDateString(tr('en-GB','ar-TN-u-nu-latn'),{timeZone:'UTC',year:'numeric',month:'long',day:'numeric'});
 return tr(s,arabicYear(s))
}
function eventLink(type,p){
 const title=type==='birth'?tr('Birth','الميلاد'):tr('Death','الوفاة');
 return b(type+'|'+p.id,'<span><small>'+title+'</small>'+esc(eventDate(type==='birth'?p.born:p.died))+'</span>'+icon('right',15),'noteitem')
}
function showEvent(type,key){
 timeMode={death:'Deaths',birth:'Births',story:'Stories'}[type];eventQuery='';change('Timeline');
 const el=document.getElementById(type+'-'+key);
 if(!el)return;
 el.scrollIntoView({block:'center'});el.classList.add('chosenEvent');
 if(type==='death'&&el.querySelector('.memory'))el.querySelector('.memory').open=true
}
function timeline(){
 main.style.setProperty('--sc',scale);
 const hint=tr('Search by name or year','ابحث بالاسم أو السنة');
 const label=eventReverse[timeMode]?tr('Newest first','الأحدث أوّلًا'):tr('Oldest first','الأقدم أوّلًا');
 main.innerHTML='<div class="timelineList" dir="'+direction()+'"><div class="eventBar">'+
 '<h1>'+uiLabel(timeMode)+' <small id="eventCount" aria-live="polite"></small></h1>'+
 '<label class="eventSearch">'+icon('search',16)+'<input type="search" id="eventSearch" dir="auto" placeholder="'+hint+'" aria-label="'+hint+'" value="'+esc(eventQuery)+'"></label>'+
 b('order',label+icon('down',14),'eventOrder'+(eventReverse[timeMode]?'':' ascending'))+
 '</div><div id="events"></div></div>';
 $('#eventSearch').oninput=e=>{eventQuery=e.target.value;listEvents()};
 listEvents()
}
function listEvents(){
 const tokens=norm(eventQuery.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15))).split(' ');
 const matches=t=>{const hay=norm(t);return tokens.every(q=>hay.includes(q))};
 const order=eventReverse[timeMode]?-1:1;
 const empty='<p class="noEvents">'+tr('No matches. Try a first name or year.','لا توجد نتائج. جرّب الاسم الأوّل أو السنة.')+'</p>';
 let html='',total=0;
 if(timeMode==='Stories'){
  const rows=stories.filter(s=>isTimelineStory(s)&&matches([s.title,s.arTitle,s.when,s.arWhen,s.text,s.arSummary,s.ar,...s.people.map(id=>get(id)?.en+' '+get(id)?.ar)].join(' ')));
  rows.sort((a,b)=>order*(a.year-b.year));
  html=rows.map(storyEntry).join('');total=rows.length
 }else{
  const birth=timeMode==='Births',key=birth?'born':'died';
  const dateKey=p=>String(p[key]||'').match(/\d{4}(?:-\d\d-\d\d)?/)?.[0]||'';
  const rows=people.filter(p=>{
   if(!(birth?p.born:hasDeath(p)))return false;
   const family=p.family.map(a=>a.en+' '+a.ar).join(' ');
   return matches([family,'Maalej المعالج',p[key],eventDate(p[key]),...(p.aliases||[])].join(' '))
  });
  const byName=(a,b)=>name(a).localeCompare(name(b),lang);
  const dated=rows.filter(dateKey).sort((a,b)=>order*dateKey(a).localeCompare(dateKey(b))||byName(a,b));
  const unknown=rows.filter(p=>!dateKey(p)).sort(byName);
  total=rows.length;
  const list=entries=>entries.map(p=>lifeEntry(p,birth)).join('');
  html=list(dated);
  if(unknown.length)html+='<h2 class="unknownDates">'+unknownDate()+' <small>'+fmt(unknown.length)+'</small></h2>'+list(unknown)
 }
 $('#eventCount').textContent=fmt(total);
 $('#events').innerHTML=html||empty
}
function lifeEntry(p,birth){
 const key=birth?'born':'died',value=p[key],record=birth?null:p.deathRecord;
 const edited=p.editedDates?.includes(key)||p.newEntry;
 const page=edited||birth&&p.birthSource==='family'?null:record?.page||p.page;
 const via=p.relatedTo?kinOf(p):p.family.slice(-4,-1).reverse().map(q=>firstName(q)).join(' · ');
 const label=p.relatedTo?via:via?tr('Via ','عبر ')+via:tr('Branch head','أصل الفرع');
 const detail=edited?'':birth&&p.birthPlace?tr(p.birthPlace,p.birthPlaceAr):birth&&p.birthCaveat?tr(...p.birthCaveat):record?.en?tr(record.en,record.ar):'';
 const source=edited?null:birth?p.birthSource:p.deathSource;
 const sources=[...new Set([source,edited?null:record?.source].filter(Boolean))];
 const refs=(page?pageLink(page):'')+sources.map(k=>{
  const q=base.evidence.find(r=>r.key===k||r.reuse===k||'doc'+r.index===k);
  return q?b('recordPage|'+q.index,icon('book',15)+esc(q.source),'link'):sourceLink(k)
 }).join('');
 const portrait=p.photo||p.portrait?avatar(p,'eventAvatar'):'';
 return '<section id="'+(birth?'birth':'death')+'-'+esc(p.id)+'" class="lifeEntry">'+
  '<div class="eventDate">'+(value?esc(eventDate(value)):'')+'</div><div class="eventBody">'+
  b('person|'+p.id,portrait+'<span><strong dir="auto">'+esc(name(p))+'</strong><small>'+esc(label)+'</small></span>'+icon('right',16),'eventName')+
  (detail?'<p>'+esc(detail)+'</p>':'')+
  '<div class="eventLinks">'+(refs||'<small>'+esc(p.userSource||tr('Family entry','إضافة عائلية'))+'</small>')+'</div>'+
  (birth?'':remembrance(p))+'</div></section>'
}
function remembrance(p){
 const words=p.deathRecord?.eulogy;
 const write=b('eulogy|'+p.id,icon('edit',14)+(p.eulogy?tr('Edit your eulogy','تعديل كلمتك'):tr('Write a eulogy','اكتب كلمة تأبين')),'link writeMemory');
 if(!words&&!p.eulogy)return write;
 return '<details class="memory"><summary>'+tr('Read eulogy','اقرأ كلمة التأبين')+'</summary>'+
  (words?'<p>'+esc(tr(...words))+'</p>':'')+(p.eulogy?'<small>'+tr('Your eulogy','كلمتك')+'</small><p dir="auto">'+esc(p.eulogy)+'</p>':'')+write+'</details>'
}
function writeEulogy(id){
 const p=get(id);if(!p||!hasDeath(p))return;
 const title=tr('Eulogy for ','تأبين ')+esc(name(p));
 dialog('<div class="row between"><h2>'+title+'</h2>'+round('cancel','close','Close')+'</div><form id="tributeForm">'+
  '<p>'+tr('Your words stay in this browser. Copies you download include your eulogy.','تُحفظ كلمتك في هذا المتصفّح وتُدرج في النسخ التي تنزّلها.')+'</p>'+
  '<textarea dir="auto" aria-label="'+title+'" rows="8" maxlength="8000" required>'+esc(p.eulogy||'')+'</textarea>'+
  '<div class="row between"><button class="solid" type="submit">'+tr('Save eulogy','حفظ الكلمة')+'</button>'+
  (p.eulogy?'<button type="button" class="link" id="removeTribute">'+tr('Remove my eulogy','حذف كلمتي')+'</button>':'')+'</div></form>');
 const form=$('#tributeForm'),input=form.querySelector('textarea');
 function save(text){
  p.eulogy=text;
  edits[id]={...edits[id],eulogy:text,changedAt:new Date().toISOString()};
  saveEdits();hideModal();
  const row=document.getElementById('death-'+id);
  if(row){
   row.outerHTML=lifeEntry(p,false);
   const entry=document.getElementById('death-'+id);
   if(text)entry.querySelector('.memory').open=true;
   entry.scrollIntoView({block:'center'})
  }
 }
 input.oninput=()=>input.setCustomValidity('');
 form.onsubmit=e=>{
  e.preventDefault();
  if(input.value.trim())save(input.value.trim());
  else{input.setCustomValidity(tr('Write a few words first.','اكتب كلمة أوّلًا.'));input.reportValidity()}
 };
 if(p.eulogy)$('#removeTribute').onclick=()=>{if(confirm(tr('Remove your eulogy from this copy?','حذف كلمتك من هذه النسخة؟')))save('')};
 input.focus()
}
function familyUpdates(){
 const recent=base.evidence.filter(r=>r.status==='evidence'&&r.key).sort((a,b)=>b.locator.localeCompare(a.locator));
 dialog('<div class="row between"><h2>'+tr('Family updates','مستجدّات العائلة')+'</h2>'+round('cancel','close','Close')+'</div>'+
 reviewedMembers()+'<h3>'+tr('New sources','مصادر جديدة')+'</h3>'+recent.map(r=>b('recordPage|'+r.index,'<span><small>'+esc(r.locator)+'</small>'+esc(tr(r.title,r.arTitle))+'</span>'+icon('right',15),'noteitem')).join('')+
 b('selectDocs|lead',tr('Review open leads','اطّلع على خيوط البحث')+icon('right',14),'branchbtn'))
}
