// The Arabic source and the digital edition have distinct credits.
function editionInfo(){
 modal='edition';
 dialog('<article class="editionCopy" dir="'+direction()+'"><div class="row between"><small>'+
 tr('Sfax · The family archive','صفاقس · أرشيف العائلة')+'</small>'+round('cancel','close',tr('Close','إغلاق'))+
 '</div><h2>'+tr('About this archive','عن هذا الأرشيف')+'</h2>'+
 '<p>'+tr('This site was inspired by <em>The Maalej Family Tree</em>, written by Professor Mohamed Maalej. Mohammed Ameen Maalej took it upon himself to expand and digitize the book’s work, using the latest AI innovation to enrich it. This effort cannot be sustained by one person. Contributions from other family members are needed. Family members, please reach out to <a href="mailto:admin@maalej.org">admin@maalej.org</a> to contribute.','استُلهم هذا الموقع من كتاب <em>شجرة عائلة المعالج</em> الذي ألّفه الأستاذ محمد معالج. أخذ محمد أمين معالج على عاتقه توسيع عمل الكتاب ورقمنته، مستعينًا بأحدث ابتكارات الذكاء الاصطناعي لإثرائه. لا يمكن لشخص واحد أن يواصل هذا الجهد بمفرده. نحتاج إلى مساهمات أفراد العائلة الآخرين. يرجى من أفراد العائلة التواصل عبر <a href="mailto:admin@maalej.org">admin@maalej.org</a> للمساهمة.')+'</p>'+
 '<div class="docActions">'+b('selectDocs|contracts',tr('Deeds & marriages','العقود والزواج'),'soft')+b('selectDocs|reading',tr('Books & press','كتب وصحافة'),'soft')+b('selectDocs|archives',tr('Archives','الأرشيف'),'soft')+'</div>'+
 '<div class="bookCredit">'+b('page|1','<img alt="'+tr('Book cover','غلاف الكتاب')+'" src="'+images.t[1]+'">','cover')+
 '<div><h3>'+tr('The 2018 family book','كتاب العائلة لسنة 2018')+'</h3><p>'+tr('Professor Mohamed Maalej compiled <em>The Maalej Family Tree</em> in Sfax. Its second edition appeared in January 2018.','أعدّ الأستاذ الدكتور محمد معالج كتاب <em>شجرة عائلة المعالج</em> بصفاقس. وصدرت طبعته الثانية في جانفي 2018.')+'</p>'+
 b('page|1',icon('book',15)+tr('Original title page','صفحة العنوان'),'link')+'</div></div>'+
 '<h3>'+tr('Digitizing the family record','رقمنة سجل العائلة')+'</h3><p>'+tr('Mohammed Ameen Maalej began digitizing the second edition’s charts. You can search the tree in Arabic or English and open the scanned pages where privacy permits.','بادر محمد أمين معالج إلى رقمنة مشجرات الطبعة الثانية. يمكن البحث في الشجرة بالعربية والإنجليزية والاطلاع على صور الصفحات التي تسمح الخصوصية بنشرها.')+'</p>'+
 geoOpen()+
 '<div class="docActions">'+b('contribute',icon('add',16)+tr('Contribute','شارك'),'solid')+b('privacy',icon('shield',16)+tr('Privacy','الخصوصية'),'link')+'</div></article>','editionDialog')
}
function uiLabel(s){
 if(lang!=='ar')return s;
 return ({Close:'إغلاق',Cancel:'إلغاء',Download:'تنزيل','Zoom out':'تصغير','Zoom in':'تكبير','Reset zoom':'إعادة ضبط التكبير','Fit to screen':'ملاءمة الشاشة',
 'Rotate page':'تدوير الصفحة','Show or hide details':'إظهار التفاصيل أو إخفاؤها','Close artifact':'إغلاق العارض','Previous artifact':'السابق','Next artifact':'التالي','Fit page':'ملاءمة الصفحة','Tree layout':'طريقة عرض الشجرة','Visible generations':'الأجيال الظاهرة','Family branches and downloads':'فروع العائلة والتنزيلات','Switch chart and profile names between Arabic and Latin script':'تبديل لغة العرض بين العربية والإنجليزية','Search people':'البحث عن فرد','Previous page':'الصفحة السابقة','Next page':'الصفحة التالية','Close panel':'إغلاق اللوحة',
 Story:'السيرة',Family:'العائلة',Sources:'المصادر',Notes:'الملاحظات',Gallery:'المعرض',Index:'الفهرس',Births:'الولادات',Deaths:'الوفيات',Stories:'القصص',Updates:'الجديد','Fan chart':'مروحة',Wheel:'دائرة',Hierarchy:'التسلسل العائلي','Keep a copy':'حفظ نسخة','Interactive archive · HTML':'الأرشيف التفاعلي · HTML','Full tree · GEDCOM':'الشجرة الكاملة · GEDCOM','Name index · CSV':'فهرس الأسماء · CSV','Print family summary':'طباعة ملخّص العائلة','Places in the archive':'الأماكن في الأرشيف','Generations shown':'الأجيال المعروضة'})[s]||s
}
