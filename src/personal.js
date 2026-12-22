// The book records Nabil's five children on page 32. Use their IDs so that
// siblings with common names can never be picked from another family.
const nabilChildren=['b336','b337','b335','b338','b339'];
const nabilChart=new Set(['b322','b329',...nabilChildren,'protected003']);
// Start the contribution picker with one representative of each recorded line.
const houseOrder=base.people.filter(p=>!p.parent&&!p.relatedTo).map(p=>p.id);
const fatherBranch=p=>get('b329').family.includes(p)||p.family.includes(get('b329'));
const inFamily=p=>!!p?.references?.includes('family');
const firstName=(p,language=lang)=>language==='ar'?(p.givenAr||p.ar||p.en):(p.given||p.en);
const tr=(en,ar)=>lang==='ar'?ar:en;
function familyCredit(detail=false,subject=null){
 if(!detail)return b('account',icon('book',15)+tr(' Family account',' رواية العائلة'),'link');
 let text=tr('Mohammed Nabil Mohammed Maalej identified himself as Mohamed Amine (محمد أمين) on page 32.','أكّد محمد نبيل محمد المعالج أنّه المذكور باسم محمد أمين في الصفحة 32.');
 if(subject?.id===base.me)text+=tr(' Mohammed also supplied his birthplace, birth year, degrees, role at Microsoft and WinHEC 2026 speaker credit.',' وقدّم محمد أيضًا معلومات عن مكان ولادته وسنتها وشهادتيه وعمله في مايكروسوفت ومشاركته متحدّثًا في مؤتمر WinHEC 2026.');
 if(subject?.id==='b7')text=tr('Mohammed identified Abdelkader as the brother of his grandfather Mohammed. The chart gives their father as Ahmed.','أكّد محمد أنّ عبد القادر هو شقيق جدّه محمد. وتسجّل الشجرة إحمد والداً لهما.');
 else if(subject&&!fatherBranch(subject))text=tr('Mohammed Nabil Mohammed Maalej supplied family details for this profile. The original branch appears on page 32.','قدّم محمد نبيل محمد المعالج معلومات عن هذه الصلة العائلية. يظهر الفرع الأصلي في الصفحة 32.');
 return '<h3 dir="auto">'+tr('Family account','رواية العائلة')+'</h3><p dir="auto">'+text+'</p>'+pageLink(32);
}
function myAccount(){
 const heading=tr('Nabil’s family','عائلة نبيل');
 const intro=tr('The red box under Nabil on page 32 lists his five children. His grandson, Mohammed’s son, is the tenth generation recorded in this line.','يجمع الإطار الأحمر تحت اسم نبيل في الصفحة 32 أبناءه وبناته الخمسة. ويمثّل حفيده، ابن محمد، الجيل العاشر في هذا الفرع.');
 panelBase('<h2 dir="auto">'+heading+'</h2><p dir="auto">'+intro+'</p>'+peopleLinks(['b329','b335','protected003'])+
 b('ancestry',icon('layers')+tr(' Ten generations',' عشرة أجيال')+icon('right',14),'branchbtn trace')+
 familyCredit(true)+grandFamily()+'<h3 dir="auto">'+tr('Nabil’s children','أبناء نبيل وبناته')+'</h3>'+
 nabilChildren.map(id=>rowPerson(get(id),tr('Page 32','الصفحة 32'))).join(''),
 '<small>'+tr('Sources for Nabil’s branch','مصادر فرع نبيل')+'</small>')
}
function ancestry(){
 const fam=get('protected003').family;
 let rows=fam.map((p,i)=>'<div class="ancestor '+(p.id==='b329'?'branchRoot':'')+'"><small>'+String(i+1).padStart(2,'0')+'</small>'+b('person|'+p.id,'<span dir="auto">'+esc(firstName(p))+'</span><em dir="auto">'+esc(firstName(p,lang==='en'?'ar':'en'))+'</em>','lineName')+(p.page?pageLink(p.page):b('account',tr('Family','العائلة'),'link'))+'</div>').join('');
 panelBase('<h2 dir="auto">'+tr('Ten generations','عشرة أجيال')+'</h2><p dir="auto">'+tr('This line runs from Ahmed Maalej, born around 1740, to Nabil’s grandson. Nabil is in the eighth generation and his son Mohammed in the ninth.','يمتدّ هذا النسب من إحمد المعالج، المولود نحو سنة 1740، إلى حفيد نبيل. ويظهر نبيل في الجيل الثامن وابنه محمد في الجيل التاسع.')+'</p><div class="ancestors">'+rows+'</div>'+b('view|Records',icon('book')+tr('Before Ahmed · Records','قبل إحمد · الوثائق'),'soft wide')+'<h3 dir="auto">'+tr('Mohammed’s name in the book','اسم محمد في الكتاب')+'</h3><p dir="auto">'+tr('On page 32, Mohammed Nabil Mohammed Maalej appears as Mohamed Amine (محمد أمين), son of Nabil and grandson of Mohammed.','ورد اسم محمد نبيل محمد المعالج في الصفحة 32 باسم محمد أمين، ابن نبيل وحفيد محمد.')+'</p>'+pageLink(32),'<small>'+tr('Paternal line','النسب من جهة الأب')+'</small>')
}

