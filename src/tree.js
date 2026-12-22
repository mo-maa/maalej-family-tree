let canvas,ctx,cam={k:1,x:0,y:0},geo=[],hov='',hot='',radius=0,hub=0,press=null,raf=0,layoutDepth=0,activeTouches=new Map(),pinchDist=0,dragged=false;
const PI=Math.PI, tau=PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),rad=d=>d*PI/180;
const colors=[[187,163,130],[119,173,143],[117,159,190],[202,136,124]],paper=[255,255,255];
const mix=(c,t)=>'rgb('+c.map((n,i)=>Math.round(n*(1-t)+paper[i]*t)).join(',')+')';
const head=new Image();head.onload=()=>schedule();head.src=images.x.q1;
function schedule(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(isGraph()&&canvas?.isConnected)draw()})}
function startGraph(){
 main.innerHTML='<canvas aria-label="'+(tr('Family chart. Search for a name or open the index.','شجرة العائلة. ابحث عن اسم أو افتح الفهرس.'))+'"></canvas>';
 if(view==='Tree')main.insertAdjacentHTML('beforeend','<div class="pocket" hidden><div class="pocketTitle"><div dir="rtl" lang="ar">شجرة آل المعالج</div><small>'+fmt(people.length)+tr(' profiles',' ملفًّا')+' &nbsp; · &nbsp; '+roots.length+tr(' family branches',' فرعًا')+'</small></div>'+b('branches',crest()+'<span>'+tr('Browse branches','تصفّح الفروع')+'</span>'+icon('right',15),'pocketAuthor')+'</div>');
 if(chart==='Fan chart')main.insertAdjacentHTML('beforeend',b('page|16','<img alt="" src="'+images.t[16]+'"><span>'+tr('Original drawing','الرسم الأصلي')+'<small>'+tr('Page 16','الصفحة 16')+'</small></span>','originalFan'));
 canvas=$('canvas');ctx=canvas.getContext('2d');cam.k=1;fit();setPercent();activeTouches.clear();press=null;pinchDist=0;
 canvas.onwheel=e=>{e.preventDefault();zoomAt(Math.exp(clamp(-e.deltaY*(e.ctrlKey?.009:.002),-.45,.45)),e.clientX,e.clientY);tip.hidden=true};
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);activeTouches.set(e.pointerId,[e.clientX,e.clientY]);dragged=activeTouches.size>1;tip.hidden=true;
  press=[e.clientX,e.clientY,cam.x,cam.y];canvas.style.cursor='grabbing';if(dragged)pinchDist=touchPair().d;
 };
 canvas.onpointermove=e=>{
  const x=e.clientX,y=e.clientY;
  if(press&&activeTouches.has(e.pointerId)){
   let old=activeTouches.size>1?touchPair():null;activeTouches.set(e.pointerId,[x,y]);
   if(old){let cur=touchPair();cam.x+=cur.x-old.x;cam.y+=cur.y-old.y;zoomAt(cur.d/Math.max(1,pinchDist),cur.x,cur.y);pinchDist=cur.d;dragged=true;return}
   if(Math.hypot(x-press[0],y-press[1])>4)dragged=true;
   if(dragged){cam.x=press[2]+x-press[0];cam.y=press[3]+y-press[1];hov='';schedule()}return
  }
  if(e.pointerType==='mouse')hover(x,y);
 };
 canvas.onpointerleave=()=>{tip.hidden=true;hov='';schedule()};
 canvas.onpointercancel=()=>{press=null;activeTouches.clear();canvas.style.cursor='grab'};
 canvas.onpointerup=e=>{
  activeTouches.delete(e.pointerId);
  if(!dragged&&press&&menu.hidden){let target=pick(e.clientX,e.clientY);tip.hidden=true;
   if(target){if(target==='hub'){if(focusID)profile(focusID);else setTimeout(()=>popup('family',$('.brand')),30)}else profile(target)}
   else if(!panel.hidden)closePanel()
  }
  if(activeTouches.size){let xy=[...activeTouches.values()][0];press=[...xy,cam.x,cam.y]}
  else{press=null;canvas.style.cursor='grab'}
 };
}
function touchPair(){let [a,c]=[...activeTouches.values()];return {x:(a[0]+c[0])/2,y:(a[1]+c[1])/2,d:Math.hypot(a[0]-c[0],a[1]-c[1])}}
function hover(x,y){
 let id=pick(x,y),t='';
 if(view==='Tree'&&id&&id!=='hub'){
  const p=get(id),parent=get(p.parent);
  tip.dir=direction();
  t='<strong>'+esc(name(p))+'</strong> <bdi>'+esc(other(p))+'</bdi><br><em>'+
   (parent?tr('Child of ','الأب أو الأم · ')+esc(name(parent))+' · ':'')+
   (p.page?tr('p. ','ص ')+p.page:tr('Added','إضافة'))+'</em>';
 }
 if(hov!==id){hov=id;schedule()}canvas.style.cursor=id?'pointer':'grab';tip.hidden=!t;
 if(t){tip.innerHTML=t;tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-10,x+16))+'px';tip.style.top=(y+tip.offsetHeight+25>innerHeight?y-tip.offsetHeight-10:y+14)+'px'}
}
function pick(x,y){
 const dx=(x-cam.x)/cam.k,dy=(y-cam.y)/cam.k,r=Math.hypot(dx,dy),a=chart==='Fan chart'?paintPick(Math.atan2(dx,-dy),r):Math.atan2(dx,-dy);
 if(r<hub||chart==='Fan chart'&&dy>=0&&dy<1.6*hub&&Math.abs(dx)<.7*hub)return 'hub';
 return geo.find(g=>g.lo<=a&&a<g.hi&&r>=g.inner&&r<g.outer)?.p.id||''
}
function fit(){
 let w=main.clientWidth,h=main.clientHeight,d=Math.min(3,window.devicePixelRatio||1);
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);cam.k=1;hov='';hot='';
 let mobile=w<760,top=mobile?108:74,bot=mobile?130:93;
 let full=chart==='Wheel',available=h-top-bot;
 if(full){
  radius=Math.max(78,Math.min(w*.464,available/2));cam.y=top+available/2;
 }else{
  const headroom=mobile?120:100,footroom=mobile?136:96;
  radius=Math.max(60,Math.min(w*.478,(h-headroom-footroom)/1.29));
  cam.y=(h+headroom-footroom)*.5+radius*.355;
 }
 cam.x=w/2;layoutTree();
 draw();setPercent()
}
function layoutTree(){
 geo=[];let full=chart==='Wheel',root=get(focusID),top=root?root.kids:roots;
 layoutDepth=Math.min(depth,root?root.height-1:maxDepth);
 let count=layoutDepth||1;hub=radius*(full?.164:.157);if(!top.length)hub=radius*.55;
 let widths=Array.from({length:count},(_,i)=>1+(count-i-1)*.057);
 let sum=widths.reduce((x,y)=>x+y,0),sizes=[hub];for(let span of widths)sizes.push(sizes.at(-1)+(radius-hub)*span/sum);
 let ang=full?PI:rad(103);
 ribs=[];paintRings=sizes;paintedArea=new Path2D();
 function fill(items,lo,hi,l,offset){
  if(l>layoutDepth||!items.length)return;
  const vals=items.map(c=>!root&&l===1?[.423,.225,.160,.192*Math.pow(c.size,.73)/roots.filter(t=>t.group===3).reduce((a,t)=>a+Math.pow(t.size,.73),0)][c.group]:Math.pow(c.size,.83));
  const total=vals.reduce((a,v)=>a+v,0);
  const broad=items.map((p,i)=>i>0&&!full&&(
   l===1&&(root?items.length<7:p.group!==items[i-1].group)||
   (!root&&l<=3&&items.length<=6&&Math.min(vals[i],vals[i-1])/total*(hi-lo)>.16)));
  const gap=Math.min(l===1?.052:.024,(hi-lo)*.10/Math.max(1,broad.filter(Boolean).length));
  const arc=hi-lo-broad.filter(Boolean).length*gap;
  let cur=lo;
  items.forEach((p,i)=>{
   if(broad[i]){ribs.push({a:cur,b:cur+gap,level:l});cur+=gap}
   const a=cur,b=cur+arc*vals[i]/total,rawMid=(a+b)/2;cur=b;
   const shade=offset+((i%3)-1)*(l<4?.033:.018),tone=clamp(.27+.55*(l-1)/Math.max(count-1,4)+shade,.15,.83);
   const inner=sizes[l-1],outer=sizes[l],path=paintCell(a,b,inner,outer),mid=paintAngle(rawMid,(inner+outer)/2);
   if(!full)paintedArea.addPath(path);
   geo.push({p,lo:a,hi:b,mid,inner,outer,path,tone,l,angular:b-a,x:Math.sin(mid)*(inner+outer)/2,y:-Math.cos(mid)*(inner+outer)/2});
   fill(p.kids,a,b,l+1,shade*.75);
  })
 }
 fill(top,-ang,ang,1,0);
 if(!full){const gaps=ribs;ribs=[];for(const gap of gaps)paintRib(gap.a,gap.b,sizes,gap.level)}
}
function zoomAt(f,x,y){
 let k=clamp(cam.k*f,.35,100),r=k/cam.k;
 cam.x=x+(cam.x-x)*r;cam.y=y+(cam.y-y)*r;cam.k=k;setPercent();schedule()
}
function draw(){
 let w=main.clientWidth,h=main.clientHeight,k=cam.k;
 ctx.clearRect(0,0,w,h);
 let intro=$('.pocket');
 if(intro)intro.hidden=!!(k!==1||Math.abs(cam.x-w/2)>2||Math.abs(cam.y-(h/2-8+radius*.355))>3||focusID||chart!=='Fan chart'||depth<maxDepth);
 let show=hov||selection||hot,line=get(show)?.family||[];
 ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(k,k);
 const painted=chart==='Fan chart',ref=$('.originalFan');
 if(ref)ref.hidden=k!==1||Math.abs(cam.x-w/2)>2||!!focusID||Math.abs(cam.y-((w<760?h/2-8:h/2+2)+radius*.355))>3;
 if(painted){paintOliveLeaves(k);trunk()}
 let visible=[];
 for(let g of geo){
  let {p,path,angular,inner,outer,x,y}=g,span=(outer-inner+outer*angular)*k;
  if(x*k+cam.x<-span||x*k+cam.x>w+span||y*k+cam.y<-span||y*k+cam.y>h+span)continue;
  let aw=angular*(inner+outer)/2*k,active=p.id===show;
  ctx.fillStyle=active?'#754731':painted?wash(g,line.includes(p)):mix(colors[p.group],line.includes(p)?Math.max(.02,g.tone-.23):g.tone);
  ctx.fill(path);
  let li=Math.min(aw*.22,1.4,k*.76);
  if(li>.13){ctx.strokeStyle=painted?(lateralInk(g,aw,k)):'rgba(255,255,255,.85)';ctx.lineWidth=li/k;ctx.stroke(path)}
  if(aw>6)visible.push(g)
 }
 if(painted)finishFan(k);
 ctx.restore();
 ctx.textAlign='center';ctx.textBaseline='middle';
 for(let g of visible){
  let {p,mid,inner,outer,x,y,angular,l}=g;
  let a=mid-PI/2,radial=(outer-inner)*k,around=inner*angular*k;
  let label=firstName(p),arabic=lang==='ar'&&p.ar,fs=clamp(12+(4-l)*1.5+Math.min(5,(k-1)*3),10,21),font=(arabic?' Naskh':' Gara');
  let active=show===p.id;ctx.font='500 20px'+font;
  let tw=ctx.measureText(label).width/20;
  if(around<tw*8+5&&radial<tw*8+5&&!arabic){label=short(p);tw=ctx.measureText(label).width/20}
  const inRad=Math.min((radial-6)/tw,(around-1)*.77),inTan=Math.min((around-6)/tw,(radial-2)*.77,0.55*(inner+outer)*k/Math.max(1,tw));
  let tan=inTan>inRad&&inRad<fs||angular>.6&&inTan>=fs*.8;
  let size=Math.min(fs,tan?inTan:inRad);
  if(size<(l<4?7.8:8.5))continue;
  ctx.save();ctx.translate(cam.x+x*k,cam.y+y*k);let angle=tan?mid:a;
  if(Math.cos(angle)<0)angle+=PI;ctx.rotate(angle);
  ctx.fillStyle=active?'#fff':l<4?'#222121':'#34322e';
  ctx.font='500 '+size+'px'+font;ctx.fillText(label,0,size*.055);ctx.restore()
 }
 if(!treeSeal(k))drawHub(k);
}
function drawHub(k){
 const p=get(focusID),r=hub*k;
 if(cam.x+r<0||cam.y+r<0||cam.x-r>innerWidth||cam.y-r>innerHeight)return;
 const sz=Math.min(Math.max(r*.75,30),96),x=cam.x,y=cam.y;
 ctx.save();ctx.translate(x,y);ctx.textAlign='center';ctx.textBaseline='middle';
 let yy=chart==='Wheel'?-sz*.28:0;
 if((p?.photo||p?.portrait)&&!p.pic){p.pic=new Image();p.pic.onload=schedule;p.pic.src=images.x[p.id]}
 const src=(p?.photo||p?.portrait)?p.pic:!p?head:null;
 ctx.save();ctx.beginPath();ctx.arc(0,yy,sz*.5,0,tau);ctx.clip();
 ctx.fillStyle=p?mix(colors[p.group],.63):'#f0eee9';ctx.fillRect(-sz,yy-sz,sz*2,sz*2);
 if(src?.naturalWidth){let l=Math.min(src.naturalWidth,src.naturalHeight);ctx.drawImage(src,(src.naturalWidth-l)/2,(src.naturalHeight-l)*(p?.id==='b329'?.12:.34),l,l,-sz/2,yy-sz/2,sz,sz)}
 else if(p){ctx.fillStyle='#222121';ctx.font='500 '+sz*.5+'px Gara,Naskh';ctx.fillText(firstName(p)[0]||'',0,yy)}
 ctx.restore();let ty=yy+sz*.5,full=chart==='Wheel',ft=clamp(sz*.45,15,32);
 let text=p?name(p):lang==='ar'?'آل المعالج':'Maalej';
 ctx.fillStyle='#1c1b18';ctx.font='500 '+ft+'px Gara,Naskh';ctx.fillText(text,0,ty+ft*.77,Math.max(63,r*(full?1.44:2.85)));
 if(!full||r>72){ctx.font='500 '+clamp(ft*.43,10,14)+'px DM,Naskh';ctx.fillStyle='#625f58';ctx.fillText(p?tr(fmt(p.size-1)+' descendant'+(p.size===2?'':'s'),'الذرّية · '+fmt(p.size-1)):tr('Sfax, Tunisia','صفاقس، تونس'),0,ty+ft*1.66)}
 ctx.restore()
}
function locate(id){
 if(chart==='Hierarchy'){hierarchy.locate(id);return}
 let p=get(id);if(!p)return;
 if(chart==='Index')chart='Fan chart';
 if(!p.family.some(c=>c.id===focusID))focusID='';
 depth=99;change('Tree');let g=geo.find(t=>t.p.id===id);
 if(g){cam.k=clamp(33/((g.inner+g.outer)*.5*g.angular),1.8,55);cam.x=main.clientWidth/2-g.x*cam.k;cam.y=main.clientHeight/2-g.y*cam.k;hot=id;draw();setPercent();toast(p.en+' · '+(p.ar||''))}
}
const my=lat=>-180/PI*Math.asinh(Math.tan(rad(clamp(lat,-84,84))));
