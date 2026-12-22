// Each photographic plate holds separate restorations, in reading order.
// The references in the gallery and family tree always lead to the original scan.
const colorPlates=[["a4","b4","a108","b5"],["d14","d15","d17","a110"],["q38"],["q52"],["a8","a102","a104","b6"],["b8","c10","c11","c12"],["c13","d20","d21","e62a"],["e62h","e62t","d16","d18"],["a105","a106","a107","b9"],["a5","a6","a7","a111"],["b7","c14","c16","c17"],["d19","c15"],["b329","b335"]];
const monoVersions={xa4:'restoredA4',xb4:'restoredB4'};
const colorPhotos=new Map();
colorPlates.forEach((ids,plate)=>{
 const key='colour'+plate;
 if(!images.x[key])return;
 ids.forEach((id,pos)=>{
  if(base.bios[id]?.customPortrait)return;
  const scene=id.startsWith('q');
  const rows=ids.length===4?2:1,cols=scene?1:2;
  colorPhotos.set(scene?id:'x'+id,{key,row:Math.floor(pos/cols),col:pos%cols,cols,rows,ratio:scene?1.5:rows===1 ? .75 : .8,scene})
 })
});
let colorScene='q38',albumPrint='color',displayPrint='scan';
function colorTile(a,lazy=false){
 const info=colorPhotos.get(a.key);
 if(!info)return '';
 const {key,rows,cols,row,col}=info;
 const label=esc(artTitle(a)+' · '+tr('AI color restoration','ترميم ملوّن بالذكاء الاصطناعي'));
 return '<i class="colorTile" style="--origin:'+((col+.5)*100/cols)+'% '+((row+.5)*100/rows)+'%"><img '+(lazy?'loading="lazy" ':'')+'decoding="async" alt="'+label+'" src="'+images.x[key]+'" style="width:'+cols*100+'%;height:'+rows*100+'%;left:'+(-100*col)+'%;top:'+(-100*row)+'%"></i>'
}
function printChoices(options,value,action,label){
 return '<div class="printOptions" role="group" aria-label="'+label+'">'+options.map(([key,en,ar])=>
  '<button type="button" data-go="'+action+'|'+key+'" aria-pressed="'+(key===value)+'">'+tr(en,ar)+'</button>').join('')+'</div>'
}
const printNames={scan:['Original','الأصل'],color:['AI color','تلوين آلي'],compare:['Compare','مقارنة'],mono:['AI B&W','ترميم أحادي']};
function photoFormatLabel(key){
 return key==='scan'?tr('Original scan','صورة المسح الأصلية'):key==='color'?tr('AI color restoration','ترميم ملوّن بالذكاء الاصطناعي'):key==='mono'?tr('AI restoration in black and white','ترميم بالأبيض والأسود بالذكاء الاصطناعي'):tr('Original and AI color restoration','الأصل والترميم الملوّن بالذكاء الاصطناعي')
}
function scenePanel(){
 const index=artifacts.find(a=>a.key===colorScene);
 const wall=colorScene==='q38';
 const text=wall?tr('The palms along the walls of Sfax','النخيل على امتداد أسوار صفاقس'):tr('The olive harvest','جني الزيتون');
 const caption=wall?tr('The family book credits a 1956 edition of Dans la lumière des cités tunisiennes.','ينسب كتاب العائلة الصورة إلى طبعة عام 1956 من كتاب «Dans la lumière des cités tunisiennes».'):tr('An olive picker reaches into the branches in the photograph on page 52.','يلتقط المصوّر في الصفحة 52 لحظة امتداد يد القطّاف بين أغصان الزيتون.');
 const guide=tr('Drag to compare the scan and the color restoration','اسحب للمقارنة بين الأصل والنسخة الملوّنة');
 return '<div class="photoWipe" dir="ltr" style="--line:41%"><img alt="'+esc(text)+'" src="'+index.image+'">'+colorTile(index)+
 '<div class="wipeHandle" aria-hidden="true"><i></i></div><span class="wipeOriginal">'+tr('Original','الأصل')+'</span><span class="wipeColor">'+tr('AI color','تلوين آلي')+'</span>'+
 '<input type="range" id="photoSwipe" min="0" max="100" value="41" aria-label="'+guide+'"></div>'+
 '<figcaption><div><strong>'+text+'</strong><span>'+caption+' '+pageLink(index.page)+'</span></div>'+
 b('media|'+index.key,icon('expand',17)+tr('Enlarge','تكبير'),'soft')+'</figcaption>'
}
function bindWipe(){
 const input=$('#photoSwipe'),wipe=$('.photoWipe');
 if(!input||!wipe)return;
 input.oninput=()=>{
  const value=clamp(+input.value,0,100);
  wipe.style.setProperty('--line',value+'%');
  input.setAttribute('aria-valuetext',tr(value+'% original, '+(100-value)+'% in color',value+'٪ من الأصل و'+(100-value)+'٪ بالألوان'));
  $('.wipeOriginal').hidden=value<21;
  $('.wipeColor').hidden=value>79
 };
 input.value='41';input.oninput()
}
function printSelection(action,selection){
 $$('.printOptions button[data-go^="'+action+'|"]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.go===action+'|'+selection)))
}
function switchScene(key){
 if(!['q38','q52'].includes(key))return;
 colorScene=key;printSelection('scene',key);
 $('.scenePrint').innerHTML=scenePanel();bindWipe()
}
function restoredPhotos(items){
 const title=tr('Sfax in color','صفاقس بالألوان');
 const gallery=filter==='Gallery',prints=gallery?items.filter(a=>a.group==='Portraits'):items;
 const tabs=printChoices([['q38','City walls','أسوار المدينة'],['q52','Olive harvest','جني الزيتون']],colorScene,'scene',tr('Scene','المشهد'));
 const intro='<section class="albumOpening"><div class="albumLead"><div class="albumKicker">'+tr('The family album','ألبوم العائلة')+'</div><h1>'+title+'</h1>'+
 '<p>'+tr('Drag the line across the walls of Sfax or the branches of an olive tree to see each photograph in color.','اسحب الخطّ على أسوار صفاقس أو بين أغصان الزيتون لترى كلّ صورة بالألوان.')+'</p>'+tabs+
 '<p class="albumNote">'+tr('AI helped restore faded prints and add color to monochrome photographs. Colors and fine details are estimates. For the recent portraits we adjusted the color balance. Use the original scans to check details.','استعنّا بالذكاء الاصطناعي لترميم الصور الباهتة وتلوين الصور بالأبيض والأسود. الألوان والتفاصيل الدقيقة تقديريّة، وعدّلنا توازن الألوان في الصور الحديثة. تبقى الصور الأصليّة مرجعنا التاريخي.')+'</p></div>'+
 '<figure class="scenePrint">'+scenePanel()+'</figure></section>';
 const toggle=printChoices(['scan','color'].map(key=>[key,...printNames[key]]),albumPrint,'album',tr('Photo previews','عرض الصور'));
 const bar='<div class="printBar"><div><h2>'+(gallery?tr('Faces of the family','وجوه من العائلة'):tr('All restorations','كلّ الصور المرمّمة'))+' <bdi>'+fmt(prints.length)+'</bdi></h2><p>'+tr('Open a photograph to compare the two versions.','افتح صورة للمقارنة بين النسختين.')+'</p></div>'+toggle+'</div>';
 return (gallery?intro:'')+bar+'<div class="printGrid '+(filter==='Index'?'printIndex':'')+'" data-print="'+albumPrint+'">'+prints.map(a=>{
  const cap=esc(artTitle(a)),sub=a.modern?tr(...a.credit):pageNumber(a.page);
  return b('media|'+a.key,'<i class="printMount" style="aspect-ratio:'+colorPhotos.get(a.key).ratio+'"><img loading="lazy" src="'+a.thumb+'" alt="">'+colorTile(a,true)+'</i><span>'+cap+'<small>'+sub+'</small></span>','printItem',cap+' · '+sub+' · '+tr('Compare','مقارنة'))
 }).join('')+'</div>'
}
function switchAlbum(key){
 if(!['scan','color'].includes(key))return;
 albumPrint=key;printSelection('album',key);$('.printGrid').dataset.print=key
}
function restorationControls(a){
 if(!colorPhotos.has(a.key))return '';
 const keys=['scan','compare','color'];
 if(monoVersions[a.key])keys.push('mono');
 return '<div class="restoreBanner" dir="'+direction()+'">'+printChoices(keys.map(key=>[key,...printNames[key]]),displayPrint,'restore',tr('Photo versions','نسخ الصورة'))+'</div>'
}
function printLabel(a){
 const fmt=a.modern&&displayPrint==='scan'?tr('Original','الأصل'):photoFormatLabel(displayPrint);
 return fmt+' · '+(a.modern?tr(...a.credit):pageNumber(a.page))
}
function printFrame(a){
 const info=colorPhotos.get(a.key);
 const orig='<img src="'+a.image+'" alt="'+esc(artTitle(a))+'">';
 if(!info||displayPrint==='scan')return orig;
 if(displayPrint==='mono')return '<img src="'+images.x[monoVersions[a.key]]+'" alt="'+esc(artTitle(a)+' · '+photoFormatLabel('mono'))+'">';
 const both=displayPrint==='compare';
 const ratio=info.ratio*(both?(info.scene ? .5 : 2):1);
 const label=k=>'<small dir="'+direction()+'">'+tr(...printNames[k])+'</small>';
 return '<div class="photoMat'+(both?' paired':'')+(info.scene?' stacked':'')+'" data-aspect="'+ratio+'" dir="'+direction()+'">'+
 (both?'<div class="matOriginal">'+orig+label('scan')+'</div>':'')+'<div>'+colorTile(a)+(both?label('color'):'')+'</div></div>'
}
function selectPrint(kind){
 const a=sequence[artIndex];
 if(!a||!colorPhotos.has(a.key)||!Object.hasOwn(printNames,kind)||kind==='mono'&&!monoVersions[a.key])return;
 displayPrint=kind;printSelection('restore',kind);
 const sheet=$('#sheet');
 sheet.innerHTML=printFrame(a);
 $('.vcaption small').textContent=printLabel(a);
 loadArtImage()
}
function loadArtImage(){
 const img=$('#sheet img');
 if(!img)return;
 img.onload=()=>{if(img===$('#sheet img'))fitImage()};
 if(img.complete||$('#sheet .photoMat'))fitImage()
}
