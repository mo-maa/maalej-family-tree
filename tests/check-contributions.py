"""Optional Chromium tests on dist/. All requests are intercepted offline.

Run after building with Python Playwright and its Chromium browser available.
This tests the browser UI against simulated API responses, not mail delivery.
"""
import base64
from pathlib import Path
from urllib.parse import unquote, urlsplit

from playwright.sync_api import expect, sync_playwright

DIST = Path(__file__).resolve().parents[1] / "dist"
ORIGIN = "https://maalej.org"
API = ORIGIN + "/api/contributions"
RECEIPT = "12345678-1234-4000-8000-123456789abc"
PIXEL = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="
WIDGET = """
window.turnstile = {
  ready(fn) { fn(); },
  render(node, opts) {
    if (opts.sitekey !== 'test-public' || opts.action !== 'contribution' ||
        opts.language !== document.documentElement.lang) throw Error('Unexpected widget configuration');
    setTimeout(() => opts.callback('test-only'), 5);
    return 'mock-widget';
  },
  remove() {}, reset() {}
};
"""


def inspect(browser, width, height, lang, kind, configured):
    requests, errors = [], []
    with browser.new_context(viewport={"width": width, "height": height},
                             offline=True, service_workers="block") as ctx:
        def handle(route):
            req = route.request
            url = urlsplit(req.url)
            if req.url == API:
                if req.method == "GET":
                    if not configured:
                        return route.fulfill(status=503, json={"enabled": False})
                    return route.fulfill(json={"enabled": True, "siteKey": "test-public"})
                if req.method == "POST":
                    if req.headers.get("origin") != ORIGIN or req.headers.get("content-type") != "application/json":
                        errors.append("Submission headers would fail server validation")
                    requests.append(req.post_data_json)
                    return route.fulfill(status=201, json={"id": RECEIPT, "notification": "accepted"})
            if req.method == "GET" and req.url == "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit":
                if not configured:
                    errors.append("Unexpected widget while disabled")
                return route.fulfill(content_type="application/javascript", body=WIDGET)
            if req.method == "GET" and (url.scheme, url.netloc) == ("https", "maalej.org"):
                path = (DIST / (unquote(url.path).lstrip("/") or "index.html")).resolve()
                if path.is_relative_to(DIST) and path.is_file():
                    return route.fulfill(path=path)
            errors.append("Unexpected request: " + req.method + " " + url.path)
            return route.abort()

        ctx.route("**/*", handle)
        page = ctx.new_page()
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.set_default_timeout(10000)
        find = page.locator
        ar = lang == "ar"
        page.goto(ORIGIN + "/#contribute" + ("-ar" if ar else ""), wait_until="domcontentloaded")
        expect(find("html")).to_have_attribute("lang", lang)
        expect(find("#veil")).to_have_attribute("dir", "rtl" if ar else "ltr")
        # Keep the previous offline family packet flow and public project links.
        assert find("[data-uf-kind=evidence]").count() == 1
        assert find('#veil a[href*="CONTRIBUTING.md"]').count() == 1
        find(f"[data-inbox-kind={kind}]").click()
        form = find("#privateCompose")
        expect(form).to_be_visible()

        def fits():
            page.evaluate("document.fonts.ready")
            assert page.evaluate("""() => ['html', '#veil', '#veil .dialog'].every(s => {
              const el = document.querySelector(s);
              return el && el.scrollWidth <= el.clientWidth + 1;
            })"""), "Unexpected horizontal overflow"

        fits()
        fields = {
            "name": "مساهم تجريبي" if ar else "Test contributor",
            "email": "contributor@example.org",
            "reference": "فرع تجريبي" if ar else "Example branch",
            "claim": ("رواية تجريبية" if ar else "Example account") + " <em>literal</em>",
            "source": "وثيقة" if ar else "Test document",
        }
        if kind == "member":
            fields.update(member="شخص تجريبي" if ar else "Sample relative",
                          relationship="أخت" if ar else "Sister")
        for name, value in fields.items():
            form.locator(f'[name="{name}"]').fill(value)
        preview = form.locator('[type="submit"]')
        consent = form.locator("[name=consent]")
        preview.click()
        assert not find("#privateReview").count()
        consent.check()
        if kind == "claim":
            form.locator("[name=files]").set_input_files({
                "name": "example.svg", "mimeType": "image/svg+xml", "buffer": b"<svg/>",
            })
            preview.click()
            expect(form.locator(".ufError")).not_to_be_empty()
            assert not find("#privateReview").count()
            find("#privateClear").click()
            form.locator("[name=files]").set_input_files({
                "name": "example.png", "mimeType": "image/png", "buffer": base64.b64decode(PIXEL),
            })
        preview.click()
        review = find("#privateReview")
        expect(review).to_contain_text(fields["claim"])
        assert not review.locator("em").filter(has_text="literal").count()
        assert not requests
        fits()
        find("#privateEdit").click()
        expect(form.locator("[name=claim]")).to_have_value(fields["claim"])
        fields["claim"] += " 1952"
        form.locator("[name=claim]").fill(fields["claim"])
        consent.check()
        preview.click()
        expect(review).to_contain_text(fields["claim"])
        assert not requests
        send = find("#privateSend")
        if configured:
            expect(send).to_be_enabled()
            send.click()
            expect(find("#privateReceipt")).to_contain_text(RECEIPT)
            assert len(requests) == 1
            payload = requests[0]
            assert payload["token"] == "test-only"
            data = payload["submission"]
            assert data["consent"] is True and data["kind"] == kind
            assert all(data[k] == v for k, v in fields.items())
            if kind == "claim":
                assert len(data["files"]) == 1
                assert data["files"][0]["data"] == PIXEL
            else:
                assert data["files"] == []
        else:
            expect(find("#privateStatus")).to_be_visible()
            expect(find("#privateStatus")).to_contain_text("admin@maalej.org")
            expect(send).to_be_disabled()
            assert not requests
        fits()
        assert not errors, errors
    print(f"PASS {width}×{height} {lang} {kind} configured={configured}", flush=True)


if __name__ == "__main__":
    with sync_playwright() as pw:
        chromium = pw.chromium.launch()
        for size in [(1280, 800), (390, 844)]:
            for language in ("en", "ar"):
                for category in ("claim", "member"):
                    inspect(chromium, *size, language, category, configured=True)
                inspect(chromium, *size, language, "claim", configured=False)
        chromium.close()
