// Run with node tests/check-ged-proof.cjs. No generated archive required.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {makeGed}=require('../src/ged.js');

for(const surname of ['معالج','المعالج']){
  const line=makeGed([{id:'sample',en:'Ahmed Maalej',ar:'أحمد '+surname}]);
  assert(line.includes('1 NAME Ahmed /Maalej/\r\n2 TRAN أحمد /'+surname+'/'));
  assert(line.includes('1 TITL شجرة عائلة المعالج'));
}
assert(makeGed([{id:'other',en:'Mohamed Maalej',ar:'محمد معاليج'}]).includes('2 TRAN محمد معاليج\r\n'));

const people=[
  {id:'parent',en:'Parent',page:12},
  {id:'one',parent:'parent',en:'One',page:12,born:'1900',references:['notice']},
  {id:'two',parent:'parent',en:'Two',page:12,died:'1990'},
  {id:'three',parent:'parent',en:'Three',page:14},
  {id:'mother',relatedTo:'one',relationship:'Mother',references:['notice']},
  {id:'wife',relatedTo:'one',relationship:'Wife',references:['notice']}
];
const sources={notice:{title:'Family notice'}};
const proof=[
  {relation:['one','parent'],status:'supported',conclusion:['Evidence for one.','دليل للأول.'],
    sources:[{page:71,evidence:'direct'},{archive:'record-5',evidence:'context'}]},
  {relation:['three','parent'],status:'proved',conclusion:['Evidence for three.','دليل للثالث.'],
    sources:[{page:33,evidence:'indirect'}]},
  {relation:['parent','two'],status:'proved',conclusion:['Wrong direction','عكس الاتجاه'],
    sources:[{page:99,evidence:'direct'}]}
];
const plain=makeGed(people,sources);
const ged=makeGed(people,sources,proof);
const structure=s=>s.split('\r\n').filter(l=>/^0 @F\d+@ FAM|^1 (FAM[CS]|HUSB|WIFE|CHIL|MARR) /.test(l));
assert.deepEqual(structure(ged),structure(plain));
assert.equal(plain.match(/evidence unassessed/g).length,5);
assert.doesNotMatch(plain,/Supported by evidence|Proved|@ARCHIVE@/);
assert.doesNotMatch(ged,/Wrong direction|3 PAGE 99|\d STAT /);
assert.match(ged,/1 BIRT\r\n2 DATE 1900\r\n1 FAMC/);
assert.match(ged,/1 DEAT\r\n2 DATE 1990\r\n1 FAMC/);
assert.match(ged,/1 MARR Y\r\n1 NOTE Spousal/);
const family=ged.split('0 @F1@ FAM')[1].split('0 @F2@ FAM')[0];
const [,one,two,three]=family.split('1 NOTE ');
assert.match(one,/\[one\].*\[parent\]\r\n2 CONT Supported by evidence/);
assert.match(one,/Evidence for one\.\r\n2 CONT دليل للأول\.\r\n2 SOUR @S1@\r\n3 PAGE 71/);
assert.match(one,/2 SOUR @ARCHIVE@\r\n3 PAGE record-5\r\n3 NOTE Context/);
assert.match(ged,/0 @ARCHIVE@ SOUR/);
assert.match(two,/\[two\][\s\S]*evidence unassessed[\s\S]*3 PAGE 12/);
assert.match(three,/\[three\][\s\S]*Proved[\s\S]*3 PAGE 33/);
assert.equal(ged.match(/evidence unassessed/g).length,3);
assert.equal(ged.match(/Evidence for one/g).length,1);
assert.doesNotMatch(makeGed(people.map(p=>p.id==='one'?{...p,privateProfile:true}:p),sources,proof),
  /Evidence for one|record-5/);
// Branch downloads use the browser's case list but export only present relationships.
const branch=people.slice(0,3);
const browser=vm.runInNewContext(fs.readFileSync(require.resolve('../src/ged.js'),'utf8')+
  '\nmakeGed(branch,sources)',{base:{proof},branch,sources});
assert.equal(browser,makeGed(branch,sources,proof));
assert.doesNotMatch(browser,/Evidence for three|Proved|3 PAGE 33/);
