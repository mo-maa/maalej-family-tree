import test from 'node:test';
import assert from 'node:assert/strict';
import { crc32 } from 'node:zlib';
import { validateSubmission } from '../server/validate.mjs';

// Synthetic test inputs only. These 1x1 images have no identifying metadata.
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');
const jpg = Buffer.from('/9j/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAALCAABAAEBAREA/8QAJgABAAAAAAAAAAAAAAAAAAAAABABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQAAPwA//9k=', 'base64');
function document(extra = '') {
  let body = '%PDF-1.4\n';
  const offsets = [];
  for (const entry of [
    '/Type /Catalog /Pages 2 0 R ' + extra,
    '/Type /Pages /Count 1 /Kids [3 0 R]',
    '/Type /Page /Parent 2 0 R /MediaBox [0 0 10 10] /Resources << >>',
  ]) {
    offsets.push(body.length);
    body += offsets.length + ' 0 obj\n<< ' + entry + ' >>\nendobj\n';
  }
  const table = offsets.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('');
  return Buffer.from(body + 'xref\n0 4\n0000000000 65535 f \n' + table +
    'trailer\n<< /Root 1 0 R /Size 4 >>\nstartxref\n' + body.length + '\n%%EOF\n');
}
const pdf = document();
const file = (bytes = png, name = 'سجل ١.png', type = 'image/png') => ({ name, type, data: bytes.toString('base64') });
const claim = {
  kind: 'claim', name: 'Example', email: 'owner+test@example.org', reference: 'الفرع الثاني',
  member: '', relationship: '', claim: 'The date is uncertain.', source: '', consent: true, files: [],
};
const member = { ...claim, kind: 'member', member: 'شخص افتراضي', relationship: 'حفيد' };
const reject = fields => assert.throws(() => validateSubmission({ ...claim, ...fields }), /Invalid submission/);
const rejectFile = f => reject({ files: [f] });

test('a private claim or member suggestion accepts bilingual plain text, without requiring evidence files', () => {
  assert.deepEqual(validateSubmission(claim), claim);
  assert.deepEqual(validateSubmission(member), member);
  const result = validateSubmission({ ...claim, name: ' Example ', claim: ' family account\r\n رواية عائلية ' });
  assert.equal(result.name, 'Example');
  assert.equal(result.claim, 'family account\n رواية عائلية');
  assert.notEqual(result.files, claim.files);
});

test('requires the exact schema and consent, with no inherited fields or accidental publication flags', () => {
  for (const key of Object.keys(claim)) {
    const partial = { ...claim };
    delete partial[key];
    assert.throws(() => validateSubmission(partial), /Invalid submission/);
  }
  for (const invalid of [null, [], 'text', Object.create(claim), { ...claim, publish: true },
    JSON.parse(JSON.stringify(claim).replace('{', '{"__proto__": {},'))]) {
    assert.throws(() => validateSubmission(invalid), /Invalid submission/);
  }
  for (const consent of [false, 'true', 1, null]) reject({ consent });
  for (const kind of ['admin', 'Member', '', ['claim']]) reject({ kind });
  reject({ ...member, relationship: '' });
  reject({ ...member, member: ' ' });
  reject({ member: 'unexpected' });
  reject({ relationship: 'unexpected' });
});

test('checks field types, required text, limits, controls, bidirectional overrides and mail addresses', () => {
  for (const key of ['name', 'email', 'claim', 'reference']) reject({ [key]: '  ' });
  for (const [key, max] of Object.entries({ name:100, reference:200, member:150, relationship:150, claim:3000, source:500 })) {
    assert.equal(validateSubmission({ ...member, [key]: 'a'.repeat(max) })[key].length, max);
    for (const value of ['a'.repeat(max + 1), 12, {}, null, 'a\u0000', 'x\u202e', 'x\u2067', '\ud800', 'x\r']) {
      reject({ ...member, [key]: value });
    }
  }
  for (const email of ['a@b', 'a@b..org', 'a b@example.org', '.a@example.org', 'a@-b.org', 'a@b.org@c.org',
    'a\r\nBcc:evil@b.org', 'a@example.org\n', 'a'.repeat(65) + '@example.org', 'a@' + 'abc.'.repeat(63) + 'org']) {
    reject({ email });
  }
});

