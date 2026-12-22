// FamilySearch GEDCOM 7.0. UTF-8 with a byte-order mark and CRLF line endings.
// Use id, parent and explicit relatedTo links. Chart objects can contain cycles
// through kids and family, so never serialize or walk those properties.
function makeGed(people,sources={},proof=typeof base==='undefined'?[]:base.proof) {
  const rows = ['\ufeff0 HEAD','1 GEDC','2 VERS 7.0','1 SOUR MAALEJ','2 NAME The Maalej Family','1 LANG en'];
  const clean = s => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\ud800-\udfff\ufffe\uffff]/gu,'\ufffd').replace(/\r\n?/g,'\n');
  const flat = s => clean(s).replace(/\s+/g,' ').trim();
  const escape = s => s.replace(/^@/,'@@');
  const bytes = ch => {
    const v=ch.codePointAt(0);
    return v<128 ? 1 : v<2048 ? 2 : v<65536 ? 3 : 4;
  };
  // GEDCOM 7 uses CONT for newlines. Keep notes comfortably below the
  // legacy 255-byte line limit, wrapping at a space whenever possible.
  function wrap(s) {
    const pieces=[];
    let buf='', size=0;
    for (const ch of s) {
      if (size+bytes(ch)>230) {
        const space=buf.lastIndexOf(' ');
        const split=space>=buf.length/2;
        pieces.push(split ? buf.slice(0,space) : buf);
        buf=split ? buf.slice(space+1) : '';
        size=0;
        for (const tail of buf) size+=bytes(tail);
      }
      buf+=ch;
      size+=bytes(ch);
    }
    pieces.push(buf);
    return pieces;
  }
  function textField(level,tag,value) {
    const text=clean(value);
    if (!text.trim()) return;
    let prefix=level+' '+tag;
    for (const line of text.split('\n')) {
      for (const part of wrap(line)) {
        rows.push(prefix+(part?' '+escape(part):''));
        prefix=(level+1)+' CONT';
      }
    }
  }
  // Slash is reserved for surname boundaries. Mark only the explicitly
  // supplied family name, leaving other names unparsed.
  function emitName(person) {
    const en=flat(person.en), ar=flat(person.ar), overflow=[];
    function form(s) {
      const chunks=wrap(s.replace(/\//g,'⁄'));
      if (chunks.length>1) {
        overflow.push(s);
        return escape(chunks[0]+'…');
      }
      return escape(chunks[0].replace(/ (Maalej|(?:ال)?معالج|Ayadi|عيادي|العيادي|Taktak|تقتق)$/,' /$1/'));
    }
    if (en||ar) rows.push('1 NAME '+form(en||ar));
    if (en&&ar&&ar!==en) rows.push('2 TRAN '+form(ar),'3 LANG ar');
    for (const name of overflow) textField(2,'NOTE','Full name as entered\n'+name);
  }
  function event(tag,value) {
    const s=flat(value);
    if (!s) return;
    const year=s.match(/^(?:(c\.?|ca\.?|circa|about|abt|~)\s*)?([1-9]\d{3})(\?)?$/i);
    if (year) {
      rows.push('1 '+tag,'2 DATE '+((year[1]||year[3])?'ABT ':'')+year[2]);
      return;
    }
    // Retain exact dates entered in ISO format, and keep other wording intact.
    const iso=s.match(/^([1-9]\d{3})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/);
    if (iso && +iso[3]<=new Date(Date.UTC(+iso[1],+iso[2],0)).getUTCDate()) {
      const month='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')[+iso[2]-1];
      rows.push('1 '+tag,'2 DATE '+(+iso[3])+' '+month+' '+iso[1]);
    } else {
      rows.push('1 '+tag,'2 DATE');
      textField(3,'PHRASE',s);
    }
  }
  // Use opaque, internally generated cross-references. Reject ambiguous
  // relationships rather than linking a child to an arbitrary namesake.
  const byId=new Map(), links=new Map(), families=new Map();
  for (const p of people) {
    if (!p || !flat(p.id) || byId.has(p.id)) throw new Error('Missing or duplicate profile ID.');
    byId.set(p.id,p);
    links.set(p.id,'@I'+byId.size+'@');
  }
  const checked=new Set();
  for (const p of people) {
    if (p.parent==null || p.parent==='') continue;
    const seen=new Set();
    let q=p;
    while (q && !checked.has(q.id)) {
      if (seen.has(q.id)) throw new Error('Circular parent link at '+flat(q.id)+'.');
      seen.add(q.id);
      if (q.parent==null || q.parent==='') break;
      if (!byId.has(q.parent)) throw new Error('Missing parent of '+flat(q.id)+'.');
      q=byId.get(q.parent);
    }
    for (const key of seen) checked.add(key);
    if (!families.has(p.parent)) families.set(p.parent,{id:'@F'+(families.size+1)+'@',children:[]});
    families.get(p.parent).children.push(p);
  }
  // Keep an independently documented mother separate from the father's
  // sibling group. A spouse record does not identify the children's mother.
  const related=[], memberships=new Map();
  function join(person,role,family) {
    if (!memberships.has(person)) memberships.set(person,[]);
    memberships.get(person).push('1 '+role+' '+family);
  }
  for (const p of people) {
    if (!p.relatedTo || !['Mother','Wife'].includes(p.relationship)) continue;
    const target=p.relatedTo, mother=p.relationship==='Mother';
    if (!links.has(target) || target===p.id) throw new Error('Invalid relationship for '+flat(p.id)+'.');
    if (mother) {
      if (byId.get(target).parent===p.id) continue;
      for (let q=p; q; q=byId.get(q.parent)) {
        if (q.id===target) throw new Error('Circular parent link at '+flat(q.id)+'.');
      }
    }
    const id='@F'+(families.size+related.length+1)+'@';
    related.push({id,p,target,mother});
    join(p.id,'FAMS',id);
    join(target,mother?'FAMC':'FAMS',id);
  }
  const articles=new Map(Object.entries(sources||{}).filter(([,s])=>s&&typeof s==='object')
    .map(([key,source],i)=>[key,{id:'@S'+(i+2)+'@',source}]));
  function cites(level,p) {
    let count=0;
    for (const key of new Set(Array.isArray(p.references)?p.references:[])) {
      const ref=articles.get(String(key));
      if (ref) {rows.push(level+' SOUR '+ref.id); count++;}
    }
    return count;
  }
  // GEDCOM FAM can group siblings. Keep each review and its citations on
  // a separate NOTE so one child's evidence cannot qualify another link.
  const reviews=Array.isArray(proof)?proof:[];
  const recorded='Recorded · evidence unassessed / مسجّلة ولم تُقيّم أدلّتها بعد';
  const statuses={supported:'Supported by evidence / مدعومة بأدلّة',proved:'Proved / مُثبتة'};
  const kinds={direct:'Direct evidence / دليل مباشر',indirect:'Indirect evidence / دليل غير مباشر',
    negative:'Negative evidence / دليل سلبي',context:'Context / سياق'};
  let usedArchive=false;
  function parentNote(child,parent) {
    const direct=child.parent===parent.id && !child.privateProfile && !parent.privateProfile;
    const review=direct && reviews.find(c=>
      c.relation?.[0]===child.id && c.relation[1]===parent.id &&
      (c.status==='supported'||c.status==='proved') &&
      Array.isArray(c.conclusion) && c.conclusion.length===2 && c.conclusion.every(s=>flat(s)) &&
      Array.isArray(c.sources) && c.sources.length);
    const lines=['Child / الابن أو الابنة ['+flat(child.id)+'] → parent / الوالد أو الوالدة ['+flat(parent.id)+']',
      review?statuses[review.status]:recorded];
    if (review) lines.push(...review.conclusion);
    textField(1,'NOTE',lines.join('\n'));
    if (!direct) return;
    if (review) {
      for (const source of review.sources) {
        if (source.archive) {
          usedArchive=true;
          rows.push('2 SOUR @ARCHIVE@');
          textField(3,'PAGE',source.archive);
        } else if (Number.isSafeInteger(source.page) && source.page>0) {
          rows.push('2 SOUR @S1@','3 PAGE '+source.page);
        } else continue;
        textField(3,'NOTE',kinds[source.evidence]);
      }
    } else if (Number.isSafeInteger(child.page) && child.page>0 && child.page===parent.page) {
      rows.push('2 SOUR @S1@','3 PAGE '+child.page);
      textField(3,'NOTE','Shared chart page / صفحة مشتركة من المشجّر');
    } else if (!child.page && child.references?.includes('family') && articles.has('family')) {
      rows.push('2 SOUR '+articles.get('family').id);
    }
  }
  textField(1,'NOTE','A family can group children under just one recorded parent. HUSB is the first parent slot in GEDCOM 7. Older readers may display this person as male. Only an explicit marriage event records a marriage.');
  rows.push('0 @S1@ SOUR','1 AUTH Dr Mohamed Maalej','1 TITL شجرة عائلة المعالج','1 ABBR Maalej family tree','1 PUBL Sfax, second edition, January 2018');
  textField(1,'NOTE','Page numbers refer to the supplied PDF. Arabic names accompany Latin renderings under TRAN. Surnames are supplied only where explicit. Spouses and ambiguous links may appear in notes.');
  textField(1,'NOTE','Children follow chart order unless all their birth years are available. The charts do not establish that every child shares the same second parent. Separate branches have no assumed common ancestor.');
  textField(1,'NOTE','REFN identifies the profile in the family archive. The archive can contain later edits. Reader notes are separate from the printed source. Scans and portraits remain in the archive.');
  for (const {id,source} of articles.values()) {
    rows.push('0 '+id+' SOUR');
    textField(1,'TITL',source.title);
    textField(1,'PUBL',[source.publisher,source.date].map(flat).filter(Boolean).join(', '));
    // A URL must remain unbroken. GEDCOM 7 permits long lines.
    const url=flat(source.url);
    if (url) rows.push('1 NOTE '+escape(url));
  }
  for (const p of people) {
    rows.push('0 '+links.get(p.id)+' INDI');
    emitName(p);
    if (p.bookName) {
      emitName(p.bookName);
      rows.push('2 TYPE AKA','2 SOUR @S1@','3 PAGE '+p.page);
      cites(2,p);
    }
    if (families.has(p.id)) rows.push('1 SEX U');
    event('BIRT',p.born);
    if (p.birthPlace && p.born) textField(2,'PLAC',p.birthPlace);
    if (p.birthCaveat && !p.editedDates?.includes('born')) {
      for (const text of p.birthCaveat) textField(2,'NOTE',text);
    }
    const birthRef=p.birthSource && articles.get(String(p.birthSource));
    if (birthRef && flat(p.born)===p.publishedBirth)rows.push('2 SOUR '+birthRef.id);
    const death=p.deathRecord;
    if (!flat(p.died) && death) rows.push('1 DEAT Y');
    else event('DEAT',p.died);
    if (death && flat(p.died)===death.date) {
      if (death.en) textField(2,'NOTE',death.en);
      if (death.ar) textField(2,'NOTE',death.ar);
      if (death.page && (!death.source || death.pageConfirmsDate)) rows.push('2 SOUR @S1@','3 PAGE '+death.page);
    }
    const deathRef=p.deathSource && articles.get(String(p.deathSource));
    if (deathRef && flat(p.died)===p.publishedDeath)rows.push('2 SOUR '+deathRef.id);
    if (death?.eulogy) {
      for (const text of death.eulogy) textField(1,'NOTE',text);
    }
    if (clean(p.eulogy).trim()) textField(1,'NOTE','Reader eulogy\n'+clean(p.eulogy));
    for(const [year,tag,info,key] of p.career||[]){
      if(!['EDUC','EVEN','OCCU'].includes(tag))continue;
      if(tag==='EVEN')rows.push('1 EVEN','2 TYPE Innovation award');
      else rows.push('1 '+tag+' '+(tag==='EDUC'?({1985:'BS in Electrical and Computer Engineering',1994:'PhD in Medical Physics'})[year]:year===2021?'Physics faculty at Khalifa University':'Faculty at King Fahd University of Petroleum and Minerals'));
      rows.push('2 DATE '+year);
      textField(2,'NOTE',info);
      if(articles.has(key))rows.push('2 SOUR '+articles.get(key).id);
    }
    if (p.parent!=null && p.parent!=='') rows.push('1 FAMC '+families.get(p.parent).id);
    if (families.has(p.id)) rows.push('1 FAMS '+families.get(p.id).id);
    for (const line of memberships.get(p.id)||[]) rows.push(line);
    textField(1,'REFN',flat(p.id));
    textField(1,'NOTE',p.note);
    textField(1,'NOTE',p.noteAr);
    textField(1,'NOTE',p.context);
    textField(1,'NOTE',p.contextAr);
    for(const [key,text] of p.documented||[]){
      if(!articles.has(key))continue;
      textField(1,'NOTE',text);
      rows.push('2 SOUR '+articles.get(key).id)
    }
    if (clean(p.usernote).trim()) textField(1,'NOTE','Reader note\n'+clean(p.usernote));
    if (clean(p.userSource).trim()) textField(1,'NOTE','Reader source\n'+clean(p.userSource));
    const pages=[...new Set([p.page,...(Array.isArray(p.also)?p.also:[])].filter(v=>Number.isSafeInteger(v)&&v>0))];
    if (pages.length) {
      rows.push('1 SOUR @S1@');
      textField(2,'PAGE',pages.join(', '));
    }
    const references=cites(1,p);
    if (!pages.length && !references && !clean(p.userSource).trim()) {
      textField(1,'NOTE','Added in the family archive without a reference to the book.');
    }
  }
  for (const [parent,family] of families) {
    rows.push('0 '+family.id+' FAM','1 HUSB '+links.get(parent),'2 PHRASE Recorded parent');
    const birth=p=>flat(p.born).match(/^(?:c\.\s*)?([1-9]\d{3})(?:-\d\d-\d\d)?$/)?.[1];
    if (family.children.every(birth)) family.children.sort((a,b)=>birth(a)-birth(b));
    for (const child of family.children) rows.push('1 CHIL '+links.get(child.id));
    for (const child of family.children) parentNote(child,byId.get(parent));
  }
  for (const {id,p,target,mother} of related) {
    rows.push('0 '+id+' FAM');
    if (mother) {
      rows.push('1 WIFE '+links.get(p.id),'2 PHRASE Mother','1 CHIL '+links.get(target));
      parentNote(byId.get(target),p);
      textField(1,'NOTE','The maternal link applies only to the named child. The paternal family is recorded separately.');
    } else {
      rows.push('1 HUSB '+links.get(target),'1 WIFE '+links.get(p.id),'1 MARR Y');
      textField(1,'NOTE','Spousal relationship / صلة زوجية\n'+recorded);
      textField(1,'NOTE','The children shown elsewhere are not assigned to this marriage.');
    }
    cites(1,p);
  }
  if (usedArchive) {
    rows.push('0 @ARCHIVE@ SOUR','1 TITL Maalej family archive / أرشيف عائلة معالج');
    textField(1,'NOTE','Search the archive by the entry ID in PAGE. / ابحث في الأرشيف بمعرّف الوثيقة الوارد في PAGE.');
  }
  rows.push('0 TRLR','');
  return rows.join('\r\n');
}
if (typeof module!=='undefined' && module.exports) module.exports={makeGed};
