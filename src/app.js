'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], main=$('main'),topbar=$('header'),bottom=$('footer'),tip=$('#tip'),menu=$('#menu'),panel=$('aside'),veil=$('#veil'),viewer=$('#viewer');
const base=JSON.parse($('#records').textContent), images=JSON.parse($('#graphics').textContent),{stories,places}=base;
let edits={},LUT,people,roots,maxDepth,lang='en',view='Home',focusID='',chart='Fan chart',depth=99,filter='Gallery',timeMode='Stories',selection='',tab='Story',currentPlace=-1,artifacts=[],mode='all',mapData,scale=1,modal='',lastTimer;
const lskey='maalej.archive.2018.v1';
try{edits=JSON.parse(localStorage.getItem(lskey)||'{}')}catch{}
function saveEdits(){try{localStorage.setItem(lskey,JSON.stringify(edits));toast(tr('Saved in this browser','تمّ الحفظ في هذا المتصفّح'))}catch{toast(tr('Saved for this session. Download a copy to keep your changes.','حُفظت التعديلات لهذه الجلسة. نزّل نسخة للاحتفاظ بها.'))}}
const ico={
 shield:'M12 2L3.5 5.5V11Q4 18 12 22Q20 18 20.5 11V5.5ZM8 12L11 15L16 9',
 down:'M6 9l6 6 6-6', right:'M9 5l7 7-7 7',left:'M15 5l-7 7 7 7',add:'M12 5v14M5 12h14',minus:'M5 12h14',
 search:'M20 20l-5-5 M17 10.3a6.7 6.7 0 1 1-13.4 0 6.7 6.7 0 0 1 13.4 0',
 close:'M6 6l12 12M18 6L6 18', fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 layers:'M3 8l9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5',fan:'M3 16a9.48 9.48 0 1 1 18 0l-6.4 2.7a2.6 2.6 0 0 0-5.2 0zM12 5v11M5 9l5.7 7.4M19 9l-5.7 7.4',
 branch:'M10 3h4v4h-4zM3 16h5v5H3zm13 0h5v5h-5zM12 7v5M5.5 16v-4h13v4',
 list:'M8 6h12M8 12h12M8 18h12M3 6h1M3 12h1M3 18h1',book:'M12 6Q9 3 2 5v14q7-2 10 1 3-3 10-1V5q-7-2-10 1v14',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',check:'M4 13l5 5L20 6',
 edit:'M4 20l1-5L17 3l4 4L9 19zM14 6l4 4',info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v5m0-9v.5',
 pin:'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0M14.4 10a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 1 1 4.8 0',
 image:'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M15 8h1',return:'M9 5l-6 6 6 6M3 11h11q6 0 6 7',
 expand:'M6 18L18 6M8 6h10v10',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6v6l4 3',rotate:'M5 6a9 9 0 1 1-1 11M5 2v5h5'
};
const icon=(k,n=17)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+ico[k]+'"/></svg>';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const b=(action,txt,cls='',title='')=>'<button type="button" data-go="'+esc(action)+'" class="'+cls+'" '+(title?'title="'+esc(uiLabel(title))+'" aria-label="'+esc(uiLabel(title))+'"':'')+'>'+txt+'</button>';
const round=(a,k,t)=>b(a,icon(k,19),'round',t);
const options=(op,values,selected)=>'<div class="pill options">'+values.map(s=>b(op+'|'+s,uiLabel(s),selected===s?'active':'')).join('')+'</div>';
const fmt=n=>n.toLocaleString('en-US'), get=id=>LUT.get(id), name=p=>lang==='ar'?(p.ar||p.en):p.en, other=p=>lang==='en'?p.ar:p.en;
const lines=p=>p?[...lines(get(p.parent)),p]:[];
const dates=p=>[p.born?tr('b. ','وُلد ')+p.born:'',p.died?tr('d. ','توفّي ')+p.died:''].filter(Boolean).join(' · ');
// Fold whole surname tokens for lookup only. Keep source spellings and profile IDs intact.
const maalejSpellings=/(^|[^\p{L}\p{N}])(?:(?:[ae]l[\s‐‑‒–—-]*)?m(?:a[ʿʻ‘ʼ’']?alej|o?u[ʿʻ‘ʼ’']?al[aei]j)|(?:ال)?معالج)(?![\p{L}\p{N}])/gu;
const norm=s=>String(s||'').toLowerCase().normalize('NFKD')
 .replace(/[\u0300-\u036f\u064b-\u065f\u0670ـ]/g,'').replace(maalejSpellings,'$1maalej')
 .replace(/['’.,-]/g,'').replace(/[ىئ]/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();
const short=p=>p.given||p.en.replace(/ Maalej$/,'').replace(" the Merchant","").replace(/^(?:Dr\.?|Haj|Sheikh) /,'');
function toast(t){clearTimeout(lastTimer);$('#toast').textContent=t;$('#toast').hidden=false;lastTimer=setTimeout(()=>$('#toast').hidden=true,3100)}
const treeLayouts={'Fan chart':'fan',Wheel:'rotate',Hierarchy:'branch',Index:'list'};
const isGraph=()=>view==='Tree'&&(chart==='Fan chart'||chart==='Wheel');
const isHierarchy=()=>view==='Tree'&&chart==='Hierarchy';
function indexPeople(){
 people=base.people.map(p=>{
  const edit={...edits[p.id]};
  // Blank dates saved by the 2018 version did not replace an existing record.
  if((p.deathSource||p.deathRecord) && edit.died==='' && !edit.overrideDeath&&!edit.editedDates?.includes('died'))delete edit.died;
  if(p.birthSource&&edit.born===''&&!edit.editedDates?.includes('born'))delete edit.born;
  return {...p,...edit}
 }).concat(Object.values(edits).filter(x=>x.newEntry).map(x=>({...x})));
 LUT=new Map(people.map(p=>[p.id,p]));roots=[];maxDepth=0;
 for(let p of people)p.kids=[];
 for(let p of people){let par=get(p.parent);if(par)par.kids.push(p);else if(!p.relatedTo)roots.push(p)}
 function rec(p,d,g){p.depth=d;maxDepth=Math.max(d,maxDepth);p.group=g;p.kids.forEach(c=>rec(c,d+1,g));p.size=1+p.kids.reduce((a,c)=>a+c.size,0);p.height=1+Math.max(0,...p.kids.map(c=>c.height));p.family=lines(p);p.search=norm(p.family.slice().reverse().map(a=>a.en+' '+a.ar).join(' ')+' '+(p.born||'')+' '+(p.died||'')+' '+(p.page||'')+' '+(p.aliases||[]).join(' ')+(p.relatedTo?'':' Maalej المعالج'));}
 roots.forEach((p,i)=>rec(p,1,p.id=='founder'?0:p.id=='c1'?1:p.id=='d1'?2:3));
 for(const p of people.filter(x=>x.relatedTo)){
  const target=get(p.relatedTo);
  rec(p,target.depth-(p.relationship==='Mother'?1:0),target.group)
 }
 roots.sort((p,q)=>p.group-q.group);
 buildArtifacts();
}
function reconcileFamilyEdits(){
 // Move annotations and local children from the earlier provisional profile.
 const legacy='pMohammed',id=base.me;
 const p=base.people.find(r=>r.id===id);
 if(!p?.bookName||id===legacy)return;
 const old=edits[legacy]||{},current=edits[id]||{};
 if(edits[id]||edits[legacy]){
  const preserved={...current};
  for(const k of ['en','ar']){
   if(preserved[k]===p.bookName[k])delete preserved[k];
   if(old[k]&&old[k]!==p.bookName[k])preserved[k]=old[k];
  }
  for(const k of ['born','died'])if(old[k])preserved[k]=old[k];
  for(const k of ['usernote','userSource']){
   const values=[...new Set([current[k],old[k]].filter(Boolean))];
   if(values.length)preserved[k]=values.join(k==='usernote'?'\n\n':' · ');
  }
  preserved.editedDates=[...new Set([...(current.editedDates||[]),...(old.editedDates||[])])];
  edits[id]=preserved;
  delete edits[legacy];
 }
 for(const e of Object.values(edits))if(e.parent===legacy)e.parent=id;
}
function init(){
 if(discreet)depth=4;
 restorePortraits();
 reconcileFamilyEdits();
 indexPeople();
 function openLocation(){
  const [fragment,params]=location.hash.split('?');
  const route=fragment.replace(/-ar$/,'');
  lang=route==='#ar'||fragment.endsWith('-ar')?'ar':'en';
  if(route==='#proof')proofDesk.select(new URLSearchParams(params).get('case'));
  const routes={'#medina':'Medina','#proof':'Proof','#places':'Places','#history':'History','#unfinished':'Unfinished','#gallery':'Artifacts','#restorations':'Artifacts','#people':'People','#abdelkader':'People','#records':'Records','#dna':'DNA','#summary':'Summary','#branch':'Mine','#tree':'Tree'};
  const clocks={'#2027':'Stories','#births':'Births','#deaths':'Deaths','#stories':'Stories','#timeline':'Stories'};
  const shelves={'#archive-search':'index','#early-history':'early','#archives':'archives','#sfax-1598':'archives','#habous':'archives','#records':'all','#family-records':'family','#patents':'papers','#hal':'papers','#deeds':'contracts','#marriages':'contracts','#publications':'papers','#books':'reading','#press':'reading'};
  if(route==='#places')geoActive=geoRow(new URLSearchParams(params).get('country'))?.code||'TN';
  if(shelves[route]){
   routes[route]='Records';
   filterDocs=shelves[route];findDoc=new URLSearchParams(params).get('q')||'';
   if(filterDocs==='index')documentArchive.fromParams(params);
   recordKind=route==='#sfax-1598'?'sfaxPeriod':route==='#habous'?'habous':route==='#patents'?'patent':route==='#hal'?'hal':route==='#books'?'book':route==='#press'?'press':route==='#marriages'?'marriage':route==='#deeds'?'deed':'';
  }
  if(route==='#roots'||route==='#relationship')return openRoots('',route==='#roots'?'roots':'compare');
  if(routes[route]==='Artifacts'){mode=route==='#restorations'?'restored':'all';filter='Gallery'}
  const initial=!route&&$('#privateLine')?'DNA':'Home';
  if(clocks[route]){timeMode=clocks[route];eventQuery=new URLSearchParams(params).get('q')||''}
  if(route==='#2027')eventReverse.Stories=true;
  change(clocks[route]?'Timeline':routes[route]||initial);
  if(route==='#history'&&params){
   const link=location.hash;
   const chapter=new URLSearchParams(params).get('chapter');
   openChapter(chapter);
   // On a cold load, the final font metrics may move later chapters.
   if(document.fonts.status==='loading')document.fonts.ready.then(()=>{
    if(view==='History'&&location.hash===link)openChapter(chapter)
   })
  }
  if(route==='#updates')familyUpdates();
  if(route==='#propose')run('proposal');
  if(route==='#privacy')privacySettings();
  if(route==='#about')editionInfo();
  if(route==='#abdelkader')profile('b7');
  if(route==='#contribute')openContribution()
 }
 openLocation();
 window.addEventListener('hashchange',openLocation);
 document.fonts.ready.then(()=>{if(isGraph())draw()});
 window.addEventListener('resize',()=>{hideMenu();if(isGraph())fit();if(view==='Mine')personalTree();if(!viewer.hidden)fitImage()});
 document.addEventListener('click',e=>{
  let el=e.target.closest('[data-go]');
  if(!menu.hidden&&!menu.contains(e.target)&&!el?.dataset.go?.startsWith('menu|'))hideMenu();
  if(el){let [op,arg]=el.dataset.go.split('|');if(op!=='menu')hideMenu();run(op,arg,el)}
  else if(e.target===veil)hideModal();
 });
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(!viewer.hidden)closeViewer();else if(!veil.hidden)hideModal();else if(!menu.hidden)hideMenu();else if(!panel.hidden)closePanel();else if(focusID)run('focus','');return}
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();run('search');return}
  if(e.target.closest('input,textarea,select,[contenteditable]')||!veil.hidden)return;
  if(!viewer.hidden){if(e.key==='ArrowLeft')stepImage(-1);if(e.key==='ArrowRight')stepImage(1);if(e.key==='+'||e.key==='=')imageZoom(1.4);if(e.key==='-')imageZoom(.7);return}
  if(e.key==='/'){e.preventDefault();run('search')}
  if(e.key==='+'||e.key==='=')zoom(1.4);if(e.key==='-')zoom(1/1.4);if(e.key==='0')zoom(0)
 });
}
function chrome(){
 document.documentElement.lang=lang;
 const id=get(focusID);
 let center=view==='Artifacts'?options('filter',['Gallery','Index'],filter):view==='Timeline'?options('time',['Births','Deaths','Stories'],timeMode):view==='Tree'&&id?b('focus|',icon('return')+tr(' All branches',' كلّ الفروع'),'pill'):homeToggle();
 topbar.innerHTML='<div class="upperleft">'+b('menu|family',crest()+'<i>'+tr('Maalej Family','آل المعالج')+'</i>'+icon('down',13),'brand pill','Family branches and downloads')+'</div><div class="middle">'+center+'</div><div class="upperright">'+b('lang',lang==='ar'?'EN':'عربي','pill lang','Switch chart and profile names between Arabic and Latin script')+b('search',icon('search',19)+'<span>'+tr('Search','بحث')+'</span><kbd>⌘ K</kbd>','pill search','Search people')+b('contribute',icon('add',20),'pill circle',tr('Contribute to the tree','ساهم في الشجرة'))+'</div>';
 let count=id?id.height-1:maxDepth;
 let gen=Math.min(depth,count);
 let controls=view==='Tree'?(isGraph()&&count?b('menu|depth',icon('layers')+'<span>'+gen+' <span class="long">'+tr('generation'+(gen===1?'':'s'),'أجيال')+'</span></span>'+icon('down',14),'pill','Visible generations'):'')+b('menu|chart',icon(treeLayouts[chart])+uiLabel(chart)+icon('down',14),'pill','Tree layout'):'';
 if(view==='Home')controls=b('about',icon('book',16)+tr('About','حول المشروع'),'pill')+b('contribute',icon('add')+tr('Contribute','شارك'),'pill')+b('menu|download',icon('download',18),'pill circle',tr('Download','تنزيل'));
 else if(view==='Mine')controls=treeActions();
 else if(['Roots','History','Unfinished','Places','Proof','Medina'].includes(view))controls=b('home',icon('return')+tr('Overview','الرئيسية'),'pill')+b('contribute',icon('add')+tr('Contribute','شارك'),'pill');
 else if(view==='Records'||view==='DNA'||view==='People')controls+=b('home',icon('return')+tr('Overview','الرئيسية'),'pill')+b('menu|download',icon('download',18),'pill circle','Download');
 else if(view==='Summary')controls+=b('menu|download',icon('download')+tr(' Download ',' تنزيل ')+icon('down',14),'pill');
 else if(!(view==='Tree'&&!isGraph())&&!(view==='Artifacts'&&filter==='Index'))controls+='<div class="pill zoom">'+b('zoom|out',icon('minus'),'','Zoom out')+b('zoom|fit','100%','percent','Reset zoom')+b('zoom|in',icon('add'),'','Zoom in')+'</div>'+b('zoom|fit',icon('fit',19),'pill circle','Fit to screen');
 bottom.innerHTML=browseTabs()+'<div class="controls">'+controls+'</div>';setPercent();
}
function setPercent(){let el=$('.percent');if(el)el.textContent=Math.round(100*(isGraph()?cam.k:scale))+'%'}
function render(){
 atlasResize?.disconnect();
 main.onscroll=null;
 tip.hidden=true;hideMenu();main.className=view.toLowerCase();main.scrollTop=0;main.scrollLeft=0;main.innerHTML='';chrome();
 if(view==='Medina')medinaView();else if(view==='Proof')proofDesk.render();else if(view==='Places')geoView();else if(view==='Roots')rootsView();else if(view==='History')historyView();else if(view==='Unfinished')unfinishedView();else if(view==='Home')archiveHome();else if(view==='People')peopleDirectory();else if(view==='Records')recordLibrary();else if(view==='DNA')dnaView();else if(view==='Mine')personalTree();else if(isGraph())startGraph();else if(isHierarchy())hierarchy.render();else if(view==='Tree')directory();else if(view==='Artifacts')gallery();else if(view==='Timeline')timeline();else summary()
}
function change(v){closePanel();hideModal();closeViewer();scale=1;view=v;render()}
let menuAnchor;
function hideMenu(){
 menu.hidden=true;
 menuAnchor?.setAttribute('aria-expanded','false');
 menuAnchor=null
}
function popup(which,el){
 if(!menu.hidden&&menu.dataset.menu===which)return hideMenu();
 let h='',btn=(a,tx,checked)=>b(a,tx+(checked?'<span class="tick">'+icon('check',15)+'</span>':''),'option');
 if(which==='family'){
 h=btn('home',icon('branch')+tr('Overview','الرئيسية'),view==='Home')+
 btn('roots',icon('search')+tr('Find your roots','اكتشف جذورك'),view==='Roots')+
 btn('compare|start',icon('branch')+tr('Relationship finder','تتبّع القرابة'))+
 btn('branches',icon('layers')+tr('Browse branches','تصفّح الفروع'))+
 btn('focus|',icon('fan')+tr('Full tree','الشجرة كاملة'),view==='Tree'&&!focusID)+'<hr>'+
 btn('view|History',icon('clock')+tr('Family history','تاريخ العائلة'),view==='History')+
 btn('view|Unfinished',icon('edit')+tr('The Unfinished Tree','الشجرة التي لم تكتمل'),view==='Unfinished')+
 btn('view|People',icon('book')+tr('Notable Maalejs','أعلام المعالج'))+
 btn('view|Records',icon('book')+tr('Records','الوثائق'))+
 btn('view|DNA',helix()+tr('DNA','الحمض النووي'))+
 btn('restorations',icon('image')+tr('Photo restorations','الصور المرمّمة'))+'<hr>'+
 btn('contribute',icon('add')+tr('Contribute','شارك'))+
 btn('updates',icon('clock')+tr('Updates','الجديد'))+
 btn('about',icon('book')+tr('About the archive','عن الأرشيف'))+
 btn('privacy',icon('shield')+tr('Privacy','الخصوصية'))+
 btn('menu|download',icon('download')+tr('Download','تنزيل'));
 }else if(which==='depth'){
 let n=focusID?get(focusID).height-1:maxDepth;h='<small>'+uiLabel('Generations shown')+'</small>';for(let i=n;i>0;i--)h+=btn('depth|'+i,tr(i===n?'All '+n+' generations':i+' generation'+(i===1?'':'s'),(i===n?'الكلّ · ':'')+i+' أجيال'),i===Math.min(n,depth))
 }else if(which==='chart')h=Object.keys(treeLayouts).map(s=>btn('chart|'+s,icon(treeLayouts[s])+' '+uiLabel(s),s===chart)).join('');
 else if(which==='download')h='<small>'+uiLabel('Keep a copy')+'</small>'+btn('export|html',uiLabel('Interactive archive · HTML'))+(view==='Tree'&&focusID||view==='Mine'?btn('export|branch',tr('Selected branch · GEDCOM','الفرع المحدّد · GEDCOM')):'')+btn('export|ged',uiLabel('Full tree · GEDCOM'))+btn('export|csv',uiLabel('Name index · CSV'))+btn('guide',tr('Archives & letter · PDF','الأرشيف والطلب · PDF'))+btn('bib',tr('Records & sources · CSV','الوثائق والمصادر · CSV'))+btn('publicCSV',tr('Notable Maalejs · CSV','أعلام المعالج · CSV'))+btn('export|print',uiLabel('Print family summary'));
 // The download submenu inherits the original button's edge.
 const anchor=menu.contains(el)?menuAnchor:el;
 if(!anchor)return;
 hideMenu();menuAnchor=anchor;anchor.setAttribute('aria-expanded','true');
 const r=anchor.getBoundingClientRect(),headerMenu=topbar.contains(anchor);
 const edge=headerMenu?topbar.getBoundingClientRect().bottom+6:r.top-8;
 menu.dir=direction();menu.dataset.menu=which;menu.innerHTML=h;menu.hidden=false;
 menu.style.maxHeight=Math.max(0,(headerMenu?innerHeight-edge:edge)-12)+'px';
 menu.style.left=clamp(r.left>innerWidth/2?r.right-menu.offsetWidth:r.left,12,innerWidth-menu.offsetWidth-12)+'px';
 menu.style.top=(headerMenu?edge:edge-menu.offsetHeight)+'px';
 menu.scrollTop=0;
 menu.onkeydown=null;
 if(which==='chart'){
  const items=[...menu.querySelectorAll('button')];
  for(const item of items)item.setAttribute('aria-pressed',String(item.dataset.go==='chart|'+chart));
  items.find(item=>item.dataset.go==='chart|'+chart)?.focus();
  menu.onkeydown=e=>{
   const i=items.indexOf(document.activeElement);
   if(e.key==='Escape'){hideMenu();anchor.focus()}
   else if(e.key==='ArrowDown'||e.key==='ArrowUp')items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus();
   else return;
   e.stopPropagation();e.preventDefault()
  }
 }
}
function zoom(f){if(view==='Home'||view==='Mine'||isHierarchy())return;if(isGraph()){if(!f)fit();else zoomAt(f,main.clientWidth/2,main.clientHeight/2)}else{scale=f?Math.min(2.4,Math.max(.6,scale*f)):1;main.style.setProperty('--sc',scale);setPercent()}}
function run(op,arg,el){
 switch(op){
 case 'about':editionInfo();break;
 case 'proposal':githubProposal();break;
 case 'geoCountry':geoSelect(arg,true);break;
 case 'geoMap':geoSelect(arg,false);break;
 case 'geoDetail':geoDetails(geoActive);break;
 case 'geoZoom':geoZoom=arg;geoRefresh();break;
 case 'geoSort':geoOrder===arg?geoDesc=!geoDesc:(geoOrder=arg,geoDesc=arg!=='name');geoTable();break;
 case 'geoCSV':geoDownload();break;
 case 'geoStory':hideModal();placeCard(+arg);break;
 case 'privacy':closeViewer();privacySettings();break;
 case 'protect':closeViewer();openContribution('privacy',arg||'');break;
 case 'discreet':toggleDiscreet();break;
 case 'roots':openRoots(arg||'');break;
 case 'restorations':filter='Gallery';mode='restored';change('Artifacts');break;
 case 'restore':selectPrint(arg);break;
 case 'scene':switchScene(arg);break;
 case 'album':switchAlbum(arg);break;
 case 'pressPhoto':viewPressPhoto(+arg);break;
 case 'comparePublic':compareFigure(+arg);break;
 case 'browsePublic':browseDirectory();break;
 case 'publicCSV':saveAttachment('peopleCsv','text/csv;charset=utf-8','Maalej-people.csv');break;
 case 'figureFilter':chooseField(arg);break;
 case 'showFigure':showFigure(+arg);break;
 case 'facet':chooseRecordKind(arg);break;
 case 'archive':documentArchive.open(arg);break;
 case 'archiveEvidence':documentArchive.contribute(arg);break;
 case 'medina':readMedina();break;
 case 'medinaRequest':medinaRequest();break;
 case 'medinaClue':openContribution('evidence','b10','medina');break;
 case 'chapter':rememberSection('History',arg==='top'?'':'?chapter='+arg);openChapter(arg);break;
 case 'proofContribute':proofDesk.contribute(arg);break;
 case 'proof':proofDesk.open(arg);break;
 case 'proofSource':findDoc=arg;documentArchive.open('query');break;
 case 'selectDocs':setRecords(arg);break;
 case 'authorWorks':setRecords('papers',authorName(get(arg),lang));break;
 case 'guide':saveAttachment('archiveGuide','application/pdf','Sfax-records.pdf');break;
 case 'scans':scanIndex();break;
 case 'scanCSV':saveAttachment('scanCsv','text/csv;charset=utf-8','Sfax-scan-index.csv');break;
 case 'bib':saveBibliography();break;
 case 'sfaxPeriod':setRecords('archives','','sfaxPeriod');break;
 case 'habous':setRecords('archives','','habous');break;
 case 'recordPage':jumpDocument(+arg);break;
 case 'portrait':closeViewer();base.publicEdition?openContribution('photo',arg):replacePortrait(arg);break;
 case 'contribute':openContribution('',arg||'');break;
 case 'formfile':downloadForm();break;
 case 'choose':selectRelative(arg);break;
 case 'recent':recentProfiles();break;
 case 'branches':branchPicker();break;
 case 'home':if(view==='Medina'||view==='History')rememberSection('Home');focusID='';change('Home');break;
 case 'mine':focusID='';change('Mine');break;
 case 'ancestry':ancestry();break;
 case 'account':myAccount();break;
 case 'updates':familyUpdates();break;
 case 'birth':case 'death':case 'story':showEvent(op,arg);break;
 case 'eulogy':writeEulogy(arg);break;
 case 'order':eventReverse[timeMode]=!eventReverse[timeMode];timeline();break;
 case 'view':if(view==='Medina'||view==='History'||arg==='History')rememberSection(arg);if(arg==='Timeline'&&view!=='Timeline')eventQuery='';if(arg==='People'){publicField='all';publicQuery=''}if(arg==='Records'){filterDocs='all';findDoc='';recordKind=''}change(arg);break;
 case 'lang':if(view==='History'){translateHistory();break}lang=lang==='ar'?'en':'ar';if((view==='Proof'||view==='Medina')&&typeof history!=='undefined'&&location.protocol!=='file:')history.replaceState(null,'',view==='Proof'?proofDesk.url():'#medina'+tr('','-ar'));chrome();if(isGraph())draw();else render();if(selection)profile(selection,tab);if(currentPlace>=0)placeCard(currentPlace);break;
 case 'menu':popup(arg,el);break;
 case 'zoom':zoom({in:1.35,out:1/1.35,fit:0}[arg]);break;
 case 'depth':depth=+arg;render();break;
 case 'chart':
  if(!Object.hasOwn(treeLayouts,arg))break;
  closePanel();chart=arg;render();
  if(!isHierarchy()&&el)bottom.querySelector('[data-go="menu|chart"]')?.focus();
  break;
 case 'filter':filter=arg;render();break;
 case 'time':timeMode=arg;eventQuery='';change('Timeline');break;
 case 'category':mode=arg;render();break;
 case 'focus':
  if(isHierarchy()){hierarchy.focusBranch(arg||'');break}
  focusID=arg||'';depth=discreet?4:99;chart='Fan chart';change('Tree');break;
 case 'locate':locate(arg);break;
 case 'person':closeViewer();hideModal();profile(arg);break;
 case 'tab':profile(selection,arg);break;
 case 'dismiss':closePanel();break;
 case 'search':search();break;
 case 'compare':openRoots(arg==='start'?'':arg,'compare');break;
 case 'connection':{const [a,c]=arg.split(',');openRoots(a,'compare',c);break}
 case 'cancel':hideModal();break;
 case 'new':base.publicEdition?openContribution('birth',arg||''):editForm('',arg||'');break;
 case 'edit':base.publicEdition?openContribution('correction',arg):editForm(arg);break;
 case 'saveNote':saveNote();break;
 case 'page':if(!protectedPage(arg))openViewer('p'+arg);break;
 case 'media':openViewer(arg);break;
 case 'step':stepImage(+arg);break;
 case 'piczoom':imageZoom(+arg);break;
 case 'rotate':rotation=(rotation+90)%360;fitImage();break;
 case 'info':viewer.classList.toggle('narrow');fitImage();break;
 case 'closeView':closeViewer();break;
 case 'place':placeCard(+arg);break;
 case 'export':download(arg);break;
 case 'chapter':$('#ch'+arg)?.scrollIntoView({behavior:'smooth',block:'center'});break;
 }
}
