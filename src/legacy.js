const direction=()=>lang==='ar'?'rtl':'ltr';
const portraitImage=p=>'<img alt="" class="portrait x'+p.id+'" src="'+images.x[p.id]+'">';
const creditBlock=p=>'<small class="pcredit" dir="auto">'+tr(...base.bios[p.id].credit)+'</small>';
const recentChanges=()=>people.filter(p=>p.changedAt).sort((a,c)=>c.changedAt.localeCompare(a.changedAt));
function moreProfiles(){
 const r=recentChanges();
 return r.length?b('recent',tr('Changes','تغييرات')+' ('+r.length+')','link'):'';
}
function recentProfiles(){
 hideModal();
 panelBase('<h2 dir="auto">'+tr('Family changes','تحديثات العائلة')+'</h2><p>'+tr('Save a fresh copy of the archive after each round of changes.','احفظ نسخة جديدة من الأرشيف بعد كل مجموعة من التعديلات.')+'</p><div class="row">'+b('export|html',icon('download')+tr('Archive','الأرشيف'),'solid')+b('export|ged',icon('download')+'GEDCOM','soft')+'</div>'+recentChanges().map(p=>rowPerson(p,[p.changedAt.slice(0,10),get(p.parent)?name(get(p.parent)):'',p.userSource].filter(Boolean).join(' · '))).join(''))
}
function branchStats(){
 return b('view|Summary','<b>'+Math.max(...people.filter(fatherBranch).map(p=>p.depth))+'</b> '+tr('generations','أجيال')+' <i>·</i> <b>'+fmt(people.filter(fatherBranch).length)+'</b> '+tr('in this branch','في الفرع')+icon('right',13),'link infoBranch')+
 '<span>·</span>'+b('account',icon('book',14)+tr(' Page 32',' ص 32'),'link')
}
function bioStats(bio){
 return '<div class="bioStats">'+bio.facts.map(([v,en,ar])=>'<div><strong dir="ltr">'+v+'</strong><small>'+tr(en,ar)+'</small></div>').join('')+'</div>'
}
function bioStory(p){
 const bio=base.bios[p.id];
 if(bio.useDirectory)return '<section class="life" dir="'+direction()+'"><div class="lifeRole">'+esc(tr(...bio.role))+'</div><p>'+esc(tr(...bio.intro))+'</p></section>';
 let events=bio.events.map(([year,tag,title,text,ar,body])=>'<li><time>'+year+'</time><div><strong>'+tr(title,ar)+'</strong><p>'+tr(text,body)+'</p></div></li>').join('');
 return '<section class="life" dir="'+direction()+'"><div class="lifeRole">'+tr(...bio.role)+'</div><p>'+tr(...bio.intro)+'</p>'+bioStats(bio)+'<p>'+tr(...bio.detail)+'</p>'+sourceLink(bio.source)+'<details class="lifeDates"><summary>'+tr('Education & career','التعليم والمسيرة المهنية')+'</summary><ol>'+events+'</ol></details>'+creditBlock(p)+'</section>'
}
function coverageSummary(){
 const links=base.people.filter(p=>p.parent&&!p.privateProfile&&!get(p.parent)?.privateProfile);
 const claims=(base.proof||[]).filter(c=>c.relation&&links.some(p=>p.id===c.relation[0]&&p.parent===c.relation[1]));
 const n=fmt(links.length), k=fmt(claims.length), established=fmt(claims.filter(c=>c.status==='proved').length);
 return tr('Of '+n+' parent links on visible profiles, '+k+' have written assessments. '+established+' have passed formal review. Unassessed links remain part of the family record.',
 'من بين '+n+' صلة نسب في الملفّات الظاهرة، خضعت '+k+' منها لتقييم مكتوب. وعدد الصلات المعتمدة بعد المراجعة هو '+established+'. تبقى سائر الصلات مسجّلة في الشجرة إلى حين دراستها.')
}
function summary(){
 // Related profiles have a generation but are outside the descent charts.
 const linesTotal=roots.reduce((sum,r)=>sum+r.size,0);
 const related=people.length-linesTotal;
 const portraits=people.filter(p=>p.photo||p.portrait).length;
 const totals=[
  [people.length,tr('Family profiles','ملفات العائلة')],
  [roots.length,tr('Family branches','فروع العائلة')],
  [maxDepth,tr('Generations','الأجيال')],
  [portraits,tr('Profiles with portraits','ملفات بصور شخصية')]
 ];
 const rootLabel=r=>esc(name(r))+' · '+(r.page?pageNumber(r.page):esc(r.id));
 const arrow=icon(tr('right','left'),16);
 const rootRows=roots.map(r=>{
  const profile=b('focus|'+r.id,'<span class="swatch g'+r.group+'"></span><bdi>'+esc(name(r))+'</bdi><strong>'+fmt(r.size)+'</strong>'+arrow,'lineFocus');
  const source=r.page?pageLink(r.page):b('person|'+r.id,icon('info',14)+tr('Profile','الملف'),'link');
  return '<li>'+profile+source+'</li>'
 }).join('');
 const cover=b('page|1','<img alt="'+tr('Open the 2018 book','فتح كتاب 2018')+'" src="'+images.t[1]+'">','summaryCover');
 main.innerHTML='<div class="familySummary" dir="'+direction()+'">'+
  '<div class="overline">'+oliveSprig()+tr('Sfax &nbsp; · &nbsp; Maalej family','صفاقس &nbsp; · &nbsp; عائلة المعالج')+oliveSprig()+'</div>'+
  '<h1>'+tr('The family in numbers','العائلة بالأرقام')+'</h1>'+
  '<div class="byNumbers">'+totals.map(([v,label])=>'<div><strong dir="ltr">'+fmt(v)+'</strong><span>'+label+'</span></div>').join('')+'</div>'+
  '<div class="summaryPanels"><section class="generationPanel">'+
   '<div class="generationHead"><h2>'+tr('Profiles by generation','الملفات حسب الجيل')+'</h2>'+
   '<select id="generationLine" aria-label="'+tr('Filter generations by family branch','عرض الأجيال حسب فرع العائلة')+'"><option value="">'+tr('All profiles','جميع الملفات')+'</option>'+
    roots.map(r=>'<option value="'+esc(r.id)+'">'+rootLabel(r)+'</option>').join('')+'</select></div>'+
   '<div id="generationPlot" aria-live="polite"></div>'+
   '<p>'+tr('Generation 1 starts with the first person shown in each branch. Years of birth can vary across branches.','يبدأ الجيل الأول بأوّل شخص مسجّل في كلّ فرع. وقد تختلف سنوات الميلاد بين أبناء الجيل نفسه من فرع إلى آخر.')+'</p></section>'+
  '<section class="editionStats"><h2>'+tr('The archive','الأرشيف')+'</h2>'+
   '<div class="editionLedger">'+cover+'<dl>'+
   '<dt>'+tr('In the 2018 book','في كتاب 2018')+'</dt><dd>'+fmt(base.printed)+'</dd>'+
   '<dt>'+tr('Profiles added since','ملفات أُضيفت لاحقًا')+'</dt><dd>'+fmt(people.length-base.printed)+'</dd>'+
   '<dt>'+tr('Curated records','وثائق مختارة')+'</dt><dd>'+fmt(base.evidence.length)+'</dd>'+
   '<dt>'+tr('Searchable archive entries','مداخل الأرشيف القابلة للبحث')+'</dt><dd>'+fmt(base.archiveFacts.total)+'</dd>'+
   '<dt>'+tr('Open archive matches','تطابقات قيد المراجعة')+'</dt><dd>'+fmt(base.archiveFacts.review)+'</dd></dl></div>'+
   '<div class="ledgerLinks">'+b('selectDocs|family',icon('book',16)+tr('Family records','وثائق العائلة'),'link')+
   documentArchive.btn('review','Review possible matches','راجع التطابقات المحتملة')+b('bib',icon('download',16)+tr('Sources · CSV','المصادر · CSV'),'link')+'</div></section></div>'+
  geoStats()+
  '<section class="summaryLines"><div class="generationHead"><h2>'+tr('Family branches','فروع العائلة')+'</h2>'+
   b('focus|',icon('branch',16)+tr('Full tree','الشجرة كاملة'),'soft')+'</div>'+
   '<p>'+tr('Choose a name to open its chart or a page to see the original. Each count includes the first person and all recorded descendants.','اختر اسمًا لعرض شجرته أو رقم صفحة لقراءة الأصل. يشمل العدد أوّل شخص مسجّل في الفرع وكلّ ذرّيته المسجّلة.')+'</p>'+
   '<ul>'+rootRows+'</ul>'+
   (related?'<p class="lineNote">'+tr('Profiles in these branches','ملفات هذه الفروع')+' <bdi>'+fmt(linesTotal)+'</bdi> · '+
     tr('Other relatives included in the overall total','ملفات أقارب آخرين ضمن المجموع العام')+' <bdi>'+fmt(related)+'</bdi></p>':'')+'</section>'+
  '<section class="future"><div><h2>'+tr('How much of the tree has been assessed?','ما الذي راجعناه من صلات النسب؟')+'</h2><p>'+
   coverageSummary()+'</p></div><div class="futureActions">'+proofDesk.btn('',tr('Read the assessments','اقرأ المراجعات'))+
   b('contribute',icon('add',15)+tr('Contribute a source','قدّم مصدرًا'),'link')+'</div></section>'+
  '<div class="summaryLinks">'+b('about',icon('info',15)+tr('About this edition','حول هذه النسخة'),'link')+
   b('view|People',icon('book',16)+tr('Notable Maalejs','أعلام المعالج'),'link')+moreProfiles()+'</div></div>';
 const lineSelect=$('#generationLine');
 function drawGenerations(){
  const root=get(lineSelect.value);
  const selected=root?people.filter(p=>p.family[0]===root):people;
  const values=Array(root?root.height:maxDepth).fill(0);
  for(const p of selected)values[p.depth-1]++;
  const peak=Math.max(...values,1);
  $('#generationPlot').innerHTML='<ol aria-label="'+tr('Profile counts','عدد الملفات')+'">'+values.map((v,i)=>
   '<li aria-label="'+tr('Generation ','الجيل ')+(i+1)+' · '+fmt(v)+'"><span class="generationBar'+(v===peak?' peak':'')+'" style="--fill:'+(100*v/peak)+'%"><strong>'+fmt(v)+'</strong></span>'+
   '<span class="generationTick">'+(i+1)+'</span></li>').join('')+'</ol>'+
   '<div class="generationCaption">'+(root?'<bdi>'+esc(name(root))+'</bdi> · ':'')+tr(fmt(selected.length)+' profiles','عدد الملفات · '+fmt(selected.length))+'</div>'
 }
 lineSelect.onchange=drawGenerations;
 drawGenerations()
}

