function archiveHome(){
 const stats=[
  [people.length,'Profiles','ملفًّا'],
  [roots.length,'Family branches','فرعًا عائليًا'],
  [maxDepth,'Generations','أجيال']
 ];
 const heightClass=lang==='ar'?' inArabic':'';
 main.innerHTML='<div class="frontPage'+heightClass+'" dir="'+direction()+'"><div class="frontBody">'+
 '<div class="overline">'+oliveSprig()+'<span>'+tr('Sfax &nbsp; ✦ &nbsp; Tunisia','صفاقس &nbsp; ✦ &nbsp; تونس')+'</span>'+oliveSprig()+'</div>'+
 '<h1>'+tr('The Maalej Family Tree','شجرة عائلة المعالج')+'</h1>'+
 '<div class="otherTitle" dir="auto" lang="'+tr('ar','en')+'">'+tr('شجرة عائلة المعالج','The Maalej Family Tree')+'</div>'+
 b('roots',icon('search',22)+'<span>'+tr('Find your roots by name','اكتشف جذورك بالاسم')+'</span>','familyFind')+
 '<div class="entryActions">'+b('focus|',icon('fan',19)+tr('Explore the tree','تصفّح الشجرة'),'solid')+
 b('compare|start',icon('branch',17)+tr('Find a relationship','تتبّع القرابة'),'outlineAction')+'</div>'+
 b('view|Summary',stats.map(([n,en,ar])=>'<span><strong>'+fmt(n)+'</strong><small>'+tr(en,ar)+'</small></span>').join(''),'familyFacts',tr('Family statistics','إحصائيات العائلة'))+
 '<div class="foundation">'+b('selectDocs|all',icon('book',16)+'<span class="sourceNames">'+tr('Family accounts, books, deeds, civil records and newspapers','روايات العائلة والكتب والعقود وسجلّات الحالة المدنية والصحف')+'</span><span class="sourceHint">'+tr('Explore our sources','تصفّح المصادر')+'</span>','link')+'</div>'+
 '<div class="openWelcome">'+b('view|Places',icon('pin',15)+tr('Family places','أماكن العائلة'),'link')+'<span>·</span>'+b('contribute',tr('Open source · Everyone can contribute','مشروع مفتوح المصدر · ساهم معنا'),'link')+'</div></div></div>'
}
function branchPicker(){
 modal='roots';
 dialog('<div class="branchPicker" dir="'+direction()+'"><div class="row between"><h2>'+tr('Family branches','فروع العائلة')+'</h2>'+round('cancel','close',tr('Close','إغلاق'))+'</div><p>'+
 tr('Select a branch to open its tree. Page numbers help distinguish ancestors who share a name.','اختر فرعًا لعرض شجرته. تساعد أرقام الصفحات على التمييز بين الأجداد الذين يحملون الاسم نفسه.')+'</p>'+
 '<div class="pickRoots">'+roots.map(p=>b('focus|'+p.id,'<span class="swatch g'+p.group+'"></span><span class="grow">'+
 '<strong>'+esc(name(p))+'</strong><small>'+tr('Page ','ص ')+(p.page||'—')+' · <bdi>'+esc(other(p))+'</bdi></small></span><span>'+fmt(p.size)+'</span>'+icon(tr('right','left'),16),'branchRoot')).join('')+'</div>'+
 '<div class="docActions">'+b('focus|',tr('Full tree','الشجرة كاملة'),'solid')+b('view|Summary',tr('Family statistics','إحصائيات العائلة'),'link')+'</div></div>','branchList')
}
