// The two selections live in memory. Nothing is written into the URL or browser storage.
let rootsState={mode:'roots',ids:['',''],slot:0,branch:'',query:''};
const rootsVisible=p=>!!p&&!p.privateProfile;
function openRoots(id='',mode='roots',second=''){
 const ids=[id,second].map(key=>rootsVisible(get(key))?key:'');
 if(mode!=='compare'||ids[0]===ids[1])ids[1]='';
 rootsState={mode:mode==='compare'?'compare':'roots',ids,slot:!ids[0]?0:mode==='compare'&&!ids[1]?1:-1,branch:'',query:''};
 change('Roots')
}

// Spouses are never treated as parents. A notice naming a mother is evidence
// for her own child only, even when the chart also names siblings.
function rootsLinks(){
 const parents=new Map(),partners=new Map();
 const add=(map,a,b)=>{
  if(!rootsVisible(a)||!rootsVisible(b))return;
  if(!map.has(a))map.set(a,new Set());
  map.get(a).add(b)
 };
 const marry=(a,b)=>{add(partners,a,b);add(partners,b,a)};
 for(const p of people){
  add(parents,p,get(p.parent));
  if(p.relatedTo&&p.relationship==='Mother')add(parents,get(p.relatedTo),p);
  if(p.relatedTo&&p.relationship==='Wife')marry(p,get(p.relatedTo))
 }
 for(const [a,b] of spouses)marry(get(a),get(b));
 return {parents,partners}
}
function rootsAncestors(p,links){
 const walks=new Map([[p,[p]]]);
 for(const [head,path] of walks){
  for(const parent of links.parents.get(head)||[]){
   if(!walks.has(parent))walks.set(parent,[...path,parent])
  }
 }
 return walks
}
function rootsRelation(p,q,links=rootsLinks()){
 if(!rootsVisible(p)||!rootsVisible(q)||p===q)return null;
 const first=rootsAncestors(p,links),second=rootsAncestors(q,links);
 const married=links.partners.get(p)?.has(q)||false;
 const distance=x=>first.get(x).length+second.get(x).length;
 const meeting=[...first.keys()].filter(x=>second.has(x)).sort((a,b)=>distance(a)-distance(b));
 if(meeting.length){
  const shared=meeting[0];
  return {married,shared,left:first.get(shared).slice().reverse(),right:second.get(shared).slice().reverse()}
 }
 // A separate labelled path can connect two lines through a documented marriage.
 const edges=new Map(),queue=new Map([[p,[{node:p}]]]);
 const edge=(a,node,kind)=>{
  if(!edges.has(a))edges.set(a,[]);
  edges.get(a).push({node,kind})
 };
 for(const [a,list] of links.parents)for(const parent of list){
  edge(a,parent,'parent');edge(parent,a,'child')
 }
 for(const [a,list] of links.partners)for(const other of list)edge(a,other,'partner');
 for(const [head,path] of queue){
  if(head===q)break;
  for(const hop of edges.get(head)||[])if(!queue.has(hop.node))queue.set(hop.node,[...path,hop])
 }
 return {married,route:queue.get(q)||null,shared:null}
}
function rootsKin(x,y){
 const n=Math.min(x,y),d=Math.abs(x-y);
 if(!n){
  if(d===1)return tr('Parent and child','والد أو والدة وأحد الأبناء');
  if(d===2)return tr('Grandparent and grandchild','جدّ أو جدّة وأحد الأحفاد');
  if(d===3)return tr('Great-grandparent and great-grandchild','قرابة مباشرة عبر ثلاثة أجيال');
  return tr('Direct descent · '+d+' generations','نسب مباشر · '+generationGap(d))
 }
 if(n===1){
  if(!d)return tr('Siblings','إخوة');
  if(d===1)return tr('Aunt or uncle and niece or nephew','أخ أو أخت أحد الوالدين');
  if(d===2)return tr('Great-aunt or great-uncle','أخ أو أخت أحد الأجداد');
  return tr('A sibling of an ancestor','أخ أو أخت أحد الأسلاف')
 }
 const degrees=['','','First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth'];
 const degree=degrees[n]||String(n-1)+'th';
 const gap=['','once','twice'][d]||d+' times';
 const ar=n===2?'أبناء عمومة أو خؤولة':n===3?'أحفاد إخوة':'قرابة عبر جدّ مشترك';
 return tr(degree+' cousins'+(d?', '+gap+' removed':''),ar+(d?' · فارق الأجيال '+generationGap(d):''))
}
function rootsChartLine(p){
 // Limit this display to consecutive chart entries that are visible to the reader.
 const chain=[];
 for(let t=p;rootsVisible(t)&&!chain.includes(t);t=get(t.parent))chain.unshift(t);
 return chain
}
const rootsName=p=>'<bdi>'+esc(name(p))+'</bdi>';
const rootsDates=p=>esc(profileDates(p));
const rootsPage=p=>p.page?esc(pageNumber(p.page)):p.newEntry?tr('Local entry','إضافة محلّيّة'):tr('Family source','مصدر عائلي');
function rootsFace(p){
 return (p.photo||p.portrait)&&images.x[p.id]?avatar(p,'rfFace'):'<span class="rfLetter" aria-hidden="true">'+esc((lang==='ar'?p.givenAr||p.ar:short(p))?.trim()?.[0]||'✦')+'</span>'
}
function rootsHint(p){
 if(p.relatedTo&&rootsVisible(get(p.relatedTo)))return esc(kinOf(p));
 const parents=rootsChartLine(p).slice(0,-1).reverse().slice(0,3);
 return [parents.length?tr('Line through ','من نسل ')+parents.map(rootsName).join(' · '):'',rootsDates(p),rootsPage(p)].filter(Boolean).join(' · ')
}
const rootsControl=(key,label,cl='',extra='')=>'<button type="button" class="'+cl+'" data-rf="'+esc(key)+'" '+extra+'>'+label+'</button>';
function rootsNode(p,label='',detail=''){
 const info=[rootsDates(p),rootsPage(p)].filter(Boolean).join(' · ');
 return b('person|'+p.id,rootsFace(p)+'<span class="rfWho">'+(label?'<small>'+label+'</small>':'')+'<strong>'+rootsName(p)+'</strong><span>'+info+'</span>'+(detail?'<span>'+detail+'</span>':'')+'</span>','rfNode')
}
function rootsSingle(p){
 const line=rootsChartLine(p),earliest=line[0];
 const branch=line.find((r,i)=>i&&line[i-1].kids.filter(rootsVisible).length>1)||earliest;
 const links=rootsLinks();
 let intro='';
 if(line.length===1){
  intro=tr('No earlier parent is listed on this chart.','لا تذكر هذه الشجرة والدًا أسبق.')
 }else{
  intro=tr('The oldest name recorded on this line is ','أقدم اسم مسجّل في هذا النسب هو ')+rootsName(earliest)+'. '+
   tr('Follow each generation down to ','تتبّع الأجيال وصولًا إلى ')+rootsName(p)+'.'
 }
 const secondary=line.flatMap((person,i)=>[...(links.parents.get(person)||[])].filter(r=>r!==line[i-1]).map(r=>
  '<p>'+rootsName(r)+tr(' is also recorded as a parent of ',' مسجّل أيضًا ضمن والدي ')+rootsName(person)+'.</p>'+rootsNode(r)));
 if(p.relatedTo&&rootsVisible(get(p.relatedTo)))secondary.push(rootsNode(get(p.relatedTo),p.relationship==='Mother'?tr('Child','ابن'):tr('Spouse','الزوج')));
 return '<div class="rfLead"><h2>'+rootsName(p)+'</h2><p>'+intro+'</p></div>'+
 '<div class="rfFacts"><div><small>'+tr('Recorded generations','الأجيال المسجّلة')+'</small><strong>'+line.length+'</strong></div>'+
 '<div><small>'+tr('Oldest recorded name','أقدم اسم مسجّل')+'</small><strong>'+rootsName(earliest)+'</strong></div>'+
 '<div><small>'+tr('Branch','الفرع')+'</small><strong>'+(p.relatedTo?tr('Unrecorded','غير مسجّل'):rootsName(branch))+'</strong></div></div>'+
 '<div class="rfActions">'+(p.relatedTo?'':b('focus|'+branch.id,icon('fan')+tr('Open this branch','عرض الفرع'),'soft'))+
 rootsControl('compare',icon('branch')+tr('Compare with a relative','مقارنة مع قريب'),'solid')+'</div>'+
 proofDesk.chain([line])+'<div class="rfChain">'+line.map((r,i)=>rootsNode(r,tr('Generation ','الجيل ')+(i+1))).join('')+'</div>'+
 (secondary.length?'<div class="rfRelated"><h3>'+tr('Other recorded links','صلات أخرى موثّقة')+'</h3>'+secondary.join('')+'</div>':'')
}
function rootsComparison(p,q){
 const result=rootsRelation(p,q);
 if(!result)return '';
 const {shared,left,right,route,married}=result;
 const marriage=tr('Recorded spouses','زوجان');
 if(!shared){
  let title=married?marriage:route?tr('A recorded connection','صلة مسجّلة'):tr('No link recorded yet','لم تتّضح الصلة بعد');
  const explanation=route?tr('The records connect these people without identifying a common ancestor. Each label shows how the next person is related to the previous one.','تربط السجلّات بين الشخصين من دون أن تذكر جدًّا مشتركًا. تبيّن كلّ تسمية صلة الشخص بمن يسبقه.'):
   tr('These lines begin with different people. A link may still be found in another record.','يبدأ كلّ فرع باسم مختلف، وقد تكشف وثيقة أخرى صلة بين الفرعين.');
  const paths=route?'<div class="rfChain">'+route.map(({node,kind})=>rootsNode(node,kind?tr(...({parent:['Parent','أحد الوالدين'],child:['Child','أحد الأبناء'],partner:['Spouse','الزوج أو الزوجة']})[kind]):'')).join('')+'</div>':
   '<div class="rfPair">'+[p,q].map(a=>'<div class="rfChain">'+rootsChartLine(a).map((r,i)=>rootsNode(r,!i?tr('Earliest name','أقدم اسم'):'' )).join('')+'</div>').join('')+'</div>';
  return '<div class="rfLead"><h2>'+title+'</h2><p>'+explanation+'</p></div>'+(route?proofDesk.chain([route.map(x=>x.node)]):'')+paths
 }
 const x=left.length-1,y=right.length-1,both=x&&y;
 const label=rootsKin(x,y);
 const distance=d=>tr(d+' generation'+(d===1?'':'s'),generationGap(d));
 const summary=both?tr('Both lines meet at ','يلتقي الفرعان عند ')+rootsName(shared)+'.':
   rootsName(shared)+tr(' is the ancestor of ',' من أسلاف ')+rootsName(x?p:q)+'.';
 const fork=both?'<div class="rfPair rfFork">'+[left,right].map(line=>'<div><div class="rfLength">'+rootsName(line.at(-1))+' · '+distance(line.length-1)+'</div><div class="rfChain">'+line.slice(1).map(r=>rootsNode(r)).join('')+'</div></div>').join('')+'</div>':
  '<div class="rfChain">'+(x?left:right).slice(1).map(r=>rootsNode(r)).join('')+'</div>';
 return '<div class="rfLead"><h2>'+(married?marriage+' · ':'')+label+'</h2><p>'+summary+'</p></div>'+proofDesk.chain([left,right])+
  '<div class="rfShared">'+rootsNode(shared,both?tr('Nearest recorded common ancestor','أقرب جدّ مشترك مسجّل'):tr('Direct ancestor','أصل النسب'))+'</div>'+fork
}
function rootsExample(){
 const compare=rootsState.mode==='compare';
 const sample=(compare?['a4','a106']:['d14']).map(get);
 if(!sample.every(rootsVisible))return '';
 const names=sample.map(rootsName).join(tr(' and ',' و'));
 const title=compare?tr('Compare ','قارن بين ')+names:tr('Trace the line of ','تتبّع نسب ')+names;
 return rootsControl('example','<span class="rfSamples">'+sample.map(rootsFace).join('')+'</span><span><small>'+tr('Try an example','جرّب مثالًا')+'</small><strong>'+title+'</strong></span>'+oliveSprig(),'rfExample')
}
function rootsPicker(){
 const s=rootsState;
 const label=s.mode==='compare'?s.slot?tr('Second person','الشخص الثاني'):tr('First person','الشخص الأوّل'):tr('Find a name','ابحث عن اسم');
 const selected=rootsVisible(get(s.ids[s.slot]));
 return '<section class="rfPicker"><div class="rfTools"><label><span>'+label+'</span><span class="rfInput">'+icon('search',19)+'<input id="rfSearch" type="search" autocomplete="off" dir="auto" placeholder="'+tr('Name, parent or year','الاسم أو اسم أحد الوالدين أو السنة')+'" value="'+esc(s.query)+'"></span></label>'+
 '<label><span>'+tr('Family branch','الفرع العائلي')+'</span><span class="rfSelect"><select id="rfBranch"><option value="">'+tr('All branches','كلّ الفروع')+'</option>'+roots.filter(rootsVisible).map(r=>'<option value="'+esc(r.id)+'" '+(s.branch===r.id?'selected':'')+'>'+esc(name(r))+' · '+rootsPage(r)+'</option>').join('')+'</select>'+icon('down',16)+'</span></label></div>'+
 '<div class="rfHint"><span>'+tr('For similar names, add a parent’s name or a birth year.','عند تشابه الأسماء، أضف اسم أحد الوالدين أو سنة الولادة.')+'</span>'+(selected?rootsControl('cancel',tr('Cancel','إلغاء'),'link'):'')+'</div>'+
 '<div id="rfResults"></div></section>'
}
function rootsFill(limit=10){
 const s=rootsState;
 const omit=s.mode==='compare'?s.ids[1-s.slot]:'';
 const pool=people.filter(p=>rootsVisible(p)&&p.id!==omit&&(!s.branch||p.family[0].id===s.branch));
 const list=matchPeople(s.query,pool);
 const title=s.query?tr('Matches','نتائج البحث'):tr('Name index','فهرس الأسماء');
 $('#rfResults').innerHTML=(!s.query&&!s.branch&&!s.ids[0]?rootsExample():'')+'<div class="rfCount" role="status">'+title+' · '+fmt(list.length)+'</div>'+
  list.slice(0,limit).map(p=>rootsControl('pick:'+p.id,rootsFace(p)+'<span class="rfWho"><strong>'+rootsName(p)+' <bdi>'+esc(other(p))+'</bdi></strong><span>'+rootsHint(p)+'</span></span>','rfChoice')).join('')+
  (!list.length?'<p>'+tr('Try another spelling or choose all branches.','جرّب تهجئة أخرى أو اختر كلّ الفروع.')+'</p>':'')+
  (list.length>limit?rootsControl('more:'+limit,tr('More names','المزيد من الأسماء'),'soft rfMore'):'')
}
function rootsView(){
 const s=rootsState,compare=s.mode==='compare';
 const [p,q]=s.ids.map(get);
 if(!rootsVisible(p))s.slot=0;
 else if(compare&&!rootsVisible(q)&&s.slot===-1)s.slot=1;
 const tabs=[['roots','Find your roots','اكتشف جذورك'],['compare','Relationship finder','صلة القرابة']];
 const chosen=compare?[p,q]:[p];
 const picks=chosen.some(rootsVisible)?'<div class="rfSelection">'+chosen.map((person,i)=>rootsVisible(person)?
  rootsControl('change:'+i,rootsFace(person)+'<span class="rfWho"><strong>'+rootsName(person)+'</strong><span>'+rootsHint(person)+'</span></span>'+icon('edit',16),'rfChosen','aria-label="'+esc(tr('Change selection for ','تغيير اختيار ')+name(person))+'"'):'').join('')+'</div>':'';
 const intro=compare?tr('Choose two people to trace their closest recorded connection.','اختر شخصين لتتبّع أقرب صلة مسجّلة بينهما.'):tr('Choose a name to follow its line through the generations.','اختر اسمًا لتتبّع نسبه عبر الأجيال.');
 const body=s.slot>=0?rootsPicker():compare?rootsComparison(p,q):rootsSingle(p);
 main.innerHTML='<div class="rfPage" dir="'+direction()+'" lang="'+lang+'">'+bookHeading('Maalej · Sfax','المعالج · صفاقس',...tabs[compare?1:0].slice(1))+
 '<div class="rfTabs">'+tabs.map(([key,en,ar])=>rootsControl(key,tr(en,ar),'','aria-pressed="'+(s.mode===key)+'"')).join('')+'</div>'+
 (!p?'<p class="rfIntro">'+intro+'</p>':'')+picks+body+
 (s.slot<0?'<div class="rfEnd"><p>'+tr('Select a name in the diagram to see its sources. The tree may omit a parent or another family connection.','اختر اسمًا في الرسم للاطّلاع على مصادره. قد يغيب أحد الوالدين أو بعض صلات القرابة عن الشجرة.')+'</p><div class="rfActions">'+rootsControl('reset',tr('Start again','ابدأ من جديد'),'soft')+rootsControl('print',tr('Print chart','اطبع الرسم'),'soft')+'</div></div>':'')+'</div>';
 const pane=$('.rfPage');
 pane.onclick=e=>{
  const btn=e.target.closest('[data-rf]');if(!btn)return;
  const [action,key]=btn.dataset.rf.split(':');
  if(action==='print')return window.print();
  if(action==='example')return compare?openRoots('a4','compare','a106'):openRoots('d14');
  if(action==='more'){rootsFill(+key+20);$('#rfResults').querySelectorAll('.rfChoice')[+key]?.focus();return}
  if(action==='reset')return openRoots('',s.mode);
  if(action==='compare'||action==='roots')return openRoots(s.ids[0],action,action==='compare'?s.ids[1]:'');
  if(action==='pick'&&rootsVisible(get(key)))s.ids[s.slot]=key;
  s.slot=action==='change'?+key:!s.ids[0]?0:compare&&!s.ids[1]?1:-1;
  s.query='';s.branch='';main.scrollTop=0;rootsView();
  if(s.slot>=0)$('#rfSearch').focus({preventScroll:true});
  else {$('.rfLead h2').tabIndex=-1;$('.rfLead h2').focus({preventScroll:true})}
 };
 if(s.slot<0)return;
 const input=$('#rfSearch');
 input.oninput=()=>{s.query=input.value;rootsFill()};
 $('#rfBranch').onchange=e=>{s.branch=e.target.value;rootsFill()};
 pane.onkeydown=e=>{
  if(e.isComposing)return;
  const rows=[...pane.querySelectorAll('.rfChoice')],i=rows.indexOf(e.target);
  if(e.target!==input&&i<0)return;
  if(e.key==='Enter'&&e.target===input){e.preventDefault();rows[0]?.click()}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();const j=i+(e.key==='ArrowDown'?1:-1);
   (j<0?input:rows[j])?.focus()
  }
 };
 rootsFill()
}
