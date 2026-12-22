// The production handler receives real Fetch requests. Only provider calls are simulated.
// Run via node --test, which isolates this file in its own process.
import test from 'node:test';
import assert from 'node:assert/strict';

const config = {
  CONTRIBUTIONS_ENABLED: 'true', VERCEL_ENV: 'production',
  SUPABASE_URL: 'https://test-only.supabase.co', SUPABASE_SECRET_KEY: 'sb_secret_test_only',
  TURNSTILE_SITE_KEY: 'test-public', TURNSTILE_SECRET_KEY: 'test-widget-secret',
  RESEND_API_KEY: 're_test_only',
};
const origin = 'https://maalej.org';
const endpoint = origin + '/api/contributions';
const verify = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const bucket = config.SUPABASE_URL + '/storage/v1/bucket/family-inbox';
const object = config.SUPABASE_URL + '/storage/v1/object/family-inbox/';
const mail = 'https://api.resend.com/emails';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const submission = {
  kind: 'member', name: 'Example contributor', email: 'example@example.org',
  reference: 'Example branch', member: 'شخص تجريبي', relationship: 'ابنة',
  claim: 'Test narrative', source: 'Synthetic reference', consent: true,
  files: [{ name: 'confidential.png', type: 'image/png', data: png }],
};
const envelope = { token: 'test-only', submission };
const challenge = { success: true, hostname: 'maalej.org', action: 'contribution' };
const privateBucket = { id: 'family-inbox', public: false };
const deny = () => Response.json({ error: 'provider diagnostic' }, { status: 403 });
const timeout = () => { throw new Error('provider diagnostic'); };

let calls, handler;
test.before(async () => {
  process.env = {};
  calls = [];
  providers();
  handler = (await import('../api/contributions.mjs')).default;
  assert.deepEqual(calls, []);
});
test.beforeEach(() => {
  process.env = { ...config };
  calls = [];
  providers();
});

// No fallthrough to network. Preserve unexpected attempts in calls even when
// the handler absorbs a provider error.
function providers(overrides = {}) {
  globalThis.fetch = async (url, options) => {
    const stage = url === verify ? 'verify' : url === bucket ? 'bucket' : url === mail ? 'mail' :
      (typeof url === 'string' && url.startsWith(object) && url.endsWith('.json') &&
       uuid.test(url.slice(object.length, -5))) ? 'upload' : 'unexpected';
    calls.push({ stage, url, ...options });
    if (stage === 'unexpected') throw Error('Unexpected outbound request');
    if (overrides[stage]) return overrides[stage]();
    return Response.json({
      verify: challenge, bucket: privateBucket,
      upload: { Key: 'family-inbox/' + url.slice(object.length) }, mail: { id: 'mock-accepted' },
    }[stage]);
  };
}

async function request(status, { method = 'POST', url = endpoint, data = envelope,
  body = JSON.stringify(data), headers = {} } = {}) {
  const req = new Request(url, method === 'POST' ? {
    method, headers: { origin, 'content-type': 'application/json', ...headers }, body,
  } : { method });
  const response = await handler.fetch(req);
  assert.equal(response.status, status);
  assert.match(response.headers.get('cache-control'), /no-store/);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('access-control-allow-origin'), null);
  const text = await response.text();
  for (const secret of [config.SUPABASE_SECRET_KEY, config.RESEND_API_KEY, config.TURNSTILE_SECRET_KEY,
    'provider diagnostic', submission.email, submission.name, submission.claim, png]) {
    assert(!text.includes(secret));
  }
  return JSON.parse(text);
}
const stages = () => calls.map(x => x.stage);

test('disabled, preview, incomplete settings and non-production URLs fail closed', async () => {
  for (const field of Object.keys(config)) {
    process.env = { ...config };
    delete process.env[field];
    assert.deepEqual(await request(503, { method: 'GET' }), { enabled: false });
    assert.deepEqual(await request(503), { enabled: false });
  }
  for (const patch of [{ CONTRIBUTIONS_ENABLED: 'false' }, { VERCEL_ENV: 'preview' },
    { SUPABASE_URL: 'https://example.org' }, { SUPABASE_URL: config.SUPABASE_URL + '@example.org' }]) {
    process.env = { ...config, ...patch };
    await request(503);
  }
  process.env = { ...config };
  await request(503, { url: 'https://preview.invalid/api/contributions' });
  await request(503, { url: endpoint + '.mjs' });
  assert.deepEqual(await request(200, { method: 'GET' }), { enabled: true, siteKey: 'test-public' });
  assert.deepEqual(stages(), []);
});

test('method, origin, media type, body size and malformed requests are rejected before verification', async () => {
  await request(405, { method: 'PUT' });
  for (const headers of [{ origin: '' }, { origin: 'https://example.org' }, { 'sec-fetch-site': 'cross-site' }]) {
    await request(403, { headers });
  }
  await request(415, { headers: { 'content-type': 'text/plain' } });
  await request(415, { headers: { 'content-encoding': 'gzip' } });
  await request(413, { headers: { 'content-length': '3800001' } });
  await request(413, { body: 'ش'.repeat(1_900_001) });
  for (const body of ['{', '[]', 'null', '', Uint8Array.of(0xff, 0xff)]) await request(400, { body });
  for (const data of [{ ...envelope, token: '' }, { ...envelope, token: 'x'.repeat(2049) },
    { ...envelope, publish: true }]) await request(400, { data });
  assert.deepEqual(stages(), []);
});