function oliveSprig(){
 return '<svg class="olives" width="85" height="48" viewBox="0 0 85 48" aria-hidden="true"><path d="M81 40Q45 31 12 7M54 31L36 30M68 36L60 23" fill="none" stroke="currentColor" stroke-width="1"/><path fill="currentColor" d="M24 15Q7 14 1 1Q17 3 24 15M33 20Q14 23 7 16Q22 14 33 20M41 24Q25 11 27 1Q38 7 41 24M49 28Q37 24 18 31Q39 37 49 28M58 32Q44 21 44 7Q55 13 58 32M71 37Q55 34 39 42Q60 45 71 37M75 38Q64 28 62 15Q74 22 75 38"/><g fill="#af8c55"><ellipse cx="42" cy="34" rx="5" ry="3" transform="rotate(-22 42 34)"/><ellipse cx="60" cy="22" rx="3.5" ry="5" transform="rotate(-26 60 22)"/></g></svg>'
}
function personalTree(){
 const compact=innerWidth<570;
 const node=(id,en,ar)=>{
  const p=get(id);
  return b('person|'+id,(p.portrait?portraitImage(p):'')+'<div class="leafLabel"><small dir="auto">'+tr(en,ar)+'</small><strong dir="auto">'+esc(firstName(p))+'</strong><span dir="auto">'+esc(firstName(p,lang==='ar'?'en':'ar'))+'</span></div>','leaf'+(p.portrait?' illustrated':''),name(p)+' · '+tr(en,ar));
 };
 const twig=(x,y,content,cls='')=>'<div class="twig '+cls+'" style="--x:'+x+'%;--level:'+y+'">'+content+'</div>';
 const siblings=nabilChildren.filter(id=>id!=='b335').map(id=>id==='b336'?node(id,'Nabil’s son','ابن نبيل'):node(id,'Nabil’s daughter','ابنة نبيل'));
 const sides=compact?
  twig(16,2,siblings[0]+siblings[1],'pairedSibs')+twig(84,2,siblings[2]+siblings[3],'pairedSibs'):
  siblings.map((leaf,i)=>twig([9,28,72,91][i],2,leaf)).join('');
 const family=twig(50,0,node('b322','Nabil’s father','والد نبيل'),'direct')+
  twig(50,1,node('b329','Generation 8','الجيل الثامن'),'direct branchRoot')+
  sides+twig(50,2,node('b335','Nabil’s son','ابن نبيل'),'self')+twig(50,3,node('protected003','Mohammed’s son','ابن محمد'),'direct');
 const arms=compact?'M160 200V149Q160 139 175 139H825Q840 139 840 149V200':
 'M90 200V159Q90 150 102 150H898Q910 150 910 159V200 M280 150V200 M720 150V200';
 const lines='<path d="'+arms+'" vector-effect="non-scaling-stroke"/><path d="M500 0V300" class="lineage" vector-effect="non-scaling-stroke"/>';
 main.classList.add('personal');
 main.innerHTML='<div class="myPage '+(lang==='ar'?'arabPage':'')+'"><div class="familyHead">'+
 '<div class="overline">'+oliveSprig()+'<span>'+tr('Sfax, Tunisia &nbsp; ✦ &nbsp; Page 32','صفاقس، تونس &nbsp; ✦ &nbsp; الصفحة 32')+'</span>'+oliveSprig()+'</div>'+
 '<h1 dir="auto">'+tr('Nabil Maalej’s family','عائلة نبيل المعالج')+'</h1></div>'+
 '<div class="grove" aria-label="'+tr('Nabil’s father, children and grandson','والد نبيل وأبناؤه وبناته وحفيده')+'"><svg class="stems" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">'+lines+'</svg>'+family+'</div>'+
 '<div class="branchCaption" dir="'+direction()+'">'+branchStats()+moreProfiles()+'</div>'+additionalDescendants()+'</div>'
}

function homeToggle(){
 const nav=(cmd,en,ar,key,svg='')=>b(cmd,svg+tr(en,ar),view===key||key==='History'&&view==='Medina'?'active':'');
 return '<div class="pill options homeOptions">'+nav('home','Overview','الرئيسية','Home')+
 nav('view|History','History','التاريخ','History')+nav('view|People','People','أعلام','People')+nav('view|Records','Records','الوثائق','Records',icon('book',16))+
 nav('view|DNA','DNA','الحمض النووي','DNA',helix())+nav('view|Unfinished','Unfinished tree','شجرة قيد البحث','Unfinished')+'</div>'
}
function browseTabs(){
 const pairs=[['Tree','Tree','الشجرة'],['Artifacts','Gallery','المعرض'],['Timeline','Timeline','الأحداث'],['Places','Places','الأماكن'],['Summary','Statistics','إحصائيات']];
 return '<div class="pill options bottomOptions">'+pairs.map(([key,en,ar])=>b('view|'+key,tr(en,ar),view===key||key==='Tree'&&view==='Mine'?'active':'')).join('')+'</div>'
}
function treeActions(){
 return b('ancestry',icon('layers')+tr('Ancestry','الأجداد'),'pill')+b('contribute',icon('add')+tr('Contribute','شارك'),'pill')+b('menu|download',icon('download',18),'pill circle',tr('Download','تنزيل'))
}

// Show additional descendants by their recorded parent without changing the
// layout or the historic ordering of the five children printed on page 32.
function additionalDescendants(){
 const additional=people.filter(p=>!nabilChart.has(p.id)&&p.family.includes(get('b329')));
 if(!additional.length)return '';
 const branches=new Map();
 for(const p of additional){
  if(!branches.has(p.parent))branches.set(p.parent,[]);
  branches.get(p.parent).push(p.id);
 }
 return '<section class="extraBranch" dir="'+direction()+'"><h2>'+tr('More of Nabil’s family','المزيد من عائلة نبيل')+'</h2>'+[...branches].map(([k,ids])=>'<div class="addedKin"><div>'+b('person|'+k,esc(name(get(k))),'link')+'<small>'+tr('Children','الأبناء والبنات')+'</small></div>'+peopleLinks(ids)+'</div>').join('')+'</section>'
}
