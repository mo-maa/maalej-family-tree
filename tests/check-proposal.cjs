// Exercise the local form with a fictional family. No archive or network needed.
const assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm');
const js=fs.readFileSync(require.resolve('../src/github.js'),'utf8');
const limits={source:220,locator:200,relationshipEvidence:500,deathEvidence:300,conflicts:400};
const fields={en:'Example Person',ar:'شخص تجريبي',source:'سجلّ الوفيات',
 locator:'رسم عدد 6 بتاريخ 1894-07-09',relationshipEvidence:'The record names the parent.',
 deathEvidence:'Both are named in death records.',conflicts:'Checked for other namesakes.'};

async function check(lang){
 let markup,download,focused;
 const nodes=new Map();
 function node(name){
  return {dataset:{},value:'',setAttribute(){},focus(){focused=name},after(){},
   append(child){this.child=child},replaceChildren(){},closest(){return this},click(){},
   querySelectorAll:()=>[]};
 }
 function $(key){if(!nodes.has(key))nodes.set(key,node(key));return nodes.get(key)}
 const ctx={lang,$,Blob,crypto:require('node:crypto').webcrypto,setTimeout(){},
  base:{people:[{id:'root',parent:null,en:'Parent',ar:'والد'}]},
  URL:{createObjectURL(blob){download=blob;return 'blob:local'}},
  document:{createElement:node},norm:s=>s.toLowerCase(),fmt:String,esc:String,
  b:()=>'',icon:()=>'',round:()=>'',dialog(html){markup=html}};
 const form=$('#proposalForm');
 form.elements=Object.fromEntries([...Object.keys(fields),'born','died'].map(k=>[k,node(k)]));
 vm.runInNewContext(js+'\ngithubProposal()',ctx);
 $('#proposalList').child.onclick();
 assert(markup.includes(lang==='ar'?'دليل البنوّة':'Evidence of parentage'));
 for(const [k,v] of Object.entries(fields))form.elements[k].value=v;
 const submit=()=>form.onsubmit({preventDefault(){}});
 for(const [key,max] of Object.entries(limits)){
  assert(markup.includes('name="'+key+'" dir="auto" required minlength="3" maxlength="'+max+'"'));
  for(const invalid of ['', 'ab','123','ـــ','a\nb','test.xyz','الحمض النووي','هاتف','foo 12345678',
                         'record 1894-15-02','<b>text</b>','x'.repeat(max+1)]){
   form.elements[key].value=invalid;
   submit();
   assert.equal(focused,key);
   assert($('#proposalError').textContent);
  }
  form.elements[key].value=fields[key];
 }
 submit();
 for(const v of Object.values(fields))assert(markup.includes(v));
 $('#proposalSave').onclick();
 const file=JSON.parse(await download.text());
 assert.match(file.id,/^m-[a-f0-9]{12}$/);
 assert.deepEqual(file,{id:file.id,parent:'root',...fields});
}
Promise.all(['en','ar'].map(check)).then(()=>console.log('Verified bilingual proposal checks and downloaded fields.'));
