// Build first. Drive the site's real handlers and function with a small DOM
// stand-in and synthetic files. No listener, browser, accounts or network.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
import handler from '../api/contributions.mjs';

const html = readFileSync('dist/index.html', 'utf8');
const script = html.split('<script>').at(-1).split('\ninit();')[0];
const origin = 'https://maalej.org';
const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const config = {
  PATH: process.env.PATH, CONTRIBUTIONS_ENABLED:'true', VERCEL_ENV:'production',
  SUPABASE_URL:'https://test-only.supabase.co', SUPABASE_SECRET_KEY:'sb_secret_test_only',
  TURNSTILE_SITE_KEY:'test-public', TURNSTILE_SECRET_KEY:'test-only', RESEND_API_KEY:'re_test_only',
};

function start(lang, kind, failure = '') {
  const log = [], nodes = new Map(), actions = {}, captured = {};
  process.env = failure === 'disabled' ? {} : { ...config };
  globalThis.fetch = async (url, opts) => {
    if (url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
      log.push('verify');
      return Response.json({ success:opts.body.get('response') === 'test', hostname:'maalej.org', action:'contribution' });
    }
    if (url === config.SUPABASE_URL + '/storage/v1/bucket/family-inbox') {
      log.push('bucket');
      return Response.json({ id:'family-inbox', public:false });
    }
    if (url.startsWith(config.SUPABASE_URL + '/storage/v1/object/family-inbox/')) {
      log.push('write');
      if (failure === 'write') throw Error('simulated outage');
      captured.record = JSON.parse(opts.body);
      return Response.json({ Key:url.split('/object/')[1] });
    }
    if (url === 'https://api.resend.com/emails') {
      log.push('mail');
      captured.mail = JSON.parse(opts.body);
      if (failure === 'mail') throw Error('simulated outage');
      return Response.json({ id:'simulated' });
    }
    log.push('unexpected');
    throw Error('No network allowed');
  };
  function element() {
    return { dataset:{}, value:'', focus(){}, click(){}, scrollIntoView(){}, querySelector:$, querySelectorAll:()=>[],
      addEventListener(){}, removeEventListener(){}, remove(){ this.isConnected = false; },
      after(child){ child.isConnected = true; nodes.set('#' + child.id, child); } };
  }
  function $(key) {
    if (!nodes.has(key)) nodes.set(key, element());
    return nodes.get(key);
  }
  for (const key of ['records','graphics','dnaCredit']) {
    $('#'+key).textContent = html.split('id="'+key+'">')[1].split('</script>')[0];
  }
  const veil = $('#veil');
  veil.contains = item => item === $('#ufCompose');
  veil.querySelectorAll = selector => {
    if (selector === '[data-uf-kind]') {
      actions.evidence = element();
      actions.evidence.dataset.ufKind = 'evidence';
      return [actions.evidence];
    }
    if (selector !== '[data-inbox-kind]') return [];
    return ['claim','member'].map(k => {
      const button = element();
      button.dataset.inboxKind = k;
      return actions[k] = button;
    });
  };
  const context = {
    document:{ querySelector:$, querySelectorAll:()=>[], createElement:element, documentElement:{} },
    Blob, setTimeout(){}, URL:{ createObjectURL(blob){ captured.download = blob;return 'blob:local'; } },
    FormData:class { constructor(form){ return Object.entries(form.elements).map(([k,el]) => [k,el.value]); } },
    MutationObserver:class { observe(){} disconnect(){} }, AbortSignal, btoa, URLSearchParams, Image:class {},
    location:{ origin: failure === 'offline' ? 'null' : origin },
    window:{ addEventListener(){}, removeEventListener(){}, turnstile:{
      render(_, options) {
        captured.widget = options;
        options.callback('test');
        return 'mock';
      }, remove(){},
    }},
    async fetch(path, opts) {
      log.push(opts.method || 'GET');
      assert.equal(path, '/api/contributions');
      assert.equal(opts.credentials, 'omit');
      assert.equal(opts.mode, 'same-origin');
      assert.equal(opts.referrerPolicy, 'strict-origin');
      const headers = new Headers(opts.headers);
      if (opts.method === 'POST') headers.set('origin', origin);
      return handler.fetch(new Request(origin + path, { ...opts, headers }));
    },
  };
  vm.runInNewContext(script + '\nlang="' + lang + '";openContribution();', context);
  assert.equal(veil.dir, lang === 'ar' ? 'rtl' : 'ltr');
  assert.match(veil.innerHTML, /CONTRIBUTING\.md/);
  assert.match(veil.innerHTML, /data-uf-kind="evidence"/);
  assert.match(veil.innerHTML, /mailto:admin@maalej.org/);
  if (kind === 'evidence') {
    const form = $('#ufCompose');
    form.elements = { reference:element(), details:element(), source:element(), consent:element() };
    $('input[type=file]').files = [];
    actions.evidence.onclick();
    return { form, log, captured };
  }
  const form = $('#privateCompose'), fields = form.elements = { namedItem(k){ return this[k]; } };
  for (const k of ['reference','name','email','source','claim','files','consent','member','relationship']) {
    if (kind === 'claim' && ['member','relationship'].includes(k)) continue;
    fields[k] = element();
    fields[k].required = k !== 'source';
  }
  actions[kind].onclick();
  for (const key of Object.keys(fields).slice(1)) assert(veil.innerHTML.includes('name="' + key + '"'), key);
  fields.reference.value = 'Test branch';
  fields.name.value = 'Test contributor';
  fields.email.value = 'someone@example.org';
  fields.claim.value = 'رواية <em>family</em>';
  if (kind === 'member') {
    fields.member.value = 'شخص تجريبي';
    fields.relationship.value = 'حفيد';
  }
  fields.files.files = [new File([Buffer.from(png, 'base64')], 'وثيقة.png', { type:'image/png' })];
  const preview = () => form.onsubmit({ preventDefault(){} });
  preview();
  assert(!nodes.has('#privateReview'), 'consent required');
  fields.consent.checked = true;
  const allowed = fields.files.files;
  fields.files.files = [new File(['<svg/>'], 'document.svg', { type:'image/svg+xml' })];
  preview();
  assert($('.ufError').textContent);
  assert(!nodes.has('#privateReview'), 'invalid file must block review');
  fields.files.files = allowed;
  preview();
  assert.match($('#privateReview').innerHTML, /&lt;em&gt;family&lt;\/em&gt;/);
  $('#privateEdit').onclick();
  fields.claim.value += ' 1932';
  preview();
  return { $, veil, log, captured, send:() => $('#privateSend').onclick() };
}