test('challenge must pass on the right host with the expected action', async () => {
  for (const patch of [{ success: false }, { hostname: 'example.org' }, { action: 'something-else' }]) {
    providers({ verify: () => Response.json({ ...challenge, ...patch }) });
    await request(403);
  }
  providers({ verify: timeout });
  await request(503);
  assert.deepEqual(stages(), Array(4).fill('verify'));
});

test('incomplete suggestions, spoofed documents or unsupported fields cannot reach storage', async () => {
  for (const patch of [{ consent: false }, { member: '' }, { relationship: '' }, { to: 'other@example.org' },
    { files: [{ name: 'fake.pdf', type: 'application/pdf', data: png }] }]) {
    await request(422, { data: { ...envelope, submission: { ...submission, ...patch } } });
  }
  assert.deepEqual(stages(), Array(5).fill('verify'));
});

test('refuses public, missing, ambiguous or mismatched buckets', async () => {
  for (const reply of [deny, timeout, () => Response.json({ ...privateBucket, public: true }),
    () => Response.json({ id: 'family-inbox' }), () => Response.json({ ...privateBucket, id: 'other' })]) {
    providers({ bucket: reply });
    await request(503);
    assert.deepEqual(stages(), ['verify', 'bucket']);
    calls.length = 0;
  }
});

test('an unconfirmed write returns a reference and never retries or sends mail', async () => {
  for (const reply of [deny, timeout, () => Response.json({ Key: 'other' })]) {
    providers({ upload: reply });
    const result = await request(502);
    assert.equal(result.error, 'storage_unconfirmed');
    assert.match(result.id, uuid);
    assert.deepEqual(stages(), ['verify', 'bucket', 'upload']);
    assert.equal(calls[2].url, object + result.id + '.json');
    calls.length = 0;
  }
});

test('confirmed private write stays successful on failed notification with no PII logged', async t => {
  const warnings = t.mock.method(console, 'warn', () => {});
  for (const reply of [deny, timeout, () => Response.json({})]) {
    providers({ mail: reply });
    const result = await request(201);
    assert.equal(result.notification, 'unconfirmed');
    assert.match(result.id, uuid);
    assert.deepEqual(stages(), ['verify', 'bucket', 'upload', 'mail']);
    assert.deepEqual(warnings.mock.calls.at(-1).arguments, ['Private contribution notification unconfirmed', result.id]);
    calls.length = 0;
  }
});

test('one private object is saved before minimal mail is sent to the fixed admin alias', async () => {
  const result = await request(201);
  assert.match(result.id, uuid);
  assert.deepEqual(result, { id: result.id, notification: 'accepted' });
  assert.deepEqual(stages(), ['verify', 'bucket', 'upload', 'mail']);
  const [widget, lookup, upload, notification] = calls;
  for (const call of calls) {
    assert.equal(call.redirect, 'error');
    assert.equal(call.cache, 'no-store');
    assert(call.signal instanceof AbortSignal);
  }
  assert.deepEqual(Object.fromEntries(widget.body), { secret: config.TURNSTILE_SECRET_KEY, response: 'test-only' });
  assert.equal(lookup.headers.apikey, config.SUPABASE_SECRET_KEY);
  assert.equal(upload.headers.apikey, config.SUPABASE_SECRET_KEY);
  assert.equal(upload.headers['x-upsert'], 'false');
  assert.equal(upload.method, 'POST');
  assert.equal(upload.url, object + result.id + '.json');
  const saved = JSON.parse(upload.body);
  assert.equal(saved.version, 1);
  assert.equal(saved.id, result.id);
  assert.equal(new Date(saved.receivedAt).toISOString(), saved.receivedAt);
  assert.deepEqual(saved.submission, {
    ...submission, files: [{ name: 'file-1.png', type: 'image/png', data: png }],
  });
  assert(!upload.body.includes('confidential.png'));
  assert(!upload.body.includes('test-only'));
  const msg = JSON.parse(notification.body);
  assert.deepEqual(Object.keys(msg).sort(), ['from', 'subject', 'text', 'to']);
  assert.deepEqual(msg.to, ['admin@maalej.org']);
  assert.equal(msg.from, 'Maalej Archive <archive@notify.maalej.org>');
  assert(msg.text.includes(result.id));
  assert.equal(notification.method, 'POST');
  assert.equal(notification.headers.Authorization, 'Bearer ' + config.RESEND_API_KEY);
  assert.equal(notification.headers['Idempotency-Key'], 'contribution/' + result.id);
  for (const value of [submission.name, submission.email, submission.member, submission.reference, submission.source,
    submission.claim, submission.relationship, 'confidential.png', 'https://', png]) {
    assert(!notification.body.includes(value));
  }
});
