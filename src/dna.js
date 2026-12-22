// No personal results in the family dataset, browser storage, or exports.
const dnaSource=(href,name)=>'<a class="recordSource" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">'+esc(name)+icon('expand',14)+'</a>';
const reportLink='https://support.23andme.org/hc/en-us/articles/42958500528535-Getting-Started-With-the-Haplogroup-Reports';
const ancestryLink='https://medlineplus.gov/genetics/understanding/dtcgenetictesting/ancestrytesting/';
const researchPaper='https://doi.org/10.1038/s41598-017-16271-y';
function dnaView(){
 const credit=!discreet&&($('#dnaCredit')||$('#privateLine'));
 const contributor=credit?get(JSON.parse(credit.textContent).profile):null;
 const intro=contributor?tr(
  '<bdi>'+esc(contributor.en)+'</bdi> shared his 23andMe result for this archive. His paternal haplogroup is '+dnaName('E-M183')+'.',
  'شارك '+esc(contributor.ar)+' نتيجة فحصه لدى '+dnaName('23andMe')+' مع أرشيف العائلة. وينتمي إلى السلالة الأبويّة '+dnaName('E-M183')+'.'):
  tr('E-M183 is a paternal haplogroup found across the Maghreb.','تنتشر السلالة الأبويّة E-M183 في بلدان المغرب الكبير.');
 main.innerHTML='<div class="library genetics" dir="'+direction()+'">'+
 '<div class="dnaHead"><div class="atlasKicker">'+oliveSprig()+tr('Paternal ancestry','النسب الأبوي')+oliveSprig()+'</div>'+
 '<h1>'+dnaName('E-M183')+' <i>·</i> '+tr('A line through time','سلالة عبر الزمن')+'</h1>'+
 '<p>'+intro+' '+tr('A son typically inherits his Y chromosome from his father. Small differences in its DNA let us trace that line back through generations.','يرث الابن عادةً كروموسوم '+dnaName('Y')+' من أبيه. وتتيح لنا فروق صغيرة في الحمض النووي لهذا الكروموسوم تتبّع خطّ الآباء عبر الأجيال.')+'</p></div>'+
 atlasFrame()+
 '<nav class="dnaJumps">'+[['primer','How inheritance works','كيف نرث السلالة'],['findings','Tunisian evidence','الدليل التونسي'],['deepTime','Older branches','الفروع الأقدم'],['yemen','The Yemen question','رواية اليمن'],['familyPath','Named ancestors','أسماء الأجداد']].map(([k,en,ar])=>'<button type="button" data-section="'+k+'">'+tr(en,ar)+icon('down',14)+'</button>').join('')+'</nav>'+
 '<section class="dnaChapter primer" id="primer"><div class="atlasKicker">'+tr('Reading the name','قراءة الرمز')+'</div><h2>'+tr('What does E-M183 tell us?','ماذا يخبرنا الرمز E-M183؟')+'</h2><p>'+
 tr('A paternal haplogroup is a branch of the human family tree defined by shared changes in Y-chromosome DNA. In E-M183, E names the broader branch and M183 identifies a genetic marker on the Y chromosome.',
 'السلالة الأبويّة فرع من شجرة البشر يجمع أشخاصًا يتشاركون تغيّرات في الحمض النووي للكروموسوم '+dnaName('Y')+'. في الرمز '+dnaName('E-M183')+' يشير الحرف '+dnaName('E')+' إلى الفرع الأكبر، ويدلّ '+dnaName('M183')+' على علامة وراثيّة في هذا الكروموسوم.')+'</p>'+
 '<p>'+tr('Most of the Y chromosome passes from father to son with little change. A new mutation can arise and pass to later generations, marking a smaller branch. Following those markers takes us back through a father, his father and the fathers before them.',
 'ينتقل معظم الكروموسوم '+dnaName('Y')+' من الأب إلى الابن دون تغيّر يُذكر. وقد تظهر طفرة جديدة تنتقل إلى الأجيال اللاحقة فتميّز فرعًا أصغر. وبتتبّع هذه العلامات نعود من الأب إلى أبيه ثمّ إلى آبائه من قبله.')+'</p>'+
 '<p>'+tr('One result describes one paternal line. Other Maalej branches may have different histories, and families with other surnames can share this marker.','تصف نتيجة فرد واحد خطًّا أبويًّا واحدًا. وقد تختلف أصول فروع عائلة المعالج، كما يمكن أن تشترك عائلات تحمل ألقابًا أخرى في هذه العلامة.')+'</p>'+
 '<div class="docActions">'+dnaSource(ancestryLink,tr('MedlinePlus Genetics · Y-DNA','ميدلاين بلس · وراثة الكروموسوم Y'))+dnaSource(reportLink,tr('23andMe · Paternal haplogroups','23andMe · السلالات الأبويّة'))+'</div></section>'+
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
 '<div class="docActions">'+pageLink(8)+pageLink(10)+'</div><div class="originText"><div><h3>'+tr('What the evidence favours','ما ترجّحه الأدلّة')+'</h3>'+
 '<p>'+tr('E-M183 fits a long paternal history in the Maghreb. It gives little support on its own to a specifically Yemeni origin. The branch was already old when the Banu Hilal moved into North Africa in the 11th century. A later journey could still be part of this family’s history.',
 'ينسجم E-M183 مع تاريخ أبوي طويل في المغرب الكبير. ولا يقدّم بمفرده دليلًا قويًّا على أصل يمني بالتحديد. كانت السلالة موجودة قبل هجرة بني هلال إلى شمال إفريقيا في القرن الحادي عشر. وتبقى رحلة لاحقة ممكنة في تاريخ العائلة.')+'</p>'+
 '<p>'+tr('The 2017 study identified a man from Saudi Arabia on a smaller branch also found in Tunisia and Algeria. A paternal lineage can cross the Red Sea or the Mediterranean many times. It cannot tell us which road a particular ancestor took, or whether other family lines reached Sfax from Yemen.',
 'وجدت دراسة 2017 رجلًا من السعودية ينتمي إلى فرع أدقّ وُجد أيضًا في تونس والجزائر. وقد يعبر أفراد السلالة البحر الأحمر أو المتوسّط مرّات عديدة. ولا تكشف العلامة طريق جدّ بعينه، أو ما إذا وصلت فروع أخرى إلى صفاقس من اليمن.')+'</p></div>'+
 '<div><h3>'+tr('What the samples can tell us','ماذا تقول العيّنات؟')+'</h3>'+
 '<p>'+tr('In a separate study published in 2008, researchers found no M81 carriers among 62 men sampled in Yemen. The study looked at M81, a broader classification than the M183 marker in the 2017 paper. The sample was small. It cannot stand for everyone in Yemen today or centuries ago.',
 'في دراسة مستقلّة سنة 2008، لم يجد الباحثون علامة M81 لدى 62 رجلًا من اليمن. بحثت الدراسة في M81، وهو تصنيف أوسع من علامة M183 في بحث 2017. وهذه العيّنة الصغيرة لا تمثّل كلّ أهل اليمن اليوم أو قبل قرون.')+'</p>'+
 '<p>'+tr('The next useful clue would be a deed, marriage record or endowment that names the same ancestor and links him to both places. A similar place name alone cannot make that connection.',
 'ما قد يقرّبنا من الإجابة رسم ملكيّة أو عقد زواج أو وثيقة حبس تذكر الجدّ نفسه وتربطه بالمكانين. ولا يكفي تشابه أسماء الأماكن لإثبات الصلة.')+'</p></div></div>'+
 '<div class="docActions">'+dnaSource('https://www.nature.com/articles/5201934/figures/1','Cadenas et al. · 2008')+dnaSource(researchPaper,'Solé-Morata et al. · 2017')+
 dnaSource('https://doi.org/10.1038/s41598-021-95144-x','Elkamel et al. · 2021')+'</div></section>'
}
