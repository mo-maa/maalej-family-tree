// Country-level evidence is a set of mentions, never a residence registry.
const worldIndex=base.geography,geoRepo='https://github.com/momaa-msft/maalej-family-tree';
let geoActive='TN',geoOrder='indexed',geoDesc=true,geoZoom='world';
const geoRow=code=>worldIndex.countries.find(x=>x.code===String(code).toUpperCase());
const geoLabel=c=>tr(c.en,c.ar);
const geoLink=(url,text)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(text)+'</a>';
function geoOpen(actions=false){
 const reviewer=actions
  ?tr('GitHub repository maintainers review contributions.','يراجع المشرفون على مستودع GitHub المساهمات.')
  :tr('Mohammed Maalej reviews contributions.','يراجع محمد المعالج المساهمات.');
 return '<section class="geoOpen"><h3>'+tr('An open-source family project','مشروع عائلي مفتوح المصدر')+'</h3><p>'+tr('Anyone can contribute to the tree or archive. Share a public source, propose a correction or help improve the code.','يمكن لأي شخص المساهمة في الشجرة أو الأرشيف بإضافة مصدر علني أو اقتراح تصحيح أو تطوير الشيفرة.')+' '+reviewer+
 '</p><div>'+geoLink(geoRepo,tr('Source code on GitHub','الشيفرة على GitHub'))+geoLink(geoRepo+'/blob/main/CONTRIBUTING.md',tr('How to contribute','دليل المساهمة'))+'</div>'+
 (actions?'<p>'+tr('Public pull requests are for published sources and documented deceased adults. Keep information about living relatives and children private.','طلبات الدمج العلنيّة للمصادر المنشورة والبالغين المتوفّين الموثّقين فقط. حافظ على خصوصية معلومات الأحياء والأطفال.')+'</p><div>'+b('proposal',tr('Propose a historical member','اقتراح شخص متوفّى'),'link')+geoLink(geoRepo+'/tree/main/archive',tr('Contribute an archive source','إضافة مصدر للأرشيف'))+'</div>':'')+
 '<small>'+tr('The MIT license covers the software. Family data, images, scans and cited works retain their own rights.','يشمل ترخيص MIT البرمجيات. تبقى حقوق بيانات العائلة والصور والوثائق والمراجع لأصحابها.')+'</small></section>'
}
function geoStats(){
 const countriesWithLinks=worldIndex.countries.filter(c=>geoPeople(c).linked).length;
 const unplaced=base.notables.filter(n=>!n.profile).length;
 return '<section class="geoStats"><div><h2>'+tr('Maalejs around the world','المعالج في العالم')+'</h2><p>'+tr('The archive covers '+worldIndex.countries.length+' countries. People in the tree have ties to '+countriesWithLinks+' of them. Among the public biographies, '+unplaced+' people have yet to be linked to a branch.','يغطي الأرشيف '+worldIndex.countries.length+' بلدًا ويرتبط أفراد الشجرة بـ'+countriesWithLinks+' منها. ومن بين أصحاب السير المنشورة لم نتبيّن بعد فرع '+unplaced+' شخصًا.')+'</p></div>'+b('view|Places',icon('pin',18)+tr('Explore countries','استكشف البلدان'),'solid')+'</section>'
}
// The shared place cards read the same Arabic summaries as the country map.
const geoTranslations={
 'Sfax':'كان لعبد المجيد المعالج حانوت بنهج الجامع الكبير في صفاقس. تتبّع منه فروع العائلة وأرسل ما جمعه من أسماء إلى أقاربه بتونس العاصمة.',
 'Sakiet Ezzit':'تولّى الشيخ علي مشيخة ساقية الزيت ثمّ خلفه ابنه صالح. وساعد لقاءان بأحد الأحفاد على تتبّع صلة فرع القيروان بهذه البلدة القريبة من صفاقس.',
 'Sakiet Eddaïer':'تبدأ شجرة ساقية الدائر بسعيد وأبنائه. وتدلّ علامتا الاستفهام بجانب سنتَي 1860 و1890 على أنّ العائلة لم تتثبّت من التاريخين.',
 'Kairouan':'قدم محمد بن سعيد بن منصور إلى القيروان مع أمّه فاطمة. تزوّج في صفاقس ثمّ في القيروان، حيث زاره قريبه محمود.',
 'Manouba':'درّس زهير بن أحمد بن عبد اللطيف اللغة الإنجليزية بمنّوبة.',
 'Siliana':'تذكر ملاحظة على شجرة فرع علي أنّ محمد المعالج تولّى خطّة والي سليانة ورئاسة بلدية ساقية الزيت.',
 'Sousse':'ورد اسم سوسة بجانب اسمَي أحمد وابن أخيه الصادق في شجرة العائلة. ولم يحدّد الكتاب تاريخ صلتهما بالمدينة.',
 'M’saken':'تذكر ملاحظة عن بنات أحمد أنّ المكّي بوزمولة، زوج عروسية، أصيل مساكن.',
 'Amiens':'نال عبد اللطيف المعالج من فرع منصور الدكتوراه في الاقتصاد بأميانس. ويذكر الكتاب أنّه كان أستاذًا جامعيًّا ومدير بنك في تونس العاصمة.',
 'Germany':'درس رشيد المعالج الطبّ في ألمانيا ومارسه فيها أربعين سنة ثمّ استقرّ بصفاقس بعد تقاعده. ولم يحدّد الكتاب المدينة الألمانية.',
 'Medina':'يذكر كتاب العائلة أنّ الحاج محمد المعالج انتقل إلى المدينة المنوّرة سنة 1932، فخلفه الشيخ علي في مشيخة ساقية الزيت.',
 'El Hamma':'تروي العائلة أنّ طبيبًا نزل بالحامّة في طريقه من الحجاز إلى صفاقس. ولا يقدّم الكتاب وثيقة تؤكّد هذه الرواية.',
 'Al Mualla':'أثار اسم هذا الحيّ من عدن تساؤلات عن صلته بلقب العائلة. ولم تثبت هذه الصلة.',
 'Cairo':'اجتمع ناشرون من أنحاء العالم العربي في الدورة الثالثة والخمسين لمعرض القاهرة الدولي للكتاب سنة 2022. وعقد اتّحاد الناشرين العرب جمعيّته العمومية في القاهرة يوم 31 جانفي.'
};
for(const place of places)if(!place.translation&&geoTranslations[place.name])place.translation=geoTranslations[place.name];
function geoTown(i){
 const place=places[i];
 return b('geoStory|'+i,icon('pin',15)+esc(tr(place.name,place.ar)),'soft')
}
function geoPeople(c){
 const a=new Map(),records=worldIndex.records.filter(r=>r.country===c.code);
 for(const i of c.members){
  const n=base.notables[i];
  if(n.profile&&(!get(n.profile)||get(n.profile).privateProfile))continue;
  a.set(n.profile||'n'+i,{profile:n.profile,label:tr(n.en,n.ar),sub:tr(n.role,n.roleAr),action:'showFigure|'+i})
 }
 for(const i of c.sites){
  const place=places[i];
  for(const k of place.people){
   if(place.name==='Medina'&&k==='b6')continue; // Ali took office in Sfax after Haj Mohamed left for Medina.
   const p=get(k);if(!p||p.privateProfile||a.has(k))continue;
   a.set(k,{profile:k,label:name(p),sub:[tr(place.name,place.ar),place.page?pageNumber(place.page):place.years?.[0]].filter(Boolean).join(' · '),action:'person|'+k})
  }
 }
 for(const r of records){
  if(r.contextOnly||r.directory!=null)continue;
  if(r.profile&&(a.has(r.profile)||!get(r.profile)||get(r.profile).privateProfile))continue;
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
function geoTotals(v){
 return '<div class="geoTotals">'+[[v.linked,'In the tree','في الشجرة'],[v.unindexed,'Other names','أسماء أخرى'],[v.records.length,'Records','وثائق']].map(([val,en,ar])=>'<div><strong>'+fmt(val)+'</strong><span>'+tr(en,ar)+'</span></div>').join('')+'</div>'
}
function geoSubject(x){
 const line='<span><bdi>'+esc(x.label)+'</bdi><small>'+esc(x.sub)+'</small></span>';
 return x.action?b(x.action,line+icon(x.profile?'branch':'book'), 'geoSubject'):'<a class="geoSubject" target="_blank" rel="noreferrer" href="'+esc(x.url)+'">'+line+icon('book')+'</a>'
}
function geoDetails(code){
 const c=geoRow(code),v=geoPeople(c);
 const records=rows=>rows.length?'<div class="geoRecords">'+rows.map(r=>'<article><span><bdi>'+esc(r.year)+'</bdi></span><div><strong dir="auto">'+esc(r.directory!=null?tr(r.name,base.notables[r.directory].ar):r.name)+'</strong><p>'+esc(tr(r.title,r.titleAr))+'</p>'+geoLink(r.url,r.source)+'</div></article>').join('')+'</div>':'';
 const people=linked=>v.items.filter(x=>!!x.profile===linked).map(geoSubject).join('');
 const sites=c.sites.filter(i=>places[i].people.length),oral=c.sites.filter(i=>!places[i].people.length);
 const other=v.records.filter(r=>!r.profile);
 const otherNames=people(false);
 const connections=sites.length?'<div class="geoTowns">'+sites.map(geoTown).join('')+'</div>':'';
 const register=c.register?'<details class="geoRegister"><summary>'+tr('Surname register · additional context','اللقب في السجلّات · معلومات إضافية')+'</summary>'+
 '<p>'+tr('This sample describes only the group and period shown. It cannot establish a family link or a national total.','تخصّ هذه البيانات الفئة والفترة المذكورتين فقط. ولا تثبت صلة قرابة أو عدد حاملي اللقب في البلد.')+'</p>'+geoMeasurement(c)+'</details>':'';
 ufModal(esc(geoLabel(c)),'<div class="countryFile">'+geoTotals(v)+
 (v.linked?'<h3>'+tr('Family connections','صلات العائلة')+'</h3>'+connections+records(v.records.filter(r=>r.profile))+
 '<details '+(v.linked<=4?'open':'')+'><summary>'+tr('People in the tree','أشخاص في الشجرة')+' · '+v.linked+'</summary>'+people(true)+'</details>':
 '<p>'+tr('We have yet to identify a person in the tree with a documented connection to this country.','لم نحدّد بعد شخصًا في الشجرة له صلة موثّقة بهذا البلد.')+'</p>')+
 (oral.length?'<details><summary>'+tr('Oral tradition · unconfirmed','رواية شفوية غير مؤكّدة')+'</summary><div class="geoTowns">'+oral.map(geoTown).join('')+'</div></details>':'')+
 (other.length||otherNames?'<details '+(!v.linked?'open':'')+'><summary>'+tr('Other names and publications','أسماء ومنشورات أخرى')+'</summary><p>'+
 (c.code==='BE'?tr('These collaborations involve Belgian institutions. We exclude them from the name count because the records establish no personal tie to Belgium.','تتعلّق هذه الأعمال بتعاون مع مؤسّسات بلجيكية. استبعدناها من عدد الأسماء لأنّها لا تثبت صلة شخصيّة ببلجيكا.'):
 tr('A name, publication or event can offer a research lead. These entries have no confirmed link to the tree.','قد يفتح اسم أو منشور أو حدث بابًا للبحث. ولم تتأكّد بعد صلة هذه المداخل بالشجرة.'))+'</p>'+
 records(other)+(otherNames?'<details><summary>'+tr('Browse other names','تصفّح الأسماء الأخرى')+' · '+v.unindexed+'</summary>'+otherNames+'</details>':'')+'</details>':'')+
 register+'<div class="geoFoot">'+b('contribute',icon('add')+tr('Contribute a record','أضف وثيقة'),'solid')+'</div></div>');
 $('#veil .dialog').classList.add('geoFile')
}
function geoTone(c){
 const v=geoPeople(c);
 return v.linked?2:v.n?1:0
}
function geoKey(n){
 return [tr('Context only','سياق فقط'),tr('Other names','أسماء أخرى'),tr('In the tree','في الشجرة')][n]
}
function geoDraw(){
 const region=geoZoom==='near', box=region?'408 55 265 125':'0 0 1000 472', m=worldIndex.map;
 const tip=c=>esc(geoLabel(c)+' · '+geoKey(geoTone(c)));
 const label=(v,op,id)=>'<button type="button" data-go="'+op+'|'+id+'" aria-pressed="'+(geoZoom===id)+'">'+v+'</button>';
 const land=worldIndex.countries.map(c=>m.land[c.code]?'<path class="g'+geoTone(c)+'" data-go="geoMap|'+c.code+'" d="'+m.land[c.code]+'"><title>'+tip(c)+'</title></path>':'').join('');
 const pins=worldIndex.countries.slice().sort((a,b)=>Number(a.code===geoActive)-Number(b.code===geoActive)).map(c=>{
  const active=c.code===geoActive,[x,y]=c.xy;
  if(region&&(x<409||x>669||y<58||y>177))return '';
  return '<g transform="translate('+x+' '+y+') scale('+(region?.36:1)+')" class="geoPin g'+geoTone(c)+(active?' geoCurrent':'')+'" data-go="geoMap|'+c.code+'"><title>'+tip(c)+'</title><circle class="target" r="10"/>'+(active?'<circle class="halo" r="12"/>':'')+'<circle r="'+(active?6:4.2)+'"/></g>'
 }).join('');
 const options=worldIndex.countries.slice().sort((a,b)=>geoLabel(a).localeCompare(geoLabel(b),lang)).map(c=>'<option value="'+c.code+'"'+(c.code===geoActive?' selected':'')+'>'+esc(geoLabel(c))+'</option>').join('');
 $('#geoMap').innerHTML='<div class="geoTools"><select id="geoChoose" aria-label="'+tr('Choose a country on the map','اختر بلدًا على الخريطة')+'">'+options+'</select><div>'+label(tr('World','العالم'),'geoZoom','world')+label(tr('Europe & Sfax','أوروبا وصفاقس'),'geoZoom','near')+'</div></div>'+
 '<svg class="geoGlobe" viewBox="'+box+'" role="img" aria-label="'+tr('Family connections and other mentions by country. Use the country selector to explore.','صلات العائلة ومواضع ذكر اللقب بحسب البلد. اختر بلدًا من القائمة للاستكشاف.')+'" xmlns="http://www.w3.org/2000/svg"><path d="'+m.grid+'" fill="none" stroke="#ddd9cb" stroke-width=".56"/><g class="geoLand" fill-rule="evenodd"><path d="'+m.rest+'"/>'+land+'</g>'+pins+'</svg>'+
 '<div class="geoLegend">'+[2,1,0].map(n=>'<span><i class="g'+n+'"></i>'+geoKey(n)+'</span>').join('')+'</div>';
 $('#geoChoose').onchange=e=>{geoSelect(e.target.value,false);$('#geoChoose').focus({preventScroll:true})}
}
function geoFeature(c,v){
 const site=c.sites.find(i=>places[i].people.some(k=>v.items.some(x=>x.profile===k)));
 if(site!=null){
  const p=places[site];
  return '<div class="geoFeature"><h3>'+esc(tr(p.name,p.ar))+'</h3><p>'+esc(tr(p.text,p.translation||p.text))+'</p>'+
  b('geoStory|'+site,icon('book',15)+tr('Read the story','اقرأ القصّة')+(p.page?' · '+pageNumber(p.page):''),'link')+'</div>'
 }
 const record=v.records.find(x=>x.profile)||v.records[0],subject=v.items[0];
 if(record)return '<div class="geoFeature"><h3>'+geoKey(geoTone(c))+' · '+esc(record.year)+'</h3><p><bdi>'+esc(record.name)+'</bdi> · '+esc(tr(record.title,record.titleAr))+'</p>'+geoLink(record.url,record.source)+'</div>';
 if(subject)return '<div class="geoFeature"><h3>'+geoKey(geoTone(c))+'</h3>'+geoSubject(subject)+'</div>';
 return '<div class="geoFeature"><h3>'+geoKey(0)+'</h3><p>'+tr('A public list includes the spelling Maalej. It gives no family connection or number of people who carry the surname.','وردت كتابة Maalej في قائمة علنية لا تبيّن صلة بالعائلة ولا عدد حاملي اللقب.')+'</p></div>'
}
function geoPreview(){
 const c=geoRow(geoActive),v=geoPeople(c);
 $('#geoPreview').innerHTML='<div class="geoCountryName"><h2>'+esc(geoLabel(c))+'</h2><span lang="'+tr('ar','en')+'">'+esc(tr(c.ar,c.en))+'</span></div>'+geoFeature(c,v)+geoTotals(v)+
 b('geoDetail',icon('pin',16)+tr('Explore '+c.en,'استكشف '+c.ar),'solid')
}
function geoSelect(code,open){
 if(!geoRow(code))return;
 const [x,y]=geoRow(code).xy;
 if(x<409||x>669||y<58||y>177)geoZoom='world';
 geoActive=code;
 if(view!=='Places')change('Places');
 geoRefresh();
 if(open)geoDetails(code)
}
function geoList(){
 const q=norm($('#geoFind').value),registers=$('#geoHigh').checked,linked=$('#geoLinked').checked;
 const rows=worldIndex.countries.map(c=>{
  const v=geoPeople(c);
  return {c,v,name:geoLabel(c),scope:geoScope(c),public:v.n,indexed:v.linked,unindexed:v.unindexed,records:v.records.length}
 });
 return rows.filter(({c,v})=>{
  if(registers&&!c.register||linked&&!v.linked)return false;
  if(!q)return true;
  const terms=[c.en,c.ar,c.code,...v.items.map(x=>x.label),...c.members.flatMap(i=>[base.notables[i].en,base.notables[i].ar]),
   ...c.sites.flatMap(i=>[places[i].name,places[i].ar,...places[i].people.flatMap(k=>{
    const p=get(k);return p&&!p.privateProfile&&v.items.some(x=>x.profile===k)?[p.en,p.ar]:[]
   })]),...v.records.flatMap(x=>[x.name,x.title,x.titleAr])];
  if(registers)terms.push(c.register.source,c.register.en,c.register.ar);
  return norm(terms.join(' ')).includes(q)
 }).sort((a,b)=>{
  const x=a[geoOrder],y=b[geoOrder];
  return (geoDesc?-1:1)*(typeof x==='string'?x.localeCompare(y,lang):x-y)||a.name.localeCompare(b.name,lang)
 })
}
function geoTable(){
 const rows=geoList(),registers=$('#geoHigh').checked;
 const head=(k,en,ar)=>'<th scope="col"'+(geoOrder===k?' aria-sort="'+(geoDesc?'descending':'ascending')+'"':'')+'>'+b('geoSort|'+k,tr(en,ar)+(geoOrder===k?'<span class="sortMark '+(geoDesc?'':'reverse')+'"></span>':''))+'</th>';
 const context=registers?head('scope','Register','السجلّ')+'<th scope="col">'+tr('Surname in register','اللقب في السجلّ')+'</th>':'';
 $('#geoTable').innerHTML='<table><caption>'+tr('Family connections, other names and selected public records by country','صلات العائلة والأسماء الأخرى والوثائق العلنية المختارة حسب البلد')+'</caption><thead><tr>'+
 head('name','Country','البلد')+head('indexed','In the tree','في الشجرة')+head('unindexed','Other names','أسماء أخرى')+head('public','All names','كل الأسماء')+head('records','Records','وثائق')+context+'</tr></thead><tbody>'+
 rows.map(({c,v})=>{
  const towns=c.sites.filter(i=>places[i].people.length).map(i=>tr(places[i].name,places[i].ar)).filter(n=>n!==geoLabel(c));
  const hint=towns.length?towns.slice(0,3).join(' · '):v.items.find(x=>x.profile)?.label;
  return '<tr class="'+(c.code===geoActive?'selected':'')+'"><th scope="row">'+b('geoCountry|'+c.code,'<i class="g'+geoTone(c)+'"></i><span>'+esc(geoLabel(c))+(hint?'<small>'+esc(hint)+'</small>':'')+'</span>')+'</th>'+
   '<td>'+v.linked+'</td><td>'+v.unindexed+'</td><td>'+v.n+'</td><td>'+b('geoCountry|'+c.code,fmt(v.records.length)+icon('book',14),'geoNumber',tr('Explore ','استكشف ')+geoLabel(c))+'</td>'+
   (registers?'<td>'+geoLink(c.register.url,geoScope(c))+'<small dir="ltr">'+esc(c.register.period)+'</small></td><td><bdi>'+geoResult(c)+'</bdi>'+(c.register.kind==='count'?'<small dir="ltr">'+geoRate(c.register)+'</small>':'')+'</td>':'')+'</tr>'
 }).join('')+'</tbody></table>'+(!rows.length?'<p>'+tr('No matching country. Try another name or clear the filter.','لا توجد نتيجة. جرّب اسمًا آخر أو ألغِ التصفية.')+'</p>':'');
 $('#geoMeaning').hidden=!registers;
 $('#geoResults').textContent=tr(rows.length===1?'1 country shown':rows.length+' countries shown','عدد البلدان المعروضة '+rows.length)
}
function geoRefresh(){geoDraw();geoPreview();geoTable()}
function geoDownload(){
 const siteRoot=typeof location!=='undefined'&&/^https?:$/.test(location.protocol)
  ?location.origin+location.pathname:'https://maalejfamily.themaalej.chatgpt.site/';
 const cells=[['ISO','Country','البلد','Public names','Linked to tree','Unindexed public names','Selected records','Register population','نطاق السجلّ','Period','Result','Surname matches','Register entries','Share of register','Publisher','Source URL','Notes','ملاحظات','Country guide']];
 for(const {c,v} of geoList()){
  const r=c.register;
  cells.push([c.code,c.en,c.ar,v.n,v.linked,v.unindexed,v.records.length,r?.en,r?.ar,r?.period,
   r?({count:'Counted',threshold:'Not listed',listed:'Listed without count'})[r.kind]:'Archive only',
   r?.hits,r?.size,r?.kind==='count'?geoRate(r):'',r?.source,r?.url,r?.description,r?.descriptionAr,
   siteRoot+'#places?country='+c.code])
 }
 const data=cells.map(row=>row.map(s=>'"'+String(s??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+data],{type:'text/csv;charset=utf-8'}));a.download='Maalej-countries.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function geoHistory(){
 const highlights=[
  ['Sfax',1885,'Sfax','صفاقس',
   'Historian Abdelwahed Mekni counted forty Maalej households in Sfax from records compiled in 1885 and revised in 1890.',
   'أحصى المؤرّخ عبد الواحد المكني أربعين أسرة من عائلة المعالج بصفاقس اعتمادًا على وثائق أُعدّت سنة 1885 ونُقّحت سنة 1890.'],
  ['Kairouan',1900,'Kairouan','القيروان',
   'Mohamed ben Saïd ben Mansour went to Kairouan with his mother Fatma. A visit to Sfax years later reunited him with his relatives.',
   'قدم محمد بن سعيد بن منصور إلى القيروان مع أمّه فاطمة. وبعد سنوات زار صفاقس والتأم شمله بأقاربه.'],
  ['Medina',1932,'Sakiet Ezzit to Medina','من ساقية الزيت إلى المدينة',
   'The family book says Haj Mohamed left for Medina and his nephew Ali succeeded him as sheikh of Sakiet Ezzit. The route remains unknown.',
   'يذكر كتاب العائلة أنّ الحاج محمد سافر إلى المدينة المنوّرة فخلفه ابن أخته علي في مشيخة ساقية الزيت. ولم نعرف بعد الطريق الذي سلكه.']
 ];
 return '<section class="geoHistory" aria-label="'+tr('Places in the family book','أماكن في كتاب العائلة')+'">'+highlights.map(([town,year,en,ar,text,translation])=>{
  const index=stories.findIndex(s=>s.place===town&&s.year===year);
  if(index<0)return '';
  const s=stories[index];
  const action=town==='Medina'?b('medina',tr('Explore the journey','تتبّع الرحلة'),'link'):b('story|'+index,tr('Read the story','اقرأ القصّة'),'link');
  return '<article><small>'+esc(storyWhen(s))+'</small><h2>'+tr(en,ar)+'</h2><p>'+tr(text,translation)+'</p><div>'+action+pageLink(s.page)+'</div></article>'
 }).join('')+'</section>'
}
function geoView(){
 geoOrder='indexed';geoDesc=true;
 const countries=worldIndex.countries,linked=countries.filter(c=>geoPeople(c).linked).length;
 const checks=countries.filter(c=>c.register).length;
 main.innerHTML='<div class="geoShell" dir="'+direction()+'"><div class="overline">'+oliveSprig()+tr('Places','الأماكن')+oliveSprig()+'</div><h1>'+tr('From Sfax to the world','من صفاقس إلى العالم')+'</h1>'+
 '<p class="geoIntro">'+tr('The family archive connects people in the tree to '+linked+' countries through travel, study and work. Including other mentions of the Maalej name, the map covers '+countries.length+' countries.',
 'يوثّق أرشيف العائلة صلات أشخاص في الشجرة بـ'+linked+' بلدان من خلال السفر والدراسة والعمل. وتشمل الخريطة '+countries.length+' بلدًا عند احتساب المواضع الأخرى التي ورد فيها لقب المعالج.')+'</p>'+
 '<div class="geoHero"><div id="geoMap"></div><section id="geoPreview" aria-live="polite"></section></div>'+
 geoHistory()+
 '<div class="geoHeading"><h2>'+tr('Country index','فهرس البلدان')+'</h2>'+b('geoCSV',icon('download',16)+tr('Download CSV','تنزيل CSV'),'soft')+'</div>'+
 '<p>'+tr('Choose a country to see its people, places and sources. “Other names” have no confirmed link to the tree. A publication or visit alone cannot establish residence.',
 'اختر بلدًا للاطّلاع على الأسماء والأماكن والمصادر المرتبطة به. لم تتأكّد صلة «الأسماء الأخرى» بالشجرة. ولا يكفي صدور منشور أو حدوث زيارة لإثبات الإقامة.')+'</p>'+
 '<div class="geoFilters"><label>'+icon('search')+'<input id="geoFind" type="search" dir="auto" aria-label="'+tr('Find a country, town or name','ابحث عن بلد أو مدينة أو اسم')+'" placeholder="'+tr('Find a country, town or name','ابحث عن بلد أو مدينة أو اسم')+'"></label>'+
 '<label><input type="checkbox" id="geoLinked">'+tr('With family connections','بلدان تربطها صلات بالعائلة')+'</label>'+
 '<label><input type="checkbox" id="geoHigh">'+tr('Surname registers','سجلّات الألقاب')+' ('+checks+')</label><small id="geoResults" role="status"></small></div>'+
 '<p id="geoMeaning" class="geoMeaning" hidden>'+tr('Each register covers a different group and period. “Not listed” can include counts withheld for privacy. The percentages cannot be compared across countries.',
 'يغطّي كلّ سجلّ فئة وفترة محدّدتين. وقد تعني «غير مدرج» حجب أعداد صغيرة حفاظًا على الخصوصية. ولا تصحّ المقارنة بين نسب البلدان.')+'</p>'+
 '<div id="geoTable" tabindex="0" role="region" aria-label="'+tr('Country index','فهرس البلدان')+'"></div>'+
 '<details class="geoMethod"><summary>'+tr('What the numbers mean','كيف نقرأ الأرقام؟')+'</summary><p>'+tr('We count each person once per country when the family book, biographies or other records identify the same person. The same person can appear in several countries. The records column counts selected public documents and publications, including collaborations. A country may have a family account and no separate public record.',
 'نحتسب الشخص مرّة واحدة في كل بلد متى ثبت تطابق هويّته في كتاب العائلة أو السِّيَر أو الوثائق الأخرى. وقد يرد الشخص نفسه في أكثر من بلد. يشمل عمود الوثائق منشورات ووثائق علنية مختارة، بما فيها الأعمال المشتركة. وقد ترد صلة بلد بالعائلة في الكتاب دون وثيقة علنية مستقلّة.')+'</p>'+
 '<p>'+tr('The optional register view shows where Maalej or Maâlej appears in a specified list. We divide matching entries by all entries in that register when both counts are available. These samples cannot tell us how many Maalejs live in each country. The CSV includes the sample definitions and sources for the countries shown.',
 'يعرض خيار السجلّات نتائج البحث عن Maalej وMaâlej في قوائم محدّدة. نقسم عدد القيود المطابقة على مجموع قيود السجلّ عند توفّر العددين. ولا تبيّن هذه العيّنات عدد أفراد عائلة المعالج المقيمين في كلّ بلد. يشمل ملف CSV تعريف العيّنات ومصادرها للبلدان المعروضة.')+'</p>'+
 '<div class="geoSources">'+geoLink(geoRepo+'/blob/main/REGISTERS.md',tr('Register sources and methods','مصادر السجلّات ومنهجيّة البحث'))+geoLink('https://www.naturalearthdata.com/',tr('Map · Natural Earth','الخريطة · Natural Earth'))+'</div></details>'+
 '<div class="geoEnd">'+b('view|History',icon('clock')+tr('Family history','تاريخ العائلة'),'soft')+b('contribute',icon('add')+tr('Share a family story','شارك قصّة عائليّة'),'solid')+'</div></div>';
 $('#geoFind').oninput=geoTable;
 $('#geoLinked').onchange=geoTable;
 $('#geoHigh').onchange=()=>{
  if(!$('#geoHigh').checked&&geoOrder==='scope'){geoOrder='indexed';geoDesc=true}
  geoTable()
 };
 geoRefresh()
}
