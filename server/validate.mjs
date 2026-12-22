import { crc32 } from 'node:zlib';

// These checks catch common mismatches and damaged files. They cannot establish
// that an upload is safe to open. Keep the original bytes private and quarantined.
const TOTAL = 2_621_440; // 2.5 MiB before base64
const fields = ['kind', 'name', 'email', 'reference', 'member', 'relationship', 'claim', 'source', 'consent', 'files'];

function check(ok) {
  if (!ok) throw new TypeError('Invalid submission');
}

function shape(value, keys) {
  check(value && typeof value === 'object' && !Array.isArray(value));
  const proto = Object.getPrototypeOf(value);
  check((proto === Object.prototype || proto === null) && Reflect.ownKeys(value).length === keys.length);
  check(keys.every(k => Object.hasOwn(Object.getOwnPropertyDescriptor(value, k) || {}, 'value')));
}

function clean(value, limit, required = true, multiline = false) {
  check(typeof value === 'string' && value.length <= limit);
  if (multiline) value = value.replaceAll('\r\n', '\n');
  check(!/[\p{Cc}\p{Cs}\p{Bidi_Control}\u2028\u2029\u200b\ufeff]/u.test(multiline ? value.replaceAll('\n', '') : value));
  const text = value.trim();
  check(!required || text.length);
  return text;
}

function address(value) {
  const email = clean(value, 254);
  const [local, domain, extra] = email.split('@');
  check(!email.includes('..') && domain && extra === undefined);
  check(/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}$/.test(local) && !local.startsWith('.') && !local.endsWith('.'));
  const labels = domain.split('.');
  check(labels.length >= 2 && labels.every(s => /^[a-zA-Z0-9-]{1,63}$/.test(s) && !s.startsWith('-') && !s.endsWith('-')));
  check(/^[A-Za-z]{2,63}$/.test(labels.at(-1)));
  return email;
}

function dimensions(w, h) {
  check(w > 0 && h > 0 && w <= 12000 && h <= 12000 && w * h <= 40_000_000);
}

