// The map marks named places in the accounts. It does not reconstruct exact routes.
const familyHistory=(()=>{
 const towns={
  sfax:[10.7603,34.7406,'Sfax','صفاقس'],
  tunis:[10.1815,36.8065,'Tunis','تونس العاصمة'],
  kairouan:[10.0963,35.6781,'Kairouan','القيروان'],
  sakiet:[10.7703,34.8025,'Sakiet Ezzit','ساقية الزيت'],
  medina:[39.6111,24.4672,'Medina','المدينة المنوّرة']
 };
 const coastCache=new Map();
 function coast(wide,xy){
  if(coastCache.has(wide))return coastCache.get(wide);
  const raw=$('#coast')?.textContent;
  if(!mapData&&raw)mapData=JSON.parse(raw);
  if(!mapData)return '';
  const [west,south,east,north]=wide?[4,16,46,44]:[7,33,14,38];
  let d='';
  for(const [[a,b,c,f],points] of mapData){
   if(c<west||a>east||f<south||b>north)continue;
   let path='',px,py;
   for(let i=0;i<points.length;i+=2){
    const [x,y]=xy(points[i]/1000,points[i+1]/1000);
    if(i&&Math.abs(px-x)+Math.abs(py-y)<.7)continue;
    path+=(path?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);
    px=x;py=y;
   }
   d+=path+'Z';
  }
  coastCache.set(wide,d);
  return d
 }
 function chart(entry){
  const wide=entry.id==='medina';
  const xy=wide?((lon,lat)=>[280+(lon-25)*12.8,190-(lat-30)*15.4]):((lon,lat)=>[280+(lon-10.5)*92,190-(lat-35.7)*113]);
  const points=[entry.from,entry.id];
  const [[x,y],[u,v]]=points.map(key=>xy(...towns[key]));
  const cx=(x+u)/2+(wide?0:entry.id==='tunis'?95:-50),cy=(y+v)/2-(wide?112:8);
  const link='<path d="M'+x+' '+y+'Q'+cx+' '+cy+' '+u+' '+v+'" fill="none" stroke="#93402d" stroke-linecap="round" stroke-width="3" stroke-dasharray="6 7"/>';
  const pins=points.map(key=>{
   const [px,py]=xy(...towns[key]);
   const label=esc(tr(...towns[key].slice(2)));
   const style='left:'+px/5.6+'%;top:'+py/3.8+'%';
   return '<div class="journeyPin '+key+'" data-town="'+key+'" style="'+style+'"><i></i><span dir="'+direction()+'">'+label+'</span></div>'
  }).join('');
  const land=coast(wide,xy);
  const sea=tr('Mediterranean Sea','البحر المتوسّط');
  return '<figure><div class="journeyChart" dir="ltr">'+
   '<svg viewBox="0 0 560 380" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+
   '<defs><pattern id="seaRipple" width="40" height="16" patternUnits="userSpaceOnUse"><path d="M0 8q10 -4 20 0t20 0" fill="none" stroke="#598282" opacity=".18"/></pattern>'+
   '<pattern id="chartGrid" width="74" height="74" patternUnits="userSpaceOnUse"><path d="M0 74V0H74" fill="none" stroke="#675339" stroke-dasharray="3 4" opacity=".25"/></pattern>'+
   '<linearGradient id="chartSand" x2=".7" y2=".8"><stop stop-color="#f7f0db"/><stop offset=".58" stop-color="#f5e9ce"/><stop offset="1" stop-color="#e4cfaa"/></linearGradient>'+
   '<path id="chartCoast" d="'+land+'"/></defs>'+
   '<rect width="560" height="380" fill="#c8deda"/><rect width="560" height="380" fill="url(#seaRipple)"/>'+
   '<use href="#chartCoast" fill="none" stroke="#63928e" stroke-width="13" opacity=".15"/><use href="#chartCoast" fill="none" stroke="#659892" stroke-width="6" opacity=".31"/>'+
   '<use href="#chartCoast" fill="url(#chartSand)" stroke="#907952" stroke-width="1" stroke-linejoin="round"/>'+
   '<rect width="560" height="380" fill="url(#chartGrid)"/>'+link+
   '<g transform="translate(53 53)" fill="#795f3c" stroke="#795f3c" stroke-width=".9"><circle r="20" fill="#fff9e7" opacity=".8"/><circle r="16" fill="none"/>'+
   [0,90,180,270].map(deg=>'<g transform="rotate('+deg+')"><path d="M0 -27L5 0H-5Z" fill="#fff8db"/><path d="M0 -27V0H-5Z"/></g>').join('')+
   '<circle r="3" fill="#fff9e7"/></g>'+
   (!wide?'<g transform="translate(453 191)" fill="#376766" stroke="#376766" stroke-width="1.4"><path d="M-37 0H38L24 10H-25Z"/><path d="M-1 1V-64M-21 -51L33 -8" fill="none"/><path d="M-8 -42Q-8 -19 -27 -7L27 -11Z" fill="#fff9e2"/><path d="M-34 16q9 -3 18 0t18 0t18 0t18 0" fill="none"/></g>':'')+
   '<rect x="7" y="7" width="546" height="366" fill="none" stroke="#886a49" opacity=".46"/>'+
   '</svg><span class="journeyNorth">'+tr('N','ش')+'</span><span dir="'+direction()+'" class="journeySea '+(wide?'wideSea':'')+'">'+sea+'</span>'+pins+
   '</div><figcaption>'+esc(tr(...entry.note))+'</figcaption></figure>'
 }
 // The story is continuous. Changing the map never hides the text.
 const routes=[
  {id:'kairouan',from:'sakiet',note:['Mohamed and his mother Fatma went to Kairouan around 1900.','رحل محمد وأمّه فاطمة إلى القيروان نحو سنة 1900.']},
  {id:'medina',from:'sakiet',note:['The family dates Haj Mohamed’s move from Sakiet Ezzit to Medina to 1932.','تؤرّخ العائلة سفر الحاج محمد من ساقية الزيت إلى المدينة المنوّرة بسنة 1932.']},
  {id:'tunis',from:'sfax',note:['Most of this branch moved to Tunis in the early 1950s. Habib returned to Sfax.','انتقل أغلب أفراد هذا الفرع إلى العاصمة في أوائل الخمسينيّات. وعاد الحبيب إلى صفاقس.']}
 ];
 let selected='kairouan';
 function mapPanel(){
  const controls=routes.map(r=>'<button type="button" data-journey="'+r.id+'" aria-pressed="'+(r.id===selected)+'" aria-controls="familyRoute">'+tr(...towns[r.id].slice(2))+'</button>').join('');
  return '<div class="journeyAtlas"><div class="journeyChooser" role="group" aria-label="'+tr('Choose a destination on the map','اختر وجهة على الخريطة')+'">'+controls+'</div>'+
   '<div id="familyRoute" aria-live="polite" aria-atomic="true">'+chart(routes.find(r=>r.id===selected))+'</div></div>'
 }
 function selectRoute(ev){
  const btn=ev.target.closest('[data-journey]');
  if(!btn)return;
  const r=routes.find(route=>route.id===btn.dataset.journey);
  if(!r)return;
  selected=r.id;
  $$('.journeyChooser button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.journey===selected)));
  $('#familyRoute').innerHTML=chart(r)
 }
 function scan(page,en,ar,cl){
  const image=images.x['q'+page],title=tr(en,ar);
  if(!image||base.privatePages?.includes(page))return '';
  return '<figure class="storyPrint '+cl+'">'+b('media|q'+page,
   '<img '+(page===38?'fetchpriority="high"':'loading="lazy"')+' src="'+image+'" alt="'+esc(title)+'"><i>'+icon('expand',16)+'</i>',
   'storyEnlarge',tr('Enlarge','تكبير')+' · '+title)+'<figcaption>'+title+' '+pageLink(page)+'</figcaption></figure>'
 }
 function notes(pages,extra=''){
  const links=pages.filter(n=>images.p[n]&&!base.privatePages?.includes(n)).map(pageLink).join('');
  return '<details class="storyNotes"><summary>'+tr('Sources','المصادر')+'</summary><div>'+links+'</div>'+extra+'</details>'
 }
 function relative(id,en,ar){
  const p=get(id),label=tr(en,ar);
  return p&&!p.privateProfile?b('person|'+id,esc(label),'storyName',tr('Open profile','عرض الملفّ')+' · '+label):esc(label)
 }
 function introduction(){
  return '<section data-era="origins" class="storyOpening"><div class="storyText"><div class="storyKicker">'+crest()+tr('Family history · Oral traditions','تاريخ العائلة · الروايات الشفوية')+'</div>'+
   '<h1 id="storyTitle">'+tr('The Maalejs of Sfax','آل المعالج في صفاقس')+'</h1>'+
   '<blockquote>'+tr('“My father always told me we were from the Hejaz.”','«أمّا والدي فكان دائمًا يقول لي إنّنا من الحجاز.»')+'</blockquote>'+
   '<p>'+tr('Mohamed Maalej remembered his father’s reply. In the version many elders told, a healer came from Medina in the Hejaz. People called him <em>al-Muʿālij</em>, the healer. The family settled first in El Hamma, in southern Tunisia, then in Sfax.',
    'حفظ محمد المعالج جواب أبيه. وفي الرواية التي تناقلها كثير من الأجداد، قدم من المدينة المنوّرة بالحجاز طبيب لُقّب بالمعالج. ونزلت العائلة أوّلًا بالحامّة في جنوب تونس ثمّ انتقلت إلى صفاقس.')+'</p>'+
   '<p>'+tr('Abdelkader Maalej favoured another account. He believed the family came from Yemen with the migration of the Banu Hilal. The resemblance between a name in the oral tradition, al-Maali, and al-Mualla near Aden led Mohamed to wonder whether the two stories could fit together.',
    'ورجّح عبد القادر المعالج رواية أخرى، مفادها أنّ العائلة قدمت من اليمن مع الزحف الهلالي. ولاحظ محمد الشبه بين اسم «المعالي» في إحدى الروايات واسم «المعلّا» قرب عدن، فتساءل عمّا إذا كان للروايتين أصل مشترك.')+'</p>'+
   '<p>'+tr('No deed yet connects a named ancestor to either journey. Maalej and Muʿālij are two ways to write the same Arabic surname, المعالج.',
   'لم نعثر بعد على وثيقة تربط جدًّا معلوم الاسم بأيّ من الرحلتين. وMaalej وMuʿālij طريقتان لكتابة لقب المعالج بالحروف اللاتينية.')+'</p>'+
   notes([5,8,10],'<p>'+tr('The foreword and the account of the family’s origins preserve two different judgments. The map of Aden illustrates one suggestion about the name.','يعرض التقديم وفصل أصل العائلة رأيين مختلفين. وتوضّح خريطة عدن إحدى فرضيات تفسير الاسم.')+'</p>')+'</div>'+
   scan(38,'The walls of Sfax, reproduced from a 1956 publication.','أسوار صفاقس، نقلًا عن كتاب صدر سنة 1956.','storyWall')+'</section>'+
   '<nav class="chapterRow" aria-label="'+tr('Jump to a period','انتقل إلى فترة')+'">'+[
    ['early','1598 · The first mention','1598 · أوّل ذكر'],['family','1700s · Ahmed’s line','القرن 18 · فرع إحمد'],
    ['office','1878 · The sheikhs','1878 · المشايخ'],['journeys','1900–1950s · Journeys','1900–الخمسينيّات · الرحلات'],['archive','2002–2027 · The tree','2002–2027 · الشجرة']
   ].map(([key,en,ar])=>b('chapter|'+key,tr(en,ar),'link')).join('')+'</nav>'
 }
 function children(){
  const sons=[['a1','Haj Ibrahim','الحاج إبراهيم'],['a100','Saïd','سعيد'],['b1','Haj Ahmed','الحاج إحمد'],['b2','M’hamed the merchant','التاجر امحمد']];
  const daughters=[['fatouma','Fatouma','فطومة'],['amna','Amna','آمنة']];
  const list=group=>group.map(r=>relative(...r)).join(tr(', ','، '));
  return '<details class="storyChildren"><summary>'+tr('Haj M’hamed’s six children','أبناء الحاج امحمد الستّة')+'</summary><dl>'+
   '<dt>'+tr('With Khadija Maalej','من خديجة المعالج')+'</dt><dd>'+list(sons)+'</dd>'+
   '<dt>'+tr('With Aouicha Ayadi','من عويشة العيّادي')+'</dt><dd>'+list(daughters)+'</dd></dl>'+
   b('focus|root1',icon('branch',16)+tr('Explore this branch','تصفّح هذا الفرع'),'link')+'</details>'
 }
 function earlierName(){
  const citation=base.evidence.find(r=>r.key==='sfax1598');
  return '<section class="historySource" data-era="early"><div class="historyQuote">'+
   '<blockquote dir="rtl" lang="ar">«سعيد المعالج من صفاقس»</blockquote>'+
   '<a href="'+esc(citation.url)+'" target="_blank" rel="noopener noreferrer"><img class="saidExcerpt" loading="lazy" src="'+images.x.said1598+'" alt="'+tr('Open the printed passage naming Saïd on page 307','اقرأ نصّ السؤال الذي يذكر سعيدًا في الصفحة 307')+'"></a>'+
   '<span>'+tr('Ibn ʿAẓẓūm, <cite>Kitāb al-Ajwiba</cite> · Vol. 10, p. 307','ابن عظّوم، كتاب الأجوبة · ج 10، ص 307')+'</span></div>'+
   '<div class="storyText"><h2>'+tr('Saïd of Sfax, 1598','سعيد من صفاقس سنة 1598')+'</h2>'+
   '<p>'+tr('In April 1598, Ibrahim al-Anshali asked Ibn ʿAẓẓūm about his son Atiyya. The governor had heard a complaint about payment for a sheep in Souk al-Attarine. The question names “Saïd Maalej of Sfax” as “his wife’s brother”. It is unclear whose wife is meant. The passage gives no name for Saïd’s father or children.',
    'في أفريل 1598، سأل إبراهيم الأنشلي الفقيه ابن عظّوم في شأن ابنه عطيّة بعدما سمع القائد بسوق العطّارين شكوى بشأن ثمن شاة. وورد في السؤال «مع أخي زوجته سعيد المعالج من صفاقس». ولا يتّضح إلى من يعود الضمير. ولم يذكر النصّ اسم أخت سعيد ولا اسم أبيه أو أحد من أبنائه.')+'</p>'+
   '<p>'+tr('<strong>We have yet to establish a family connection between Saïd and Ahmed.</strong>',
    '<strong>لم تثبت بعد صلة نسب بين سعيد وإحمد والد الحاج امحمد.</strong>')+'</p>'+
   '<div class="docActions">'+b('recordPage|'+citation.index,icon('book',16)+tr('The 1598 record','وثيقة سنة 1598'),'soft')+
   dnaSource(citation.url,tr('Read page 307','اقرأ الصفحة 307'))+'</div>'+
   '<div class="citationGroup">'+documentArchive.flag()+documentArchive.btn('said',...archiveTrails.said)+proofDesk.trail('said')+'</div></div>'+
   '<div class="historySearch"><div><h3>'+tr('A clue in the marriage records','خيط في رسوم الزواج')+'</h3><p>'+
   tr('A marriage or inheritance deed naming Saïd’s sister could identify their parents. On Ahmed’s side, the family book asks us to look for three names in other branches around 1700–1730. They are Abdellatif, Mohamed the Qur’an reciter and Ahmed himself.',
   'قد يكشف عقد زواج أخت سعيد أو رسم تركة الأسرة اسم أبيهما. وفي فرع إحمد، دعا مؤلّف الشجرة إلى البحث في الفروع الأخرى بين 1700 و1730 عن ثلاثة أسماء، هي عبد اللطيف والقارئ محمد وإحمد نفسه.')+
   '</p>'+pageLink(40)+'</div><div><h3>'+tr('Five deeds to read next','خمسة رسوم تستحقّ البحث')+'</h3><p>'+
   tr('The Tunisian National Archives catalogue lists five endowment deeds from 1706–1730 in three of the 18 Sfax files. The descriptions give no Maalej name. The deeds could name neighbours, heirs or witnesses.',
   'يُحصي فهرس الأرشيف الوطني خمسة رسوم وقف بين 1706 و1730 في ثلاثة من أصل 18 ملفًّا تخصّ صفاقس. لا يرد لقب المعالج في الفهرس، وقد تذكر الرسوم نفسها أسماء جيران أو ورثة أو شهود.')+
   '</p>'+sfaxLink()+'<details><summary>'+tr('1739 · Sfax in the port registers','1739 · صفاقس في دفاتر الملاحة')+'</summary><p>'+tr('Five charters in the French consular register at Tunis mention Sfax, sometimes written Esfaxe. They show the city’s trading connections. None names a Maalej.','تذكر خمسة عقود في سجلّ القنصلية الفرنسية بتونس صفاقس، وترد أحيانًا بصيغة Esfaxe. تشهد العقود على صلات المدينة التجارية، ولا تسمّي أحدًا من عائلة المعالج.')+'</p>'+documentArchive.btn('trade',...archiveTrails.trade)+'</details></div></div></section>'
 }
 function land(){
  const son=relative('root1','Haj M’hamed','الحاج امحمد'),father=relative('founder','Ahmed Maalej','إحمد المعالج');
  return '<section class="familySpread landSpread" data-era="family"><div class="storyText">'+
   '<div class="eraLabel">'+tr('18th century · Sfax','القرن الثامن عشر · صفاقس')+'</div><h2>'+tr('A question about an inheritance','سؤال عن الميراث')+'</h2>'+
   '<p>'+tr('“Did you inherit a share of the family endowment?” For generations that question helped relatives in Sfax place one another. A share pointed towards the descendants of '+son+', known as <em>al-Muhabbis</em>, the man who set property aside for his family.',
   '«هل لك ميراث من الحُبس؟» بهذا السؤال كان أفراد العائلة في صفاقس يستدلّون على قرابة بعضهم من بعض. فمن كان له نصيب في الحُبس يُحتمل أن يكون من ذرّية '+son+'، الذي عُرف بالمحبّس لأنّه حبّس أملاكًا على عائلته.')+'</p>'+
   '<p>'+tr('His father, '+father+', is the earliest named ancestor in this line. The book puts Ahmed’s birth around 1730 in one passage and 1740 in the chart. We have no record of his birthplace or parents.',
   'وأبوه '+father+' أقدم جدّ نعرف اسمه في هذا الفرع. يقدّر الكتاب مولده بنحو 1730 في النصّ ونحو 1740 في الرسم. ولا نملك قيدًا يحدّد موطنه أو يسمّي والدَيه.')+'</p>'+
   children()+
   '<h3>'+tr('Around 1800 · Other branches','نحو 1800 · فروع أخرى')+'</h3><p>'+
   tr('Another Ahmed appears as the father of the brothers Salem and Ali. The charts also trace lines to Mansour and Hammouda. The documents needed to join these branches to Haj M’hamed’s line have yet to surface.',
   'يظهر إحمد آخر أبًا للأخوين سالم وعلي. وتتّبع الرسوم أيضًا نسل منصور وحمّودة. وما زلنا نبحث عن الوثائق التي تصل هذه الفروع بفرع الحاج امحمد.')+'</p>'+
   notes([8,11,12,40,41])+'</div>'+
   scan(16,'Each fork in the painted tree leads to another household.','تفاصيل من مشجّرة العائلة المرسومة باليد.','storyTree')+'</section>'+
   '<section class="familySpread routeSpread" data-era="documents"><div class="storyText"><div class="eraLabel">1828 – 1873</div>'+
   '<h2>'+tr('Three names in the margin','ثلاثة أسماء في حاشية')+'</h2>'+
   '<p>'+tr('In a commentary on metaphor, Abdelkader Maalej found a family name. His foreword identifies the copyist in January 1828 as Mohamed, son of Haj Mohamed, son of Ahmed Maalej. The manuscript itself has yet to be examined. Its last lines could help distinguish the copyist from his namesakes.',
   'عثر عبد القادر المعالج في حاشية كتاب في علوم الاستعارة على اسم من العائلة. يذكر في التقديم أنّ الناسخ في جانفي 1828 هو محمد بن الحاج محمد بن إحمد المعالج. ونحتاج إلى معاينة خاتمة المخطوط لتمييز الناسخ ممّن يحملون اسمه.')+'</p>'+
   '<h3>'+tr('1873 · A copy of a death record','1873 · نسخة حجّة وفاة')+'</h3><p>'+
   tr('The copy names Haj M’hamed as the son of Ahmed. By the time it was issued in 1873, two of his sons, Haj Ibrahim and Haj Ahmed, had also died. Haj M’hamed’s own death date remains unknown.',
   'تسمّي النسخة الحاج امحمد بن إحمد. وعند استخراجها سنة 1873 كان ابناه الحاج إبراهيم والحاج إحمد قد توفّيا أيضًا. أمّا تاريخ وفاة الحاج امحمد نفسه فمجهول.')+'</p>'+
   '<p>'+tr('The text describes an orchard, possibly on the Téniour road. In Sakiet Ezzit the family remembered a country house, a <em>borj</em>, on land now occupied by El Ons. Only a comparison of boundaries and neighbours can tell us whether the orchard was there.',
   'يصف النصّ جنانًا قد يكون على ثنيّة تنيور. وفي ساقية الزيت تتذكّر العائلة برجًا على أرض أُقيم عليها اليوم حيّ الأنس. ولنعرف إن كان الجنان هناك نحتاج إلى مقارنة الحدود وأسماء الجيران.')+'</p>'+
   '<div class="citationGroup">'+proofDesk.trail('ahmed')+b('recordPage|'+base.evidence.find(r=>r.key==='teniour').index,icon('book',16)+tr('Orchard records','وثائق الجنان'),'link')+'</div>'+
   notes([5,8,9,12,71])+'</div>'+scan(71,'The copy made in 1873. The first lines name father and son.','نسخة سنة 1873. يرد اسم الأب والابن في الأسطر الأولى.','storyDeed')+'</section>'
 }
 function office(){
  const mekni=base.evidence.find(r=>r.url?.includes('AAlexandrina-036191/page/n169/')||r.locator?.includes('AAlexandrina-036191/page/n169/'));
  return '<section class="archiveStrip" data-era="office"><div class="storyText"><div class="eraLabel">1878 – 1879</div><h2>'+tr('A name in the almanac','اسم في تقويم الدولة')+'</h2>'+
   '<img loading="lazy" src="'+images.x.sheikhs+'" alt="'+tr('Si Ahmed Maalej in the list of Sfax sheikhs','سي أحمد المعالج ضمن مشايخ صفاقس')+'"><p>'+
   tr('The state almanac for 1296 AH lists Si Ahmed Maalej fourth among the sheikhs of Sfax. The entry gives his office but omits his father’s name. The family remembered a Sheikh Ahmed, son of M’hamed the merchant. Was this the same man?',
   'يَرِد «سي أحمد المعالج» رابعًا بين مشايخ صفاقس في تقويم سنة 1296 هـ. يحدّد النصّ خطّته ولا يسمّي أباه. وتتذكّر العائلة شيخًا يُدعى إحمد بن التاجر امحمد. فهل هو صاحب الاسم الوارد في التقويم؟')+'</p>'+
   '<div class="citationGroup">'+documentArchive.flag()+documentArchive.btn('sheikhs',...archiveTrails.sheikhs)+'</div></div>'+
   '<div class="storyText"><div class="eraLabel">1885 – 1890</div><h2>'+tr('Forty households','أربعون عائلة')+'</h2><p>'+
   tr('Historian Abdelwahed Mekni counted forty Maalej households in Sfax using records compiled in 1885 and revised in 1890. His table gives a sense of how widely the name was shared in the city. It gives us no way to place all forty households on one tree.',
   'أحصى المؤرّخ عبد الواحد المكني أربعين أسرة تحمل لقب المعالج في صفاقس اعتمادًا على دفاتر أُعدّت سنة 1885 ونُقّحت سنة 1890. يبيّن العدد مدى انتشار اللقب في المدينة، أمّا تحديد صلات القرابة بين هذه الأسر فيحتاج إلى وثائق أخرى.')+'</p><p>'+
   tr('The original folios could show which men lived near one another. Comparing those names with marriage contracts and estate inventories may let us recognise a household in more than one record.',
   'قد تكشف أوراق الدفتر الأصلي أسماء المتجاورين. وبمقارنتها بعقود الزواج ورسوم التركات يمكن تتبّع الأسرة الواحدة في أكثر من وثيقة.')+'</p>'+
   (mekni?b('recordPage|'+mekni.index,icon('book',15)+tr('Mekni · Table 37','المكني · الجدول 37'),'link'):'')+notes([9])+'</div></section>'
 }
 function journeys(){
  const mohamed=relative('d6','Mohamed','محمد'),sheikh=relative('b10','Haj Mohamed ben Ahmed','الحاج محمد بن أحمد'),habib=relative('c18','Habib','الحبيب');
  const event=(en,ar,english,arabic)=>'<h3>'+tr(en,ar)+'</h3><p>'+tr(english,arabic)+'</p>';
  return '<section class="familySpread routeSpread" data-era="journeys"><div class="storyText"><h2>'+tr('Three journeys from Sfax','ثلاث رحلات من صفاقس')+'</h2>'+
   event('Around 1900 · Kairouan','نحو 1900 · القيروان','Around the turn of the century, '+mohamed+' of the Mansour branch moved to Kairouan with his mother Fatma. He returned to Sfax on visits. His cousin Mahmoud travelled the other way, keeping the two households in touch.',
   'قرابة مطلع القرن العشرين انتقل '+mohamed+' من فرع منصور إلى القيروان مع أمّه فاطمة. وظلّ يتردّد على صفاقس ويزوره قريبه محمود في القيروان، فاستمرّ التواصل بين البيتين.')+
   event('1932 · Medina','1932 · المدينة المنوّرة','According to the family history, '+sheikh+' left for Medina. He had held a local office in Tunisia. His nephew and son-in-law Ali succeeded him in Sakiet Ezzit. The records of the office preserve Ali’s name. The search for Haj Mohamed’s arrival in the Hejaz is still open.',
   'يروي كتاب العائلة أنّ '+sheikh+' هاجر إلى المدينة المنوّرة. وكان يتولّى المشيخة في تونس، فخلفه في ساقية الزيت ابن أخته وصهره علي. حفظت وثائق المشيخة اسم علي، وما زلنا نبحث عمّا يوثّق وصول الحاج محمد إلى الحجاز.')+
   medinaLink()+
   event('Early 1950s · Tunis','أوائل الخمسينيّات · تونس العاصمة','Most of Mohamed ben Salem’s branch settled in Tunis. '+habib+' returned to Sfax, where he owned a leather bag factory.',
   'استقرّ أغلب أفراد فرع محمد بن سالم في تونس العاصمة. وعاد '+habib+' إلى صفاقس حيث كان يملك مصنعًا للحقائب الجلدية.')+
   notes([9,31,32,34,41,47,53,54],'<p>'+tr('The accounts put the Kairouan move on either side of 1900. The map joins reported endpoints. The routes themselves remain unknown. Coastlines from Natural Earth.',
   'تختلف الروايات في تحديد الانتقال إلى القيروان بين أواخر القرن التاسع عشر وأوائل القرن العشرين. تصل الخريطة بين الأماكن المذكورة دون تحديد الطريق الفعلي. مصدر السواحل Natural Earth.')+'</p>'+
   '<div class="citationGroup">'+documentArchive.btn('medina',...archiveTrails.medina)+documentArchive.btn('waqf',...archiveTrails.waqf)+'</div>')+
   '</div>'+mapPanel()+'</section>'
 }
 function reunion(){
  const doctor=relative('a6','Dr Mohsen Maalej','الدكتور محسن المعالج'),shopkeeper=relative('a107','Abdelmajid Maalej','عبد المجيد المعالج');
  return '<section class="familySpread reunionSpread" data-era="archive"><div class="storyText"><div class="eraLabel">2002 – 2018</div><h2>'+tr('Names on slips of paper','أسماء على قصاصات ورق')+'</h2>'+
   '<p>'+tr('Some younger Maalejs in Kairouan had never heard of their family’s ties to Sfax.',
    'نشأ بعض شبّان المعالج في القيروان وهم لا يعرفون أنّ أصل عائلتهم من صفاقس.')+'</p>'+
   '<p>'+tr('When a patient shared his surname, '+doctor+' would ask about their relatives after the consultation. He wrote their names on slips of paper for his brother Mohamed. That’s how Mohamed learned of the Kairouan branch.',
    'كان '+doctor+'، إذا جاءه مريض يحمل لقب المعالج، يسأله بعد العلاج عن أهله. وكان يدوّن أسماءهم على قصاصات ورق يسلّمها إلى أخيه محمد الذي كان يُعدّ شجرة العائلة. وهكذا سمع محمد لأوّل مرّة بفرع القيروان.')+'</p>'+
   '<p>'+tr('In 2002, Mohamed visited '+shopkeeper+' at his shop on Rue de la Grande Mosquée in Sfax. Soon, Abdelmajid was sending names to Mohamed in Tunis. The first edition of the family tree appeared in 2007. Relatives then came forward with whole branches to add to the 2018 edition.',
    'وفي سنة 2002، زار محمد '+shopkeeper+' في حانوته بنهج الجامع الكبير بصفاقس. وبدأ عبد المجيد يراسله بما يجمعه من أسماء. وبعد صدور الطبعة الأولى سنة 2007، دلّهما الأقارب على فروع كاملة أُضيفت إلى طبعة 2018.')+'</p>'+
   notes([1,6,7,9,11,40,75],'<p>'+tr('Mohamed kept the names people used at home. On page 7 he explains why a woman known as Douja appears as Douja, without changing it to Khadija.', 'حافظ محمد على الأسماء التي ينادي بها أهل البيت أصحابها. وفي الصفحة السابعة يوضح أنّه إذا وجد اسم «دوجة» كتبه كما هو، من دون أن يغيّره إلى «خديجة».')+'</p>')+'</div>'+'<figure class="storyPrint bookCover">'+b('page|1','<img loading="lazy" src="'+images.p[1]+'" alt="'+tr('Cover of the second edition','غلاف الطبعة الثانية')+'">','storyEnlarge')+'<figcaption>'+tr('Mohamed Maalej · Second edition, Sfax, 2018','محمد المعالج · الطبعة الثانية، صفاقس، 2018')+'</figcaption></figure>'+'</section>'
 }
 function closing(){
  return '<section class="storyClose storyText" data-era="digital"><div class="eraLabel">2027</div><h2>'+tr('A family archive online','أرشيف العائلة على الإنترنت')+'</h2><p>'+
   tr('Mohammed Nabil Mohammed Maalej first heard about the tree from his great-uncle Abdelkader. The 2027 digitization project brings the charts together with deeds, newspapers and family accounts. Relatives can now follow a name back to its source or contribute a missing document.',
   'تعرّف محمد نبيل محمد المعالج على الشجرة أوّل مرّة من عمّ أبيه عبد القادر. ويجمع مشروع الرقمنة لسنة 2027 بين المشجّرات والعقود والصحف وروايات العائلة. ويمكن اليوم تتبّع الاسم إلى مصدره والمساهمة بوثيقة مفقودة.')+'</p>'+
   '<div>'+b('roots',icon('search',16)+tr('Find your roots','اكتشف جذورك'),'solid')+
   b('view|Unfinished',icon('branch',16)+tr('Open questions','أسئلة مفتوحة'),'soft')+
   b('view|Timeline',icon('clock',16)+tr('Family timeline','التسلسل الزمني'),'link')+'</div></section>'
 }
 return function renderHistory(){
  main.innerHTML='<article class="journey" dir="'+direction()+'" lang="'+lang+'" aria-labelledby="storyTitle">'+introduction()+earlierName()+land()+office()+journeys()+reunion()+closing()+'</article>';
  $('.journeyChooser').onclick=selectRoute
 }
})();
function historyView(){familyHistory()}
function openChapter(key){
 if(!/^(origins|early|family|documents|office|journeys|archive|digital)$/.test(key))return;
 if(view!=='History'){rememberSection('History','?chapter='+key);change('History')}
 const item=$('[data-era="'+key+'"]');
 item?.scrollIntoView?.({block:'start'})
}
