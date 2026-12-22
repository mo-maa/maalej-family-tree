// Run with Node 24 after building the public edition.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'dist/index.html','utf8');
const script=html.split('<script>').at(-1).split('\ninit();')[0];
const data={};
for(const key of ['records','graphics','dnaCredit']){
 data[key]=html.split('id="'+key+'">')[1].split('</script>')[0]
}
const setup=String.raw`const nodes=new Map(),noop=()=>{};
class Path2D {arc(){} addPath(){} closePath(){} lineTo(){} moveTo(){} quadraticCurveTo(){}}
const drawing={
 measureText:t=>({width:String(t).length*10}),
 createLinearGradient:()=>({addColorStop:noop}),createPattern:()=>({}),
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})
};
for(const method of ('arc beginPath bezierCurveTo clearRect clip drawImage ellipse fill fillRect fillText '+
 'lineTo moveTo putImageData quadraticCurveTo restore rotate roundRect save scale setTransform stroke translate').split(' '))
 drawing[method]=noop;
function elem(){
 return {dataset:{},style:{},hidden:true,isConnected:true,innerHTML:'',value:'',offsetWidth:170,offsetHeight:190,
  getContext:()=>drawing,setPointerCapture:noop,contains:()=>false,setAttribute:noop,removeAttribute:noop,
  focus(){document.activeElement=this},scrollIntoView:noop,querySelector:node,querySelectorAll:()=>[],
  insertAdjacentHTML(where,s){this.innerHTML+=s},getBoundingClientRect:()=>({top:700,left:20,right:180})};
}
function node(key){if(!nodes.has(key))nodes.set(key,elem());return nodes.get(key)}
for(const k of ['records','graphics','dnaCredit'])node('#'+k).textContent=data[k];
nodes.set('#privateLine',null);
let innerWidth=1280,innerHeight=800;
const Image=class{},window={devicePixelRatio:1},requestAnimationFrame=()=>1,
 document={querySelector:node,querySelectorAll:()=>[],createElement:elem,documentElement:{}};`;
