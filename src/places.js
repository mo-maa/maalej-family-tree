// Country-level evidence is a set of mentions, never a residence registry.
const worldIndex=base.geography,geoRepo='https://github.com/momaa-msft/maalej-family-tree';
let geoActive='TN',geoSource='main',geoOrder='count',geoDesc=true,geoZoom='world';
const geoRow=code=>worldIndex.countries.find(x=>x.code===String(code).toUpperCase());
const geoLabel=c=>tr(c.en,c.ar);
const geoLink=(url,text)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(text)+'</a>';
function geoOpen(actions=false){
 return '<section class="geoOpen"><h3>'+tr('An open-source family project','مشروع عائلي مفتوح المصدر')+'</h3><p>'+tr('Anyone can contribute to the tree or archive. Share a public source, propose a correction or help improve the code. Mohammed Maalej reviews contributions.','يمكن لأي شخص المساهمة في الشجرة أو الأرشيف بإضافة مصدر علني أو اقتراح تصحيح أو تطوير الشيفرة. يراجع محمد المعالج المساهمات.')+'</p><div>'+geoLink(geoRepo,tr('Source code on GitHub','الشيفرة على GitHub'))+geoLink(geoRepo+'/blob/main/CONTRIBUTING.md',tr('How to contribute','دليل المساهمة'))+'</div>'+
 (actions?'<p>'+tr('Public pull requests are for published sources and documented deceased adults. Keep information about living relatives and children private.','طلبات الدمج العلنيّة للمصادر المنشورة والبالغين المتوفّين الموثّقين فقط. حافظ على خصوصية معلومات الأحياء والأطفال.')+'</p><div>'+b('proposal',tr('Propose a historical member','اقتراح شخص متوفّى'),'link')+geoLink(geoRepo+'/tree/main/archive',tr('Contribute an archive source','إضافة مصدر للأرشيف'))+'</div>':'')+
 '<small>'+tr('The MIT license covers the software. Family data, images, scans and cited works retain their own rights.','يشمل ترخيص MIT البرمجيات. تبقى حقوق بيانات العائلة والصور والوثائق والمراجع لأصحابها.')+'</small></section>'
}
function geoStats(){
 const total=base.notables.length,linked=base.notables.filter(n=>n.profile).length;
 return '<section class="geoStats"><div><h2>'+tr('Maalejs around the world','المعالج في العالم')+'</h2><p>'+tr('Of '+total+' people in the public directory, '+linked+' have a confirmed tree profile. The remaining '+(total-linked)+' await a documented link.','من بين '+total+' شخصًا في دليل الأعلام، يرتبط '+linked+' بملفّ مؤكد في الشجرة، وينتظر '+(total-linked)+' توثيق صلة القرابة.')+'</p></div>'+b('view|Places',icon('pin',18)+tr('Explore countries','استكشف البلدان'),'solid')+'</section>'
}
function geoPeople(c){
 const a=new Map(),records=worldIndex.records.filter(r=>r.country===c.code);
 for(const i of c.members){
  const n=base.notables[i];
  a.set(n.profile||'n'+i,{profile:n.profile,label:tr(n.en,n.ar),sub:tr(n.role,n.roleAr),action:'showFigure|'+i})
 }
 for(const i of c.sites){
  const place=places[i];
  for(const k of place.people){
   if(i===10&&k==='b6')continue; // Ali took office in Sfax after Haj Mohamed left for Medina.
   const p=get(k);if(!p||p.privateProfile||a.has(k))continue;
   a.set(k,{profile:k,label:name(p),sub:tr(place.name,place.ar)+' · '+pageNumber(place.page),action:'person|'+k})
  }
 }
 for(const r of records){
  if(r.contextOnly||r.directory!=null)continue;
  if(r.profile&&a.has(r.profile))continue;
  a.set(r.profile||'r'+r.name,{profile:r.profile,label:r.name,sub:r.source,url:r.url})
 }
 const items=[...a.values()],linked=items.filter(x=>x.profile).length;
 return {items,records,linked,unindexed:items.length-linked,n:items.length}
}
function geoNumbers(c,src=geoSource){
 return src==='main'?[c.estimate,c.oneIn]:[c.historic,c.historicOneIn]
}
function geoCount(c,src=geoSource){
 const [n]=geoNumbers(c,src);
 return n!=null?((src==='main'&&c.code==='BE')?'':'≈')+fmt(n):src==='main'&&c.recorded?tr('Listed','مذكور'):'—'
}
function geoFreq(c,src=geoSource){
 const n=geoNumbers(c,src)[1];return n?tr('1 in ','1 من ')+fmt(n):'—'
}
function geoLabelSource(src){
 return src==='main'?'Mondonomo':tr('Forebears · 2014','Forebears · 2014')
}
function geoComparison(c){
 return '<div class="geoCompare">'+['main','forebears'].map(src=>'<section class="'+(geoSource===src?'chosen':'')+'"><span dir="ltr">'+geoLabelSource(src)+'</span><strong dir="auto">'+geoCount(c,src)+'</strong><small>'+geoFreq(c,src)+'</small></section>').join('')+'</div>'+
 (c.code==='GB'?'<small>'+tr('Forebears covers England only.','تخصّ أرقام Forebears إنجلترا فقط.')+'</small>':c.code==='BE'?'<small>'+tr('Mondonomo cites the 2008 register.','يستند Mondonomo إلى سجلّ 2008.')+'</small>':!c.inSurvey?'<small>'+tr('Only the archive has a reference here.','ورد البلد في الأرشيف فقط.')+'</small>':c.code==='TN'?'<small>'+tr('Mondonomo uses one dataset for Tunisia.','يستند تقدير Mondonomo لتونس إلى مجموعة بيانات واحدة.')+'</small>':'')
}
function geoTotals(c){
 const v=geoPeople(c);
 return '<div class="geoTotals">'+[[v.n,'Public names','أسماء موثّقة'],[v.linked,'In tree','في الشجرة'],[v.unindexed,'Unindexed','دون ربط']].map(([val,en,ar])=>'<div><strong>'+fmt(val)+'</strong><span>'+tr(en,ar)+'</span></div>').join('')+'</div>'
}
function geoSubject(x){
 const line='<span><bdi>'+esc(x.label)+'</bdi><small>'+esc(x.sub)+'</small></span>';
 return x.action?b(x.action,line+icon(x.profile?'branch':'book'), 'geoSubject'):'<a class="geoSubject" target="_blank" rel="noreferrer" href="'+esc(x.url)+'">'+line+icon('book')+'</a>'
}
function geoDetails(code){
 const c=geoRow(code),v=geoPeople(c);
 const records=v.records.map(r=>'<article><span>'+esc(r.year)+'</span><div><strong dir="auto">'+esc(r.name)+'</strong><p>'+esc(tr(r.title,r.titleAr))+'</p>'+geoLink(r.url,r.source)+'</div></article>').join('');
 const list=(indexed,open)=>{const people=v.items.filter(x=>!!x.profile===indexed);
 return people.length?'<details '+(open?'open':'')+'><summary>'+ (indexed?tr('Linked to the tree','مرتبطون بالشجرة'):tr('Unindexed public names','أسماء دون ربط بالشجرة'))+' · '+people.length+'</summary>'+people.map(geoSubject).join('')+'</details>':''};
 ufModal(geoLabel(c),'<div class="countryFile">'+geoComparison(c)+geoTotals(c)+
 '<p>'+tr('A country link can be a birth, study, job, publication or event. It does not establish residence or ancestry. Unindexed means no verified tree link for the public entry.','قد تكون الصلة بالبلد ميلادًا أو دراسة أو عملًا أو نشرًا أو مشاركة في حدث. لا تثبت الصلة الإقامة أو النسب. تعني «دون ربط» أنّ الاسم المنشور لم يرتبط بعد بملفّ مؤكّد في الشجرة.')+'</p>'+
 (c.sites.length?'<div class="geoTowns">'+c.sites.map(i=>b('geoStory|'+i,icon('pin',15)+esc(tr(places[i].name,places[i].ar)),'soft')).join('')+'</div>':'')+
 (records?'<h3>'+tr('Public records and publications','السجلّات والمنشورات العلنيّة')+'</h3><div class="geoRecords">'+records+'</div>':'')+
 (c.code==='BE'?'<p>'+tr('These sources document collaborations with Belgian institutions. They do not identify Belgian residents and are excluded from the name count.','توثّق هذه المصادر تعاونًا مع مؤسسات بلجيكية ولا تحدد مقيمين ببلجيكا، فاستُبعدت من عدد الأسماء.')+'</p>':'')+
 (v.n?list(true,v.n<8)+list(false,v.n<8):'<p>'+tr('The archive has no verified local profile yet.','لا يوجد حاليًا ملف محلّي مؤكد في الأرشيف.')+'</p>')+
 '<div class="geoFoot">'+b('contribute',icon('add')+tr('Contribute a record','أضف وثيقة'),'solid')+'</div></div>');
 $('#veil .dialog').classList.add('geoFile');
}
function geoTone(c){
 const n=geoNumbers(c)[0];
 return n==null?(c.recorded&&geoSource==='main'?5:0):n>500?4:n>50?3:n>5?2:1
}
function geoDraw(){
 const region=geoZoom==='near', box=region?'408 55 265 125':'0 0 1000 472', m=worldIndex.map;
 const tip=c=>esc(geoLabel(c)+' · '+geoCount(c)+' · '+geoFreq(c));
 const label=(v,op,id)=>'<button type="button" data-go="'+op+'|'+id+'" aria-pressed="'+((op==='geoSource'?geoSource:geoZoom)===id)+'">'+v+'</button>';
 const land=worldIndex.countries.map(c=>m.land[c.code]?'<path class="g'+geoTone(c)+'" data-go="geoMap|'+c.code+'" d="'+m.land[c.code]+'"><title>'+tip(c)+'</title></path>':'').join('');
 const pins=worldIndex.countries.slice().sort((a,b)=>Number(a.code===geoActive)-Number(b.code===geoActive)).map(c=>{
  const active=c.code===geoActive,[x,y]=c.xy;
  if(region&&(x<409||x>669||y<58||y>177))return '';
  return '<g transform="translate('+x+' '+y+') scale('+(region?.36:1)+')" class="geoPin g'+geoTone(c)+(active?' geoCurrent':'')+'" data-go="geoMap|'+c.code+'"><title>'+tip(c)+'</title><circle class="target" r="10"/>'+(active?'<circle class="halo" r="12"/>':'')+'<circle r="'+(active?6:4.2)+'"/></g>'
 }).join('');
 $('#geoMap').innerHTML='<div class="geoTools"><div>'+label('Mondonomo','geoSource','main')+label('Forebears 2014','geoSource','forebears')+'</div><div>'+label(tr('World','العالم'),'geoZoom','world')+label(tr('Europe & Sfax','أوروبا وصفاقس'),'geoZoom','near')+'</div></div>'+
 '<svg class="geoGlobe" viewBox="'+box+'" role="img" aria-label="'+tr('Map of Maalej surname estimates. All countries are accessible in the following table.','خريطة تقديرات لقب المعالج. يمكن اختيار كل البلدان من الجدول أدناه.')+'" xmlns="http://www.w3.org/2000/svg"><path d="'+m.grid+'" fill="none" stroke="#ddd9cb" stroke-width=".56"/><g class="geoLand" fill-rule="evenodd"><path d="'+m.rest+'"/>'+land+'</g>'+pins+'</svg>'+
 '<div class="geoLegend"><span>'+tr('Surname bearers','حاملو اللقب')+'</span>'+['1–5','6–50','51–500','501+'].map((n,i)=>'<span dir="ltr"><i class="g'+(i+1)+'"></i>'+n+'</span>').join('')+'<span><i class="g0"></i>'+tr('No estimate','دون تقدير')+'</span></div>'
}
function geoPreview(){
 const c=geoRow(geoActive),v=geoPeople(c);
 $('#geoPreview').innerHTML='<div class="geoCountryName"><h2>'+esc(geoLabel(c))+'</h2><span lang="'+tr('ar','en')+'">'+esc(tr(c.ar,c.en))+'</span></div>'+geoComparison(c)+geoTotals(c)+
 b('geoDetail',icon('book',16)+tr('Explore '+c.en,'استكشف '+c.ar),'solid')+
 '<small>'+tr('Public names with no verified tree link are counted as unindexed.','تُحسب الأسماء المنشورة من دون صلة مؤكّدة بالشجرة في خانة «دون ربط».')+'</small>'
}
function geoSelect(code,open){
 if(!geoRow(code))return;
 geoActive=code;
 if(view!=='Places')change('Places');
 geoRefresh();
 if(open)geoDetails(code)
}
function geoList(){
 const q=norm($('#geoFind').value),only=$('#geoHigh').checked;
 let rows=worldIndex.countries.map(c=>{const v=geoPeople(c);return {c,v,name:geoLabel(c),count:geoNumbers(c)[0],freq:geoNumbers(c)[1],public:v.n,indexed:v.linked,unindexed:v.unindexed,records:v.records.length}});
 return rows.filter(r=>(!only||Math.max(r.c.estimate||0,r.c.historic||0)>5)&&(!q||norm([r.c.en,r.c.ar,r.c.code,...r.v.items.map(x=>x.label),...r.c.members.flatMap(i=>[base.notables[i].en,base.notables[i].ar]),...r.c.sites.flatMap(i=>[places[i].name,places[i].ar]),...r.v.records.flatMap(x=>[x.name,x.title,x.titleAr])].join(' ')).includes(q))).sort((a,b)=>{
  const x=a[geoOrder],y=b[geoOrder];
  if(x==null||y==null)return x==null?(y==null?a.name.localeCompare(b.name,lang):1):-1;
  return (geoDesc?-1:1)*(typeof x==='string'?x.localeCompare(y,lang):x-y)||a.name.localeCompare(b.name,lang)
 })
}
function geoTable(){
 const rows=geoList();
 const head=(k,en,ar)=>'<th scope="col"'+(geoOrder===k?' aria-sort="'+(geoDesc?'descending':'ascending')+'"':'')+'>'+b('geoSort|'+k,tr(en,ar)+(geoOrder===k?'<span class="sortMark '+(geoDesc?'':'reverse')+'"></span>':''))+'</th>';
 $('#geoTable').innerHTML='<table><caption>'+esc(geoLabelSource(geoSource))+' · '+tr('Country comparisons','مقارنة البلدان')+'</caption><thead><tr>'+
 head('name','Country','البلد')+head('count','Bearers','حاملو اللقب')+head('freq','Frequency','التواتر')+head('public','Public names','أسماء موثّقة')+head('indexed','In tree','في الشجرة')+head('unindexed','Unindexed','دون ربط')+head('records','Records','وثائق')+'</tr></thead><tbody>'+
 rows.map(({c,v})=>'<tr class="'+(c.code===geoActive?'selected':'')+'"><th scope="row">'+b('geoCountry|'+c.code,'<i class="g'+geoTone(c)+'"></i><span>'+esc(geoLabel(c))+(c.code==='GB'&&geoSource==='forebears'?'<small>'+tr('England only','إنجلترا فقط')+'</small>':'')+'</span>')+'</th>'+
 '<td><bdi>'+geoCount(c)+'</bdi></td><td>'+geoFreq(c)+'</td><td>'+v.n+'</td><td>'+v.linked+'</td><td>'+v.unindexed+'</td><td>'+b('geoCountry|'+c.code,fmt(v.records)+icon('book',14),'geoNumber',tr('Explore ','استكشف ')+geoLabel(c))+'</td></tr>').join('')+
 '</tbody></table>'+(!rows.length?'<p>'+tr('No matching country. Try another name or clear the filter.','لا توجد نتيجة. جرّب اسمًا آخر أو ألغِ التصفية.')+'</p>':'');
 $('#geoResults').textContent=tr(rows.length+' countries shown','عدد البلدان المعروضة '+rows.length)+' · '+geoLabelSource(geoSource)
}
function geoRefresh(){geoDraw();geoPreview();geoTable()}
function geoDownload(){
 const cells=[['ISO','Country','البلد','Mondonomo Maalej','Mondonomo 1 in','Forebears 2014','Forebears 2014 1 in','Forebears scope','Public names','Linked to tree','Unindexed public names','Selected records','Country guide','Mondonomo source','Forebears source']];
 for(const {c,v} of geoList())cells.push([c.code,c.en,c.ar,c.estimate??(c.recorded?'Listed':''),c.oneIn,c.historic,c.historicOneIn,c.code==='GB'?'England':c.historic?c.en:'',v.n,v.linked,v.unindexed,v.records.length,'https://maalejfamily.themaalej.chatgpt.site/#places?country='+c.code,worldIndex.sources.main,worldIndex.sources.forebears]);
 const data=cells.map(row=>row.map(s=>'"'+String(s??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+data],{type:'text/csv;charset=utf-8'}));a.download='Maalej-countries.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function geoView(){
 geoOrder='count';geoDesc=true;
 const high=worldIndex.countries.filter(c=>Math.max(c.estimate||0,c.historic||0)>5).length;
 main.innerHTML='<div class="geoShell" dir="'+direction()+'"><div class="overline">'+oliveSprig()+tr('Places','الأماكن')+oliveSprig()+'</div><h1>'+tr('Maalej around the world','لقب المعالج في العالم')+'</h1>'+
 '<p class="geoIntro">'+tr('The name is most frequent in Tunisia. In Sfax, two generations of sheikhs appear in the archives. In Lille, a doctoral thesis carries the same name.','يتركّز اللقب في تونس. في صفاقس يذكر الأرشيف جيلين من المشايخ، وفي ليل بفرنسا يظهر اللقب على أطروحة دكتوراه.')+'</p>'+
 '<div class="geoHero"><div id="geoMap"></div><section id="geoPreview" aria-live="polite"></section></div>'+
 '<div class="geoHeading"><h2>'+tr('Country index','فهرس البلدان')+'</h2>'+b('geoCSV',icon('download',16)+tr('Download CSV','تنزيل CSV'),'soft')+'</div>'+
 '<p>'+tr('Choose a country to see both estimates, public records and people. '+high+' countries exceed five bearers in at least one source.','اختر بلدًا لمقارنة التقديرين وتصفّح الوثائق والأسماء. يتجاوز العدد خمسة في '+high+' بلدان وفق مصدر واحد على الأقل.')+'</p>'+
 '<div class="geoFilters"><label>'+icon('search')+'<input id="geoFind" type="search" aria-label="'+tr('Find a country or name','ابحث عن بلد أو اسم')+'" placeholder="'+tr('Find a country, town or name','ابحث عن بلد أو مدينة أو اسم')+'"></label><label><input type="checkbox" id="geoHigh">'+tr('More than 5 in either source','أكثر من 5 في أحد المصدرين')+'</label><small id="geoResults" role="status"></small></div>'+
 '<div id="geoTable" tabindex="0"></div>'+
 '<p class="geoMeaning">'+tr('A dash means the source gives no estimate. “Listed” means the name is attested without a count. The same person can appear in several countries.','تعني الشرطة أن التقدير غير متاح، و«مذكور» أن اللقب ورد دون عدد. قد يظهر الشخص نفسه في بلدان مختلفة.')+'</p>'+
 '<details class="geoMethod"><summary>'+tr('How to read the numbers','كيف نقرأ الأرقام؟')+'</summary><p>'+tr('Mondonomo reports rounded estimates for the spelling Maalej. Belgium uses a 2008 register. The Forebears table covers 2014 and was archived in 2016. Its worldwide estimate was 8,038. Different sources and methods make a trend comparison unreliable. The Maâlej spelling overlaps with Maalej, so it is never added to these figures.','يعرض Mondonomo تقديرات مقرّبة للقب Maalej. وتعتمد بلجيكا على سجلّ سنة 2008. يعود جدول Forebears إلى 2014 وحُفظ سنة 2016، وقدّر العدد عالميًا بنحو 8,038. يختلف المصدران في المنهجية فلا نستنتج تغيّرًا زمنيًا. تتداخل كتابة Maâlej مع Maalej ولا نجمع أرقامهما.')+'</p>'+
 '<p>'+tr('Public names come from the People directory, documented places in the book and selected records. We count a person once per country when the sources identify the same person. Unindexed counts entries without a confirmed tree link. The number of residents missing from the tree remains unknown. The tree spans many generations, and the surveys count surname bearers from all families.','تأتي الأسماء من دليل الأعلام ومواضع الكتاب ووثائق مختارة. نحتسب الشخص مرّة واحدة في كل بلد عند ثبوت تطابق الهوية. «دون ربط» تعني الأسماء التي لم تتأكد صلتها بالشجرة. عدد السكان غير المدرجين غير معلوم، إذ تضمّ الشجرة أجيالًا عديدة وتشمل التقديرات كل من يحمل اللقب من مختلف العائلات.')+'</p>'+
 '<p>'+tr('A country can reflect study, employment, a conference, a publication or a family event. A shared surname alone cannot prove kinship.','قد تتعلّق الصلة بالبلد بدراسة أو عمل أو مؤتمر أو منشور أو مناسبة عائلية. تشابه الألقاب لا يكفي لإثبات القرابة.')+'</p></details>'+
 '<div class="geoSources">'+geoLink(worldIndex.sources.main,'Mondonomo · Maalej')+geoLink(worldIndex.sources.method,tr('Methodology','المنهجيّة'))+geoLink(worldIndex.sources.variant,'Mondonomo · Maâlej')+geoLink(worldIndex.sources.forebears,'Forebears · 2014')+geoLink('https://www.naturalearthdata.com/','Natural Earth')+'</div>'+geoOpen(true)+'</div>';
 $('#geoFind').oninput=geoTable;$('#geoHigh').onchange=geoTable;geoRefresh()
}

