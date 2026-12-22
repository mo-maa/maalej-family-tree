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
  const mekni=base.evidence.find(r=>r.url?.includes('AAlexandrina-036191/page/n169/')||r.locator?.includes('AAlexandrina-036191/page/n169/'));
  const table=mekni?b('recordPage|'+mekni.index,icon('book',15)+tr('Abdelwahed Mekni, table 37','عبد الواحد المكني، الجدول 37'),'link'):'';
  return '<section class="storyOpening"><div class="storyText"><div class="storyKicker">'+crest()+tr('Family history','تاريخ العائلة')+'</div>'+
   '<h1 id="storyTitle">'+tr('The Maalejs of Sfax','عائلة المعالج في صفاقس')+'</h1>'+
   '<p>'+tr('In 1885, forty households in Sfax shared the Maalej name. One question helped relatives place each other on the family tree.',
   'سنة 1885، كانت في صفاقس أربعون أسرة تحمل لقب المعالج. ولمعرفة الفرع الذي ينتمي إليه أحد الأقارب، كانوا يسألونه أحيانًا سؤالًا واحدًا.')+'</p>'+
   '<blockquote>'+tr('“Did you inherit a share of the family endowment?”','«هل لك ميراث من الحُبس؟»')+'</blockquote>'+
   notes([8,9],table)+'</div>'+scan(38,'The walls of Sfax in a 1956 publication.','أسوار صفاقس في كتاب صدر سنة 1956.','storyWall')+'</section>'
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
 function land(){
  const son=relative('root1','Haj M’hamed Maalej','الحاج امحمد المعالج');
  const father=relative('founder','Ahmed','إحمد');
  const manuscript=tr('In the foreword, Abdelkader Maalej recalls the house at El Ons and describes a manuscript copied in January 1828. The foreword names the copyist as Mohamed, son of Haj Mohamed, grandson of Ahmed. We have yet to check the manuscript itself.',
   'يذكر عبد القادر المعالج في التقديم برج حيّ الأنس، ويصف مخطوطًا نُسخ في جانفي 1828. ويسمّي التقديم الناسخ محمد بن الحاج محمد بن إحمد المعالج. لم نعاين المخطوط نفسه بعد.');
  return '<section class="familySpread landSpread"><div class="storyText"><h2>'+tr('Before El Ons','قبل أن يُبنى حيّ الأنس')+'</h2>'+
   '<p>'+tr('A share pointed to '+son+'’s branch. He had set aside much of his property for the family in an endowment called a <em>habous</em>.',
    'كان نصيبٌ في الحُبس قرينةً على الانتماء إلى فرع '+son+'، فقد حبّس معظم أملاكه على عائلته.')+'</p>'+
   '<p>'+tr('Part of that land is now the El Ons neighborhood of Sakiet Ezzit. The ruins of a country house, or <em>borj</em>, survived there into the 1980s.',
    'أُقيم حيّ الأنس بساقية الزيت على جزء من تلك الأراضي. وظلّت آثار البرج الذي كان هناك ظاهرة إلى ثمانينيّات القرن الماضي.')+'</p>'+
   '<p>'+tr('Haj M’hamed’s death record names his father, '+father+', the earliest known ancestor of this branch. He lived in the 18th century. Family stories speak of the Hejaz and Yemen, but his birthplace remains unknown.',
    'تذكر حجّة وفاة الحاج امحمد اسم أبيه '+father+'، وهو أقدم جدّ نعرف اسمه في هذا الفرع، وقد عاش في القرن الثامن عشر. يروي بعض الأقارب أنّ أصل العائلة من الحجاز، ويقول آخرون إنّها قدمت من اليمن. أمّا مكان ولادة إحمد فما زلنا نجهله.')+'</p>'+
   '<p>'+tr('The scribe appears to cite testimony from around 1845, then describes an orchard on what may be the Téniour road. We don’t yet know if this was the land at El Ons. An earlier deed could tell us how Haj M’hamed acquired it.',
    'يبدو أنّ الكاتب أحال إلى شهادة تعود إلى نحو سنة 1845، ثمّ وصف جنانًا قد يكون على ثنيّة تنيور. ولا ندري إن كان هو أرض حيّ الأنس. وقد يبيّن رسم أقدم كيف آلت الأرض إلى الحاج امحمد.')+'</p>'+
   b('recordPage|'+base.evidence.find(r=>r.key==='teniour').index,icon('book',16)+tr('Follow the orchard records','تتبّع وثائق الجنان'),'link')+
   '<div class="citationGroup">'+proofDesk.btn('ahmed',tr('Evidence for this parent link','دليل هذه الصلة'))+proofDesk.btn('death-copy',tr('What does 1873 date?','ماذا تؤرّخ سنة 1873؟'))+'</div>'+children()+notes([5,8,11,12,71],'<p>'+manuscript+'</p>')+'</div>'+
   scan(71,'Haj M’hamed’s death record. The family’s copy dates to 1873.','حجّة وفاة الحاج امحمد. استُخرجت هذه النسخة سنة 1873.','storyDeed')+'</section>'
 }
 function earlierName(){
  const citation=base.evidence.find(r=>r.key==='sfax1598');
  return '<section class="historySource"><div class="historyQuote">'+
   '<blockquote dir="rtl" lang="ar">«سعيد المعالج من صفاقس»</blockquote>'+
   '<a href="'+esc(citation.url)+'" target="_blank" rel="noopener noreferrer"><img class="saidExcerpt" loading="lazy" src="'+images.x.said1598+'" alt="'+tr('Open the printed passage naming Saïd on page 307','اقرأ نصّ السؤال الذي يذكر سعيدًا في الصفحة 307')+'"></a>'+
   '<span>'+tr('Ibn ʿAẓẓūm, <cite>Kitāb al-Ajwiba</cite> · Vol. 10, p. 307','ابن عظّوم، كتاب الأجوبة · ج 10، ص 307')+'</span></div>'+
   '<div class="storyText"><h2>'+tr('Saïd of Sfax, 1598','سعيد من صفاقس سنة 1598')+'</h2>'+
   '<p>'+tr('In April 1598, Ibrahim al-Anshali asked Ibn ʿAẓẓūm about his son Atiyya. The governor had heard a complaint about payment for a sheep in Souk al-Attarine. The question names “Saïd Maalej of Sfax” as “his wife’s brother”. It is unclear whose wife is meant. The passage gives no name for Saïd’s father or children.',
    'في أفريل 1598، سأل إبراهيم الأنشلي الفقيه ابن عظّوم في شأن ابنه عطيّة بعدما سمع القائد بسوق العطّارين شكوى بشأن ثمن شاة. وورد في السؤال «مع أخي زوجته سعيد المعالج من صفاقس». ولا يتّضح إلى من يعود الضمير. ولم يذكر النصّ اسم أخت سعيد ولا اسم أبيه أو أحد من أبنائه.')+'</p>'+
   '<p>'+tr('More than a century separates this account from Ahmed’s estimated birth around 1730–1740. <strong>We have yet to establish a family connection between Saïd and Ahmed.</strong>',
    'يفصل أكثر من قرن بين هذا السؤال ومولد إحمد الذي يُقدّر بين 1730 و1740. <strong>ولم تثبت بعد صلة نسب بين سعيد وإحمد والد الحاج امحمد.</strong>')+'</p>'+
   '<div class="docActions">'+b('recordPage|'+citation.index,icon('book',16)+tr('The 1598 record','وثيقة سنة 1598'),'soft')+
   dnaSource(citation.url,tr('Read page 307','اقرأ الصفحة 307'))+'</div>'+
   '<div class="citationGroup">'+documentArchive.flag()+documentArchive.btn('said',...archiveTrails.said)+proofDesk.trail('said')+'</div></div>'+
   '<div class="historySearch"><div><h3>'+tr('A clue in the marriage records','خيط في رسوم الزواج')+'</h3><p>'+
   tr('A marriage or inheritance deed naming Saïd’s sister could identify their parents. On Ahmed’s side, the family book asks us to look for three names in other branches around 1700–1730. They are Abdellatif, Mohamed the Qur’an reciter and Ahmed himself.',
   'قد يكشف عقد زواج أخت سعيد أو رسم تركة الأسرة اسم أبيهما. وفي فرع إحمد، دعا مؤلّف الشجرة إلى البحث في الفروع الأخرى بين 1700 و1730 عن ثلاثة أسماء، هي عبد اللطيف والقارئ محمد وإحمد نفسه.')+
   '</p>'+pageLink(40)+'</div><div><h3>'+tr('Five deeds to read next','خمسة رسوم تستحقّ البحث')+'</h3><p>'+
   tr('The Tunisian National Archives catalogue lists five endowment deeds from 1706–1730 in three of the 18 Sfax files. The descriptions give no Maalej name. The deeds could name neighbours, heirs or witnesses.',
   'يُحصي فهرس الأرشيف الوطني خمسة رسوم وقف بين 1706 و1730 في ثلاثة من أصل 18 ملفًّا تخصّ صفاقس. لا يرد لقب المعالج في الفهرس، وقد تذكر الرسوم نفسها أسماء جيران أو ورثة أو شهود.')+
   '</p>'+sfaxLink()+'</div></div></section>'
 }
 function archiveReadings(){
  return '<section class="archiveStrip"><div class="storyText"><h3>'+tr('Sfax in the port registers','صفاقس في دفاتر الملاحة')+'</h3><p>'+
   tr('In 1739, five charters in the French consulate at Tunis mention Sfax, sometimes written “Esfaxe”. One carries five Arabic signatures. A cancellation on the facing page of another explains why a planned stop is no proof of a visit. None identifies a Maalej.',
   'ذُكرت صفاقس في خمسة عقود بحرية بدفتر القنصلية الفرنسية بتونس سنة 1739، وكُتبت أحيانًا «Esfaxe». يحمل أحدها خمسة توقيعات عربية. ونقرأ في الصفحة المقابلة لعقد آخر أنّ الطرفين ألغياه، فلا يكفي ذكر الميناء لإثبات الرسوّ فيه. لم نجد في هذه العقود اسمًا ثابتًا من عائلة المعالج.')+
   '</p>'+documentArchive.btn('trade',...archiveTrails.trade)+'</div><div class="storyText"><h3>'+tr('Which Ahmed held the office?','مَن هو الشيخ أحمد؟')+'</h3>'+
   '<img loading="lazy" src="'+images.x.sheikhs+'" alt="'+tr('Si Ahmed Maalej among the sheikhs of Sfax, almanac page 101','سي احمد المعالج ضمن مشايخ بلد صفاقس، الصفحة 101')+'"><p>'+
   tr('The 1878–79 almanac names Ahmed Maalej among the sheikhs of Sfax, over a century after the estimated birth of Ahmed at the head of the tree. Two files for Rubʿ al-Qasr name Ahmed Maalej and Mohamed ben Ahmed ben Mohamed Maalej. Was the first man the second man’s father? The appointment letters could tell us.',
   'يذكر تقويم 1296هـ أحمد المعالج ضمن مشايخ بلد صفاقس، بعد أكثر من قرن من التاريخ التقديري لمولد إحمد في رأس الشجرة. ويرد في ملفَّي مشيخة ربع القصر اسما أحمد المعالج ومحمد بن أحمد بن محمد المعالج. فهل الأوّل والد الثاني؟ قد تكشف مراسلات التسمية ذلك.')+
   '</p><div class="citationGroup">'+documentArchive.flag()+documentArchive.btn('sheikhs',...archiveTrails.sheikhs)+proofDesk.trail('sheikhs')+'</div></div></section>'
 }
 function journeys(){
  const mohamed=relative('d6','Mohamed','محمد'),sheikh=relative('b10','Haj Mohamed','الحاج محمد'),habib=relative('c18','Habib','الحبيب');
  const event=(en,ar,english,arabic)=>'<h3>'+tr(en,ar)+'</h3><p>'+tr(english,arabic)+'</p>';
  return '<section class="familySpread routeSpread"><div class="storyText"><h2>'+tr('Three journeys from Sfax','ثلاث رحلات من صفاقس')+'</h2>'+
   '<p>'+tr('Two other branches descend from Mansour and from the brothers Ali and Salem. Their links to Haj M’hamed remain unknown.',
    'تتبّع أفراد العائلة أيضًا ذرّيّة منصور وذرّيّة الأخوين علي وسالم. ولم يتّضح بعد كيف يلتقي هذان الفرعان بفرع الحاج امحمد.')+'</p>'+
   event('Kairouan','القيروان','Around 1900, '+mohamed+' of the Mansour branch moved to Kairouan with his mother, Fatma. He visited Sfax, and his cousin Mahmoud made the trip the other way.',
    'نحو سنة 1900، انتقل '+mohamed+' من فرع منصور إلى القيروان مع أمّه فاطمة. وكان يعود إلى صفاقس للزيارة، ويزوره ابن عمّه محمود في القيروان.')+
   event('Medina','المدينة المنوّرة','The family book says '+sheikh+', a great-grandson of Haj M’hamed, left Sakiet Ezzit for Medina in 1932. It names his nephew Ali as his successor. The Tunisian catalogue confirms Ali held the office. The date of the handover still needs checking.',
    'يروي كتاب العائلة أنّ '+sheikh+'، وهو من ذرّيّة الحاج امحمد، هاجر من ساقية الزيت إلى المدينة المنوّرة سنة 1932 وخلفه ابن أخته علي. يؤكّد الفهرس التونسي تولّي علي المشيخة، ويبقى تاريخ انتقال الخطّة إليه قيد التثبّت.')+
   '<p>'+tr('A letter from Jeddah in July 1929 describes three houses in Medina reserved for Tunisians. It gives no residents’ names. Sfax families could also apply to travel independently. The applications covering 1932 may tell us more. The separate lists of aid recipients cannot tell us who made the voyage.',
   'تذكر رسالة من جدّة في جويلية 1929 ثلاث دور موقوفة على التونسيين في المدينة، من دون أسماء الساكنين. وكان بإمكان أهالي صفاقس طلب السفر للحجّ بصفة فردية. قد تفيد مطالب الفترة التي تشمل سنة 1932 في البحث. أمّا دفاتر مستحقّي الصرّة فلا تبيّن مَن سافر من تونس.')+'</p>'+
   '<div class="citationGroup">'+documentArchive.flag()+documentArchive.btn('medina',...archiveTrails.medina)+proofDesk.trail('medina')+documentArchive.btn('waqf',...archiveTrails.waqf)+'</div>'+
   event('Tunis','تونس العاصمة','In the early 1950s, most of Mohamed ben Salem’s branch moved to Tunis. '+habib+' returned to Sfax, where he owned a leather bag factory.',
    'في أوائل الخمسينيّات، انتقل أغلب أفراد فرع محمد بن سالم إلى تونس العاصمة. وعاد '+habib+' إلى صفاقس حيث كان يملك مصنعًا للحقائب الجلديّة.')+
   notes([9,31,41,47,53,54],'<p>'+tr('Pages 9 and 41 place the move to Kairouan on either side of 1900. The map links the places named in the family accounts. Boundaries are from Natural Earth.',
    'تضع الصفحة 9 الانتقال إلى القيروان في أواخر القرن التاسع عشر، وتضعه الصفحة 41 في مطلع القرن العشرين. تصل الخريطة بين الأماكن المذكورة في روايات العائلة. مصدر الحدود هو Natural Earth.')+'</p>')+
   '</div>'+mapPanel()+'</section>'
 }
 function reunion(){
  const doctor=relative('a6','Dr Mohsen Maalej','الدكتور محسن المعالج'),shopkeeper=relative('a107','Abdelmajid Maalej','عبد المجيد المعالج');
  return '<section class="familySpread reunionSpread"><div class="storyText"><h2>'+tr('Names on slips of paper','أسماء على قصاصات ورق')+'</h2>'+
   '<p>'+tr('Some younger Maalejs in Kairouan had never heard of their family’s ties to Sfax.',
    'نشأ بعض شبّان المعالج في القيروان وهم لا يعرفون أنّ أصل عائلتهم من صفاقس.')+'</p>'+
   '<p>'+tr('When a patient shared his surname, '+doctor+' would ask about their relatives after the consultation. He wrote their names on slips of paper for his brother Mohamed. That’s how Mohamed learned of the Kairouan branch.',
    'كان '+doctor+'، إذا جاءه مريض يحمل لقب المعالج، يسأله بعد العلاج عن أهله. وكان يدوّن أسماءهم على قصاصات ورق يسلّمها إلى أخيه محمد الذي كان يُعدّ شجرة العائلة. وهكذا سمع محمد لأوّل مرّة بفرع القيروان.')+'</p>'+
   '<p>'+tr('In 2002, Mohamed visited '+shopkeeper+' at his shop on Rue de la Grande Mosquée in Sfax. Soon, Abdelmajid was sending names to Mohamed in Tunis. The first edition of the family tree appeared in 2007. Relatives then came forward with whole branches to add to the 2018 edition.',
    'وفي سنة 2002، زار محمد '+shopkeeper+' في حانوته بنهج الجامع الكبير بصفاقس. وبدأ عبد المجيد يراسله بما يجمعه من أسماء. وبعد صدور الطبعة الأولى سنة 2007، دلّهما الأقارب على فروع كاملة أُضيفت إلى طبعة 2018.')+'</p>'+
   notes([1,6,7,9,11,40,75],'<p>'+tr('Mohamed kept the names people used at home. On page 7 he explains why a woman known as Douja appears as Douja, without changing it to Khadija.', 'حافظ محمد على الأسماء التي ينادي بها أهل البيت أصحابها. وفي الصفحة السابعة يوضح أنّه إذا وجد اسم «دوجة» كتبه كما هو، من دون أن يغيّره إلى «خديجة».')+'</p>')+'</div>'+scan(16,'The hand-painted tree.','شجرة العائلة المرسومة باليد.','storyTree')+'</section>'
 }
 function closing(){
  return '<div class="storyClose">'+oliveSprig()+'<blockquote>'+tr('“My greatest hope is that future generations will carry on this work.”','«كلّ أملي أن يتواصل هذا العمل من طرف الأجيال القادمة»')+'</blockquote>'+
   '<p>'+tr('Dr Mohamed Maalej, <cite>The Maalej Family Tree</cite>','الدكتور محمد المعالج، <cite>شجرة عائلة المعالج</cite>')+' · '+pageLink(77)+'</p>'+
   '<div>'+b('roots',icon('search',16)+tr('Find your roots','اكتشف جذورك'),'solid')+
   b('view|Unfinished',icon('branch',16)+tr('The Unfinished Tree','الشجرة التي لم تكتمل'),'soft')+
   b('view|Timeline',icon('clock',16)+tr('Family timeline','التسلسل الزمني'),'link')+'</div></div>'
 }
 return function renderHistory(){
  main.innerHTML='<article class="journey" dir="'+direction()+'" lang="'+lang+'" aria-labelledby="storyTitle">'+introduction()+land()+earlierName()+archiveReadings()+journeys()+reunion()+closing()+'</article>';
  $('.journeyChooser').onclick=selectRoute
 }
})();
function historyView(){familyHistory()}