// Keep user-selected portraits separate from editable genealogy fields.
function applyPortrait(id,url){
 if(!base.bios[id]||!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(url))return;
 images.x[id]=url;
 base.bios[id].customPortrait=true;
 colorPhotos.delete('x'+id);
 base.bios[id].credit=['Photograph supplied by the family','صورة مقدّمة من العائلة'];
}
function restorePortraits(){
 for(let id of Object.keys(base.bios))try{
  const url=localStorage.getItem(lskey+'.portrait.'+id);
  if(url)applyPortrait(id,url)
 }catch{}
}
function replacePortrait(id){
 if(!base.bios[id])return;
 closeViewer();modal='portrait';
 const p=get(id);
 dialog('<div dir="'+direction()+'"><div class="row between"><h3>'+tr('Replace portrait','تغيير الصورة')+'</h3>'+round('cancel','close','Close')+'</div><p>'+esc(name(p))+'</p><div class="previewPhoto">'+portraitImage(p)+'</div>'+
 '<label>'+tr('Choose a headshot','اختر صورة شخصية')+'<input id="photoFile" type="file" accept="image/png,image/jpeg,image/webp"></label>'+
 '<p class="muted">'+tr('Choose a JPG, PNG or WebP up to 8 MB. The full photograph stays in the archive, including any metadata in the file. Download a fresh copy to keep the photo.','اختر صورة JPG أو PNG أو WebP حتى 8 ميغابايت. يحتفظ الأرشيف بالصورة الكاملة وبيانات الملف. نزّل نسخة محدثة لحفظ الصورة.')+'</p>'+
 '<div id="photoError" role="alert"></div><button class="solid wide" id="savePhoto" disabled>'+tr('Use this portrait','استخدام هذه الصورة')+'</button></div>');
 const file=$('#photoFile'),preview=$('.previewPhoto img'),save=$('#savePhoto'),error=$('#photoError');
 let candidate='',sequence=0;
 file.onchange=async()=>{
  const n=++sequence;
  const photo=file.files[0];candidate='';save.disabled=true;error.textContent='';
  if(!photo)return;
  try{
   if(photo.size>8*1024*1024||!['image/jpeg','image/png','image/webp'].includes(photo.type))throw Error();
   const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(photo)});
   const test=new Image();test.src=data;await test.decode();
   if(n!==sequence)return;
   candidate=data;preview.src=data;save.disabled=false
  }catch{error.textContent=tr('Choose a valid JPG, PNG or WebP up to 8 MB.','اختر صورة صالحة لا تتجاوز 8 ميغابايت.')}
 };
 save.onclick=()=>{
  if(!candidate)return;
  let stored=true;applyPortrait(id,candidate);
  try{localStorage.setItem(lskey+'.portrait.'+id,candidate)}catch{stored=false}
  hideModal();indexPeople();render();profile(id);
  const reminder=stored?tr('Portrait saved in this browser.','حُفظت الصورة في هذا المتصفح.'):tr('This portrait only lasts for this session. Save the archive before leaving.','هذه الصورة مؤقتة. احفظ الأرشيف قبل المغادرة.');
  $('.panelBody .identity').insertAdjacentHTML('afterend','<div class="reviewHead" dir="'+direction()+'">'+reminder+' '+b('export|html',tr('Save archive','حفظ الأرشيف'),'link')+'</div>')
 }
}
