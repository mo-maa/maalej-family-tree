// No personal results in the family dataset, browser storage, or exports.
const dnaSource=(href,name)=>'<a class="recordSource" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">'+esc(name)+icon('expand',14)+'</a>';
const dnaStandards='https://thegeneticgenealogist.com/wp-content/uploads/2015/01/Genetic-Genealogy-Standards.pdf#page=2';
const ancestryLink='https://medlineplus.gov/genetics/understanding/dtcgenetictesting/ancestrytesting/';
const researchPaper='https://doi.org/10.1038/s41598-017-16271-y';
function dnaView(){
 const credit=!discreet&&($('#dnaCredit')||$('#privateLine'));
 const contributor=credit?get(JSON.parse(credit.textContent).profile):null;
 const intro=contributor&&!contributor.privateProfile?tr(
  '<bdi>'+esc(contributor.en)+'</bdi> shared his paternal haplogroup, '+dnaName('E-M183')+', with the family archive.',
  'قدّم '+esc(contributor.ar)+' إلى أرشيف العائلة نتيجة فحصه، وهي تشير إلى انتمائه إلى السلالة الأبويّة '+dnaName('E-M183')+'.'):
  tr(dnaName('E-M183')+' is a paternal haplogroup found across the Maghreb.','تنتشر السلالة الأبويّة '+dnaName('E-M183')+' في بلدان المغرب الكبير.');
 main.innerHTML='<div class="library genetics" dir="'+direction()+'">'+
 '<div class="dnaHead"><div class="atlasKicker">'+oliveSprig()+tr('Paternal ancestry','النسب الأبوي')+oliveSprig()+'</div>'+
 '<h1>'+dnaName('E-M183')+' <i>·</i> '+tr('A line through time','سلالة عبر الزمن')+'</h1>'+
 '<p>'+intro+' '+tr('The Y chromosome usually passes from father to son. Small changes in its DNA can survive for thousands of years, long before the earliest family records.','ينتقل الكروموسوم '+dnaName('Y')+' عادةً من الأب إلى الابن. وقد تبقى تغيّرات صغيرة في حمضه النووي آلاف السنين، فتعود بنا إلى زمن يسبق أقدم وثائق العائلة.')+'</p></div>'+
 atlasFrame()+
 '<nav class="dnaJumps">'+[['primer','How inheritance works','كيف نرث السلالة'],['findings','The Tunisian sample','العيّنة التونسية'],['deepTime','Genetic timeline','التسلسل الوراثي'],['yemen','The Yemen tradition','رواية اليمن'],['familyPath','Family records','وثائق العائلة']].map(([k,en,ar])=>'<button type="button" data-section="'+k+'">'+tr(en,ar)+icon('down',14)+'</button>').join('')+'</nav>'+
 '<section class="dnaChapter primer" id="primer"><div class="atlasKicker">'+tr('Reading the name','قراءة الرمز')+'</div><h2>'+tr('What is a paternal haplogroup?','ما السلالة الأبويّة؟')+'</h2><p>'+
 tr('A haplogroup is a branch of the human family tree. On the Y chromosome, a change inherited by successive generations can mark a new branch. The letter '+dnaName('E')+' names the larger group. '+dnaName('M183')+' identifies one of the genetic markers within it.',
 'السلالة الوراثيّة فرع من شجرة البشر. وحين تتوارث الأجيال تغيّرًا في الكروموسوم '+dnaName('Y')+' قد يصبح علامة تميّز فرعًا جديدًا. يشير الحرف '+dnaName('E')+' إلى السلالة الكبرى، ويرمز '+dnaName('M183')+' إلى إحدى العلامات الوراثيّة فيها.')+'</p>'+
 '<p>'+tr('People with different surnames can share this marker, and two Maalej families can belong to different paternal branches. The marker alone cannot identify a shared ancestor or tell us how closely two people are related.',
 'قد يتشارك أشخاص من عائلات مختلفة هذه العلامة، وقد تنتمي أسرتان تحملان لقب المعالج إلى سلالتين أبويّتين مختلفتين. ولا تكفي العلامة وحدها لتحديد اسم الجدّ المشترك أو درجة القرابة بين شخصين.')+'</p>'+
 '<div class="docActions">'+dnaSource(ancestryLink,tr('MedlinePlus Genetics · Ancestry testing','ميدلاين بلس · فحوص الأنساب'))+dnaSource(dnaStandards,tr('Genetic Genealogy Standards · §15','معايير علم الأنساب الوراثي · البند 15'))+'</div></section>'+
 evidenceTable()+deepTime()+yemenChapter()+familyPath()+
 '<div class="mapCredits">'+tr('Relief from Mapzen Terrain Tiles. Boundaries from Natural Earth.','تضاريس من Mapzen Terrain Tiles وحدود من Natural Earth.')+
 dnaSource('https://github.com/tilezen/joerd/blob/master/docs/attribution.md',tr('Terrain sources','مصادر التضاريس'))+b('privacy',icon('shield',16)+tr('Privacy','الخصوصية'),'link')+'</div></div>';
 startAtlas();chooseEra(yStop);startFamilyPath();
 for(const btn of $$('.dnaJumps button'))btn.onclick=()=>{
  const node=document.getElementById(btn.dataset.section);
  main.scrollTop+=node.getBoundingClientRect().top-(innerWidth<760?120:97)
 };
}
function yemenChapter(){
 return '<section class="dnaChapter yemen" id="yemen"><div class="atlasKicker">'+tr('Family tradition · Page 8','الرواية العائلية · الصفحة 8')+'</div>'+
 '<h2>'+tr('Could this line have come from Yemen?','هل يمكن أن تكون هذه السلالة قد جاءت من اليمن؟')+'</h2>'+
 '<blockquote lang="ar" dir="rtl">«ليس لديّ لحدّ الآن دليل على أصل عائلة المعالج»</blockquote>'+
 (lang==='en'?'<p class="translated">“So far I have no proof of the origins of the Maalej family.”</p>':'')+
 '<div class="docActions">'+pageLink(8)+pageLink(10)+'</div><div class="originText"><div><h3>'+tr('A much older branch','سلالة أقدم من الهجرة')+'</h3>'+
 '<p>'+tr('The family tradition links Yemen to the migration of the Banu Hilal in the 11th century. E-M183 was already centuries old by then. Its distribution favours a long history in the Maghreb and offers little support for a specifically Yemeni origin.',
 'تربط الرواية العائليّة اليمن بهجرة بني هلال في القرن الحادي عشر. وكانت السلالة '+dnaName('E-M183')+' قد ظهرت قبل ذلك بقرون. ويرجّح توزّعها تاريخًا طويلًا في المغرب الكبير، ولا يسند كثيرًا فرضيّة الأصل اليمنيّ بالتحديد.')+'</p>'+
 '<p>'+tr('An ancestor could still have moved between the two regions. A deed, marriage contract or endowment naming the same person in Yemen and Sfax would help trace such a journey.',
 'ويبقى انتقال أحد الأجداد بين المنطقتين ممكنًا. وقد يساعدنا رسم ملكيّة أو عقد زواج أو وثيقة حبس تربط الشخص نفسه باليمن وصفاقس على تتبّع تلك الرحلة.')+'</p></div>'+
 '<div><h3>'+tr('Samples from the Arabian Peninsula','عيّنات من شبه الجزيرة العربيّة')+'</h3>'+
 '<p>'+tr('In 2008, researchers found no carriers of M81 among 62 men sampled in Yemen. They tested a marker that the 2017 study used for a broader group than M183. A sample this small tells us little about Yemen as a whole, especially centuries ago.',
 'في سنة 2008 لم يجد الباحثون علامة '+dnaName('M81')+' لدى أيّ من الرجال الـ62 في العيّنة اليمنيّة. واستعملت دراسة 2017 هذه العلامة للدلالة على مجموعة أوسع من '+dnaName('M183')+'. ولا تكفي عيّنة بهذا الحجم لوصف سكّان اليمن عمومًا، خصوصًا قبل قرون.')+'</p>'+
 '<p>'+tr('The 2017 study did find a man from Saudi Arabia on a branch also found in Tunisia and Algeria. That shared ancestry leaves both the direction and date of any journey open.',
 'وفي دراسة 2017 وجد الباحثون رجلًا من السعوديّة ينتمي إلى فرع ظهر أيضًا في تونس والجزائر. ولا يحدّد هذا الأصل المشترك اتّجاه الهجرة أو تاريخها.')+'</p></div></div>'+
 '<div class="docActions">'+dnaSource('https://www.nature.com/articles/5201934/figures/1','Cadenas et al. · 2008')+dnaSource(researchPaper,'Solé-Morata et al. · 2017')+
 dnaSource('https://doi.org/10.1038/s41598-021-95144-x','Elkamel et al. · 2021')+'</div></section>'
}
