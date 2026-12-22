# Private family contributions

The public viewer and existing offline packet forms work without accounts or secrets. Online intake starts **off**. The production instructions below are for owner review. Running the build and tests does not activate anything.

## From submission to review

1. Under **Contribute**, choose a document, claim or correction, or suggest a family member. Both forms require a reference, an explanation, the contributor's name and reply email, and permission for private review. A new member also needs a name and relationship. The source and supporting documents are optional. The contributor can review and edit before sending.
2. On `https://maalej.org` only, the form checks `GET /api/contributions` for an enabled flag and public widget key. This is a configuration check, not proof of service health. The review step loads Cloudflare Turnstile. The widget is third-party code running on the page. The application sends the widget token to Siteverify without family fields or attachments.
3. **Send privately** posts JSON to the same origin. [The Node function](api/contributions.mjs) checks the host, route, origin, media type, bounded UTF-8 body, one-use verification token, hostname and action. [Validation](server/validate.mjs) checks field names, types, lengths, consent and format, rejects control characters and replaces attachment names. Form text is escaped for preview. The app does not add these submissions to local edits, exports, GitHub or genealogy records.
4. After confirming the bucket is private, the function writes a single versioned JSON object, `family-inbox/<UUID>.json`, with the UTC timestamp, contact details, proposal and base64 files. There is no overwrite, public lookup, signed link, web review route or automatic publication. An ID is a tracking reference only.
5. Only a matching storage acknowledgement triggers the Resend request. The fixed sender is `archive@notify.maalej.org`. The only recipient is `admin@maalej.org`. The alert contains the ID and review instructions. No form fields, email addresses from the form, links or files go into the alert. Keep the existing inbound forwarding unchanged. The owner's destination address does not belong in site code.

A **201** receipt means the object was saved. An accepted notification does not guarantee delivery. An unconfirmed notification still leaves the submission in storage. The application logs a warning with its ID only. Review the bucket regularly even if no alert arrives. A failed or ambiguous write produces no success receipt and no alert. If the browser cannot confirm a write, check the ID or submission time with the owner before sending again. Double clicks are blocked. A later manual resubmission can create a second record.

## Required setup after approval

### 1. Private storage

- Use a dedicated Supabase project. Limit dashboard access to the owner and require MFA. Under Storage, create a **private** bucket with ID `family-inbox`, allowed MIME type `application/json` and a 4 MB per-object limit. The function sends a JSON envelope, including the attachments.
- Keep Storage row-level security enabled. Grant no access to anonymous or authenticated clients, including through broad policies. Check that an unauthenticated client cannot read, list or insert objects. The runtime checks the private flag on every write. It cannot detect an overly broad access policy.
- Obtain the project URL and a server-only Supabase secret API key for this project. The secret has elevated privileges and bypasses row-level security. Do not reuse a project with unrelated data. No Supabase JS library, public key, database table or sign-in flow is needed.

### 2. Bot checks and alerts

- In Cloudflare Turnstile, use one **Managed** widget restricted to `maalej.org`. Leave pre-clearance off. The page requests the action `contribution`. Verification requires that exact action and hostname. A token expires after five minutes or one use. No nameserver change is needed.
- For **outbound notifications only**, register `notify.maalej.org` as a sending domain in Resend. Choose US East (N. Virginia) for the example below. Use the actual records from the domain verification screen in Vercel DNS. Do not enable inbound routing for this subdomain or replace root MX, SPF or Forward Email records. If the provider assigns a different region or selector, its exact values take precedence.
- After verification, use a Resend API key with **Sending access** restricted to `notify.maalej.org`. This key is separate from inbound forwarding. The application sends no automatic replies to user-supplied addresses. Read the reply address in the private record and verify identity before sharing information.

| Vercel DNS name relative to maalej.org | Type | Value for the suggested region |
| --- | --- | --- |
| `resend._domainkey.notify` | TXT | Copy the unique DKIM public value from the verified sender setup |
| `send.notify` | MX, priority 10 | `feedback-smtp.us-east-1.amazonses.com` |
| `send.notify` | TXT | `v=spf1 include:amazonses.com ~all` |

### 3. Vercel project

Keep the root at `.`, preset Other, install command empty, build command `python3 tools/build.py` and static output `dist`. Use Node 24.x for the separate function. Confirm the build includes `/api/contributions` from `api/contributions.mjs` with its imported validator. Allow at least 30 seconds for the function. No package installation or SPA rewrite is required.

Before enabling intake, configure a Vercel Firewall rate limit for method **POST** and path **equals /api/contributions**, key **IP**, fixed window **5 requests in 10 minutes**, action **deny** until the window resets. Do not apply it to the configuration GET or the rest of the website. This is a proposed external rule. The application does not provision or detect it. Adjust for shared family networks if necessary. Disable request-body logging, session replay and any payload capture on this flow.

Set these variables for **Production only**. Mark secrets sensitive. Keep real values out of Git, browser scripts, CLI history and any static build inputs.

| Variable | Required value |
| --- | --- |
| `SUPABASE_URL` | `https://<project-ref>.supabase.co` with no trailing slash |
| `SUPABASE_SECRET_KEY` | Server secret starting with `sb_secret_` |
| `TURNSTILE_SITE_KEY` | Public widget site key (the only key returned by GET) |
| `TURNSTILE_SECRET_KEY` | Matching private widget secret |
| `RESEND_API_KEY` | Sending-only secret starting with `re_` |
| `CONTRIBUTIONS_ENABLED` | Leave unset or `false` until ready, then set exactly `true` |
| `VERCEL_ENV` | Vercel system variable, must be exposed automatically as `production` |