vm.runInNewContext(setup+'\n'+script+String.raw`
// Parse only the outline's list and button markup. No browser, URLs or network.
function outline(html,up=null){
 const root=elem();root.parentElement=up;
 const stack=[root];
 function attach(n){
  n.children=[];
  n.closest=s=>n.matches(s)?n:n.parentElement?.closest(s);
  n.matches=s=>s[0]==='.'?n.css?.split(' ').includes(s.slice(1)):s==='[aria-current]'?!!n.current:
   s.startsWith('[data-h-')?n.key===s.slice(8,-1):n.tag===s;
  n.querySelectorAll=s=>n.children.flatMap(c=>[...(c.matches(s)?[c]:[]),...c.querySelectorAll(s)]);
  n.querySelector=s=>{
   if(!s.includes(' '))return n.querySelectorAll(s)[0];
   // An ancestor in a descendant selector can be outside the query root.
   const [ancestor,child]=s.split(' ');
   return n.querySelectorAll(child).find(c=>c.parentElement.closest(ancestor))
  };
  n.setAttribute=(k,v)=>{if(k==='aria-current')n.current=v;else n[k]=v};
  n.removeAttribute=k=>{if(k==='aria-current')delete n.current};
  Object.defineProperty(n,'innerHTML',{get(){return this.raw},set(v){
   this.raw=v;const children=outline(v).children;
   for(const c of children)c.parentElement=this;
   this.children=children
  }})
 }
 attach(root);
 for(const m of html.matchAll(/<(\/?)(ul|li|button|div)\b([^>]*)>/g)){
  if(m[1]){stack.pop();continue}
  const n=elem();attach(n);n.tag=m[2];n.css=m[3].match(/class="([^"]*)"/)?.[1];
  n.parentElement=stack.at(-1);n.parentElement.children.push(n);stack.push(n);
  const key=m[3].match(/data-h-(person|toggle|jump)="([^"]+)"/);
  if(key){n.key=key[1];n.dataset['h'+key[1][0].toUpperCase()+key[1].slice(1)]=key[2]}
 }
 assert.equal(stack.length,1);return root
}
indexPeople();
const privateIDs=people.filter(p=>p.privateProfile).map(p=>p.id);
const known=people.filter(rootsVisible);
assert.equal(known.length,2772);
assert.equal(privateIDs.length,3);
const linesNode=outline('');
nodes.set('#hierLines',linesNode);
const rows=()=>linesNode.querySelectorAll('[data-h-person]');
const ids=()=>rows().map(el=>el.dataset.hPerson);
const person=id=>rows().find(btn=>btn.dataset.hPerson===id);
const toggleFor=id=>linesNode.querySelectorAll('[data-h-toggle]').find(btn=>btn.dataset.hToggle===id);
const keypress=(target,key)=>linesNode.onkeydown({target,key,preventDefault(){}});
const clickRow=target=>linesNode.onclick({target});
const focusRow=()=>document.activeElement.dataset.hPerson;
for(const [w,h] of [[1280,800],[390,844]])for(lang of ['en','ar']){
 innerWidth=main.clientWidth=w;innerHeight=main.clientHeight=h;
 view='Tree';chart='Fan chart';focusID='';run('chart','Hierarchy');
 assert(!isGraph()&&isHierarchy());assert(main.innerHTML.includes('dir="'+direction()+'"'));
 assert(!main.innerHTML.includes('<canvas'));assert(main.innerHTML.includes('2,772'));
 assert(!bottom.innerHTML.includes('menu|depth')&&!bottom.innerHTML.includes('zoom|'));
 assert(bottom.innerHTML.includes(uiLabel('Hierarchy')));
 const choices=Object.keys(treeLayouts).map(v=>Object.assign(elem(),{dataset:{go:'chart|'+v}}));
 menu.querySelectorAll=()=>choices;
 const anchor=$('.controls');
 run('menu','chart',anchor);
 const menuKey=key=>menu.onkeydown({key,preventDefault(){},stopPropagation(){}});
 assert.equal(document.activeElement.dataset.go,'chart|Hierarchy');
 menuKey('ArrowDown');assert.equal(document.activeElement.dataset.go,'chart|Index');
 menuKey('ArrowUp');assert.equal(document.activeElement.dataset.go,'chart|Hierarchy');
 menuKey('Escape');assert(menu.hidden);assert.equal(document.activeElement,anchor);
 for(const opt of ['Fan chart','Wheel','Hierarchy','Index'])assert(menu.innerHTML.includes('chart|'+opt));
 hideMenu();run('focus','');
 assert(rows().length<=20);
 assert(linesNode.innerHTML.includes(tr('Supported · review pending','مؤيّد بقرائن · قيد المراجعة')));
 assert(linesNode.innerHTML.includes('1,359'));
 $('#hierFold').onclick();
 assert.deepEqual(ids(),roots.filter(rootsVisible).map(p=>p.id));
 const forward=tr('ArrowRight','ArrowLeft'),back=tr('ArrowLeft','ArrowRight');
 keypress(person('founder'),forward);
 assert.equal(toggleFor('founder')['aria-expanded'],'true');
 assert(person('root1'));keypress(person('founder'),forward);assert.equal(focusRow(),'root1');
 keypress(person('root1'),forward);keypress(person('root1'),forward);
 assert.equal(focusRow(),'a1');
 keypress(person('a1'),back);assert.equal(focusRow(),'root1');
 keypress(person('root1'),back);assert(!person('a1'));
 keypress(person('root1'),back);assert.equal(focusRow(),'founder');
 keypress(person('founder'),back);assert(!person('root1'));
 keypress(person('founder'),'ArrowDown');assert.equal(focusRow(),roots[1].id);
 keypress(person('founder'),'End');assert.equal(focusRow(),roots.at(-1).id);
 keypress(person(roots.at(-1).id),'Home');assert.equal(focusRow(),'founder');
 clickRow(toggleFor('c1'));assert(person('c2'));
 clickRow(person('c2'));assert(!panel.hidden&&selection==='c2');assert.equal(panel.dir,direction());
 run('dismiss');assert.equal(focusRow(),'c2');
 run('focus','c1');assert.equal(focusID,'c1');assert.equal(chart,'Hierarchy');
 assert(!person('founder'));assert(person('c1'));assert(main.innerHTML.includes('613'));
 run('locate','c2');assert.equal(focusID,'c1');assert.equal(focusRow(),'c2');
 run('locate','d242');assert(!focusID);assert.equal(focusRow(),'d242');
 assert(linesNode.innerHTML.includes(tr('Sources disagree on parentage','تختلف المصادر في النسب')));
 assert(get('d242').family.every(p=>person(p.id)));
 run('lang');assert.equal(focusRow(),'d242');assert(main.innerHTML.includes('dir="'+direction()+'"'));
 run('lang');assert.equal(focusRow(),'d242');
 run('locate','a210');
 const links=people.filter(p=>p.relatedTo==='a210');
 assert.equal(links.length,2);
 for(const p of links){
  assert(person(p.id).closest('.hrRelation'));assert(!toggleFor(p.id));
  assert(!get('a210').kids.includes(p));run('locate',p.id);assert.equal(focusRow(),p.id)
 }
 for(const id of privateIDs){const before=ids();run('locate',id);run('focus',id);assert.deepEqual(ids(),before)}
 const searchInput=$('#hierFind'),matches=$('#hierResults');
 searchInput.value=name(links[0]);searchInput.oninput();
 assert(matches.innerHTML.includes('data-h-jump="'+links[0].id+'"'));
 const jump=outline(matches.innerHTML).querySelectorAll('[data-h-jump]').find(btn=>btn.dataset.hJump===links[0].id);
 matches.onclick({target:jump});assert.equal(focusRow(),links[0].id);
 searchInput.value='zzzz-nomatch-123';searchInput.oninput();assert.equal(matches.innerHTML,'');
 $('#hierReset').onclick();assert.equal(searchInput.value,'');
 run('chart','Index');assert($('.idx').innerHTML.includes('2,772'));run('chart','Hierarchy');
 assert(person('a210'));
}
// Walk through the actual rendered disclosure buttons to reach the entire
// public forest. Compare every visible parent against the indexed records.
run('focus','');$('#hierFold').onclick();
function descend(n){
 if(n.dataset.hToggle)clickRow(n);
 for(const child of n.children)descend(child)
}
descend(linesNode);
const all=rows();assert.equal(all.length,known.length);
assert.deepEqual(ids().sort(),known.map(p=>p.id).sort());
for(const btn of all){
 const p=get(btn.dataset.hPerson);
 assert(!p.privateProfile);
 const li=btn.closest('li');
 if(p.relatedTo)assert.equal(li.querySelector('[data-h-person]').dataset.hPerson,p.relatedTo);
 else{
  const parent=li.parentElement.closest('li');
  assert.equal(parent?.querySelector('[data-h-person]').dataset.hPerson||null,p.parent||null)
 }
}
$('#hierFold').onclick();assert.equal(rows().length,13);

`,{assert,data,setTimeout(){},clearTimeout(){}});
console.log('Verified hierarchy navigation, uncertainty, related profiles and all 2,772 visible profiles in both languages.');
