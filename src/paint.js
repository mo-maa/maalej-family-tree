// The hand-coloured fan on page 16 has curved ochre ribs and bands of red pencil.
// The same angular warp is used for drawing, label placement and picking.
let ribs=[],pencilTile=null;
function paintAngle(a,r){
 if(chart!=='Fan chart')return a;
 const t=clamp((r-hub)/Math.max(1,radius-hub),0,1);
 return a-.23*Math.sin(a*1.42)*(1-t)**1.7
}
function paintPick(a,r){
 let guess=a;
 for(let j=0;j<5;j++)guess+=a-paintAngle(guess,r);
 return guess
}
function penPoint(a,r){
 const b=paintAngle(a,r);
 return [Math.sin(b)*r,-Math.cos(b)*r]
}
function paintCell(a,b,inner,outer){
 const path=new Path2D();
 path.arc(0,0,outer,paintAngle(a,outer)-PI/2,paintAngle(b,outer)-PI/2);
 if(chart==='Fan chart')path.quadraticCurveTo(...penControl(b,outer,inner),...penPoint(b,inner));
 path.arc(0,0,inner,paintAngle(b,inner)-PI/2,paintAngle(a,inner)-PI/2,true);
 if(chart==='Fan chart')path.quadraticCurveTo(...penControl(a,inner,outer),...penPoint(a,outer));
 path.closePath();return path
}
function penControl(a,ri,ro){
 const p=penPoint(a,ri),q=penPoint(a,ro),m=penPoint(a,(ri+ro)*.5);
 return [2*m[0]-(p[0]+q[0])*.5,2*m[1]-(p[1]+q[1])*.5]
}
function paintRib(a,b,sizes,level){
 const center=(a+b)/2;
 const sides=[geo.filter(g=>g.hi<=a+1e-6&&g.hi>a-.085),geo.filter(g=>g.lo>=b-1e-6&&g.lo<b+.085)];
 const ends=sides.map(items=>Math.max(level,...items.map(g=>g.l)));
 const last=Math.ceil((ends[0]+ends[1])/2);
 const rib=new Path2D(),r0=sizes[level-1],finish=sizes[last];
 function edge(x,r){
  const t=(r-r0)/(finish-r0);
  return penPoint(center+(x-center)*(.58+.42*Math.sin(t*PI*.87)),r)
 }
 const slices=24;
 rib.moveTo(...edge(a,r0));
 for(let j=1;j<=slices;j++)rib.lineTo(...edge(a,r0+(finish-r0)*j/slices));
 rib.quadraticCurveTo(...penPoint(center,finish*(1+b-a)),...edge(b,finish));
 for(let j=slices-1;j>=0;j--)rib.lineTo(...edge(b,r0+(finish-r0)*j/slices));
 rib.closePath();ribs.push({rib,contour:rib});paintedArea.addPath(rib)
}
function grainSeed(seed){
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
function pencil(){
 if(pencilTile)return pencilTile;
 const c=document.createElement('canvas'),n=224; c.width=c.height=n;
 const g=c.getContext('2d'),rand=grainSeed(16),data=g.createImageData(n,n);
 for(let i=0;i<data.data.length;i+=4){
  const light=rand()<.68;
  data.data[i]=light?255:99;data.data[i+1]=light?254:70;data.data[i+2]=light?243:53;
  data.data[i+3]=Math.floor(rand()*(light?85:32))
 }
 g.putImageData(data,0,0);
 for(let k=0;k<2200;k++){
  const x=n*rand(),y=n*rand();g.beginPath();g.moveTo(x,y);g.lineTo(x+1+rand()*3,y-3-9*rand());
  g.strokeStyle=rand()>.32?'#fffef540':'#65533111';g.lineWidth=.3+rand();g.stroke()
 }
 pencilTile=ctx.createPattern(c,'repeat');return pencilTile
}
const crayon=[[83,181,160],[120,187,169],[110,177,183],[156,183,135]];
function wash(g,ancestral){
 return mix(crayon[g.p.group],clamp(.30+.26*(g.l%2)+.21*g.tone+(g.l>5?.02:0)-(ancestral?.25:0),.10,.86))
}
function trunk(){
 // A flared bole with an ink outline, striated bark and olive shoots.
 const rand=grainSeed(7708),u=hub/100;
 ctx.save();ctx.scale(u,u);ctx.lineJoin='round';ctx.lineCap='round';
 const bole=new Path2D('M -97 22 C -68 42 -43 87 -70 138 C -88 168 -162 148 -215 140 Q -187 153 -267 169 Q -142 163 -106 178 Q -56 185 -10 177 Q 10 173 42 180 C 102 190 176 158 255 165 Q 179 155 207 137 C 130 164 77 157 64 116 Q 43 68 97 22 C 91 -72 65 -97 0 -107 C -78 -106 -97 -46 -108 15 Z');
 ctx.save();ctx.clip(bole);
 const bark=ctx.createLinearGradient(-87,0,90,0);
 for(const [stop,col] of [[0,'#876447'],[.22,'#b88e64'],[.42,'#dbc297'],[.55,'#b18b63'],[.8,'#90684b'],[1,'#694f3c']])bark.addColorStop(stop,col);
 ctx.fillStyle=bark;ctx.fillRect(-270,-110,540,300);
 for(let i=0;i<188;i++){
  const x=rand()*2-1,d=x<0?-1:1;
  ctx.beginPath();ctx.moveTo(x*151,-97+rand()*50);
  ctx.bezierCurveTo(x*99+rand()*32-16,13,x*19+rand()*30-15,58,x*65,128+rand()*18);
  ctx.quadraticCurveTo(x*80,161+rand()*15,x*233+d*rand()*22,164+rand()*25);
  ctx.strokeStyle=['#f7da9e66','#442b2144','#fff4c870','#52352f69'][i%4];ctx.lineWidth=.45+rand()*2;ctx.stroke()
 }
 ctx.fillStyle=pencil();ctx.fillRect(-270,-115,540,303);ctx.restore();
 ctx.lineWidth=1.65;ctx.strokeStyle='#794528';ctx.stroke(bole);
 // The two short side shoots frame the name as on the original drawing.
 for(const d of [-1,1]){
  ctx.save();ctx.scale(d,1);
  ctx.beginPath();ctx.moveTo(118,162);ctx.bezierCurveTo(174,154,189,112,246,105);
  ctx.lineWidth=2;ctx.strokeStyle='#83653a';ctx.stroke();
  for(let i=0;i<8;i++){
   const x=157+11*i,y=141-6*i+.09*i*i;
   ctx.save();ctx.translate(x,y);ctx.rotate(i%2?-.04:-1.23);
   const len=26+rand()*18;
   ctx.fillStyle=['#51745d','#798d54','#91a572','#577962'][i%4];
   ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(len*.55,-11,len,-3);ctx.quadraticCurveTo(len*.6,9,0,0);ctx.fill();
   ctx.strokeStyle='#efda9766';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(len*.86,-3);ctx.stroke();ctx.restore()
  }
  for(const [x,y] of [[164,144],[176,145],[218,125]]){
   ctx.beginPath();ctx.ellipse(x,y,4.3,7.3,-.37,0,tau);ctx.fillStyle='#484331';ctx.fill()
  }
  ctx.restore()
 }
 ctx.restore()
}
function finishFan(k){
 const fade=clamp(1.3-k*.17,0,1);
 ctx.save();
 for(const {rib,contour} of ribs){
  ctx.fillStyle='#f3cc62';ctx.fill(rib);
  ctx.lineWidth=Math.min(1.15,2.5/k);ctx.strokeStyle='#ad5133';ctx.stroke(contour)
 }
 if(fade){
  ctx.globalAlpha=fade;
  ctx.clip(paintedArea);
  ctx.fillStyle=pencil();ctx.fillRect(-radius,-radius,radius*2,1.32*radius);
  ctx.globalAlpha=fade*.58;ctx.strokeStyle='#d48363';
  for(let j=1;j<paintRings.length-1;j++){
   const r=paintRings[j],thickness=(r-paintRings[j-1])*.09;
   ctx.beginPath();ctx.arc(0,0,r,-PI*1.12,.12*PI);
   ctx.lineWidth=Math.max(1,thickness);ctx.stroke();
  }
  ctx.fillStyle=pencil();ctx.fillRect(-radius,-radius,radius*2,1.32*radius)
 }
 ctx.restore()
}
let paintedArea,paintRings=[];
function treeSeal(k){
 if(focusID||chart!=='Fan chart')return false;
 const r=hub*k;
 ctx.save();ctx.translate(cam.x,cam.y+r*.43);
 const size=Math.min(40,Math.max(13,r*.39)),w=Math.max(50,Math.min(275,r*1.57)),h=size*1.99;
 ctx.beginPath();ctx.roundRect(-w*.5,-h*.5,w,h,Math.min(18,size*.42));ctx.fillStyle='#fff9e9';ctx.fill();
 ctx.strokeStyle='#925d37';ctx.lineWidth=1.15;ctx.stroke();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#3b3225';
 ctx.font='500 '+size+'px Gara';ctx.fillText('Maalej',0,-size*.36,w*.85);
 ctx.font='400 '+size*.72+'px Naskh';ctx.fillText('عائلة المعالج',0,size*.48,w*.84);
 ctx.restore();return true
}

function lateralInk(g,aw,k){
 if(aw<6)return '#fffbebc4';
 return g.l<4?'#894533c2':g.l%2?'#905e77a1':'#506a59ab'
}

// Sprigs grow out from terminal chart cells. Draw them under the data layer
// so the ink, hover targets and labels use the full cell as before.
function paintOliveLeaves(k){
 if(k>3||radius<90||!geo.length)return;
 const rand=grainSeed(1873),unit=radius/430;
 let last=-10;
 ctx.save();ctx.globalAlpha=Math.min(.87,(3-k)*.61);
 for(const g of geo){
  if((g.p.kids.length&&g.l<layoutDepth)||g.mid-last<.070||g.l<Math.min(layoutDepth,3))continue;
  last=g.mid;
  ctx.save();
  const start=penPoint((g.lo+g.hi)/2,g.outer-.015*radius);
  ctx.translate(...start);ctx.rotate(g.mid+(rand()-.5)*.5);ctx.scale(unit,unit);
  const stem=(g.outer>.97*radius?8:12)+rand()*5;
  ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(1,-stem*.68,-2,-stem);
  ctx.strokeStyle='#896740';ctx.lineWidth=1.3;ctx.stroke();
  for(const side of [-1,1,0]){
   ctx.save();ctx.translate(0,-stem*(side===0?.82:side<0?.44:.24));ctx.rotate(.94*side-.08);
   const len=8+6*rand(),w=2.8+rand();
   ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-w,-len*.48,1,-len);ctx.quadraticCurveTo(w,-len*.35,0,0);
   ctx.fillStyle=['#648958','#a1934b','#4c807b','#7e975a'][Math.floor(rand()*4)];ctx.fill();
   ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(.8,-len*.81);ctx.lineWidth=.65;ctx.strokeStyle='#f0dea0';ctx.stroke();
   ctx.restore()
  }
  if(rand()>.54){ctx.fillStyle='#463b3b';ctx.beginPath();ctx.ellipse(3,-stem*.66,1.9,3.4,.55,0,tau);ctx.fill()}
  ctx.restore()
 }
 ctx.restore()
}
