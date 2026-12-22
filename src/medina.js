// A reading of the family narrative alongside the surviving finding aids and scans.
function medinaLink(){
 return b('medina',icon('book',16)+tr('Read the essay on Haj Mohamed’s journey','اقرأ دراسة رحلة الحاج محمد'),'link medinaLink')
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
  '<p>'+tr('The family can name the man who took his place in Tunisia, the woman that man married and the son who followed him into office. For the traveller himself, the account ends with a destination.',
  'نعرف مَن خلف الحاج محمد في تونس، ومَن تزوّج خليفتُه، وأيّ أبنائه تولّى المشيخة بعده. أمّا الحاج محمد نفسه فآخر ما تخبرنا به الرواية هو وجهة سفره.')+'</p></div>'+
  '<div class="essayBody storyText"><blockquote lang="ar" dir="rtl">«وبعد أن هاجر إلى المدينة المنوّرة سنة 1932، تولّى المشيخة صهره وابن أخته المرحوم الشيخ علي المعالج بساقية الزيت»</blockquote>'+
  (lang==='en'?'<p class="translation">“After he emigrated to Medina in 1932, his son-in-law and sister’s son, the late Sheikh Ali Maalej, took over the office in Sakiet Ezzit.”</p>':'')+
  '<div class="essayCredit">'+tr('Mohamed Maalej, <cite>The Maalej Family Tree</cite>, second edition, Sfax, 2018','محمد المعالج، <cite>شجرة عائلة المعالج</cite>، الطبعة الثانية، صفاقس، 2018')+' · '+pageLink(9)+'</div>'+
  para('The sentence turns on a single verb, <i lang="ar">هاجر</i>. The family remembered a migration. Later readers might reasonably picture a pilgrim on his way to the holy cities. The writer gives us no such scene. He names neither a ship nor a travelling companion, and says nothing about why Haj Mohamed left or how long he stayed.',
  'اختار الراوي فعل «هاجر». هكذا بقي السفر في ذاكرة الأسرة. وقد يخطر ببال القارئ أنّ الحاج محمد كان في طريقه إلى الحجّ، لكنّ النصّ لا يذكر الحجّ في خبر رحيله. لا يسمّي سفينة ولا رفيق سفر، ولا يبيّن لماذا غادر أو كم أقام في المدينة.')+
  para('There is another reason to read the sentence carefully. In the opening pages of the same book, some elders remember Medina as the place their ancestors came from. Here the city is the destination of a particular man in a particular year. Calling his journey a homecoming would decide the question of the family’s origins on his behalf.',
  'وللمدينة المنوّرة موضع آخر في الكتاب. ففي الصفحات الأولى يروي بعض الأجداد أنّ الأسرة قدمت منها. أمّا هنا فهي مقصد رجل معلوم في سنة بعينها. ولو وصفنا سفره بأنّه عودة إلى موطن الأجداد لحسمنا مسألة الأصل بغير دليل.')+
  cites(pp(5,8,9))+
  sub('Which Haj Mohamed?','أيّ حاج محمد؟')+
  para('Start with his father. The branch chart calls him Sheikh Ahmed, son of M’hamed the merchant. The title <i lang="ar">شيخ تراب</i> describes a local administrative office. The family places '+person('b10','Haj Mohamed','الحاج محمد')+' after Ahmed in that office. A search for the traveller should therefore begin with the longer name <span lang="ar" dir="rtl">محمد بن أحمد بن محمد المعالج</span>, allowing for the local spellings امحمد and إحمد.',
  'لنبدأ بالأب. يسمّيه رسم الفرع الشيخ إحمد بن التاجر امحمد، ويصفه بأنّه «شيخ تراب»، وهي خطّة إدارية محلّية. وتذكر العائلة أنّ '+person('b10','Haj Mohamed','الحاج محمد')+' خلف أباه فيها. نبحث إذن عن محمد بن أحمد بن محمد المعالج، ونراعي في قراءة الوثائق صيغتَي «امحمد» و«إحمد» المستعملتين في صفاقس.')+
  para('Even within his household there were two men called Haj Mohamed. The chart gives the same name to his son. It also names four daughters, Habiba, Khadija, Fattouma and '+aycha+'. A passenger entry for “Mohamed Maalej” could fit either generation. A letter that calls one of these women “my daughter” would tell us considerably more.',
  'وفي البيت نفسه رجلان يحملان اسم الحاج محمد، فالرسم يسمّي الابن باسم أبيه. ويذكر أربع بنات هنّ حبيبة وخديجة وفطومة و'+aycha+'. فإذا وجدنا في قائمة ركّاب «محمد المعالج» احتمل الاسم الأب والابن معًا. وقد تكون عبارة «ابنتي» مع اسم إحداهنّ في رسالة أبلغ دلالة من الاسم المجرّد في القائمة.')+
  cites(pp(12,31,34),b('focus|b10',icon('branch',15)+tr('His branch','ذرّيته'),'link'))+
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
  sub('Three houses in Medina','ثلاث دور في المدينة المنوّرة')+
  para('Three years before the reported departure, on 10 July 1929, the French consul in Jeddah described a Tunisian endowment in Medina. On the third page of his letter he counted three houses. There is a particular temptation here. At last we have buildings in the right city, reserved for people from the right country. The consul gives no occupants’ names.',
  'في 10 جويلية 1929، قبل موعد الرحيل كما ترويه العائلة بثلاث سنوات، وصف القنصل الفرنسي بجدّة وقفًا تونسيًّا في المدينة المنوّرة. وفي الصفحة الثالثة من رسالته عدّد ثلاث دور. يسهل أن نتخيّل المسافر في إحداها، فهذه بيوت في المدينة التي قصدها، موقوفة على أبناء بلده. لكنّ القنصل لم يسمِّ ساكنيها.')+
  photo('houses','Extract from the French consul’s letter concerning three houses','مقتطف من رسالة القنصل الفرنسي عن الدور الثلاث','proofSource|jd99-0359',
   '<span lang="fr" dir="ltr">« le wakf propre aux tunisiens se composant de trois maisons »</span><br>'+tr('Jeddah to Beirut, 10 July 1929 · 199PO/1/99, folio 479','من جدّة إلى بيروت، 10 جويلية 1929 · 199PO/1/99، ورقة 479'))+
  para('The letter changes what we should ask for. A decade earlier a report on a Tunisian waqf mentioned papers kept in the <i>Khazina</i>, the treasury. Were these the same properties? An account book with a street, a caretaker or rent payments could help us recognise the houses and trace the people who used them.',
  'تغيّر الرسالة وجهة البحث. فقبلها بعشر سنوات أشار تقرير عن وقف تونسي إلى أوراق محفوظة في «الخزينة». فهل تعلّقت بالدور نفسها؟ قد يرد في دفتر حسابات اسم شارع أو ناظر أو مبلغ كراء، ممّا يعين على تعيين الدور وتتبّع من انتفع بها.')+
  cites(source('jd99-0325',tr('1919 · folio 433','1919 · ورقة 433')),source('jd99-0358',tr('1929 · folios 477–478','1929 · ورقتان 477–478')),source('jd99-0359',tr('Folio 479','ورقة 479')))+
  para('A second trail leads to the distribution of Tunisian funds in the holy cities. A 1935 letter mentions three registers of recipients. A 1937 letter mentions two. The letters survive here, while the lists they describe still have to be found. A payment in Mecca would leave the question of residence in Medina unanswered.',
  'ويقودنا أثر آخر إلى توزيع الصرّة التونسية في الحرمين. تذكر رسالة سنة 1935 ثلاثة دفاتر للمستحقّين، وتذكر أخرى سنة 1937 دفترين. بين أيدينا خبر الدفاتر في المراسلات، أمّا قوائم الأسماء نفسها فما زلنا نطلبها. وحتى لو ثبت قبض مبلغ بمكّة فسيظلّ سؤال الإقامة بالمدينة قائمًا.')+
  cites(source('jd99-0403',tr('Letters · folios 538–539','رسالتان · ورقتان 538–539')),source('ant-3541995','FPC C 32/1/18'))+
  sub('What would settle the question?','بأيّ وثيقة نتقدّم؟')+
  para('If he travelled as a pilgrim, a convoy list is one possibility. The 1929 rules called for names and addresses. Some Sfax residents also applied to travel independently. Begin with the 1932 applications in the 1930–34 file, then look for an embarkation list. An application shows intent. A passenger list could put him aboard. Neither by itself would place him in Medina.',
  'إن سافر حاجًّا فلعلّ اسمه ورد في قائمة القافلة. اشترط تنظيم سنة 1929 تدوين الأسماء والعناوين. وطلب بعض أهالي صفاقس أيضًا السفر فرادى. نبدأ بمطالب سنة 1932 ضمن ملفّ 1930–1934، ثمّ نبحث عن قائمة مَن ركبوا السفينة. يدلّ المطلب على النيّة وقد تثبت القائمة الركوب. ولا يكفي أيّهما لإثبات الوصول إلى المدينة.')+
  cites(source('jd99-0055',tr('Rules · arts. 34–35','الفصلان 34–35')),source('ant-3499844','ANT 3499844'),source('ant-3499876','ANT 3499876'))+
  para('In the family, start with the five households of his children. Ask who kept letters, who read them aloud and whether anyone remembers an address. Photograph both sides of any envelope with its letter. A Medina postmark, a date and a greeting to a daughter by name could connect a place in Arabia with a household in Sfax.',
  'وفي العائلة نبدأ ببيوت أبنائه الخمسة. مَن كان يحتفظ بالرسائل؟ مَن كان يقرؤها على مسامع الأسرة؟ هل بقي في الذاكرة عنوان؟ إذا بقي الظرف فلتُصوَّر جهتاه مع الرسالة. قد يجمع ختم بريد المدينة وتاريخ الرسالة وتحيّة لإحدى البنات باسمها بين موضع في الحجاز وبيت في صفاقس.')+
  para('For now we can identify the man the family meant and the relatives who remained in Tunisia. We cannot yet give him a street in Medina, say whether he returned or name his burial place. The next useful discovery would be the first dated word from him after he left.',
  'نعرف اليوم مَن عنته العائلة بخبر الرحلة، ونعرف أقاربه في تونس. ولا نعرف له بعدُ عنوانًا في المدينة، ولا هل عاد إلى تونس، ولا أين دُفن. وأثمن ما نأمل العثور عليه الآن أوّل خبر مؤرّخ ورد منه بعد الرحيل.')+
  '<div class="essayTools"><h3>'+tr('Continue the search','لمتابعة البحث')+'</h3>'+para('The Arabic request lists file references for the Tunisian National Archives. It downloads as an editable letter. Nothing is sent.','يجمع المطلب العربي مراجع الملفّات المطلوب فحصها لدى الأرشيف الوطني التونسي. يمكن تنزيله وتحريره، ولا يُرسل تلقائيًّا.')+
  '<div class="docActions">'+b('medinaRequest',icon('download',16)+tr('Archive request · Arabic TXT','تنزيل مطلب البحث · نصّ عربي'),'soft')+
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
  'هل يمكن إرشادي إلى شروط الاطّلاع والنسخ ومعاليمه، والتحقّق من المراجع التالية في فهرس ذاكرة؟',
  '١. الملفّ 3496374، FPC A 137/77/3، خصوصًا قرار تسمية علي بن الحاج علي المعالج وأيّ وثيقة تسمّي سلفه وتاريخ مباشرته وسبب الشغور.',
  '٢. الملفّان 3495425 و3495434، FPC A 137/32/1 و137/32/2، للبحث عن النسب الكامل لشيخَي ربع القصر وأيّ قرار نقلة بين ربع القصر وساقية الزيت. لم تثبت مطابقة الاسمين بعد.',
  '٣. الملفّ 3499876، مطالب السفر إلى الحجّ لسنة 1932 ضمن سنوات 1930–1934. هل توجد قوائم للركّاب أو مطالب سفر فردي لأهالي صفاقس وساقية الزيت؟',
  '٤. الملفّ 3492554، استفسارات العائلات عن الحجّاج بين 1928 و1934. والملفّ 3541995، دفتر توزيع الصرّة لسنتي 1933 و1934. هل يرد الاسم مع ذكر الأب أو محلّ الإقامة؟',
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
