// The Arabic source and the digital edition have distinct credits.
function editionInfo(){
 modal='edition';
 dialog('<article class="editionCopy" dir="'+direction()+'"><div class="row between"><small>'+
 tr('Sfax · The family archive','صفاقس · أرشيف العائلة')+'</small>'+round('cancel','close',tr('Close','إغلاق'))+
 '</div><h2>'+tr('How we trace the family','كيف نتتبّع تاريخ العائلة')+'</h2>'+
 '<p>'+tr('Family accounts, deeds, civil records, books and newspapers each tell part of the story. We compare names, dates and relatives before linking a record to a person. When sources disagree, the entry explains what remains uncertain.','لكلّ من روايات العائلة والعقود وسجلّات الحالة المدنية والكتب والصحف نصيب من الحكاية. نقارن الأسماء والتواريخ وصلات القرابة قبل ربط وثيقة بشخص، ونبيّن مواضع الشكّ عند اختلاف المصادر.')+'</p>'+
 '<div class="docActions">'+b('selectDocs|contracts',tr('Deeds & marriages','العقود والزواج'),'soft')+b('selectDocs|reading',tr('Books & press','كتب وصحافة'),'soft')+b('selectDocs|archives',tr('Archives','الأرشيف'),'soft')+'</div>'+
 '<div class="bookCredit">'+b('page|1','<img alt="'+tr('Book cover','غلاف الكتاب')+'" src="'+images.t[1]+'">','cover')+
 '<div><h3>'+tr('The 2018 family book','كتاب العائلة لسنة 2018')+'</h3><p>'+tr('Professor Mohamed Maalej compiled <em>The Maalej Family Tree</em> in Sfax. The charts digitized here come from the second edition of January 2018.','أعدّ الأستاذ الدكتور محمد المعالج كتاب <em>شجرة عائلة المعالج</em> بصفاقس. رُقمنت الرسوم من الطبعة الثانية الصادرة في جانفي 2018.')+'</p>'+
 b('page|1',icon('book',15)+tr('Original title page','صفحة العنوان'),'link')+'</div></div>'+
 '<h3>'+tr('Digitizing the family record','رقمنة سجلّ العائلة')+'</h3><p>'+tr('Mohammed Nabil Mohammed Maalej initiated this digital edition. The printed charts were transcribed into searchable Arabic and English entries. Page references open the original scans where they can be shared.','بادر محمد نبيل محمد المعالج إلى رقمنة هذا العمل. حُوّلت المشجّرات المطبوعة إلى سجلّات قابلة للبحث بالعربية والإنجليزية، وتفتح الإحالات صور الصفحات الأصلية المتاحة للمشاركة.')+'</p>'+
 '<p>'+tr('On page 77, the author asks younger generations to record births and correct mistakes. Anyone can help document the tree or add a source to the archive. Mohammed Maalej reviews contributions before publication.','دعا المؤلف الأجيال القادمة في الصفحة 77 إلى تسجيل المواليد وتصحيح الأخطاء. يمكن للجميع المساهمة في الشجرة أو إضافة مصدر إلى الأرشيف. يراجع محمد المعالج المساهمات قبل النشر.')+'</p>'+geoOpen()+
 '<div class="docActions">'+b('page|77',icon('book',16)+tr('Read page 77','قراءة الصفحة 77'),'link')+
 b('contribute',icon('add',16)+tr('Contribute','شارك'),'solid')+b('privacy',icon('shield',16)+tr('Privacy','الخصوصية'),'link')+'</div></article>','editionDialog')
}
function uiLabel(s){
 if(lang!=='ar')return s;
 return ({Close:'إغلاق',Cancel:'إلغاء',Download:'تنزيل','Zoom out':'تصغير','Zoom in':'تكبير','Reset zoom':'إعادة ضبط التكبير','Fit to screen':'ملاءمة الشاشة',
 'Rotate page':'تدوير الصفحة','Show or hide details':'إظهار التفاصيل أو إخفاؤها','Close artifact':'إغلاق العارض','Previous artifact':'السابق','Next artifact':'التالي','Fit page':'ملاءمة الصفحة','Tree layout':'طريقة عرض الشجرة','Visible generations':'الأجيال الظاهرة','Family branches and downloads':'فروع العائلة والتنزيلات','Switch chart and profile names between Arabic and Latin script':'تبديل لغة العرض بين العربية والإنجليزية','Search people':'البحث عن فرد','Previous page':'الصفحة السابقة','Next page':'الصفحة التالية','Close panel':'إغلاق اللوحة',
 Story:'السيرة',Family:'العائلة',Sources:'المصادر',Notes:'الملاحظات',Gallery:'المعرض',Index:'الفهرس',Births:'الولادات',Deaths:'الوفيات',Stories:'القصص',Updates:'الجديد','Fan chart':'مروحة',Wheel:'دائرة','Keep a copy':'حفظ نسخة','Interactive archive · HTML':'الأرشيف التفاعلي · HTML','Full tree · GEDCOM':'الشجرة الكاملة · GEDCOM','Name index · CSV':'فهرس الأسماء · CSV','Print family summary':'طباعة ملخّص العائلة','Places in the archive':'الأماكن في الأرشيف','Generations shown':'الأجيال المعروضة'})[s]||s
}
