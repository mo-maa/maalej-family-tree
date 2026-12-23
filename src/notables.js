// People in public records have no genealogical link unless a profile is cited.
let publicQuery='',publicField='all';
const publicFields={
 all:['All','الكل'],linked:['In the tree','في الشجرة'],culture:['Arts & letters','الثقافة'],sport:['Sport','الرياضة'],
 science:['Science & technology','العلوم والتقنية'],public:['Public life & business','الحياة العامة'],unlinked:['Unplaced in the tree','لم يُعيّن الفرع']
};
const notableMatch=(n,field)=>field==='all'||(field==='linked'?!!n.profile:field==='unlinked'?!n.profile:n.field===field);
const publicName=n=>tr(n.en,n.ar);
const publicRole=n=>tr(n.role,n.roleAr);
const figureAliases={'Saoussen Maalej':'Sawsen Maalej Sawssen Maalej Sawsan Maalej سوسن المعالج','Amin Moualaj':'Amine Maalej أمين المعالج','Mohamed Salah Maalej':'Mohamed Saleh Maalej','Abdelkader Maalej':'Abdel Kader Maalej عبدالقادر المعالج'};
function publicFind(n,q,onlyName=false){
 const hay=norm([n.en,n.ar,n.profile?get(n.profile)?.en:"",n.profile?get(n.profile)?.ar:"",figureAliases[n.en],...(onlyName?[]:[n.text,n.arText,n.role,n.roleAr,n.source,n.locator,...publicFields[n.field],...(n.extra||[]).map(x=>x.source)])].join(' '));
 return norm(q).split(' ').every(w=>hay.includes(w))
}
function publicMatches(q){
 if(norm(q).length<3||/^(maalej|المعالج|معالج)$/.test(norm(q)))return '';
 const list=base.notables.filter(n=>!n.profile&&publicFind(n,q,true));
 return list.length?'<small>'+tr('Public profiles · family link unconfirmed','أعلام · القرابة غير مؤكّدة')+'</small>'+list.slice(0,4).map(n=>b('showFigure|'+base.notables.indexOf(n),'<span dir="auto">'+esc(publicName(n))+'<small>'+esc(publicRole(n))+'</small></span>'+icon('right',16),'publicHit')).join(''):''
}
function grandFamily(){
 return '<section class="grandSibs" dir="'+direction()+'"><h3>'+tr('Mohammed’s siblings','إخوة محمد')+'</h3>'+peopleLinks(['b323','b7','b325'])+'</section>'
}
function collaborationLink(){
 const i=base.notables.findIndex(n=>n.en==='Ramzi Maalej');
 return i<0?'':b('showFigure|'+i,icon('book',16)+tr('2015 paper with Ramzi Maalej','بحث مع رمزي معالج سنة 2015')+icon('right',14),'branchbtn researchBtn')
}
function memorialText(){
 return '<section class="life remembrance" dir="'+direction()+'"><div class="lifeRole">'+tr('Writer and journalist · Sfax','كاتب وإعلامي · صفاقس')+'</div>'+
 '<p>'+tr('Abdelkader was a son of Ahmed ben Haj Ali and a brother of Mohammed, Sarra and Fethi. In his foreword he wrote about a family country house, a <i>borj</i>, on the land where El Ons now stands in Sakiet Ezzit. Traces of it survived into the 1980s.','عبد القادر بن إحمد بن الحاج علي هو شقيق محمد وسارة وفتحي. تحدّث في تقديمه لكتاب العائلة عن برج العائلة في الأرض التي أُقيم فيها حيّ الأنس بساقية الزيت، وظلّت آثار البرج قائمة إلى ثمانينات القرن العشرين.')+'</p>'+
 b('focus|b288',icon('branch',16)+tr('Ahmed’s descendants','ذرّية إحمد')+icon('right',14),'branchbtn trace')+
 '<p>'+tr('After studying English literature, he taught and then joined the Secretariat of State for Information in 1965. He belonged to the Tunisian Writers’ Union and the Friday Club in Radès.','درس الآداب الإنجليزية وعمل بالتدريس ثمّ التحق بكتابة الدولة للإعلام سنة 1965. وكان عضواً في اتحاد الكتّاب التونسيين ونادي الجمعة برادس.')+'</p>'+
 '<p>'+tr('A family tribute recalls his visit to an exhibition at the Ibn Khaldoun Cultural Centre.','يستذكر صاحب النعي الذي شاركته العائلة زيارة عبد القادر لمعرضه بدار الثقافة ابن خلدون.')+'</p>'+
 '<h3>'+tr('Selected books','من مؤلفاته')+'</h3><ul><li dir="rtl">روّاد الصحافة في صفاقس</li><li dir="rtl">ستون عاماً صحافة</li><li dir="rtl">الصحافة النسائية</li><li dir="ltr"><i>Le makhzen en Tunisie, les Djellouli</i></li><li dir="ltr"><i>L’information au féminin</i> (2015)</li></ul>'+
 '<div class="docActions">'+referenceLink({url:base.sources[get('b7').deathSource].url,source:tr('Sfax obituary','نعي تاريخ صفاقس')})+referenceLink({url:'https://catalogue.bnf.fr/ark:/12148/cb45159893k',source:tr('French national library','المكتبة الوطنية الفرنسية')})+
 b('page|5',icon('book',15)+tr('Foreword · p. 5','التقديمة · ص 5'),'link')+'</div></section>'
}
function publicMemorial(){
 const item=base.notables.find(n=>n.profile==='b7');
 if(!item)return '';
 return '<article class="memorial" id="familyTribute"><figure><img src="'+images.x.tribute+'" alt="'+esc(publicName(item))+'"><figcaption>'+referenceLink({url:item.url,source:'Histoire de Sfax'})+'</figcaption></figure><div>'+
 '<small>'+tr('In remembrance','وفاءً لذكرى')+'</small><h2>'+esc(publicName(item))+'</h2>'+
 '<div class="memDates">'+tr('15 December 1940 – 3 February 2026','15 ديسمبر 1940 – 3 فيفري 2026')+'</div>'+
 '<p>'+tr('Abdelkader wrote about the pioneers of journalism in Sfax. In the family book, he turned to a story closer to home, the old <i>borj</i> that once stood on the land of El Ons. He signed the foreword as the son of Ahmed and grandson of Haj Ali.','كتب عبد القادر عن روّاد الصحافة في صفاقس. وفي تقديمة كتاب العائلة روى قصّة البرج الذي كان قائماً في أرض حيّ الأنس. ووقّع باسمه ونسبه، عبد القادر بن إحمد بن الحاج علي المعالج.')+'</p>'+
 '<div class="docActions">'+b('person|b7',tr('Read his story','اقرأ سيرته')+icon('right',16),'solid')+b('page|5',icon('book',16)+tr('Read the foreword','اقرأ التقديمة'),'link')+'</div></div></article>'
}
function sourceEntry(x){
 const link=x.page?b('page|'+x.page,icon('book',14)+tr('Family book · p. ','كتاب العائلة · ص ')+x.page,'link'):referenceLink({...x,source:tr(x.source,x.sourceAr||x.source)});
 return '<div>'+link+(x.page?'':'<small dir="auto">'+esc(tr(x.locator,x.locatorAr||x.locator))+'</small>')+'</div>'
}
function profileCard(n){
 const linked=n.profile,person=linked?get(linked):null,index=base.notables.indexOf(n);
 const photo=linked&&images.x[linked]?avatar(person,'pubPhoto'):n.pressPhoto&&!n.groupPhoto?b('pressPhoto|'+index,'<span class="avatar pubPhoto"><img src="'+images.x[n.pressPhoto]+'" alt=""></span>'+icon('expand',14),'pressThumb',tr('View press photograph','عرض صورة الصحافة')):'';
 const status=linked?b('person|'+linked,icon('branch',15)+tr('In the tree','في الشجرة')+icon('right',13),'inBook'):'<span class="openKin">'+tr('Family link unconfirmed','القرابة غير مؤكّدة')+'</span>';
 return '<article class="figureCard" id="figure-'+index+'" data-kind="'+n.field+'"><div class="figMeta"><span>'+tr(...publicFields[n.field])+'</span>'+status+'</div>'+
 '<div class="figTitle">'+photo+'<div><h2>'+esc(publicName(n))+'</h2><div dir="auto" class="alternate">'+esc(tr(n.ar,n.en))+'</div></div></div>'+
 '<h3>'+esc(publicRole(n))+'</h3><p>'+((n.text||'').startsWith('AI-generated biography')?'<span style="display:inline-block;font-size:.75em;font-weight:600;line-height:1.4;padding:.2em .65em;border:1px solid currentColor;border-radius:999px;opacity:.8;margin-bottom:.6em">'+esc(tr('AI-generated biography','سيرة مولدة بالذكاء الاصطناعي'))+'</span><br>':'')+esc(tr(n.text,n.arText).replace(/^AI-generated biography[.:]\s*/,'').replace(/^سيرة مول\u0651?دة بالذكاء الاصطناعي[.:]\s*/,''))+'</p>'+
 (n.groupPhoto?b('pressPhoto|'+index,icon('image',16)+tr('Award ceremony','صورة التكريم'),'link'):'')+
 '<div class="figureLast"><details class="figRefs"><summary>'+tr('Sources','المصادر')+' · '+(1+(n.extra||[]).length)+'</summary>'+[n,...(n.extra||[])].map(sourceEntry).join('')+'</details>'+(linked?b('person|'+linked,tr('Family profile','ملف العائلة')+icon('right',13),'link'):b('comparePublic|'+index,icon('search',14)+tr('Compare with tree','قارن بالشجرة'),'link'))+'</div></article>'
}
function showFigure(i){
 if(!base.notables[i])return;
 publicField='all';publicQuery='';change('People');
 const el=$('#figure-'+i);el.classList.add('matched');el.querySelector('details').open=true;
 el.scrollIntoView({block:'center'})
}
function chooseField(field){
 if(!publicFields[field])return;
 publicField=field;
 if(field==='all'){publicQuery='';$('#peopleFinder').value=''}
 fillDirectory()
}
function peopleDirectory(){
 const count=base.notables.length,known=base.notables.filter(n=>n.profile).length;
 main.innerHTML='<div dir="'+direction()+'" class="library publicLibrary">'+bookHeading('Sfax · Lives and work','صفاقس · سير وأعمال','Notable Maalej Family Members','أعلام بلقب معالج')+
 '<p class="publicIntro">'+tr('Of '+count+' public biographies, '+known+' link to profiles in the tree. The remaining '+(count-known)+' share the surname. Their family connections need evidence.','من بين '+count+' سيرة، ترتبط '+known+' بملفّات في الشجرة. ويشترك الباقون في اللقب، وما زلنا نبحث عمّا يثبت القرابة.')+b('browsePublic',tr('Browse all '+count,'تصفّح السير الـ'+count)+icon('down',15),'jumpIndex')+'</p>'+
 '<section class="peopleIndex"><div class="queryRow"><label class="finder">'+icon('search',19)+'<input type="search" dir="auto" id="peopleFinder" aria-label="'+tr('Search public profiles','البحث في السير')+'" value="'+esc(publicQuery)+'" placeholder="'+tr('Search names, places or professions','ابحث بالاسم أو المكان أو المهنة')+'"></label>'+b('publicCSV',icon('download',16)+tr('Directory · CSV','الدليل · CSV'),'soft')+'</div>'+
 '<nav id="publicShelves" class="shelves"></nav><div id="publicCount" class="indexNote" role="status"></div><div class="figureGrid"></div></section>'+publicMemorial()+
 '<div class="bookEnd">'+b('contribute',icon('add')+tr('Contribute a family connection','إضافة صلة قرابة'),'soft')+b('selectDocs|family',icon('book',17)+tr('Family records','وثائق العائلة'),'solid')+'</div></div>';
 $('#peopleFinder').oninput=e=>{publicQuery=e.target.value;fillDirectory()};
 fillDirectory()
}
function fillDirectory(){
 const found=base.notables.filter(n=>publicFind(n,publicQuery));
 $('#publicShelves').innerHTML=Object.keys(publicFields).map(k=>b('figureFilter|'+k,tr(...publicFields[k])+' <span>'+found.filter(n=>notableMatch(n,k)).length+'</span>',k===publicField?'isActive':'')).join('');
 const selected=found.filter(n=>notableMatch(n,publicField));
 const collator=new Intl.Collator(lang,{sensitivity:'base'});
 selected.sort((a,c)=>collator.compare(publicName(a),publicName(c))||collator.compare(publicRole(a),publicRole(c)));
 const tribute=$('#familyTribute');
 if(tribute)tribute.hidden=publicField!=='all'||!!norm(publicQuery);
 $('#publicCount').textContent=tr('Showing '+selected.length+' of '+base.notables.length+' profiles · A–Z','عرض '+selected.length+' من '+base.notables.length+' سيرة · ترتيب أبجدي');
 $('.figureGrid').innerHTML=selected.length?selected.map(profileCard).join(''):'<div class="nofigures"><p>'+tr('No profiles match this search.','لم نجد سيرة تطابق هذا البحث.')+'</p>'+b('figureFilter|all',tr('Clear search and filters','إلغاء البحث والتصفية'),'link')+'</div>'
}
function viewPressPhoto(index){
 const n=base.notables[index];if(!n?.pressPhoto)return;
 const source=[n,...(n.extra||[])][n.credit];
 modal='pressPhoto';
 const title=n.groupPhoto?tr('Ceremony honoring Fatma Maalej','تكريم فاطمة معالج'):publicName(n);
 dialog('<div dir="'+direction()+'"><div class="row between"><h3>'+esc(title)+'</h3>'+round('cancel','close','Close')+'</div><img class="pressPrint" alt="'+esc(title)+'" src="'+images.x[n.pressPhoto]+'"><div class="docActions">'+referenceLink(source)+'<small dir="auto">'+esc(source.locator)+'</small></div></div>','pressStory')
}
function compareFigure(index){
 const n=base.notables[index];if(!n||n.profile)return;
 modal='comparePublic';
 dialog('<div dir="'+direction()+'"><div class="row between"><h3>'+esc(publicName(n))+'</h3>'+round('cancel','close','Close')+'</div><div class="compareCaption">'+esc(publicRole(n))+'</div>'+
 '<p>'+tr('Search the tree for a possible match. Check parents, dates and places against the source before recording a connection. Opening a profile leaves the tree unchanged.','ابحث في الشجرة عن اسم مطابق. تحقّق من الوالدين والتواريخ والأماكن في المصدر قبل تدوين أيّ صلة. لا يؤدّي فتح الملف إلى تغيير الشجرة.')+'</p><div class="finder">'+icon('search',18)+'<input id="candidateSearch" type="search" dir="auto" aria-label="'+tr('Search the tree','ابحث في الشجرة')+'"></div><div id="candidateList"></div></div>','comparePublic');
 const input=$('#candidateSearch');
 input.value=tr(n.en.replace(/ Ma[aâ]lej$/i,''),n.ar.replace(/ ال?معالج$| معالج$/,''));
 function fill(){
  const results=input.value.trim()?matchPeople(input.value):[];
  $('#candidateList').innerHTML='<small>'+tr('Family profiles','ملفات العائلة')+' · '+results.length+(results.length>40?tr(' · First 40 shown',' · أول 40'):'')+'</small>'+results.slice(0,40).map(p=>rowPerson(p)).join('')+(results.length?'':'<p>'+tr('Try a shorter name or its Arabic spelling.','جرّب كتابة الاسم مختصراً أو بالأحرف العربية.')+'</p>')
 }
 input.oninput=fill;fill()
}
function browseDirectory(){
 const t=$('.peopleIndex');
 if(t)main.scrollTop+=t.getBoundingClientRect().top-(innerWidth<760?116:103);
}
