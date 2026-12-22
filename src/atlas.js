// Public geography and published study samples. No personal locations or outside tiles.
const samples=[
 ['Morocco','المغرب',-6.1,31.5,87,140],
 ['Oran','وهران',-.64,35.7,22,51],
 ['Tunisia','تونس',9.5,34.2,33,91],
 ['Libya','ليبيا',17.7,29,25,76],
 ['Egypt','مصر',29.8,27.5,5,100],
 ['Iberia','إيبيريا',-4.3,39.3,22,1084],
 ['Near East','الشرق الأدنى',36.3,32.7,6,374]
];
const plans=[
 {en:'The Maghreb',ar:'المغرب الكبير',box:[-14,20,42,45],
  title:['A clue from Tunisia','قرينة من تونس'],
  text:['In a study of paternal lines across the Mediterranean, 33 of the 91 men in the Tunisian sample carried E-M183. Just across the sea in Iberia, researchers found 22 among 1,084. Select a place to compare the samples.','في دراسة لسلالات أبوية حول المتوسّط، حمل 33 رجلًا من أصل 91 في العيّنة التونسية السلالة E-M183. وعلى الضفّة الأخرى في إيبيريا كان العدد 22 من أصل 1084. اختر مكانًا لمقارنة العيّنات.'],
  note:['2017 study samples. Markers show approximate regions. Percentages apply only to the people sampled.','دراسة 2017. تبيّن النقاط مناطق تقريبيّة، وتخصّ النسب أفراد العيّنات فقط.']},
 {en:'The expansion',ar:'انتشار السلالة',box:[-16,13,46,45],
  title:['How did the line spread?','كيف انتشرت السلالة؟'],
  text:['Many E-M183 branches split within a short span of time. Researchers considered two explanations. The lineage could have expanded within northwest Africa, or arrived from farther east. They favoured a local origin, while leaving the other possibility open.','تفرّعت سلالات عديدة من E-M183 خلال فترة قصيرة. ودرس الباحثون احتمالين. لعلّ السلالة انتشرت من شمال غرب إفريقيا أو وصلت من جهة الشرق. ورجّحوا المنشأ المحلّي مع إبقاء الاحتمال الآخر مفتوحًا.'],
  note:['Two hypotheses in the 2017 study. Arrows illustrate possible directions of spread.','فرضيّتان في دراسة سنة 2017. تبيّن الأسهم اتّجاهات انتشار محتملة.']},
 {en:'The oral accounts',ar:'الروايات المتداولة',box:[1,8,54,39],
  title:['A healer and a place name','طبيب واسم مكان'],
  text:['One story follows a healer from the Hejaz to El Hamma and then Sfax. Another links the family to Yemen and the migration of the Banu Hilal. Al Mualla, a district of Aden, caught the author’s eye because of its name. He could find no record tying an ancestor to it.','تروي العائلة أنّ طبيبًا قدم من الحجاز ونزل بالحامّة ثمّ انتقلت العائلة إلى صفاقس. وتربط رواية ثانية الأسرة باليمن وهجرة بني هلال. ولفت اسم المعلّة، أحد أحياء عدن، نظر المؤلّف دون أن يجد وثيقة تربط به جدًّا من العائلة.'],
  note:['Dotted line for the healer tradition. The Yemen account gives no specific route.','المسار المنقّط لرواية الطبيب. لم تذكر رواية اليمن مسارًا محدّدًا.']},
 {en:'To Medina',ar:'إلى المدينة',box:[3,16,46,40],
  title:['A journey in the other direction','رحلة في الاتّجاه المعاكس'],
  text:['In 1932, according to the book, Haj Mohamed left Sakiet Ezzit for Medina. His sister’s son Ali took over as sheikh. Another relative, Haj Ibrahim, died in the Hejaz while on pilgrimage. These journeys explain a family connection to Arabia. Neither tells us where Ahmed was born.','بحسب الكتاب هاجر الحاج محمد من ساقية الزيت إلى المدينة المنوّرة سنة 1932 وخلفه ابن أخته علي في المشيخة. وتوفّي قريب آخر، الحاج إبراهيم، في الحجاز أثناء الحجّ. تبيّن الرحلتان صلة العائلة بالجزيرة العربيّة ويظلّ مسقط رأس إحمد مجهولًا.'],
  note:['The book names the two endpoints in 1932. The exact itinerary is unknown.','ذكر الكتاب طرفي رحلة سنة 1932 دون تفاصيل الطريق.']}
];
let terrainTask,atlasResize,atlasChapter=0,sampleIndex=2;
function altitudeGrid(){
 if(!window.DecompressionStream)return Promise.resolve(null);
 if(!terrainTask)terrainTask=(async()=>{
  // 2048 x 1280 cells, Web Mercator, zoom 5, tiles 14..21 / 11..15.
  // Land height in metres is ((value - 1) / 3.75)^2. Zero denotes water.
  const binary=atob($('#elevations').textContent);
  const packed=Uint8Array.from(binary,v=>v.charCodeAt(0));
  const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'));
  const grid=new Uint8Array(await new Response(stream).arrayBuffer());
  return grid.length===2048*1280?grid:null
 })().catch(()=>null);
 return terrainTask
}
function sampleFact(){
 const [en,ar,,,count,total]=samples[sampleIndex];
 const pc=(count*100/total).toFixed(1);
 return '<div class="studyStat"><bdi>'+pc+'%</bdi><div><strong>'+tr(en,ar)+'</strong><p>'+tr(fmt(count)+' of '+fmt(total)+' men sampled',fmt(count)+' من أصل '+fmt(total)+' في العيّنة')+'</p></div></div><div class="studyMeter"><i style="width:'+pc+'%"></i></div>'
}
function atlasFrame(){
 return '<section class="paternalAtlas"><nav class="atlasMenu">'+plans.map((q,i)=>'<button type="button" data-plan="'+i+'"><small>0'+(i+1)+'</small>'+tr(q.en,q.ar)+'</button>').join('')+'</nav>'+
  '<div class="atlasPanels"><figure><div class="mapScene" dir="ltr"><canvas aria-hidden="true"></canvas><div class="placeKeys"></div><div class="windRose" aria-hidden="true"><span>N</span>'+crest()+'</div></div><figcaption></figcaption></figure>'+
  '<div class="atlasWords" aria-live="polite"></div></div></section>'
}
function mapChapter(step){
 atlasChapter=step;
 const q=plans[step];
 for(const el of $$('.atlasMenu button')){
  el.setAttribute('aria-pressed',Number(el.dataset.plan)===step);
  el.onclick=()=>{mapChapter(+el.dataset.plan);if(innerWidth<760)main.scrollTop+=$('.paternalAtlas').getBoundingClientRect().top-128}
 }
 $('.paternalAtlas figcaption').textContent=tr(...q.note);
 $('.atlasWords').innerHTML='<div class="atlasKicker">'+tr('Map ','الخريطة ')+'<bdi dir="ltr">'+fmt(step+1)+' / 4</bdi></div><h2>'+tr(...q.title)+'</h2>'+
  (step===0?'<div id="sampleFact">'+sampleFact()+'</div>':'')+
  '<p>'+tr(...q.text)+'</p><div class="docActions">'+
  (step<2?dnaSource(researchPaper,tr('Solé-Morata et al. · 2017','سولي موراتا وزملاؤه · 2017')):step===2?pageLink(8)+pageLink(10):pageLink(9)+pageLink(12))+'</div>'+
  (step===3?peopleLinks(['b10','a1']):'');
 drawAtlas()
}
function startAtlas(){
 const scene=$('.mapScene');
 mapChapter(atlasChapter);
 atlasResize=new ResizeObserver(()=>{if(scene.isConnected)drawAtlas()});
 atlasResize.observe(scene);
 altitudeGrid().then(grid=>{if(grid&&scene.isConnected){scene.grid=grid;drawAtlas()}})
}
function drawAtlas(){
 const el=$('.mapScene');if(!el||!el.clientWidth)return;
 const cv=el.querySelector('canvas'),ctx=cv.getContext('2d'),grid=el.grid;
 const w=el.clientWidth,h=el.clientHeight,r=2;
 cv.width=w*r;cv.height=h*r;
 const step=atlasChapter,[west,south,east,north]=plans[step].box;
 const scale=Math.min(w/(east-west),h/(my(south)-my(north)));
 const ox=w/2-scale*(west+east)/2,oy=h/2-scale*(my(south)+my(north))/2;
 const xy=(a,b)=>[ox+scale*a,oy+scale*my(b)];
 // Quantised elevation and a north-west light give the atlas its relief.
 const pix=ctx.createImageData(w*r,h*r),out=pix.data,unit=8192/360;
 let seed=19,j=0;
 const light=new Int16Array(256);
 for(let i=0;i<256;i++)light[i]=(i-1)**2/14.0625;
 for(let y=0;y<h*r;y++){
  const gy=Math.floor(((y/r-oy)/scale)*unit+1280);
  for(let x=0;x<w*r;x++){
   const gx=Math.floor(((x/r-ox)/scale)*unit+512),k=gy*2048+gx;
   const elev=grid&&gx>0&&gx<2047&&gy>0&&gy<1279?grid[k]:0;
   const grain=((seed=(1664525*seed+1013904223)>>>0)/4294967296-.5)*10;
   if(elev){
    const slope=(light[grid[k+1]]-light[grid[k-1]])*.078+(light[grid[k+2048]]-light[grid[k-2048]])*.1;
    const v=grain+Math.max(-57,Math.min(24,slope))-elev*.12;
    out[j++]=248+v;out[j++]=240+v*.99;out[j++]=220+v*.97
   }else{
    const v=grain-10*(y/(h*r));
    out[j++]=193+v;out[j++]=214+v;out[j++]=211+v
   }
   out[j++]=255
  }
 }
 ctx.putImageData(pix,0,0);ctx.scale(r,r);
 if(!mapData)mapData=JSON.parse($('#coast').textContent);
 ctx.lineWidth=.58;ctx.strokeStyle='rgba(92,78,46,.27)';ctx.fillStyle='#f6eddb';
 for(const [box,pts] of mapData){
  if(ox+box[2]*scale<0||ox+box[0]*scale>w||oy+my(box[1])*scale<0||oy+my(box[3])*scale>h)continue;
  ctx.beginPath();
  for(let i=0;i<pts.length;i+=2)ctx.lineTo(...xy(pts[i]/1000,pts[i+1]/1000));
  ctx.closePath();if(!grid)ctx.fill();ctx.stroke()
 }
 ctx.strokeStyle='rgba(89,88,63,.12)';ctx.lineWidth=.5;ctx.beginPath();
 for(let i=-30;i<=70;i+=5){
  ctx.moveTo(...xy(i,0));ctx.lineTo(...xy(i,62));
  ctx.moveTo(...xy(-40,i));ctx.lineTo(...xy(70,i))
 }
 ctx.stroke();
 function route(a,b,bend,ink,dash,arrow=true){
  const [x1,y1]=xy(...a),[x2,y2]=xy(...b),cx=(x1+x2)/2,cy=(y1+y2)/2+bend*h;
  const theta=Math.atan2(y2-cy,x2-cx);
  ctx.save();ctx.lineWidth=w<460?1.8:2.3;ctx.lineCap='round';ctx.strokeStyle=ink;ctx.fillStyle=ink;
  ctx.beginPath();ctx.setLineDash(dash);ctx.moveTo(x1,y1);ctx.quadraticCurveTo(cx,cy,x2,y2);ctx.stroke();
  if(arrow){
   ctx.translate(x2,y2);ctx.rotate(theta);ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(-16,-5);ctx.lineTo(-14,0);ctx.lineTo(-16,5);ctx.fill()
  }
  ctx.restore()
 }
 const labels=el.querySelector('.placeKeys');labels.innerHTML='';
 function pin(lon,lat,en,ar,side='bottom',idx=-1,style=''){
  const [x,y]=xy(lon,lat),active=idx===sampleIndex,node=document.createElement(idx<0?'span':'button');
  node.className='geoName '+side+' '+style;
  node.style.left=x+'px';node.style.top=y+'px';
  node.innerHTML='<i></i><span dir="'+direction()+'">'+esc(tr(en,ar))+'</span>';
  if(idx>=0){
   node.type='button';node.setAttribute('aria-pressed',active);node.dataset.sample=idx;
   node.onclick=()=>{
    sampleIndex=idx;$('#sampleFact').innerHTML=sampleFact();
    for(let key of labels.querySelectorAll('button'))key.setAttribute('aria-pressed',+key.dataset.sample===idx)
   }
  }
  labels.append(node);
  const tag=node.lastElementChild;
  const half=tag.offsetWidth/2;
  let dx=Math.min(w-half-10,Math.max(half+10,x))-x;
  if(idx===5&&w<480)dx-=11;
  if(idx===1&&w<480)dx+=9;
  tag.style.transform='translateX('+Math.round(dx)+'px)'
 }
 function title(lon,lat,en,ar,ocean=false){pin(lon,lat,en,ar,'legend',-1,ocean?'water':'')}
 if(step===0){
  samples.forEach(([en,ar,x,y],i)=>pin(x,y,en,ar,i===1||i===5||i===6?'top':i===2?'top':'bottom',i));
  if(w>500)title(20,36.7,'Mediterranean Sea','البحر المتوسّط',true);
  title(7,23.5,'Sahara','الصحراء الكبرى')
 }else if(step===1){
  route([-5,31],[14,32],-.26,'#155652',[7,6]);
  route([37,32],[3,30],.23,'#904725',[3,6]);
  title(0,38.8,'Maghreb','المغرب الكبير');title(35,36.7,'Near East','الشرق الأدنى');
  title(11,22.5,'Sahara','الصحراء الكبرى');
  labels.insertAdjacentHTML('beforeend','<div dir="'+direction()+'" class="mapKey"><span>'+tr('Local spread','انتشار محلّي')+'</span><span>'+tr('From the east','من الشرق')+'</span></div>')
 }else if(step===2){
  route([39.61,24.47],[9.796,33.89],.12,'#934728',[2,6]);
  pin(39.61,24.47,'Hejaz','الحجاز','top');
  pin(9.796,33.89,'El Hamma','الحامّة','bottom');
  pin(10.76,34.74,'Sfax','صفاقس','top');
  title(44.1,16.6,'Yemen','اليمن');
  pin(45,12.79,'Aden','عدن','bottom');
  title(17.2,20.5,'Sahara','الصحراء الكبرى')
 }else{
  route([10.77,34.8],[39.61,24.47],-.16,'#11524f',[]);
  pin(10.77,34.8,'Sakiet Ezzit','ساقية الزيت','top');
  pin(39.61,24.47,'Medina','المدينة المنوّرة','bottom');
  title(22,23,'Sahara','الصحراء الكبرى');
  if(w>500)title(25.4,36.7,'Mediterranean Sea','البحر المتوسّط',true);
  title(24.2,29.5,'1932','1932')
 }
}
