import { randomUUID } from 'node:crypto';
import { validateSubmission } from '../server/validate.mjs';

const ORIGIN = 'https://maalej.org';
const BUCKET = 'family-inbox';
const VERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const LIMIT = 3_800_000; // raw JSON, including base64, below the Vercel request cap

function reply(status, data, extra = {}) {
  return Response.json(data, { status, headers: {
    'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', ...extra,
  } });
}

function settings(env) {
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key, TURNSTILE_SITE_KEY: siteKey,
    TURNSTILE_SECRET_KEY: secret, RESEND_API_KEY: mail } = env;
  if (env.CONTRIBUTIONS_ENABLED !== 'true' || env.VERCEL_ENV !== 'production' ||
      !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url || '') ||
      !/^sb_secret_[\w-]+$/.test(key || '') || !/^re_[\w-]+$/.test(mail || '') ||
      ![siteKey, secret].every(s => s && /^[\w-]+$/.test(s))) return null;
  return { storage: url + '/storage/v1', key, siteKey, secret, mail };
}

async function readBody(request) {
  if (Number(request.headers.get('content-length')) > LIMIT) return null;
  const reader = request.body.getReader();
  let total = 0;
  const parts = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > LIMIT) {
      await reader.cancel();
      return null;
    }
    parts.push(value);
  }
  const parsed = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(parts)));
  if (!parsed || typeof parsed !== 'object' || Object.keys(parsed).length !== 2 ||
      !Object.hasOwn(parsed, 'submission') || !Object.hasOwn(parsed, 'token') ||
      typeof parsed.token !== 'string' || !/^[!-~]{1,2048}$/.test(parsed.token)) {
    throw new TypeError('Invalid envelope');
  }
  return parsed;
}

async function call(url, options, timeout = 5000) {
  const response = await fetch(url, {
    ...options, signal: AbortSignal.timeout(timeout), redirect: 'error', cache: 'no-store',
  });
  if (!response.ok) throw new Error('Service unavailable');
  return response.json();
}

async function verify(config, token) {
  const result = await call(VERIFY, {
    method: 'POST', body: new URLSearchParams({ secret: config.secret, response: token }),
  });
  return result?.success === true && result.hostname === 'maalej.org' && result.action === 'contribution';
}

async function notify(config, id) {
  // Only an opaque reference crosses the mail boundary. No links, files, Reply-To
  // or personal fields. A provider acknowledgement does not confirm delivery.
  const result = await call('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + config.mail, 'Content-Type': 'application/json',
      'Idempotency-Key': 'contribution/' + id },
    body: JSON.stringify({
      from: 'Maalej Archive <archive@notify.maalej.org>',
      to: ['admin@maalej.org'],
      subject: 'New private contribution for review',
      text: 'A contribution is awaiting private review.\nReference: ' + id +
        '\nOpen the private family-inbox bucket and review ' + id +
        '.json offline. Treat all files as untrusted. Nothing was published.',
    }),
  });
  return typeof result?.id === 'string' && result.id.length > 0;
}

async function handle(request) {
  const method = request.method;
  if (method !== 'GET' && method !== 'POST') {
    return reply(405, { error: 'method' }, { Allow: 'GET, POST' });
  }
  const config = settings(process.env);
  const url = new URL(request.url);
  if (!config || url.origin !== ORIGIN || url.pathname !== '/api/contributions') {
    return reply(503, { enabled: false });
  }
  if (method === 'GET') return reply(200, { enabled: true, siteKey: config.siteKey });

  const origin = request.headers.get('origin');
  const site = request.headers.get('sec-fetch-site');
  if (origin !== ORIGIN || (site && site !== 'same-origin')) return reply(403, { error: 'origin' });
  if (request.headers.has('content-encoding') ||
      !/^application\/json(?:;\s*charset=utf-8)?$/i.test(request.headers.get('content-type') || '')) {
    return reply(415, { error: 'format' });
  }
  let data;
  try {
    data = await readBody(request);
    if (!data) return reply(413, { error: 'size' });
  } catch {
    return reply(400, { error: 'request' });
  }
  try {
    if (!await verify(config, data.token)) return reply(403, { error: 'challenge' });
  } catch {
    return reply(503, { error: 'verification' });
  }
  let submission;
  try {
    submission = validateSubmission(data.submission);
  } catch {
    return reply(422, { error: 'fields_or_files' });
  }

  const headers = { apikey: config.key };
  try {
    const bucket = await call(config.storage + '/bucket/' + BUCKET, { headers });
    if (bucket?.id !== BUCKET || bucket.public !== false) return reply(503, { error: 'storage' });
  } catch {
    return reply(503, { error: 'storage' });
  }
  const id = randomUUID();
  const key = BUCKET + '/' + id + '.json';
  try {
    // One insert, no overwrite. The record and all quarantined files succeed together.
    const result = await call(config.storage + '/object/' + key, {
      method: 'POST', headers: { ...headers, 'Content-Type': 'application/json', 'x-upsert': 'false' },
      body: JSON.stringify({ version: 1, id, receivedAt: new Date().toISOString(), submission }),
    }, 10000);
    if (result?.Key !== key) throw new Error('No matching storage receipt');
  } catch {
    // A connection can fail after the service writes the object. Never automatically retry.
    return reply(502, { error: 'storage_unconfirmed', id });
  }
  let accepted = false;
  try { accepted = await notify(config, id); } catch { /* owner can still review the stored record */ }
  if (!accepted) console.warn('Private contribution notification unconfirmed', id);
  return reply(201, { id, notification: accepted ? 'accepted' : 'unconfirmed' });
}

export default { fetch: handle };
