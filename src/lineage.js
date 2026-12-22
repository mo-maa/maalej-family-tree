// YFull YTree v14.08.00, December 2026. Ages here are sample TMRCAs.
const yTree='https://www.yfull.com/tree/';
const yMethods='https://www.yfull.com/faq/how-does-yfull-determine-formed-age-tmrca-and-ci/';
const yNodes=[
 ['E-M81',4200,'M183'],['E-L19',13500,'V257'],['E-Z827',23400],['E-M35',23900],
 ['E-M215',34600],['E-M5557',41400,'P2'],['E-P177',51100],['E-P147',51100],
 ['E-M5479',51100],['E',52300,'M96'],['DE',65200,'M145'],['CT',68500,'M168'],
 ['BT',88000],['A1b',130700],['A1',133400],['A0-T',161300]
];
const yFeatures=[
 [0,'M81 and M183 on the same branch','علامتان على فرع واحد',
  'YFull groups the markers M81 and M183 together on this branch. Its estimate for the most recent shared paternal ancestor of the men in this group is about 4,200 years ago, with a 95% interval of 3,500 to 4,900 years.',
  'تجمع شجرة YFull العلامتين M81 وM183 على هذا الفرع. وتقدّر أنّ آخر جدّ أبوي مشترك لرجال هذه العيّنة عاش قبل نحو 4200 سنة، مع مجال ثقة بنسبة 95٪ يمتدّ من 3500 إلى 4900 سنة.'],
 [1,'The ancestor of several branches','جدّ مشترك لعدّة فروع',
  'E-L19, also called V257, includes several lines. One of them led to E-M81. The exact generation in which M183 appeared is unknown.',
  'يتّسع مسار النسب عند E-L19 المعروف أيضًا باسم V257. يعود التقدير إلى جدّ مشترك لعدّة فروع، بينها الفرع المؤدّي إلى E-M81. ولا نعرف الجيل الذي ظهرت فيه علامة M183 بالتحديد.'],
 [3,'Where two lines part','عندما يفترق فرعان',
  'The path to M183 goes through E-Z827. A sister branch called E-V68 leads to E-M78, another paternal lineage found in North Africa. They meet farther back at E-M35.',
  'يمرّ المسار المؤدّي إلى M183 عبر E-Z827، في حين يتفرّع من السلالة الشقيقة E-V68 فرع E-M78 الموجود أيضًا في شمال إفريقيا. ويلتقي الخطّان عند E-M35.'],
 [4,'A broader family of branches','عائلة أوسع من السلالات',
  'E-M215 is often called E1b1b. Two people can both carry E-M215 and have had no shared paternal ancestor for tens of thousands of years.',
  'يُعرف E-M215 أيضًا باسم E1b1b. يمكن لشخصين أن يحملا هذه العلامة ويعود آخر جدّ أبوي يجمعهما إلى عشرات آلاف السنين.'],
 [9,'What the E stands for','معنى حرف E',
  'Past E-P2 and several older forks, the line reaches the wider haplogroup E. M96 is one of its markers. All the younger names we followed belong to this family of Y chromosomes.',
  'بعد E-P2 وتفرّعات أقدم نصل إلى السلالة الواسعة E. ومن علاماتها M96. وتنتمي إليها كلّ الفروع الأحدث التي تتبّعناها على الكروموسوم Y.'],
 [11,'Before haplogroup E','ما قبل السلالة E',
  'Going back through DE brings us to CT. At this depth, even distant branches share an ancestor. A Y chromosome alone cannot tell us which route any one descendant took across a continent.',
  'يعود بنا المسار عبر DE إلى CT حيث تلتقي فروع متباعدة في جدّ مشترك. ولا يكفي الكروموسوم Y وحده لمعرفة الطريق الذي سلكه أيّ من أحفاده عبر القارّة.'],
 [15,'Where the path meets other lines','حين تلتقي السلالات',
  'Through BT, A1b and A1, this branch joins A0-T. Farther back, A0-T and its sister branch A00 meet about 236,000 years ago in this model. Other men lived then too. The estimate traces the Y lines represented in this tree.',
  'عبر BT وA1b وA1 نصل إلى A0-T. وتلتقي هذه السلالة مع شقيقتها A00 قبل نحو 236 ألف سنة وفق هذا النموذج. عاش رجال آخرون آنذاك، والتقدير يخصّ السلالات الأبويّة الممثّلة في هذه الشجرة.']
];
let yStop=0,lineFocus='';
const dnaNumber=n=>'<bdi dir="ltr">'+fmt(n)+'</bdi>';
const dnaName=n=>'<bdi dir="ltr">'+esc(n)+'</bdi>';
function deepTime(){
 return '<section class="dnaChapter deepTime" id="deepTime"><div class="atlasKicker">'+tr('Genetic timeline','التسلسل الزمني للسلالات')+'</div>'+
  '<h2>'+tr('Before the family had a name','قبل أن تحمل العائلة لقبها')+'</h2>'+
  '<p>'+tr('Select a branch to go back in time from E-M183. Each date estimates when the men sampled on that branch last shared a paternal ancestor.','اختر فرعًا للعودة من السلالة '+dnaName('E-M183')+' إلى أسلاف أقدم. يشير كلّ تاريخ إلى الزمن المقدّر لآخر جدّ أبويّ مشترك بين رجال العيّنة في ذلك الفرع.')+'</p>'+
  '<div class="eraPicker">'+yFeatures.map(([key],i)=>'<button type="button" data-era="'+i+'">'+dnaName(i===0?'E-M183':yNodes[key][0])+'<i></i>'+dnaNumber(yNodes[key][1])+'</button>').join('')+'</div>'+
  '<div id="eraCopy" aria-live="polite"></div>'+
  '<details class="tally"><summary>'+tr('See all 16 branches and their sources','الفروع الستّة عشر ومصادرها')+'</summary>'+
  '<p>'+tr('The dates are rounded. Separate branches can share an estimated age. The spaces between the points above do not measure elapsed time.','التواريخ تقريبيّة وقد تتساوى الأعمار المقدّرة لفرعين مختلفين. ولا تعبّر المسافات بين النقاط أعلاه عن طول الفترة الزمنيّة.')+'</p>'+
  '<table><thead><tr><th>'+tr('Branch','الفرع')+'</th><th>'+tr('Years ago','منذ سنوات')+'</th><th>'+tr('Tree entry','المرجع')+'</th></tr></thead><tbody>'+
  yNodes.map(([n,t,m])=>'<tr><td>'+dnaName(n+(m?' · '+m:''))+'</td><td>≈ '+dnaNumber(t)+'</td><td>'+dnaSource(yTree+n+'/','YFull')+'</td></tr>').join('')+
  '</tbody></table><div class="docActions">'+dnaSource(yMethods,tr('How ages are estimated','طريقة تقدير الأعمار'))+dnaSource('https://pmc.ncbi.nlm.nih.gov/articles/PMC4524485/#evv118-F2','Trombetta et al. · 2015')+'</div></details>'+
  '<details class="tally"><summary>'+tr('Why do the dates differ?','لماذا تختلف التواريخ؟')+'</summary><p>'+
  tr('A 2017 study treated E-M183 as a branch within E-M81 and estimated a common ancestor 2,000–3,000 years ago. YFull groups both markers together. Using different samples and methods, it estimates 4,200 years. Neither estimate dates the Maalej surname.',
  'عدّت دراسة 2017 السلالة E-M183 فرعًا رئيسيًّا ضمن E-M81. وقدّرت زمن الجدّ المشترك لعيّنتها بما بين ألفين وثلاثة آلاف سنة. وتجمع YFull العلامتين على فرع واحد وتستعمل عيّنات وطرقًا أخرى، فبلغ تقديرها 4200 سنة. ولا يحدّد أيّ من التقديرين تاريخ ظهور لقب المعالج.')+
  '</p><div class="docActions">'+dnaSource('https://pmc.ncbi.nlm.nih.gov/articles/PMC5698413/#Tab2','Solé-Morata et al. · 2017')+dnaSource(yTree+'E-M81/','YFull · E-M81')+'</div></details></section>'
}
function chooseEra(i){
 yStop=i;const [k,en,ar,txt,arabic]=yFeatures[i],[branch,age]=yNodes[k];
 for(const btn of $$('.eraPicker button')){
  btn.setAttribute('aria-pressed',+btn.dataset.era===i);btn.onclick=()=>chooseEra(+btn.dataset.era)
 }
 $('#eraCopy').innerHTML='<div class="eraAge"><span>≈ '+dnaNumber(age)+'</span><small>'+tr('years ago','سنة مضت')+'</small></div>'+
  '<div><h3>'+tr(en,ar)+'</h3><p>'+tr(txt,arabic)+'</p>'+dnaSource(yTree+branch+'/','YFull v14.08 · '+branch)+'</div>'+
  '<div class="eraControls"><button id="younger" class="round" aria-label="'+tr('Younger branch','فرع أحدث')+'" '+(i===0?'disabled':'')+'>'+icon(tr('left','right'))+'</button><button id="older" class="round" aria-label="'+tr('Older branch','فرع أقدم')+'" '+(i===yFeatures.length-1?'disabled':'')+'>'+icon(tr('right','left'))+'</button></div>';
 $('#older').onclick=()=>chooseEra(i+1);$('#younger').onclick=()=>chooseEra(i-1)
}
function familyPath(){
 return '<section class="dnaChapter" id="familyPath"><div class="atlasKicker">'+tr('Family records','وثائق العائلة')+'</div><h2>'+tr('Haj M’hamed and his father Ahmed','الحاج امحمد ووالده إحمد')+'</h2>'+
  '<p>'+tr('A copy of Haj M’hamed’s death record names Ahmed as his father. More than a century before Ahmed’s estimated lifetime, a legal question from 1598 names Saïd Maalej of Sfax. No record found so far connects the two men. A shared surname and a single DNA result cannot establish that link.',
  'تذكر نسخة من حجّة وفاة الحاج امحمد أنّ والده إحمد. وقبل الزمن المقدّر لإحمد بأكثر من قرن، ورد اسم سعيد المعالج من صفاقس في سؤال فقهيّ سنة 1598. لم نعثر بعد على وثيقة تربط الرجلين، ولا يكفي اشتراكهما في اللقب أو فحص وراثيّ واحد لإثبات الصلة.')+'</p>'+
  '<div class="familyFolio"><div class="lineNames"><label for="pathSearch">'+tr('Trace a line in the family tree','تتبّع فرعًا في شجرة العائلة')+'</label>'+
  '<div class="findLine">'+icon('search')+'<input id="pathSearch" dir="auto" type="search" autocomplete="off" placeholder="'+tr('Find a relative','ابحث عن قريب')+'"></div><div id="pathOptions"></div>'+
  '<div id="lineNames"></div><small>'+tr('These links follow the family archive. Each name opens a profile with its sources.','تتبع هذه السلسلة صلات النسب المسجّلة في الأرشيف. اختر اسمًا للاطّلاع على ملفّه ومصادره.')+'</small></div>'+
  '<figure>'+b('page|71','<img loading="lazy" alt="'+tr('Copy of Haj M’hamed’s death record','نسخة من حجّة وفاة الحاج امحمد')+'" src="'+images.p[71]+'">','folioPage')+
  '<figcaption>'+pageLink(71)+'<p>'+tr('The copy dates to 1873. Haj M’hamed’s year of death is unknown.','استُخرجت النسخة سنة 1873. ولا نعرف سنة وفاة الحاج امحمد.')+'</p>'+proofDesk.btn('ahmed',tr('Evidence for the father’s name','الأدلّة على اسم الأب'))+proofDesk.btn('said',tr('The 1598 reference','ذكر سعيد سنة 1598'))+'</figcaption></figure></div></section>'
}
function showLine(id){
 const p=get(id);if(!p||p.privateProfile||!p.family)return;
 lineFocus=id;
 $('#pathSearch').value='';$('#pathOptions').innerHTML='';
 const path=p.family.slice().reverse();
 const hidden=path.findIndex(person=>person.privateProfile);
 if(hidden>=0)path.length=hidden;
 $('#lineNames').innerHTML=path.map((person,i)=>{
  const age=person.born&&person.died?[person.born,person.died].map(d=>tr(String(d),arabicYear(d))).join(' – '):profileDates(person);
  return '<div class="lineRecord"><i>'+fmt(i+1)+'</i>'+b('person|'+person.id,'<span>'+esc(name(person))+'</span>'+(age?'<small>'+esc(age)+'</small>':''),'personAt')+(person.page?pageLink(person.page):'')+'</div>'
 }).join('')
}
function startFamilyPath(){
 const mine=!discreet&&$('#privateLine');
 if(discreet)lineFocus='';
 const selected=get(lineFocus||(mine?JSON.parse(mine.textContent).profile:'root1'));
 showLine(selected?.family&&!selected.privateProfile?selected.id:'root1');
 const input=$('#pathSearch');
 input.oninput=()=>{
  const q=input.value.trim(),rows=q?matchPeople(q).filter(p=>!p.relatedTo).slice(0,8):[];
  $('#pathOptions').innerHTML=rows.map(p=>rowPerson(p)).join('')||(q?'<p>'+tr('Try another spelling.','جرّب تهجئة أخرى.')+'</p>':'');
  $$('#pathOptions button').forEach((el,i)=>{el.removeAttribute('data-go');el.onclick=()=>showLine(rows[i].id)})
 }
}
