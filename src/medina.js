// A reading of the family narrative alongside the surviving finding aids and scans.
function medinaLink(){
 return b('medina',icon('book',16)+tr('Read the essay on Haj Mohamed’s journey','اقرأ دراسة رحلة الحاج محمد'),'link medinaLink')
}
function medinaFiles(){
 return '<div class="medinaFiles">'+
  dnaSource(researchFile('Maalej-Medina-1932.pdf'),tr('Research brief · PDF','ملفّ البحث · PDF'))+
  dnaSource(researchFile('Maalej-Medina-sources.csv'),tr('44 references · CSV','44 إحالة · CSV'))+
  dnaSource(researchFile('Medina-enquiry-ar.txt'),tr('Medina enquiry · Arabic TXT','طلب بحث للمدينة · نصّ عربي'))+'</div>'
}
function medinaFinding(inArchive=false){
 const links=inArchive?medinaLink()+proofDesk.trail('medina'):medinaLink()+documentArchive.btn('medina','Key records','الوثائق الأساسية')+
  documentArchive.btn('passage','Passenger lists','قوائم الركّاب')+documentArchive.btn('residence','Residence & estates','الإقامة والتركات');
 return '<section class="medinaFinding"><div class="medinaKicker">'+tr('Sakiet Ezzit · 1932','ساقية الزيت · 1932')+
  '<span>'+tr('Journey unconfirmed','الرحلة بانتظار التوثيق')+'</span></div><h2>'+tr('The search for Haj Mohamed ben Ahmed','البحث عن الحاج محمد بن أحمد المعالج')+'</h2><p>'+
  tr('The family says the sheikh left for Medina. His son was Haj Mohamed <b>ben Mohamed</b>. We have found no independent confirmation that either man reached Medina.',
  'تروي العائلة أنّ الشيخ رحل إلى المدينة. أمّا ابنه فهو الحاج محمد <b>بن محمد</b>. لم نعثر بعد على وثيقة مستقلّة تثبت وصول أيّ منهما إلى المدينة.')+
  '</p>'+(inArchive?'':'<div class="medinaMilestones">'+[
   ['jd89-0047','1931','A count of 385 Tunisians in Medina predates the reported move.','إحصاء 385 تونسيًّا بالمدينة سبق الرحيل المروي.'],
   ['uq-382-2','1932','The Foria reached Jeddah. The notice names no passengers.','وصلت «فوريا» إلى جدّة. خلا الخبر من أسماء الركّاب.'],
   ['uq-686-8','1938','A residence law asked earlier arrivals when they came. No declaration found.','طُلب من المقيمين السابقين ذكر تاريخ القدوم. لم نجد تصريح الشيخ.']
  ].map(([id,year,en,ar])=>b('proofSource|'+id,'<bdi>'+year+icon('book',15)+'</bdi><span>'+tr(en,ar)+'</span>','milestoneSource')).join('')+'</div>')+
  '<div class="medinaActions">'+links+'</div></section>'
}
function medinaView(){
 const pp=(...pages)=>pages.map(pageLink).join('');
 const source=(id,label)=>b('proofSource|'+id,icon('book',15)+'<bdi>'+esc(label)+'</bdi>','link');
 const record=(locator,label)=>{
  const r=base.evidence.find(x=>x.locator?.startsWith(locator));
  return r?b('recordPage|'+r.index,icon('book',15)+'<bdi>'+label+'</bdi>','link'):''
 };
 const cites=(...refs)=>'<div class="essayCites">'+refs.join('')+'</div>';
 const person=(id,en,ar)=>b('person|'+id,tr(en,ar),'storyName');
 const para=(en,ar)=>'<p>'+tr(en,ar)+'</p>';
 const sub=(en,ar)=>'<h2>'+tr(en,ar)+'</h2>';
 const photo=(asset,en,ar,act,caption)=>'<figure class="essayImage '+asset+'">'+b(act,'<img src="'+images.x[asset]+'" alt="'+esc(tr(en,ar))+'" loading="lazy">','essayZoom')+'<figcaption>'+caption+'</figcaption></figure>';
 const ali=person('b6','Ali','علي'),aycha=person('b598','Aïchoucha','عيشوشة');
 main.innerHTML='<article class="journey medinaEssay" lang="'+lang+'" dir="'+direction()+'">'+
  '<div class="essayTop">'+b('chapter|journeys',icon('return',15)+tr('Family history','تاريخ العائلة'),'link')+crest()+b('archive|medina',tr('Medina records','وثائق المدينة')+icon('book',15),'link')+'</div>'+
  '<div class="essayHeader"><div class="eraLabel">'+tr('Sakiet Ezzit · 1932','ساقية الزيت · 1932')+'</div>'+
  '<h1>'+tr('Haj Mohamed’s journey to Medina','رحلة الحاج محمد إلى المدينة المنوّرة')+'</h1>'+
  '<p>'+tr('In 1932, the family remembers, Haj Mohamed ben Ahmed Maalej left Sakiet Ezzit for Medina. We know who took his place in Tunisia. Can a ship’s register or a list kept by a judge tell us what became of him?',
  'تروي العائلة أنّ الحاج محمد بن أحمد المعالج غادر ساقية الزيت سنة 1932 قاصدًا المدينة المنوّرة. نعرف من خلفه في تونس. فهل نجد في دفتر ركّاب أو كشفٍ أقرّه قاضي المدينة ما يدلّنا على مصيره؟')+'</p></div>'+
  '<div class="essayBody storyText"><blockquote lang="ar" dir="rtl">«وبعد أن هاجر إلى المدينة المنوّرة سنة 1932، تولّى المشيخة صهره وابن أخته المرحوم الشيخ علي المعالج بساقية الزيت»</blockquote>'+
  (lang==='en'?'<p class="translation">“After he emigrated to Medina in 1932, his son-in-law and sister’s son, the late Sheikh Ali Maalej, took over the office in Sakiet Ezzit.”</p>':'')+
  '<div class="essayCredit">'+tr('Mohamed Maalej, <cite>The Maalej Family Tree</cite>, second edition, Sfax, 2018','محمد المعالج، <cite>شجرة عائلة المعالج</cite>، الطبعة الثانية، صفاقس، 2018')+' · '+pageLink(9)+'</div>'+
  para('The verb is <i lang="ar">هاجر</i>, “he emigrated”. The family remembered a move. The account gives no reason for it, names no port and says nothing of a pilgrimage. Our last detail about him concerns the office he left behind.',
  'الفعل الذي اختاره الراوي هو «هاجر». هكذا حفظت العائلة خبر انتقاله. لا يذكر النصّ سبب السفر ولا ميناء الركوب ولا يقول إنّه خرج للحجّ. وآخر ما نعرفه عنه يتعلّق بالمشيخة التي تركها.')+
  para('In the opening pages of the same book, some elders remember Medina as the place their ancestors came from. Here it is the destination of one man. His journey cannot settle the separate question of the family’s origins.',
  'وفي مطلع الكتاب يروي بعض الأجداد أنّ الأسرة قدمت من المدينة المنوّرة. أمّا في هذا الخبر فالمدينة مقصد رجل بعينه. وتظلّ مسألة أصل العائلة قائمة بذاتها.')+
  cites(pp(5,8,9))+
  sub('Two men called Haj Mohamed','الأب والابن يحملان الاسم نفسه')+
  '<div class="medinaKin">'+
   '<div><strong>'+tr('Father · the reported traveller','الأب · المسافر في رواية العائلة')+'</strong>'+
   person('b10','Haj Mohamed ben Ahmed Maalej','الحاج محمد بن أحمد المعالج')+
   '<span>'+tr('Son of Sheikh Ahmed and grandson of M’hamed the merchant. He held local office in Sakiet Ezzit.','ابن الشيخ إحمد وحفيد التاجر امحمد. تولّى المشيخة في ساقية الزيت.')+'</span></div>'+
   '<div><strong>'+tr('Son · no travel established','الابن · لم يثبت سفره')+'</strong>'+
   person('b594','Haj Mohamed ben Mohamed Maalej','الحاج محمد بن محمد المعالج')+
   '<span>'+tr('Grandson of Sheikh Ahmed. His own children include Jamel Eddine, Ahmed and Abdessalem.','حفيد الشيخ إحمد. من أبنائه جمال الدين وأحمد وعبد السلام.')+'</span></div></div>'+
  para('On the chart, both men carry the title <i>Haj</i>. The name immediately after <i>ben</i> separates them. For the elder, look for <span lang="ar" dir="rtl">محمد بن أحمد بن امحمد المعالج</span>. For his son, look for <span lang="ar" dir="rtl">محمد بن محمد بن أحمد المعالج</span>. Even the full name needs a second clue, such as the town or a relative.',
  'ورد لقب «الحاج» مع الاسمين في المشجّرة. ويفصل بين الرجلين اسم الأب بعد «بن». نبحث عن محمد بن أحمد بن امحمد المعالج للأب، ومحمد بن محمد بن أحمد المعالج للابن، مع مراعاة صيغتَي «إحمد» و«امحمد». وحتى مع تطابق النسب نحتاج إلى قرينة أخرى، كاسم البلدة أو أحد الأقارب.')+
  para('The elder also had four daughters, Habiba, Khadija, Fattouma and '+aycha+'. A power of attorney signed by the younger Mohamed on his father’s behalf could put both men on one page. Who signed, and for whom, would matter as much as the names.',
  'وللأب أربع بنات هنّ حبيبة وخديجة وفطومة و'+aycha+'. وقد يجتمع الاسمان في رسم وكالة إذا ناب الابن عن أبيه. عندئذٍ يهمّنا أن نعرف من أمضى وعمّن ناب بقدر ما يهمّنا ضبط الاسمين.')+
  cites(pp(12,31,34),b('focus|b10',icon('branch',15)+tr('The elder’s branch','ذرّية الأب'),'link'))+
  photo('b6','Portrait of Sheikh Ali ben Haj Ali Maalej','صورة الشيخ علي بن الحاج علي المعالج','media|xb6',
    tr('Sheikh Ali, Haj Mohamed’s nephew and successor.','الشيخ علي، ابن أخت الحاج محمد وخليفته.')+' '+pageLink(36))+
  para('The family explains the double relationship in the opening sentence. '+ali+' was the son of Haj Mohamed’s sister. He also married his cousin Aïchoucha. The notes on Ali’s chart pair his brothers Ahmed and Habib with her sisters Habiba and Fattouma. Three sisters married three brothers. A marriage contract in any one of these households could preserve the father’s full name or record who acted for him in his absence.',
  'ويفسّر الرسم القرابة المزدوجة الواردة في بداية الرواية. كان '+ali+' ابن أخت الحاج محمد، وتزوّج عيشوشة بنت خاله. وتذكر ملاحظات الرسم أنّ أخويه أحمد والحبيب تزوّجا أختيها حبيبة وفطومة على الترتيب. ثلاث أخوات تزوّجن ثلاثة إخوة. وقد يحفظ عقد زواج في أحد هذه البيوت اسم الأب كاملًا أو يذكر مَن ناب عنه إن كان غائبًا.')+
  cites(pp(32,34),proofDesk.btn('ali',tr('Ali’s parentage','نسب الشيخ علي')))+
  sub('A problem with the dates','تاريخان يصعب الجمع بينهما')+
  para('The book places Sheikh Ahmed among the officials of Sfax in 1877, yet it dates his death to the early nineteenth century. Both statements cannot describe the same life as written. A slip of a century is possible. A confusion between namesakes is possible too. Abdelkader’s foreword and the narrative draw on the same family article, so repeating the succession in both places does little to settle the date.',
  'يضع الكتاب الشيخ إحمد بين مشايخ صفاقس سنة 1877، ثمّ يذكر وفاته في «أوائل القرن التاسع عشر». ولا يستقيم التاريخان في سيرة واحدة كما وردا. قد يكون الخطأ في تعيين القرن، وقد يكون ثمّة التباس بين رجلين. ويحيل تقديم عبد القادر والمتن إلى المقال العائلي نفسه، فلا يكفي تكرار خبر الخلافة فيهما لحسم التاريخ.')+
  para('One contemporary source does name a Si Ahmed Maalej. He appears fourth among the sheikhs of Sfax in the almanac for 1296 AH (1878–79). There is no patronymic. And the Tunisian National Archives catalogue offers two different ways to be misled by a good match.',
  'في مصدر معاصر نجد بالفعل اسم «سي أحمد المعالج» رابعًا بين مشايخ صفاقس في تقويم 1296 هـ (1878–1879)، من دون اسم الأب. وفي فهرس الأرشيف الوطني التونسي مثالان آخران على ما قد يلتبس علينا رغم تقارب الأسماء.')+
  cites(pp(5,9),source('alm-103',tr('Almanac · p. 101','التقويم · ص 101')))+
  para('A file for Rubʿ al-Qasr gives all three names, Mohamed ben Ahmed ben Mohamed Maalej. Beside it is a file on Ahmed Maalej’s appointment there. The district differs from Sakiet Ezzit. A transfer order could reconcile the places. Another file, covering 1924–30, names a Mohamed ben Ahmed Maalej among the sheikhs of two religious lodges in Sfax. Here it is the meaning of “sheikh” that changes. Both identifications remain open.',
  'يورد ملفّ مشيخة ربع القصر الاسم الثلاثي محمد بن أحمد بن محمد المعالج. ويجاوره ملفّ في تسمية أحمد المعالج في الخطّة نفسها. ربع القصر غير ساقية الزيت، وقد يفسّر قرار نقلة اختلاف المكان إن وُجد. وفي ملفّ آخر بين 1924 و1930 نجد محمد بن أحمد المعالج ضمن شيخَي زاويتين في صفاقس. هنا يختلف مدلول كلمة «شيخ». ولا نزال نجهل هل المسافر أحد هذين الرجلين.')+
  cites(source('ant-3495425','FPC A 137/32/1'),source('ant-3495434','FPC A 137/32/2'),record('FPC-D-0150','FPC D 150/3/2'))+
  para('The strongest place to begin is the successor’s file. Its title names Ali ben Haj Ali Maalej and Sakiet Ezzit together. Its 44 papers span 1927–49. The key passage would be a dated appointment naming the man Ali replaced. Even that discovery would establish a change of office in Tunisia. We would still need to follow Haj Mohamed abroad.',
  'أقوى ما نبدأ به ملفّ الخليفة، إذ يجمع عنوانه بين علي بن الحاج علي المعالج وساقية الزيت. وتمتدّ وثائقه الأربع والأربعون من 1927 إلى 1949. ونبحث بينها عن قرار تسمية مؤرّخ يسمّي سلف علي. وحتى لو وجدناه فسيثبت انتقال المشيخة في تونس، ويبقى علينا تتبّع أثر الحاج محمد خارجها.')+
  cites(source('ant-3496374','FPC A 137/77/3 · 3496374'),proofDesk.trail('sheikhs'))+
  sub('Before he left, a list in Medina','قبل الرحيل بعام، قائمة في المدينة')+
  para('On 30 June 1931, a delegate named Hadj Hamdi wrote to the French chargé d’affaires in Jeddah. He had spent fifteen days in Medina trying to count the North Africans living there. He reported 385 Tunisians among 1,314 people. His account tells us how he found them.',
  'في 30 جوان 1931 كتب المندوب الحاج حمدي إلى القائم بالأعمال الفرنسي بجدّة. وكان قد أمضى خمسة عشر يومًا في المدينة المنوّرة يُحصي المقيمين فيها من أهل المغرب. وعدّ بينهم 385 تونسيًّا من جملة 1,314 شخصًا. وشرح في تقريره كيف اهتدى إليهم.')+
  para('The head of the Maghrebi community showed Hamdi the lists used to divide income from charitable endowments, or <i>waqfs</i>. The beneficiaries’ names appeared each year. Each year the city’s judge endorsed the lists. Hamdi thought those names could help establish the origins of residents who lacked identity papers.',
  'أطلع شيخ المغاربة الحاج حمدي على كشوف توزيع ريع الأوقاف. وكانت أسماء المستحقّين ترد فيها كلّ سنة، ويؤشّر عليها قاضي المدينة. ورأى حمدي أنّ هذه الكشوف قد تعين على إثبات أصل المقيمين الذين فقدوا أوراق هويّتهم.')+
  para('That count comes a year too early. The sheikh who helped Hamdi was acting for the local community in Medina. There is no evidence connecting that office to our sheikh in Sakiet Ezzit. What we need are the lists from 1932 onwards. A repeated entry alongside the same relatives could tell us more than a single signature.',
  'سبق هذا الإحصاء موعد الرحيل المروي بعام. وشيخ المغاربة الذي أعان حمدي كان يتولّى شأن جماعته في المدينة. ولا دليل يربط تلك الخطّة بشيخ ساقية الزيت. نبحث إذن عن الكشوف من سنة 1932 فصاعدًا. وقد يكون لتكرار الاسم مع الأقارب أنفسهم دلالة أقوى من إمضاء منفرد.')+
  cites(source('jd89-0046',tr('Hamdi’s letter · 30 June 1931','رسالة حمدي · 30 جوان 1931')),source('jd89-0047',tr('Medina count · folio 73','إحصاء المدينة · ورقة 73')))+
  sub('The ship in the Jeddah column','باخرة في أخبار ميناء جدّة')+
  para('The 8 April 1932 issue of <cite>Umm al-Qura</cite> carries a brief entry from Jeddah. A French steamer, the <i>Foria</i>, had arrived from Algeria with 962 Maghrebi pilgrims. The newspaper gives us a ship and a passenger count. It gives us no names.',
  'في عدد 8 أفريل 1932 من جريدة «أمّ القرى» خبر قصير من جدّة. رست الباخرة الفرنسية «فوريا» قادمة من الجزائر وعلى متنها 962 حاجًّا من بلاد المغرب. حفظ لنا الخبر اسم السفينة وعدد الحجّاج وغابت عنه أسماؤهم.')+
  photo('foria','The Foria in the Jeddah arrivals column','خبر وصول فوريا في أخبار ميناء جدّة','proofSource|uq-382-2',
    tr('Umm al-Qura, issue 382, p. 2 · 8 April is the publication date.','أمّ القرى، العدد 382، ص 2 · 8 أفريل تاريخ نشر الخبر.'))+
  para('Why look for a Tunisian on a ship reported from Algeria? In 1932 pilgrims from three North African territories shared a voyage. Historian Luc Chantre writes that most Tunisian pilgrims embarked in Tunis. He spells the ship’s name <i>Floria</i>. His figure of 92 Tunisian arrivals at Jeddah covers the entire season. We cannot say how many of the 92 were aboard.',
  'كيف نبحث عن تونسيّ في باخرة قادمة من الجزائر؟ اشترك في رحلة سنة 1932 حجّاج من ثلاثة أقطار مغاربية. ويذكر المؤرّخ لوك شانتر أنّ أغلب التونسيّين ركبوا من تونس، ويكتب اسم الباخرة «فلوريا». أمّا عدد التونسيّين الذين أحصاهم في جدّة، وهو 92، فيخصّ الموسم كلّه. ولا نعلم كم منهم ركب هذه الباخرة.')+
  cites(source('uq-382-2',tr('Jeddah arrivals','القادمون إلى جدّة')),source('chantre-1932',tr('Chantre · pp. 102–103','شانتر · ص 102–103')),source('uq-384-2',tr('Port statistics','إحصاء الميناء')))+
  para('The family account leaves open whether he travelled independently. The Jeddah lists could cover both possibilities. In 1929 the passport office was instructed to record pilgrims <em>and other passengers</em> ship by ship. In Tunis, the rules called for an address and a numbered slip. A matching number could connect an application to a sailing, even where a clerk abbreviated the name.',
  'لا نعلم إن سافر ضمن قافلة أو بمفرده. وقد تتّسع قوائم ميناء جدّة للاحتمالين. فقد نصّت تعليمات سنة 1929 على أن تقيّد دائرة الجوازات أسماء «الحجّاج والركّاب» لكلّ باخرة على حدة. وفي تونس اشترط التنظيم عنوان المسافر ورقم الوصل. وقد يصل ذلك الرقم بين المطلب والرحلة وإن اختصر الكاتب الاسم.')+
  para('One document could be particularly revealing. Under the Algerian rules of 1930, an official was to call the roll before the return voyage and send a signed report of those absent to the governor-general. We still have to establish whether that procedure covered Tunisians on the joint voyage and whether a copy survives. A missed sailing could also mean illness, delay or another route home.',
  'ومن أخصّ الوثائق التي نطلبها محضر الغائبين. أوجب التنظيم الجزائري سنة 1930 المناداة على الركّاب قبل العودة وإرسال محضر ممضى بأسماء الغائبين إلى الحاكم العام. لم نتحقّق بعد من شمول هذا الإجراء تونسيّي الرحلة المشتركة أو بقاء نسخة من المحضر. وقد يتخلّف المسافر لمرض أو تأخّر أو لأنّه اختار طريقًا آخر للعودة.')+
  cites(source('uq-221-2',tr('Passport order · item 3','تعليمات الجوازات · البند 3')),source('ant-3499876',tr('Applications · 1930–34','مطالب السفر · 1930–1934')),source('jd99-0055',tr('Tunis · arts. 34–36','تونس · الفصول 34–36')),source('jd99-0090',tr('Algeria · arts. 85, 89, 94','الجزائر · الفصول 85 و89 و94')),source('anom-16h-96','GGA 16H/96'))+
  para('One apparent match falls away on reading the whole line. The first entry on a list of 21 North Africans given free passage home on the <i>Phrygie</i>, dated 26 April 1933, reads “Djouadou M’hamed ben Ahmed”. The father’s name fits. The surname is Djouadou. This entry belongs to neither Mohamed Maalej.',
  'وفي قائمة مؤرّخة في 26 أفريل 1933 تخصّ 21 شخصًا من أهل المغرب أُعيدوا مجّانًا على باخرة «فريجيا»، يرد أوّل اسم هكذا «<bdi>Djouadou M’hamed ben Ahmed</bdi>». يوافق اسم الأب ما نبحث عنه، لكنّ اللقب هو «<bdi>Djouadou</bdi>». نستبعد هذا القيد عن الأب والابن معًا.')+
  cites(source('jd99-0574',tr('Return list · folio 778','قائمة العودة · ورقة 778')),documentArchive.btn('passage','Passenger records','وثائق الركّاب'))+
  sub('Who lived in the three houses?','مَن سكن الدور الثلاث؟')+
  para('A French consul’s letter of 10 July 1929 describes three houses in Medina belonging to a Tunisian endowment. It leaves the occupants unnamed. A later rental account or a letter bearing a street address might connect one of those houses to a family.',
  'تصف رسالة القنصل الفرنسي في 10 جويلية 1929 ثلاث دور في المدينة تابعة لوقف تونسي. أغفل الوصف أسماء قاطنيها. وقد يربط دفتر كراء لاحق أو عنوان على ظرف رسالة إحدى هذه الدور بأسرة بعينها.')+
  photo('houses','Extract from the French consul’s letter concerning three houses','مقتطف من رسالة القنصل الفرنسي عن الدور الثلاث','proofSource|jd99-0359',
   '<span lang="fr" dir="ltr">« le wakf propre aux tunisiens se composant de trois maisons »</span><br>'+tr('Jeddah to Beirut, 10 July 1929 · 199PO/1/99, folio 479','من جدّة إلى بيروت، 10 جويلية 1929 · 199PO/1/99، ورقة 479'))+
  cites(source('jd99-0325',tr('1919 · folio 433','1919 · ورقة 433')),source('jd99-0358',tr('1929 · folios 477–478','1929 · ورقتان 477–478')),source('jd99-0359',tr('Folio 479','ورقة 479')))+
  para('Separate records trace funds sent from Tunisia to the holy cities. A Saudi notice of 27 July 1934 says Medina’s share went to local officials for distribution by committees. The detailed instructions about heirs that follow concern Mecca. In Tunis, a catalogue describes a distribution book from 1933–34. We do not yet know whether it names anyone in Medina or overlaps with the lists Hamdi consulted.',
  'وتتعلّق وثائق أخرى بالصرّة المرسلة من تونس إلى الحرمين. جاء في بلاغ سعودي بتاريخ 27 جويلية 1934 أنّ حصّة المدينة أُحيلت إلى جهاتها المختصّة لتوزّعها لجان محليّة. أمّا تفصيل أحكام الورثة في بقيّة البلاغ فيخصّ مكّة. وفي تونس يصف الفهرس دفتر توزيع لسنتي 1933 و1934. ولا نعلم هل يسمّي أحدًا بالمدينة أو يتقاطع مع الكشوف التي اطّلع عليها حمدي.')+
  para('In 1935, French officials sought a count of North Africans living in the Hijaz to establish nationality. Three documents in Tunis concern this proposal. A completed roll has yet to surface. Letters about the Tunisian funds mention three registers in 1935 and two in 1937. They leave us with references to the lists, still without the names.',
  'وفي سنة 1935 طلبت السلطات الفرنسية إحصاء المقيمين بالحجاز من أهل المغرب لإثبات جنسيّاتهم. تتعلّق بالمشروع ثلاث وثائق في تونس، ولم نعثر على ما يثبت إنجازه. وتذكر مراسلات الصرّة ثلاثة دفاتر سنة 1935 ودفترين سنة 1937، ولا تزال قوائم الأسماء نفسها غائبة عنّا.')+
  cites(source('uq-502-2',tr('Medina’s share · 1934','حصّة المدينة · 1934')),source('ant-3541995','FPC C 32/1/18'),source('ant-3492808','FPC A 289/15'),source('jd99-0403',tr('Letters · 1935 and 1937','مراسلات 1935 و1937')))+
  sub('A form that asked when he arrived','استمارة تسأل عن تاريخ القدوم')+
  para('If Haj Mohamed still lived in Medina in 1938 as a foreign resident, a new law asked him to recall the date he arrived. Article 24 gave foreigners resident before 1356 AH four months to report to the police. They had to give their birthplace, age, occupation, former home, current address and the names of relatives living with them. Police announced implementation in March.',
  'لو ظلّ الحاج محمد مقيمًا بالمدينة سنة 1938 بصفة أجنبيّ، لكان عليه أن يذكر متى قدم. أمهلت المادة 24 من نظام الإقامة الأجانب المقيمين من قبل سنة 1356 هـ أربعة أشهر للتعريف بأنفسهم لدى الشرطة. وطُلب منهم ذكر محلّ الولادة والعمر والمهنة والمسكن السابق والعنوان الجديد وأسماء أفراد الأسرة المقيمين معهم. وأعلنت الشرطة في مارس بدء التطبيق.')+
  para('A declaration with the right father’s name and an address in Sakiet Ezzit could carry the story beyond the family book. No such declaration has been located. Court notices offer another possibility. A 1936 rule required announcements for estates the court administered, so silence in the newspaper cannot answer where or when he died.',
  'قد يفتح تصريح يجمع بين اسم الأب وعنوان بساقية الزيت فصلًا من سيرته لم يرد في كتاب العائلة. لم نعثر عليه بعد. ولنا أن نبحث أيضًا في إعلانات المحاكم، إذ أوجب نظام سنة 1936 الإعلان عن التركات التي تباشر المحكمة ضبطها وقسمتها. لذلك لا يحسم غياب الخبر من الجريدة تاريخ الوفاة أو مكانها.')+
  cites(source('uq-686-8',tr('Residence law · article 24','نظام الإقامة · المادة 24')),source('uq-694-4',tr('Police notice · 1938','إعلان الشرطة · 1938')),source('uq-602-2',tr('Estates · article 115','التركات · المادة 115')),documentArchive.btn('residence','Residence records','وثائق الإقامة'))+
  sub('Where the evidence ends','إلى أين وصل البحث؟')+
  para('We searched machine readings of all 53 issues of <cite>Umm al-Qura</cite> from 1932 and checked relevant passages against the scans. We also examined Jeddah correspondence and catalogues in Tunis. Handwriting and damaged print can defeat a text search. A catalogue entry may describe hundreds of papers without naming the people in them.',
  'بحثنا في النصوص المقروءة آليًّا لأعداد «أمّ القرى» الثلاثة والخمسين الصادرة سنة 1932 وراجعنا المقاطع المعنيّة في صور الصفحات. وفحصنا مراسلات جدّة وفهارس تونس. قد يتعذّر على الآلة تمييز الخطّ اليدوي أو الطباعة التالفة. وقد يصف الفهرس مئات الوثائق دون تسمية من ورد فيها.')+
  para('In the family, start with the five households of his children. Ask who kept letters, who read them aloud and whether anyone remembers an address. Photograph both sides of any envelope with its letter. A Medina postmark, a date and a greeting to a daughter by name could connect a place in Arabia with a household in Sfax.',
  'وفي العائلة نبدأ ببيوت أبنائه الخمسة. مَن كان يحتفظ بالرسائل؟ مَن كان يقرؤها على مسامع الأسرة؟ هل بقي في الذاكرة عنوان؟ إذا بقي الظرف فلتُصوَّر جهتاه مع الرسالة. قد يجمع ختم بريد المدينة وتاريخ الرسالة وتحيّة لإحدى البنات باسمها بين موضع في الحجاز وبيت في صفاقس.')+
  '<div class="medinaVerdict"><strong>'+tr('Still unconfirmed','ما لم يثبت بعد')+'</strong>'+
  para('No independent record found so far confirms the elder Mohamed’s ship, arrival or residence in Medina, a return to Tunisia, or the date and place of his death or burial. Nothing we found places his son on the journey.',
  'لم نعثر على وثيقة مستقلّة تعيّن سفينة الأب أو تثبت وصوله إلى المدينة وإقامته فيها أو عودته إلى تونس أو تاريخ وفاته ومكانها أو موضع دفنه. ولم نجد ما يدلّ على سفر الابن.')+'</div>'+
  '<div class="essayTools"><h3>'+tr('Continue the search','لمتابعة البحث')+'</h3>'+
  para('The research brief includes draft enquiries for Medina, Tunis and Aix-en-Provence. The source list separates inspected pages from files still to be consulted.',
  'يضمّ ملفّ البحث مسوّدات لمراسلة جهات في المدينة وتونس وإيكس آن بروفانس. وتفصل قائمة المصادر بين الصفحات التي فحصناها والملفّات التي ما زلنا نطلبها.')+
  medinaFiles()+
  '<div class="docActions">'+b('medinaRequest',icon('download',16)+tr('Tunis enquiry · Arabic TXT','مطلب إلى الأرشيف التونسي · نصّ عربي'),'soft')+
  b('medinaClue',icon('add',16)+tr('Share a family clue','شارك بقرينة عائلية'),'solid')+'</div>'+
  cites(documentArchive.btn('medina',...archiveTrails.medina),documentArchive.btn('waqf',...archiveTrails.waqf),proofDesk.trail('medina'))+
  '</div>'+b('chapter|journeys',icon('return',15)+tr('Return to the family history','العودة إلى تاريخ العائلة'),'link')+'</div></article>'
}
function medinaRequest(){
 const content=[
  'إلى إدارة الأرشيف الوطني التونسي',
  'الموضوع: طلب الاطّلاع على وثائق مشيخة ساقية الزيت والسفر إلى الحجاز في مطلع الثلاثينيّات',
  'تحيّة طيّبة وبعد،',
  'أبحث في سيرة الحاج محمد بن الشيخ أحمد بن محمد المعالج من جهة صفاقس. تذكر رواية عائلية أنّه غادر إلى المدينة المنوّرة سنة 1932 وأنّ علي بن الحاج علي المعالج خلفه في مشيخة ساقية الزيت. الغرض التحقّق من الهويّة والتواريخ، ولا نعلم بعد إن كان السفر في إطار الحجّ.',
  'والده الشيخ أحمد، أمّا ابنه فهو الحاج محمد بن محمد بن أحمد المعالج. أرجو التمييز بينهما وذكر صفة كلّ شخص في القيد.',
  'هل يمكن إرشادي إلى شروط الاطّلاع والنسخ ومعاليمه، والتحقّق من المراجع التالية في فهرس ذاكرة؟',
  '١. الملفّ 3496374، FPC A 137/77/3، خصوصًا قرار تسمية علي بن الحاج علي المعالج وأيّ وثيقة تسمّي سلفه وتاريخ مباشرته وسبب الشغور.',
  '٢. الملفّان 3495425 و3495434، FPC A 137/32/1 و137/32/2، للبحث عن النسب الكامل لشيخَي ربع القصر وأيّ قرار نقلة بين ربع القصر وساقية الزيت. لم تثبت مطابقة الاسمين بعد.',
  '٣. الملفّ 3499876، مطالب السفر إلى الحجّ لسنة 1932 ضمن سنوات 1930–1934. هل توجد قوائم للركّاب أو مطالب سفر فردي لأهالي صفاقس وساقية الزيت؟',
  '٤. الملفّ 3492554، استفسارات العائلات عن الحجّاج بين 1928 و1934. والملفّ 3541995، دفتر توزيع الصرّة لسنتي 1933 و1934. هل يرد الاسم مع ذكر الأب أو محلّ الإقامة؟',
  '٥. الملفّ 3492808 من السلسلة FPC A 289/15، المتعلّق بمشروع إحصاء أهل شمال إفريقيا المقيمين بالحجاز سنة 1935. هل أُنجز الإحصاء وهل حُفظت كشوف بالأسماء تخصّ المدينة المنوّرة؟',
  'أرجو عند وجود إحالة ذكر رمز الحفظ ورقم الورقة وتاريخها. وترد صيغتا إحمد وامحمد في أوراق الأسرة.',
  'مع خالص الشكر والتقدير،',
  'الاسم والتاريخ ووسيلة المراسلة:'
 ].join('\n\n');
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['\uFEFF',content],{type:'text/plain;charset=utf-8'}));
 a.download='Sakiet-Ezzit-Medina-1932-ar.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function sectionURL(section,suffix=''){
 const slug=({Home:'',Artifacts:'gallery',Timeline:timeMode.toLowerCase(),Mine:'branch'})[section]??section.toLowerCase();
 return '#'+slug+(lang==='ar'?(slug?'-ar':'ar'):'')+suffix
}
function rememberSection(section,suffix=''){
 if(typeof history==='undefined'||location.protocol==='file:')return;
 const url=sectionURL(section,suffix);
 if((location.hash||'#')!==url)history.pushState(null,'',url)
}
function readMedina(){
 if(typeof history!=='undefined'&&location.protocol!=='file:'&&view!=='Medina'&&view!=='Proof'){
  if(view==='History')history.replaceState(null,'',sectionURL(view,'?chapter=journeys'));
  else if(view!=='Records'||filterDocs!=='index')history.replaceState(null,'',sectionURL(view))
 }
 rememberSection('Medina');change('Medina')
}
