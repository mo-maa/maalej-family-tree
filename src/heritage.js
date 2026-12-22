// The shared site is redacted before publication. These presentation settings are local.
let discreet=false;
try{discreet=sessionStorage.getItem('maalej.discreet')==='on'}catch{}
function privacySettings(){
 modal='privacy';
 const open=base.publicEdition;
 const status=open?tr('Public edition','النسخة العامّة'):tr('Family copy','نسخة عائلية');
 const settings=open?tr('Known children’s entries are marked Private. The public files omit their names, dates and identifying notes. Scans that name them are withheld. Many entries have no recorded birth date, so please flag any that need attention.','تظهر عبارة «محجوب» في ملفات الأطفال المعروفين. حُذفت أسماؤهم وتواريخهم والملاحظات التي تعرّف بهم من الملفات العامّة، وحُجبت صور الصفحات التي تذكرهم. لا نعرف تواريخ ميلاد كثير من الأفراد، فأعلمونا بأيّ ملفّ يحتاج إلى مراجعة.'):
  tr('This family copy contains personal records and scans. Keep it with trusted relatives. Use the public edition when sharing outside the family.','تحتوي هذه النسخة العائلية على ملفات شخصية وصور وثائق. احتفظوا بها في نطاق العائلة واستعملوا النسخة العامّة للمشاركة خارجها.');
 dialog('<div class="privacyCard" dir="'+direction()+'"><div class="row between"><small>'+status+'</small>'+round('cancel','close',tr('Close','إغلاق'))+'</div>'+
 '<h2>'+tr('Privacy in the archive','الخصوصية في الأرشيف')+'</h2><p>'+settings+'</p>'+
 '<h3>'+tr('Your profile or photograph','ملفّك الشخصي أو صورتك')+'</h3>'+
 '<p>'+tr('Ask the family archivist to remove a name, date or photograph. You can also start a request directly from a profile. A request file stays with you until you share it privately.','يمكنك طلب حجب اسم أو تاريخ أو صورة من أمين الأرشيف مباشرةً من ملفّ الشخص. يبقى الطلب لديك إلى أن ترسله بصفة خاصة.')+'</p>'+
 b('protect',icon('shield',17)+tr('Prepare a privacy request','إعداد طلب خصوصية'),'solid')+
 '<h3>'+tr('On a shared screen','عند مشاركة الشاشة')+'</h3>'+
 '<p>'+tr('Hide the DNA contributor’s name on this tab and start the tree with four generations. This setting changes the display only. Anyone can still expand the tree.','أخفِ اسم صاحب نتيجة الفحص في هذه النافذة وافتح الشجرة بأربعة أجيال. يتغيّر العرض فقط، ويستطيع أيّ شخص توسيع الشجرة.')+'</p>'+
 b('discreet',icon(discreet?'check':'shield')+tr(discreet?'Shared screen on · Turn off':'Use shared screen mode',discreet?'وضع المشاركة مفعّل · إيقاف':'تفعيل وضع المشاركة'),'soft')+
 '<p>'+tr('Notes and drafts stay on your device. Keep personal DNA files out of submissions. The DNA page explains one reported Y-chromosome marker.','تبقى الملاحظات والمسودّات على جهازك. لا تُرفق ملفات الحمض النووي الشخصية بأيّ طلب. تشرح صفحة الحمض النووي علامة واحدة على كروموسوم Y.')+'</p></div>','heritageDialog')
}
function toggleDiscreet(){
 discreet=!discreet;
 try{sessionStorage.setItem('maalej.discreet',discreet?'on':'off')}catch{}
 depth=discreet?4:99;
 if(discreet)lineFocus='';
 closePanel();render();privacySettings()
}
function evidenceTable(){
 const rows=samples.slice(0,5).map(([en,ar,x,y,n,total])=>{
  const percent=(100*n/total).toFixed(1);
  return '<li'+(en==='Tunisia'?' class="localSample"':'')+'><span>'+tr(en,ar)+'</span><span class="rateRail" aria-hidden="true"><i style="width:'+percent+'%"></i></span><bdi>'+fmt(n)+' / '+fmt(total)+'</bdi><strong><bdi>'+percent+'%</bdi></strong></li>'
 }).join('');
 return '<section class="dnaChapter dnaEvidence" id="findings"><div class="atlasKicker">'+tr('Tunisia in the Maghreb','تونس والمغرب الكبير')+'</div>'+
 '<h2>'+tr('What did researchers find in Tunisia?','ماذا وجد الباحثون في تونس؟')+'</h2><div class="dnaSplit"><div>'+
 '<p>'+tr('In a 2017 study, 33 of 91 men in the Tunisian sample carried E-M183. The study grouped them by country. It gives no separate figure for Sfax or the Maalej family.','في دراسة سنة 2017 حمل 33 رجلًا من أصل 91 من العيّنة التونسية السلالة E-M183. جُمعت البيانات حسب البلد ولم تُنشر نسبة خاصة بصفاقس أو بعائلة المعالج.')+'</p>'+
 '<p>'+tr('Each bar shows the share of one sample. Oran is a city sample in Algeria. The counts cannot tell us what fraction of anyone’s ancestry is North African.','يبيّن كلّ شريط نسبة حاملي العلامة في عيّنة واحدة. وتخصّ عيّنة وهران مدينة في الجزائر. ولا تحدّد هذه الأرقام نسبة أصول أيّ فرد من شمال إفريقيا.')+'</p>'+
 dnaSource(researchPaper,tr('Read the 2017 study','اقرأ دراسة 2017'))+'</div><figure><figcaption>'+tr('E-M183 carriers in each sample','حاملو E-M183 من مجموع أفراد كلّ عيّنة')+'</figcaption><ul>'+rows+'</ul></figure></div>'+
 '<div class="evidenceTriad">'+[
 [tr('Genetic evidence','الدليل الوراثي'),tr('The marker occurs across the Maghreb. A single family result follows just one father-to-son line.','توجد العلامة في أنحاء المغرب الكبير. تخصّ هذه النتيجة خطًّا واحدًا من الآباء إلى الأبناء.')],
 [tr('Written record','الوثيقة'),tr('The 1873 copy names Ahmed as Haj M’hamed’s father. It gives no birthplace for Ahmed.','تذكر نسخة سنة 1873 إحمد بصفته والد الحاج امحمد، ولا تُحدّد أين وُلد إحمد.')+pageLink(71)],
 [tr('Oral tradition','الرواية الشفوية'),tr('The family book preserves stories of Yemen and the Hejaz. No record yet connects Ahmed to either place.','يحفظ كتاب العائلة روايات عن اليمن والحجاز. ولم تظهر بعد وثيقة تربط إحمد بأيّ منهما.')+pageLink(8)]
 ].map(([label,copy])=>'<div><h3>'+label+'</h3><p>'+copy+'</p></div>').join('')+'</div></section>'
}
function protectedPage(n){
 if(!base.privatePages?.includes(+n))return false;
 dialog('<article dir="'+direction()+'"><div class="row between"><small>'+pageNumber(n)+'</small>'+round('cancel','close',tr('Close','إغلاق'))+'</div>'+
 '<h2>'+tr('A private family page','صفحة خاصّة بالعائلة')+'</h2><p>'+tr('This scan includes a protected profile. The page reference is retained so the family can check it in the original book.','تتضمّن هذه الصفحة ملفًّا محجوبًا. أبقينا رقمها لتتمكّن العائلة من مراجعتها في الكتاب الأصلي.')+'</p>'+b('privacy',icon('shield')+tr('Privacy settings','إعدادات الخصوصية'),'soft')+'</article>');
 return true
}
