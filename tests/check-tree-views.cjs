// Run after tools/build.py. The real viewer builds its chart geometry and
// handles menu, pointer and profile actions. No browser or network is needed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'dist/index.html','utf8');
const script=html.split('<script>').at(-1).split('\ninit();')[0];
const nodes=new Map(),noop=()=>{};
class Path2D {
 arc(){} addPath(){} closePath(){} lineTo(){} moveTo(){} quadraticCurveTo(){}
}
const drawing={
 measureText:text=>({width:String(text).length*10}),
 createLinearGradient:()=>({addColorStop:noop}),createPattern:()=>({}),
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})
};
for(const method of ('arc beginPath bezierCurveTo clearRect clip drawImage ellipse fill fillRect fillText '+
 'lineTo moveTo putImageData quadraticCurveTo restore rotate roundRect save scale setTransform stroke translate').split(' '))
 drawing[method]=noop;
function element(){
 return {dataset:{},style:{},hidden:true,isConnected:true,innerHTML:'',value:'',offsetWidth:170,offsetHeight:190,
  getContext:()=>drawing,setPointerCapture:noop,contains:()=>false,setAttribute:noop,focus:noop,querySelector:node,querySelectorAll:()=>[],
  insertAdjacentHTML(where,s){this.innerHTML+=s},getBoundingClientRect:()=>({top:700,left:20,right:180})};
}
function node(key){if(!nodes.has(key))nodes.set(key,element());return nodes.get(key)}
for(const k of ['records','graphics','dnaCredit'])
 node('#'+k).textContent=html.split('id="'+k+'">')[1].split('</script>')[0];
nodes.set('#privateLine',null);
const context={assert,Path2D,Image:class{},window:{devicePixelRatio:1},setTimeout:noop,clearTimeout:noop,
 requestAnimationFrame:()=>1,document:{querySelector:node,querySelectorAll:()=>[],createElement:element,documentElement:{}}};
vm.runInNewContext(script+String.raw`
indexPeople();
const oldCharts=['Fan chart','Wheel','Index'];
const visible=people.filter(p=>!p.privateProfile);
const primary=roots.find(p=>!p.privateProfile&&p.height>3&&p.size>100);
assert(primary);
const rowIDs=()=>[...$('.idx').innerHTML.matchAll(/data-go="person\|([^"]+)"/g)].map(m=>m[1]);
function checkControls(mode){
 assert.equal(chart,mode);
 assert.equal(document.documentElement.lang,lang);
 assert(bottom.innerHTML.includes('data-go="menu|chart"'));
 assert(bottom.innerHTML.includes(uiLabel(mode)));
 assert(!bottom.innerHTML.includes('undefined'));
 for(const action of ['zoom|in','zoom|out','zoom|fit','menu|depth'])
  assert.equal(bottom.innerHTML.includes('data-go="'+action+'"'),mode!=='Index');
 run('menu','chart',$('.controls'));
 assert.equal(menu.dir,direction());
 for(const option of [...oldCharts,'Hierarchy']){
  const item=menu.innerHTML.split('data-go="chart|'+option+'"')[1]?.split('</button>')[0];
  assert(item&&item.includes(uiLabel(option)),option);
  assert.equal(item.includes('class="tick"'),option===mode);
 }
 assert.equal(menu.innerHTML.match(/class="tick"/g)?.length,1);
 hideMenu();
}
for(const [width,height] of [[1280,800],[390,844]])for(lang of ['en','ar']){
 globalThis.innerWidth=main.clientWidth=width;
 globalThis.innerHeight=main.clientHeight=height;
 view='Tree';
 for(const mode of oldCharts){
  // Leave geometry stale while switching back from the independent outline.
  chart='Hierarchy';focusID='';depth=99;
  assert(!isGraph());
  run('chart',mode);
  checkControls(mode);
  if(mode==='Index'){
   assert(!isGraph());
   assert(main.innerHTML.includes('class="directory" dir="'+direction()+'"'));
   assert($('.idx').innerHTML.includes(fmt(visible.length)));
   const firstPage=rowIDs();
   assert.equal(firstPage.length,60);
   $('.idx .next').onclick();
   assert.equal(rowIDs().length,60);
   assert(!rowIDs().some(id=>firstPage.includes(id)));
   $('.idx .prev').onclick();
   assert.deepEqual(rowIDs(),firstPage);
   const query=$('.directory input');
   query.value=name(primary);query.oninput();
   assert(rowIDs().length&&rowIDs().every(id=>!get(id).privateProfile));
   query.value='';query.oninput();
   run('person',rowIDs()[0]);
   assert(!panel.hidden&&selection===firstPage[0]);
   run('locate',primary.id);
   assert.equal(chart,'Fan chart');
   assert.equal(hot,primary.id);
   continue;
  }
  assert(isGraph());
  assert.equal(canvas.width,width);
  assert.equal(canvas.height,height);
  assert(main.innerHTML.includes('<canvas'));
  assert.equal(main.innerHTML.includes('originalFan'),mode==='Fan chart');
  assert.equal(geo.length,roots.reduce((n,p)=>n+p.size,0));
  assert.equal(new Set(geo.map(g=>g.p.id)).size,geo.length);
  assert(geo.every(g=>g.outer>g.inner&&g.hi>g.lo&&Number.isFinite(g.x+g.y)));
  assert.equal(pick(cam.x,cam.y),'hub');
  run('depth','1');
  assert.equal(geo.length,roots.length);
  run('zoom','in');assert(cam.k>1);
  run('zoom','fit');assert.equal(cam.k,1);
  const sector=geo.find(g=>g.p===primary);
  const x=cam.x+sector.x,y=cam.y+sector.y;
  assert.equal(pick(x,y),primary.id);
  const click={clientX:x,clientY:y,pointerId:1};
  canvas.onpointerdown(click);canvas.onpointerup(click);
  assert(!panel.hidden&&selection===primary.id);
  assert.equal(panel.dir,direction());
  assert(panel.innerHTML.includes('data-go="focus|'+primary.id+'"'));
  run('focus',primary.id);
  assert.equal(focusID,primary.id);
  assert(panel.hidden&&!selection);
  assert(topbar.innerHTML.includes('data-go="focus|"'));
  run('chart',mode);
  assert.equal(geo.length,primary.size-1);
  assert(geo.every(g=>g.p.family.includes(primary)&&g.p!==primary));
  run('chart','Index');
  assert.equal(focusID,primary.id);
  assert(rowIDs().length&&rowIDs().every(id=>{
   const p=get(id);
   return !p.privateProfile&&(get(p.relatedTo)||p).family.includes(primary);
  }));
  run('focus','');
  assert(!focusID);
 }
}
`,context);
console.log('Verified Fan chart, Wheel, Index, menu switching, selection and branch focus at two sizes in English and Arabic.');