test('renames accepted files and copies only type, encoded bytes, and generated name', () => {
  const files = [file(), file(jpg, 'Scan (2).JPEG', 'image/jpeg'), file(pdf, 'Archive.pdf', 'application/pdf')];
  const cleaned = validateSubmission({ ...claim, files });
  assert.deepEqual(cleaned.files.map(f => f.name), ['file-1.png', 'file-2.jpg', 'file-3.pdf']);
  for (const [i, f] of cleaned.files.entries()) {
    assert.notEqual(f, files[i]);
    assert.deepEqual(f, { ...files[i], name:f.name });
  }
});

test('rejects unsafe basenames, mismatched types, invalid base64, extra fields and excess files', () => {
  for (const name of ['a/scan.png', '..\\scan.png', '.hidden.png', 'NUL.png', 'x<y>.png', 'a\u202e.png',
    'x\r\n.png', 'a'.repeat(97) + '.png', 'photo.png.js', 'photo.svg', 'a.jpg']) rejectFile(file(png, name));
  for (const data of [' ', null, '', 123, file().data + '\n', file().data.replace(/II=$/, 'IJ='), 'data:image/png;base64,' + file().data]) {
    rejectFile({ ...file(), data });
  }
  rejectFile({ ...file(), path: '/public' });
  for (const type of ['__proto__', 'image/svg+xml', 'text/html', 'image/gif', 'image/jpeg']) rejectFile({ ...file(), type });
  for (const files of [null, {}, new Array(2), [file(), file(), file(), file()]]) reject({ files });
});

test('the combined decoded size cap of 2.5 MiB is inclusive', () => {
  const size = 2_621_440 - jpg.length - png.length;
  const padded = target => {
    const chunk = Buffer.alloc(target - png.length, 97);
    chunk.writeUInt32BE(chunk.length - 12);
    chunk.write('tEXtNotes\0', 4);
    chunk.writeUInt32BE(crc32(chunk.subarray(4, -4)), chunk.length - 4);
    return file(Buffer.concat([png.subarray(0, -12), chunk, png.subarray(-12)]));
  };
  const pair = [file(), file(jpg, 'scan.jpg', 'image/jpeg')];
  assert.equal(validateSubmission({ ...claim, files:[...pair, padded(size)] }).files.length, 3);
  reject({ files: [...pair, padded(size + 1)] });
});

test('rejects malformed and truncated containers, obvious appended content and excessive dimensions', () => {
  for (const [bytes, name, type] of [[png, 'a.png', 'image/png'], [jpg, 'b.jpg', 'image/jpeg'], [pdf, 'c.pdf', 'application/pdf']]) {
    for (const b of [Buffer.from('<svg></svg>'), bytes.subarray(0, -4), Buffer.concat([bytes, Buffer.from('junk')])]) {
      rejectFile(file(b, name, type));
    }
  }
  const bad = Buffer.from(png);
  bad[20] ^= 1;
  rejectFile(file(bad));
  for (const [w,h] of [[0,2], [12001,1], [8000,8000]]) {
    const large = Buffer.from(png);
    large.writeUInt32BE(w, 16);
    large.writeUInt32BE(h, 20);
    large.writeUInt32BE(crc32(large.subarray(12, 29)), 29);
    rejectFile(file(large));
    const photo = Buffer.from(jpg);
    const frame = photo.indexOf(Buffer.from([255, 192]));
    photo.writeUInt16BE(w, frame + 7);
    photo.writeUInt16BE(h, frame + 5);
    rejectFile(file(photo, 'photo.jpg', 'image/jpeg'));
  }
});

test('refuses active, encrypted or opaque PDFs including escaped names', () => {
  for (const action of ['OpenAction', '#4aavaScript', 'J#53', 'AA', 'Launch', 'AcroForm', 'URI', 'Encrypt',
    'EmbeddedFile', 'ObjStm', 'XFA', 'SubmitForm', 'GoToR', 'RichMedia']) {
    rejectFile(file(document('/' + action + ' 9 0 R'), 'scan.pdf', 'application/pdf'));
  }
});
