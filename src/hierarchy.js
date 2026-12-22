// Only chart edges determine descent. Notice profiles are separate links.
// The open branches, current row and name query never leave the page.
const hierarchy=(()=>{
 const opened=new Set();
 let scope=null,shared=false,model,returnTo='',active='',pending='';

 function collect(head){
  const nodes=new Map(),list=[],heads=[];
  function add(p){
   if(!rootsVisible(p)||p.relatedTo||nodes.has(p.id))return;
   const item={p,children:[],links:[],count:0};
   nodes.set(p.id,item);list.push(p);
   for(const child of p.kids){
    const sub=add(child);
    if(sub){item.children.push(sub);item.count+=1+sub.count}
   }
   return item
  }
  for(const p of head?[head]:roots){
   const item=add(p);if(item)heads.push(item)
  }
  for(const p of people){
   const ref=nodes.get(p.relatedTo);
   if(rootsVisible(p)&&ref){ref.links.push(p);list.push(p)}
  }
  return {nodes,list,heads}
 }

 // These source notes refer to specific chart links, not entire families.
 function caution(p){
  if(p.id==='d3'&&p.parent==='d1')return tr('Dashed link on p. 53','صلة بخطّ متقطّع في ص ٥٣');
  if(p.id==='d142'&&p.parent==='d83')return tr('Descent unclear','النسب غير واضح');
  if(/^d24[2-8]$/.test(p.id)&&p.parent==='d9')return tr('Sources disagree on parentage','تختلف المصادر في النسب');
  if(p.id==='c274'&&p.parent==='c10'||p.id==='c538'&&p.parent==='c395')
   return tr('Overview only','ورد في الرسم الإجمالي فقط');
  return ''
 }
 const button=(key,id,body,label,extra='')=>'<button type="button" data-h-'+key+'="'+esc(id)+
  '" aria-label="'+esc(label)+'" '+extra+'>'+body+'</button>';
 const title=p=>'<strong><bdi>'+esc(name(p))+'</bdi></strong>'+
  (other(p)&&other(p)!==name(p)?'<bdi class="hrOther">'+esc(other(p))+'</bdi>':'');
 const page=p=>p.page&&!base.privatePages?.includes(+p.page)?esc(pageNumber(p.page)):'';
 const target=id=>[...($('#hierLines')?.querySelectorAll('[data-h-person]')||[])].find(el=>el.dataset.hPerson===id);
 const toggleText=(p,on)=>tr(on?'Collapse ':'Expand ',on?'طيّ فرع ':'توسيع فرع ')+name(p);
 const countText=n=>tr(fmt(n)+' recorded descendant'+(n===1?'':'s'),'الذرّية المسجّلة · '+fmt(n));

 function related(p){
  return '<div class="hrRelation">'+button('person',p.id,
   '<span>'+esc(kinWord(p.relationship))+'</span><bdi>'+esc(name(p))+'</bdi>',name(p)+' · '+kinOf(p))+'</div>'
 }
 function children(item){
  return item.children.length?'<ul>'+item.children.map(row).join('')+'</ul>':''
 }
 function row(item){
  const {p,links,count}=item,id=p.id,expanded=opened.has(id),top=id===focusID||!p.parent;
  const warning=caution(p),status=proofDesk.parentAssessment(p);
  const note=p.birthCaveat&&!p.editedDates?.includes('born')?tr('Dates differ','اختلاف في التواريخ'):
   p.note&&!warning?tr('Source note','ملاحظة المصدر'):'';
  const details=[page(p),count?countText(count):'',note].filter(Boolean);
  const label=[name(p),...details,warning,status].filter(Boolean).join(' · ');
  const toggle=count?button('toggle',id,icon(expanded?'minus':'add',18),toggleText(p,expanded),
   'aria-expanded="'+expanded+'" aria-controls="hr-'+esc(id)+'"'):'<span class="hrLeaf" aria-hidden="true"></span>';
  const focus=count&&id!==focusID?b('focus|'+id,icon('branch',17)+'<span>'+tr('Focus','عرض الفرع')+'</span>',
   'hrFocus',tr('Focus on ','عرض فرع ')+name(p)):'';
  const badge=[warning,status].filter(Boolean).join(' · ');
  return '<li class="hrNode'+(top?' hrHead':'')+(warning?' hrUncertain':'')+'" style="--branch:var(--hr'+p.group+')"><div class="hrRow">'+toggle+
   button('person',id,'<span>'+title(p)+(details.length?'<small>'+details.join(' · ')+'</small>':'')+
    (badge?'<em>'+badge+'</em>':'')+'</span>',label,id===active?'aria-current="true"':'')+focus+'</div>'+
   links.map(related).join('')+
   (count?'<div id="hr-'+esc(id)+'" class="hrChildren"'+(expanded?'':' hidden')+'>'+(expanded?children(item):'')+'</div>':'')+'</li>'
 }
 function paint(){
  $('#hierLines').innerHTML=model.heads.map(row).join('');
  $('#hierFold').disabled=!opened.size
 }
 function highlight(id,center=false){
  const el=target(id);if(!el)return;
  $('#hierLines').querySelector('[aria-current]')?.removeAttribute('aria-current');
  active=id;el.setAttribute('aria-current','true');
  el.focus({preventScroll:true});el.scrollIntoView({block:center?'center':'nearest'})
 }
 function toggle(btn){
  const id=btn.dataset.hToggle,item=model.nodes.get(id);
  if(!item?.count)return;
  const box=btn.closest('li').querySelector('.hrChildren'),expand=!opened.has(id);
  if(expand)opened.add(id);else opened.delete(id);
  btn.setAttribute('aria-expanded',String(expand));
  btn.setAttribute('aria-label',toggleText(item.p,expand));
  btn.innerHTML=icon(expand?'minus':'add',18);
  box.hidden=!expand;box.innerHTML=expand?children(item):'';
  $('#hierFold').disabled=!opened.size;
  btn.scrollIntoView({block:'nearest'})
 }
 function reveal(p){
  const anchor=get(p.relatedTo)||p;
  for(const person of rootsChartLine(anchor)){
   if(person!==anchor&&model.nodes.has(person.id))opened.add(person.id)
  }
  active=p.id;paint();highlight(active,true)
 }
 function focusBranch(id){
  if(id&&(!rootsVisible(get(id))||get(id).relatedTo))return;
  const previous=focusID;
  focusID=id;scope=null;pending=id||previous;change('Tree')
 }
 function locate(id){
  const p=get(id);if(!rootsVisible(p))return;
  const anchor=get(p.relatedTo)||p;if(!rootsVisible(anchor))return;
  if(focusID&&!rootsChartLine(anchor).some(a=>a.id===focusID))focusID='';
  chart='Hierarchy';pending=id;change('Tree')
 }
 function restore(){
  if(returnTo)target(returnTo)?.focus({preventScroll:true});
  returnTo=''
 }
 function treeKeys(e){
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  const btn=e.target.closest('button');
  if(!btn||!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
  e.preventDefault();
  const li=btn.closest('.hrNode'),toggleBtn=li.querySelector('[data-h-toggle]'),
   who=btn.closest('.hrRelation')?btn:li.querySelector('[data-h-person]');
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   const forward=e.key===tr('ArrowRight','ArrowLeft'),ref=btn.closest('.hrRelation');
   if(ref){
    if(!forward)highlight(li.querySelector('[data-h-person]').dataset.hPerson)
   }else if(toggleBtn&&opened.has(toggleBtn.dataset.hToggle)!==forward){
    toggle(toggleBtn)
   }else{
    const next=forward?li.querySelector('.hrChildren')?.querySelector('[data-h-person]'):li.parentElement.closest('.hrNode')?.querySelector('[data-h-person]');
    if(next)highlight(next.dataset.hPerson)
   }
  }else{
   const names=[...$('#hierLines').querySelectorAll('[data-h-person]')];
   const at=e.key==='Home'?0:e.key==='End'?names.length-1:names.indexOf(who)+(e.key==='ArrowUp'?-1:1);
   if(names[at])highlight(names[at].dataset.hPerson)
  }
 }

 function searchBox(){
  const input=$('#hierFind'),results=$('#hierResults'),lines=$('#hierLines'),reset=$('#hierReset');
  let matches=[],limit=0;
  function clear(){
   input.value='';results.innerHTML='';matches=[];
   results.hidden=reset.hidden=true;lines.hidden=false;$('#hierFold').hidden=false;
   $('#hierCount').textContent=''
  }
  function fill(){
   const start=limit;limit+=12;
   results.innerHTML=matches.slice(0,limit).map(p=>{
    const trail=p.relatedTo?esc(kinOf(p)):rootsChartLine(p).slice(-4,-1).map(rootsName).join(' · ');
    const hint=[trail,page(p)].filter(Boolean).join(' · ');
    return '<button type="button" data-h-jump="'+esc(p.id)+'"><span>'+title(p)+
     '<small>'+hint+'</small></span>'+icon(tr('right','left'),17)+'</button>'
   }).join('')+(limit<matches.length?'<button type="button" class="hrMore">'+tr('More names','المزيد من الأسماء')+'</button>':'');
   if(start)results.querySelectorAll('[data-h-jump]')[start]?.focus()
  }
  input.oninput=()=>{
   if(!input.value.trim()){clear();return}
   lines.hidden=$('#hierFold').hidden=true;results.hidden=reset.hidden=false;
   matches=matchPeople(input.value,model.list);
   $('#hierCount').textContent=matches.length?tr('Matches · ','النتائج · ')+fmt(matches.length):tr('No matching names','لا توجد أسماء مطابقة');
   limit=0;fill();input.scrollIntoView({block:'nearest'})
  };
  reset.onclick=()=>{clear();input.focus()};
  results.onclick=e=>{
   const btn=e.target.closest('button');if(!btn)return;
   const id=btn.dataset.hJump;
   if(!id){fill();return}
   clear();reveal(get(id))
  };
  input.onkeydown=results.onkeydown=e=>{
   if(e.isComposing||results.hidden)return;
   const items=[...results.querySelectorAll('button')];
   if(e.key==='Escape'){clear();input.focus()}
   else if(e.key==='Enter'&&e.target===input)items[0]?.click();
   else if(e.key==='ArrowUp'||e.key==='ArrowDown'){
    const i=items.indexOf(e.target)+(e.key==='ArrowUp'?-1:1);
    (i<0?input:items[i])?.focus()
   }else return;
   e.preventDefault();e.stopPropagation()
  }
 }
 function render(){
  const head=get(focusID);
  model=collect(head);
  if(scope!==focusID||shared!==discreet){
   active='';opened.clear();scope=focusID;shared=discreet;
   const first=model.heads[0];
   if(first?.count){
    opened.add(first.p.id);
    if(!head&&first.children.length===1&&first.children[0].count)opened.add(first.children[0].p.id)
   }
  }
  const heading=head&&rootsVisible(head)?name(head):tr('Family branches','فروع العائلة');
  const search=tr(head?'Find a name in this branch':'Find a name in the tree',head?'ابحث عن اسم في هذا الفرع':'ابحث عن اسم في الشجرة');
  main.innerHTML='<section class="hierarchy" dir="'+direction()+'" lang="'+lang+'" aria-labelledby="hierTitle">'+
   '<div class="hrIntro"><div class="hrEyebrow">'+tr('Hierarchy','التسلسل العائلي')+' · '+fmt(model.list.length)+tr(' profiles',' ملفًا')+
   (head?'':' · '+fmt(model.heads.length)+tr(' branches',' فرعًا'))+'</div>'+
   '<h1 id="hierTitle" tabindex="-1">'+esc(heading)+'</h1><p>'+
   tr('Expand a branch with + and select a name for details. Lines follow the recorded parent. Most links have yet to be assessed.',
    'وسّع الفرع بعلامة + واختر اسمًا لعرض التفاصيل. تتبع الخطوط النسب المسجّل، ولم تُقيّم معظم الصلات بعد.')+'</p></div>'+
   '<div class="hrTools"><label>'+icon('search',18)+'<input type="search" id="hierFind" dir="auto" autocomplete="off" aria-label="'+search+'" placeholder="'+search+'"></label>'+
   '<button type="button" id="hierReset" hidden>'+tr('Clear','مسح')+'</button>'+
   '<button type="button" id="hierFold">'+icon('minus',16)+tr('Collapse all','طيّ الكلّ')+'</button></div>'+
   '<div id="hierCount" role="status"></div><div id="hierResults" hidden></div>'+
   '<ul id="hierLines" aria-labelledby="hierTitle"></ul></section>';
  paint();searchBox();
  const lines=$('#hierLines');
  lines.onkeydown=treeKeys;
  lines.onclick=e=>{
   const btn=e.target.closest('button');
   if(!btn)return;
   if(btn.dataset.hToggle)toggle(btn);
   else if(btn.dataset.hPerson){
    const id=btn.dataset.hPerson;
    if(!rootsVisible(get(id)))return;
    returnTo=id;highlight(id);run('person',id);
    panel.querySelector('[data-go="dismiss"]')?.focus({preventScroll:true})
   }
  };
  $('#hierFold').onclick=()=>{
   opened.clear();active='';paint();
   $('#hierFind').focus({preventScroll:true});main.scrollTop=0
  };
  const jump=get(pending);pending='';
  if(jump&&model.list.includes(jump))reveal(jump);
  else if(active&&target(active)&&panel.hidden)highlight(active,true);
  else $('#hierTitle').focus({preventScroll:true})
 }
 return {render,locate,focusBranch,restore};
})();