const tick = () => new Promise(resolve => setImmediate(resolve));
for (const lang of ['en','ar']) for (const kind of ['claim','member']) {
  test(lang + ' ' + kind + ' with real File, review, edit, function, receipt and offline reader', async () => {
    const { $, veil, log, captured, send } = start(lang, kind);
    await tick();
    assert.deepEqual(log, ['GET']);
    assert.equal(captured.widget.language, lang);
    assert.equal(captured.widget.action, 'contribution');
    assert.equal($('#privateSend').disabled, false);
    captured.widget['expired-callback']();
    await send();
    assert.equal($('#privateSend').disabled, true);
    assert.deepEqual(log, ['GET']);
    captured.widget.callback('test');
    await Promise.all([send(), send()]);
    assert.deepEqual(log, ['GET','POST','verify','bucket','write','mail']);
    const { record, mail } = captured;
    assert.equal(record.submission.kind, kind);
    assert.equal(record.submission.files[0].data, png);
    assert.equal(record.submission.files[0].name, 'file-1.png');
    assert.equal(record.submission.member, kind === 'member' ? 'شخص تجريبي' : '');
    assert.deepEqual(mail.to, ['admin@maalej.org']);
    assert(mail.text.includes(record.id) && !mail.text.includes('someone@example.org'));
    assert.match(veil.innerHTML, /privateReceipt/);
    assert(veil.innerHTML.includes(record.id));
    mkdirSync('.local/tmp', { recursive:true });
    const dir = mkdtempSync('.local/tmp/flow-');
    try {
      const path = dir + '/' + record.id + '.json';
      writeFileSync(path, JSON.stringify(record), { mode:0o600 });
      const output = execFileSync('python3',['-B','tools/review_submission.py',path],
        { encoding:'utf8', env:{ PATH:config.PATH, PYTHONUTF8:'1' } });
      assert(output.includes('رواية <em>family</em> 1932'));
      assert(output.includes('file-1.png.bin (68 bytes)'));
      assert(!output.includes(png));
    } finally { rmSync(dir, { recursive:true }); }
  });
}

for (const failure of ['offline','disabled','write','mail']) {
  test('UI handles ' + failure + ' without false receipts or retries', async t => {
    t.mock.method(console, 'warn', () => {});
    const { $, veil, log, send } = start('en','claim',failure);
    await tick();
    await send();
    if (failure === 'mail') {
      assert.match(veil.innerHTML, /saved, but the email alert is unconfirmed/);
      assert.deepEqual(log, ['GET','POST','verify','bucket','write','mail']);
    } else {
      assert.doesNotMatch(veil.innerHTML, /privateReceipt/);
      assert.match($('#privateStatus').textContent, /admin@maalej\.org/);
      assert.deepEqual(log, failure === 'offline' ? [] : failure === 'disabled' ? ['GET'] :
        ['GET','POST','verify','bucket','write']);
    }
  });
}

for (const lang of ['en','ar']) {
  test(lang + ' original private packet downloads locally even when online intake is enabled', async () => {
    const { form, log, captured } = start(lang,'evidence');
    form.elements.reference.value = 'Test branch';
    form.elements.details.value = 'معلومة';
    form.elements.source.value = 'Test source';
    form.elements.consent.checked = true;
    await form.onsubmit({ preventDefault(){} });
    form.querySelector('#ufSave').onclick();
    const packet = JSON.parse(await captured.download.text());
    assert.equal(packet.format, 'maalej-contribution-v2');
    assert.equal(packet.details, 'معلومة');
    assert.equal(packet.kind, 'evidence');
    assert.deepEqual(log, []);
  });
}
