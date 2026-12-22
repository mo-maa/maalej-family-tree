// Country-level evidence is a set of mentions, never a residence registry.
const worldIndex=base.geography,geoRepo='https://github.com/momaa-msft/maalej-family-tree';
let geoActive='TN',geoOrder='public',geoDesc=true,geoZoom='world';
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
function geoScope(c){
 const r=c.register;
 return r?tr(r.en,r.ar):tr('Archive only','الأرشيف فقط')
}
function geoResult(c){
 const r=c.register;
 if(!r)return '—';
 if(r.kind==='count')return fmt(r.hits)+' / '+fmt(r.size);
 return r.kind==='listed'?tr('Listed without count','مذكور دون عدد'):tr('Not listed','غير مدرج')
}
function geoRate(r){
 const pct=r.hits*100/r.size;
 return pct.toFixed(pct<0.001?5:pct<0.1?3:2)+'%'
}
function geoMeasurement(c){
 const r=c.register;
 if(!r)return '<div class="geoMeasured"><strong>'+geoScope(c)+'</strong><small>'+tr('The archive documents a connection to this country. A surname frequency is unavailable.','يوثّق الأرشيف صلة بهذا البلد. لم تتوفّر بيانات عن تواتر اللقب.')+'</small></div>';
 const measured=r.kind==='count';
 return '<div class="geoMeasured"><div>'+esc(geoScope(c))+' · <bdi>'+r.period+'</bdi></div>'+
 '<strong class="'+(measured?'numeric':'')+'"><bdi>'+geoResult(c)+'</bdi>'+(measured?' <span dir="ltr">'+geoRate(r)+'</span>':'')+'</strong>'+
 '<small>'+esc(tr(r.description,r.descriptionAr))+'</small>'+geoLink(r.url,r.source+' ↗')+'</div>'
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
 ufModal(geoLabel(c),'<div class="countryFile">'+geoMeasurement(c)+geoTotals(c)+
 '<p>'+tr('A country link can be a birth, study, job, publication or event. It does not establish residence or ancestry. Unindexed means no verified tree link for the public entry.','قد تكون الصلة بالبلد ميلادًا أو دراسة أو عملًا أو نشرًا أو مشاركة في حدث. لا تثبت الصلة الإقامة أو النسب. تعني «دون ربط» أنّ الاسم المنشور لم يرتبط بعد بملفّ مؤكّد في الشجرة.')+'</p>'+
 (c.sites.length?'<div class="geoTowns">'+c.sites.map(i=>b('geoStory|'+i,icon('pin',15)+esc(tr(places[i].name,places[i].ar)),'soft')).join('')+'</div>':'')+
 (records?'<h3>'+tr('Public records and publications','السجلّات والمنشورات العلنيّة')+'</h3><div class="geoRecords">'+records+'</div>':'')+
 (c.code==='BE'?'<p>'+tr('These sources document collaborations with Belgian institutions. They do not identify Belgian residents and are excluded from the name count.','توثّق هذه المصادر تعاونًا مع مؤسسات بلجيكية ولا تحدد مقيمين ببلجيكا، فاستُبعدت من عدد الأسماء.')+'</p>':'')+
 (v.n?list(true,v.n<8)+list(false,v.n<8):'<p>'+tr('The archive has no verified local profile yet.','لا يوجد حاليًا ملف محلّي مؤكد في الأرشيف.')+'</p>')+
 '<div class="geoFoot">'+b('contribute',icon('add')+tr('Contribute a record','أضف وثيقة'),'solid')+'</div></div>');
 $('#veil .dialog').classList.add('geoFile');
}
function geoTone(c){
 const n=geoPeople(c).n;
 return n>=11?4:n>=6?3:n>=2?2:n===1?1:0
}
function geoDraw(){
 const region=geoZoom==='near', box=region?'408 55 265 125':'0 0 1000 472', m=worldIndex.map;
 const tip=c=>esc(geoLabel(c)+' · '+tr('Public names','أسماء موثّقة')+' '+fmt(geoPeople(c).n));
 const label=(v,op,id)=>'<button type="button" data-go="'+op+'|'+id+'" aria-pressed="'+(geoZoom===id)+'">'+v+'</button>';
 const land=worldIndex.countries.map(c=>m.land[c.code]?'<path class="g'+geoTone(c)+'" data-go="geoMap|'+c.code+'" d="'+m.land[c.code]+'"><title>'+tip(c)+'</title></path>':'').join('');
 const pins=worldIndex.countries.slice().sort((a,b)=>Number(a.code===geoActive)-Number(b.code===geoActive)).map(c=>{
  const active=c.code===geoActive,[x,y]=c.xy;
  if(region&&(x<409||x>669||y<58||y>177))return '';
  return '<g transform="translate('+x+' '+y+') scale('+(region?.36:1)+')" class="geoPin g'+geoTone(c)+(active?' geoCurrent':'')+'" data-go="geoMap|'+c.code+'"><title>'+tip(c)+'</title><circle class="target" r="10"/>'+(active?'<circle class="halo" r="12"/>':'')+'<circle r="'+(active?6:4.2)+'"/></g>'
 }).join('');
 $('#geoMap').innerHTML='<div class="geoTools"><span>'+tr('Family archive','أرشيف العائلة')+'</span><div>'+label(tr('World','العالم'),'geoZoom','world')+label(tr('Europe & Sfax','أوروبا وصفاقس'),'geoZoom','near')+'</div></div>'+
 '<svg class="geoGlobe" viewBox="'+box+'" role="img" aria-label="'+tr('Public names in the archive by country. Choose a country from the table below.','الأسماء الموثّقة في الأرشيف حسب البلد. اختر بلدًا من الجدول أدناه.')+'" xmlns="http://www.w3.org/2000/svg"><path d="'+m.grid+'" fill="none" stroke="#ddd9cb" stroke-width=".56"/><g class="geoLand" fill-rule="evenodd"><path d="'+m.rest+'"/>'+land+'</g>'+pins+'</svg>'+
 '<div class="geoLegend"><span>'+tr('Public names','أسماء موثّقة')+'</span>'+['1','2–5','6–10','11+'].map((n,i)=>'<span dir="ltr"><i class="g'+(i+1)+'"></i>'+n+'</span>').join('')+'<span><i class="g0"></i>'+tr('No public names','لا أسماء موثّقة')+'</span></div>'
}
function geoPreview(){
 const c=geoRow(geoActive),v=geoPeople(c);
 $('#geoPreview').innerHTML='<div class="geoCountryName"><h2>'+esc(geoLabel(c))+'</h2><span lang="'+tr('ar','en')+'">'+esc(tr(c.ar,c.en))+'</span></div>'+geoMeasurement(c)+geoTotals(c)+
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
 let rows=worldIndex.countries.map(c=>{const v=geoPeople(c);return {c,v,name:geoLabel(c),scope:geoScope(c),public:v.n,indexed:v.linked,unindexed:v.unindexed,records:v.records.length}});
 return rows.filter(r=>(!only||r.c.register)&&(!q||norm([r.c.en,r.c.ar,r.c.code,r.c.register?.source,r.c.register?.en,r.c.register?.ar,...r.v.items.map(x=>x.label),...r.c.members.flatMap(i=>[base.notables[i].en,base.notables[i].ar]),...r.c.sites.flatMap(i=>[places[i].name,places[i].ar]),...r.v.records.flatMap(x=>[x.name,x.title,x.titleAr])].join(' ')).includes(q))).sort((a,b)=>{
  const x=a[geoOrder],y=b[geoOrder];
  if(x==null||y==null)return x==null?(y==null?a.name.localeCompare(b.name,lang):1):-1;
  return (geoDesc?-1:1)*(typeof x==='string'?x.localeCompare(y,lang):x-y)||a.name.localeCompare(b.name,lang)
 })
}
function geoTable(){
 const rows=geoList();
 const head=(k,en,ar)=>'<th scope="col"'+(geoOrder===k?' aria-sort="'+(geoDesc?'descending':'ascending')+'"':'')+'>'+b('geoSort|'+k,tr(en,ar)+(geoOrder===k?'<span class="sortMark '+(geoDesc?'':'reverse')+'"></span>':''))+'</th>';
 $('#geoTable').innerHTML='<table><caption>'+tr('Public names and register findings by country','الأسماء الموثّقة ونتائج البحث في السجلّات حسب البلد')+'</caption><thead><tr>'+
 head('name','Country','البلد')+head('public','Public names','أسماء موثّقة')+head('indexed','In tree','في الشجرة')+head('unindexed','Unindexed','دون ربط')+head('records','Records','وثائق')+
 head('scope','Register','السجلّ')+'<th scope="col">'+tr('Surname in register','اللقب في السجلّ')+'</th></tr></thead><tbody>'+
 rows.map(({c,v})=>'<tr class="'+(c.code===geoActive?'selected':'')+'"><th scope="row">'+b('geoCountry|'+c.code,'<i class="g'+geoTone(c)+'"></i><span>'+esc(geoLabel(c))+'</span>')+'</th>'+
 '<td>'+v.n+'</td><td>'+v.linked+'</td><td>'+v.unindexed+'</td><td>'+b('geoCountry|'+c.code,fmt(v.records.length)+icon('book',14),'geoNumber',tr('Explore ','استكشف ')+geoLabel(c))+'</td>'+
 '<td>'+(c.register?geoLink(c.register.url,geoScope(c))+'<small dir="ltr">'+c.register.period+'</small>':geoScope(c))+'</td>'+
 '<td><bdi>'+geoResult(c)+'</bdi>'+(c.register?.kind==='count'?'<small dir="ltr">'+geoRate(c.register)+'</small>':'')+'</td></tr>').join('')+
 '</tbody></table>'+(!rows.length?'<p>'+tr('No matching country. Try another name or clear the filter.','لا توجد نتيجة. جرّب اسمًا آخر أو ألغِ التصفية.')+'</p>':'');
 $('#geoResults').textContent=tr(rows.length+' countries shown','عدد البلدان المعروضة '+rows.length)
}
function geoRefresh(){geoDraw();geoPreview();geoTable()}
function geoDownload(){
 const cells=[['ISO','Country','البلد','Public names','Linked to tree','Unindexed public names','Selected records','Register population','نطاق السجلّ','Period','Result','Surname matches','Register entries','Share of register','Publisher','Source URL','Notes','ملاحظات','Country guide']];
 for(const {c,v} of geoList()){
  const r=c.register;
  cells.push([c.code,c.en,c.ar,v.n,v.linked,v.unindexed,v.records.length,r?.en,r?.ar,r?.period,
   r?({count:'Counted',threshold:'Not listed',listed:'Listed without count'})[r.kind]:'Archive only',
   r?.hits,r?.size,r?.kind==='count'?geoRate(r):'',r?.source,r?.url,r?.description,r?.descriptionAr,
   'https://maalejfamily.themaalej.chatgpt.site/#places?country='+c.code])
 }
 const data=cells.map(row=>row.map(s=>'"'+String(s??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+data],{type:'text/csv;charset=utf-8'}));a.download='Maalej-countries.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function geoView(){
 geoOrder='public';geoDesc=true;
 const checks=worldIndex.countries.filter(c=>c.register).length;
 main.innerHTML='<div class="geoShell" dir="'+direction()+'"><div class="overline">'+oliveSprig()+tr('Places','الأماكن')+oliveSprig()+'</div><h1>'+tr('Maalej around the world','لقب المعالج في العالم')+'</h1>'+
 '<p class="geoIntro">'+tr('From the files on the sheikhs of Sakiet Ezzit to a doctoral thesis in Lille, follow the Maalej name through the places where it appears in the archive.','من ملفّات مشايخ ساقية الزيت إلى أطروحة دكتوراه في ليل، تتبّع لقب المعالج في الأماكن التي ورد ذكرها في الأرشيف.')+'</p>'+
 '<div class="geoHero"><div id="geoMap"></div><section id="geoPreview" aria-live="polite"></section></div>'+
 '<div class="geoHeading"><h2>'+tr('Country index','فهرس البلدان')+'</h2>'+b('geoCSV',icon('download',16)+tr('Download CSV','تنزيل CSV'),'soft')+'</div>'+
 '<p>'+tr('Choose a country to explore its records and names. We checked original registers for '+checks+' countries. Each frequency describes only the group and period shown. National totals remain unknown.','اختر بلدًا لاستكشاف وثائقه وأسمائه. راجعنا سجلات أصلية في '+checks+' بلدان. تخصّ كل نسبة الفئة والفترة المذكورتين فقط. ما زالت الأعداد على مستوى البلدان غير معروفة.')+'</p>'+
 '<div class="geoFilters"><label>'+icon('search')+'<input id="geoFind" type="search" aria-label="'+tr('Find a country or name','ابحث عن بلد أو اسم')+'" placeholder="'+tr('Find a country, town or name','ابحث عن بلد أو مدينة أو اسم')+'"></label><label><input type="checkbox" id="geoHigh">'+tr('Registers checked','سجلّات راجعناها')+'</label><small id="geoResults" role="status"></small></div>'+
 '<div id="geoTable" tabindex="0"></div>'+
 '<p class="geoMeaning">'+tr('“Not listed” means the published table has no matching row. Small counts may be withheld. A dash means we have only archive evidence.','تعني «غير مدرج» غياب صفّ مطابق في الجدول المنشور، إذ قد تُحجب الأعداد الصغيرة. وتعني الشرطة أنّ الدليل المتاح يقتصر على الأرشيف.')+'</p>'+
 '<details class="geoMethod"><summary>'+tr('How to read the numbers','كيف نقرأ الأرقام؟')+'</summary><p>'+tr('We looked for Maalej and the accented spelling Maâlej. We use one directly checkable source per country, with its own dates and coverage. Where a complete register gives a count, we divide matching entries by all entries in that register. Graduates, accountants and death records describe different groups. Their percentages cannot be compared across countries.','بحثنا عن اللقب بالكتابتين Maalej وMaâlej. نعرض لكل بلد مصدرًا واحدًا يمكن التحقق منه مع بيان الفترة ونطاق التغطية. عند توفّر عدد كامل نقسم القيود المطابقة على مجموع قيود السجلّ. تختلف فئات الخرّيجين والمحاسبين وقيود الوفيات فلا تصحّ المقارنة بين نسبها.')+'</p>'+
 '<p>'+tr('Public names come from the People directory, documented places in the book and selected records. We count a person once per country when the sources identify the same person. Unindexed counts entries without a confirmed tree link. The number of residents missing from the tree remains unknown. The tree spans many generations, and the surveys count surname bearers from all families.','تأتي الأسماء من دليل الأعلام ومواضع الكتاب ووثائق مختارة. نحتسب الشخص مرّة واحدة في كل بلد عند ثبوت تطابق الهوية. «دون ربط» تعني الأسماء التي لم تتأكد صلتها بالشجرة. عدد السكان غير المدرجين غير معلوم، إذ تضمّ الشجرة أجيالًا عديدة وتشمل التقديرات كل من يحمل اللقب من مختلف العائلات.')+'</p>'+
 '<p>'+tr('A country can reflect study, employment, a conference, a publication or a family event. A shared surname alone cannot prove kinship.','قد تتعلّق الصلة بالبلد بدراسة أو عمل أو مؤتمر أو منشور أو مناسبة عائلية. تشابه الألقاب لا يكفي لإثبات القرابة.')+'</p></details>'+
 '<div class="geoSources">'+geoLink(geoRepo+'/blob/main/REGISTERS.md',tr('Register sources and methods','مصادر السجلّات ومنهجيّة البحث'))+geoLink('https://www.naturalearthdata.com/','Natural Earth')+'</div>'+geoOpen(true)+'</div>';
 $('#geoFind').oninput=geoTable;$('#geoHigh').onchange=geoTable;geoRefresh()
}