Use separate approvals for any remote work. When authorized, first release with intake disabled and confirm the existing archive works and the endpoint returns 503. After configuration and approval, a new production deployment is needed to apply environment changes. Confirm GET returns only the flag and public key. Submit synthetic data first. Verify one private object, denied anonymous access, a matching alert, and no edits in the public viewer. Delete the test record. Check both languages on a physical phone and desktop. For rollback, block POST at the firewall immediately, then disable the flag and redeploy. Preserve the private bucket for review.

## Owner procedure

1. Sign in directly to the Supabase dashboard and open Storage → family-inbox. Download the matching object into an owner-only folder outside any repository or synced public folder. Retain its exact UUID filename. Never paste it into a GitHub issue, online scanner or browser-based JSON tool.
2. On macOS or Linux with Python 3.10+, run the offline reader from the repository root. Replace both example paths with private absolute paths. The first command previews escaped text and lists attachment sizes. The second is optional. It creates a new directory with mode 0700 and files with mode 0600, neutral names and a final `.bin` suffix. Use a canonical existing parent without symlinks.

```sh
python3 -B tools/review_submission.py "/private-folder/<UUID>.json"
python3 -B tools/review_submission.py "/private-folder/<UUID>.json" --extract "/private-folder/new-quarantine-folder"
```

3. Scan files locally and inspect them in an isolated, updated viewer only after review. Do not follow untrusted links. Never auto-open attachments. Do not submit private documents to public scanning services. Verify evidence, identity and permission separately. Publication requires a separate editorial decision and a reviewed change to the public data.
4. Proposed retention is a weekly inbox review and deletion of resolved or rejected submissions and local copies within 30 days, unless the contributor agrees to archival retention. The code does not perform deletion or backup. Use the Storage dashboard to remove objects. Keep any decision log and necessary backups private.

## Limits and budget

| Item | Limit or cost in USD |
| --- | --- |
| Application | Up to 3 files, 2,621,440 bytes combined before encoding. 3,800,000-byte request cap. JPEG, static PNG or simple classic cross-reference PDF scans. Images up to 12,000 pixels per side and 40 megapixels. |
| [Vercel Hobby](https://vercel.com/docs/plans/hobby) and [WAF](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) | For eligible personal use, $0 with 1 million function invocations, 4 CPU hours, 360 GB-hours of memory per month. One rate limit rule and 1 million allowed requests included. Pro rate limiting is usage-based. The default function request cap is 4.5 MB. |
| [Supabase](https://supabase.com/pricing) | Free includes 1 GB file storage and 5 GB egress. Inactive free projects can pause after a week. Pro starts at $25/month and includes 100 GB storage and 250 GB egress. Choose a paid project if a quiet inbox must stay available. |
| [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/plans/) | Free, unlimited challenges, up to 20 widgets and 10 hostnames per widget. |
| [Resend](https://resend.com/pricing) | Free up to 100 messages/day and 3,000/month. One alert attempt per confirmed submission. Pro is $20/month for 50,000 messages, then $0.90 per 1,000. |

At family volumes the incremental service cost can be **$0/month** within free allowances. Budget **$25/month** for one small paid storage project if inactivity pauses are unacceptable. These estimates exclude existing hosting, forwarding and domain fees, taxes, overages, optional scanning tools and any extra projects. A maximum upload uses about 3.5 MB of storage after base64 encoding. Monitor quota and review the inbox regularly.

File checks include extension, media type, canonical base64, size and structural checks. Complex, encrypted, interactive and some valid modern PDFs will fail. A malicious file can pass screening. There is no antivirus, media re-encoding, metadata stripping, uploader identity verification or end-to-end encryption. Vercel processes the request and Supabase stores the content. Turnstile mitigates automation, not impersonation. Keep identifying documents, genetic data and private details of children out of the inbox.

## Local verification

Use Python 3.10+ and Node 24 or newer. Run from the repository root.

```sh
python3 -B tools/validate_contributions.py
python3 -B tools/build.py
python3 -B -m unittest discover -s tests
node --test tests/*.test.mjs
node tests/check-proposal.cjs
node tests/check-ged-proof.cjs
node tests/check-archive.cjs dist/index.html
node tests/check-places.cjs
```

The flow test uses the built JavaScript, a lightweight DOM stand-in, real File and Fetch request objects, the deployed-code entry point, and the offline Python reader. Tests substitute only synthetic data, browser facilities and provider responses. They exercise edit, consent, expired checks, duplicate clicks, service failures and receipt handling. They do not establish a live service connection. With Python Playwright and Chromium already available, `python3 tests/check-contributions.py` and `python3 tests/check-layout.py` are optional offline browser checks.

[Node functions](https://vercel.com/docs/functions/runtimes/node-js) · [Request limits](https://vercel.com/docs/functions/limitations) · [Private buckets](https://supabase.com/docs/guides/storage/buckets/fundamentals) · [Storage access policies](https://supabase.com/docs/guides/storage/security/access-control) · [Server verification](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) · [File handling](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