function png(b) {
  check(b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a');
  let payload = 0, count = 0, palette = false, indexed = false, endedData = false;
  const z = [];
  for (let p = 8; p + 12 <= b.length;) {
    const len = b.readUInt32BE(p), end = p + 8 + len;
    check(++count <= 4096 && end + 4 <= b.length);
    check(crc32(b.subarray(p + 4, end)) === b.readUInt32BE(end));
    const type = b.toString('latin1', p + 4, p + 8);
    check(/^[a-zA-Z]{4}$/.test(type) && (type === 'IHDR') === (p === 8));
    if (type === 'IHDR') {
      check(len === 13);
      dimensions(b.readUInt32BE(p + 8), b.readUInt32BE(p + 12));
      const depths = { 0: [1, 2, 4, 8, 16], 2: [8, 16], 3: [1, 2, 4, 8], 4: [8, 16], 6: [8, 16] };
      indexed = b[p + 17] === 3;
      check(depths[b[p + 17]]?.includes(b[p + 16]));
      check(!b[p + 18] && !b[p + 19] && b[p + 20] <= 1);
    } else if (type === 'PLTE') {
      check(!palette && !payload && len > 0 && len % 3 === 0 && len <= 768);
      palette = true;
    } else if (type === 'IDAT') {
      check(!endedData && (!indexed || palette));
      for (let i = p + 8; i < end && z.length < 2; i++) z.push(b[i]);
      payload += len;
    } else if (type === 'IEND') {
      check(!len && end + 4 === b.length && payload >= 8);
      check((z[0] & 15) === 8 && z[0] < 128 && !(z[1] & 32) && (z[0] * 256 + z[1]) % 31 === 0);
      return;
    } else {
      check(/^[a-z]/.test(type) && !['acTL', 'fcTL', 'fdAT'].includes(type));
      if (payload) endedData = true;
    }
    p = end + 4;
  }
  check(false);
}

function jpeg(b) {
  check(b[0] === 0xff && b[1] === 0xd8);
  let components = 0, scan = false, quant = false, table = false, count = 0;
  for (let p = 2; p < b.length;) {
    check(++count <= 4096 && b[p++] === 0xff);
    while (b[p] === 0xff) p++;
    const tag = b[p++];
    if (tag === 0xd9) {
      check(scan && p === b.length);
      return;
    }
    check(p + 2 <= b.length);
    const size = b.readUInt16BE(p), end = p + size;
    check(size >= 2 && end <= b.length);
    if ([0xc0, 0xc1, 0xc2].includes(tag)) {
      check(!components && size >= 11 && b[p + 2] === 8);
      dimensions(b.readUInt16BE(p + 5), b.readUInt16BE(p + 3));
      components = b[p + 7];
      check([1, 3, 4].includes(components) && size === 8 + 3 * components);
    } else if (tag === 0xdb) {
      check(size >= 67);
      quant = true;
    } else if (tag === 0xc4) {
      check(size >= 20);
      table = true;
    } else if (tag === 0xda) {
      check(components && quant && table && b[p + 2] >= 1 && b[p + 2] <= components && size === 6 + 2 * b[p + 2]);
      // Skip entropy-coded data, respecting byte stuffing and restart markers.
      p = end;
      while (p < b.length) {
        if (b[p] !== 0xff) { p++; continue; }
        if (b[p + 1] === 0 || (b[p + 1] >= 0xd0 && b[p + 1] <= 0xd7)) p += 2;
        else break;
      }
      check(p > end);
      scan = true;
      continue;
    } else {
      check((tag >= 0xe0 && tag <= 0xef) || tag === 0xfe || (tag === 0xdd && size === 4));
    }
    p = end;
  }
  check(false);
}

function pdf(b) {
  const text = b.toString('latin1');
  check(/^%PDF-(?:1\.[0-7]|2\.0)[\r\n]/.test(text));
  const eof = /startxref\s+(\d{1,10})\s+%%EOF\s*$/.exec(text.slice(-1024));
  check(eof && /^xref\s+\d+\s+\d+\s/.test(text.slice(Number(eof[1]), Number(eof[1]) + 80)));
  // Reject opaque object streams, encryption, actions and attachments. Decode
  // escaped PDF name bytes before testing so a name cannot be split with #xx.
  const tokens = text.replace(/#([0-9a-f]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  check(/\btrailer\b/.test(tokens) && /\/Root\s+\d+\s+\d+\s+R\b/.test(tokens));
  check(/\b\d+\s+\d+\s+obj\b/.test(tokens) && /\bendobj\b/.test(tokens));
  check(/\/Type\s*\/Catalog\b/.test(tokens) && /\/Type\s*\/Page\b/.test(tokens));
  check(!/\/(?:Encrypt|ObjStm|JS|JavaScript|OpenAction|AA|Launch|EmbeddedFiles?|Filespec|RichMedia|Movie|Sound|GoToR|GoToE|SubmitForm|ImportData|AcroForm|XFA|URI|Rendition|PostScript)\b/i.test(tokens));
}

const formats = {
  'image/jpeg': [/\.jpe?g$/i, 'jpg', jpeg],
  'image/png': [/\.png$/i, 'png', png],
  'application/pdf': [/\.pdf$/i, 'pdf', pdf],
};

function attachments(files) {
  check(Array.isArray(files) && files.length <= 3);
  let remaining = TOTAL;
  return Array.from(files, (file, i) => {
    shape(file, ['name', 'type', 'data']);
    const { name, type, data } = file;
    check(typeof type === 'string' && Object.hasOwn(formats, type));
    const [ext, suffix, inspect] = formats[type];
    check(clean(name, 100) === name && ext.test(name));
    check(/^[\p{L}\p{M}\p{N} _.,()+’'-]+$/u.test(name) && !name.startsWith('.') && !name.includes('..'));
    check(!/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])\./i.test(name));
    check(typeof data === 'string' && data.length && data.length <= 4 * Math.ceil(remaining / 3) && data.length % 4 === 0);
    const bytes = Buffer.from(data, 'base64');
    check(bytes.length <= remaining && bytes.toString('base64') === data);
    remaining -= bytes.length;
    inspect(bytes);
    return { name: 'file-' + (i + 1) + '.' + suffix, type, data };
  });
}

export function validateSubmission(raw) {
  shape(raw, fields);
  const { kind, consent } = raw;
  check((kind === 'claim' || kind === 'member') && consent === true);
  const member = clean(raw.member, 150, kind === 'member');
  const relationship = clean(raw.relationship, 150, kind === 'member');
  check(kind === 'member' || (!member && !relationship));
  return {
    kind, name: clean(raw.name, 100), email: address(raw.email),
    reference: clean(raw.reference, 200), member, relationship,
    claim: clean(raw.claim, 3000, true, true), source: clean(raw.source, 500, false),
    consent, files: attachments(raw.files),
  };
}
