"""Optional offline Chromium checks for dist/. No local server or live site required."""
from pathlib import Path
import os
import shutil
from urllib.parse import urlsplit, unquote

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1] / "dist"
ORIGIN = "https://archive.invalid"
GROUPS = {
    "uq": {"uq-221-2", "uq-382-2", "uq-384-2", "uq-484-5", "uq-485-3",
           "uq-502-2", "uq-602-2", "uq-686-1", "uq-686-8", "uq-694-4"},
    "jd89": {"jd89-0046", "jd89-0047"},
}


def inspect(browser, width, height, lang):
    errors = []
    ctx = browser.new_context(viewport=dict(width=width, height=height),
                              offline=True, service_workers="block")

    def serve(route):
        url = urlsplit(route.request.url)
        file = (ROOT / (unquote(url.path).strip("/") or "index.html")).resolve()
        if url.hostname != "archive.invalid" or not file.is_relative_to(ROOT) or not file.is_file():
            errors.append(route.request.url)
            return route.abort()
        route.fulfill(path=file)

    ctx.route("**/*", serve)
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(20000)
    ar = lang == "ar"
    suffix = "-ar" if ar else ""
    find = page.locator

    def click_target(selector):
        node = find(selector).first
        node.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        assert node.evaluate("""e=>{
            const r=e.getBoundingClientRect();
            return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        }"""), selector

    def fits():
        assert page.evaluate("""() => ['html','body','main','.recordLibrary'].every(s=>{
            const el=document.querySelector(s);
            return !el || el.scrollWidth<=el.clientWidth+1
        })"""), "Horizontal overflow"

    def records():
        find(".recordHome #docFinder").wait_for()
        page.evaluate("document.fonts.ready")
        assert find("html").get_attribute("lang") == lang
        assert find(".recordHome").get_attribute("dir") == ("rtl" if ar else "ltr")
        assert not find("main .medinaFinding,main aside,main .medinaMilestones").count()
        assert find("body > aside").is_hidden()
        assert find('.evidenceList [data-go="medina"]').count() >= 2
        assert find(".collectionChoice").count() == 8
        fits()
        for selector in ["#docFinder", '.archiveLaunch [data-go="archive|query"]',
                         '.archiveLaunch [data-go="archive|review"]', '.recordsFinding [data-go="habous"]',
                         ".collectionChoice:first-child", ".collectionChoice:last-child"]:
            click_target(selector)
        page.evaluate("document.querySelector('main').scrollTop=0")

    page.goto(ORIGIN + "/", wait_until="domcontentloaded")
    if ar:
        find("header .lang").click()
    assert "شجرة آل معالج" in find(".frontPage").inner_text()
    assert "آل معالج" in page.title()
    if ar:
        assert "آل معالج" in find("header .brand").text_content()
    assert find(".homeOptions button").evaluate_all("buttons=>buttons.map(b=>b.dataset.go)") == [
        "home", "view|History", "view|People", "view|Records"
    ]
    assert find('.bottomOptions [data-go="view|Tree"]').is_visible()
    find("header .brand").click()
    menu = find('#menu[data-menu="family"]')
    assert menu.is_visible()
    assert menu.locator("button").evaluate_all("buttons=>buttons.map(b=>b.dataset.go)") == [
        "home", "roots", "compare|start", "branches", "focus|", "view|History",
        "view|People", "view|Records", "restorations", "contribute", "updates",
        "about", "privacy", "menu|download"
    ]
    page.keyboard.press("Escape")
    page.goto(f"{ORIGIN}/#people{suffix}")
    find("#peopleFinder").wait_for()
    arabic_name = ".figTitle h2" if ar else ".figTitle .alternate"
    names = find(".figureCard " + arabic_name).all_text_contents()
    assert len(names) == 38 and sum(n.endswith(" معالج") for n in names) == 37
    assert find("#figure-31 " + arabic_name).text_content() == "محمد معاليج"
    assert find("#figure-0 " + arabic_name).text_content() == "عبد القادر معالج"
    if ar:
        assert "«جوائز فتحي المعالج للجودو»" in find("#figure-19 p").inner_text()
    results = []
    for spelling in ("عبد القادر معالج", "عبد القادر المعالج"):
        find("#peopleFinder").fill(spelling)
        results.append(find(".figureCard").evaluate_all("cards=>cards.map(c=>c.id)"))
    assert results[0] == results[1] and "figure-0" in results[0]
    find('#figure-0 [data-go="person|b7"]').first.click()
    assert find("aside .identity h2").inner_text() == ("عبد القادر معالج" if ar else "Abdelkader Maalej")
    page.keyboard.press("Escape")
    for key in ("unfinished", "dna"):
        page.goto(f"{ORIGIN}/#{key}{suffix}")
        find("main." + key).wait_for()
    find('header [data-go="view|History"]').click()
    page.evaluate("document.fonts.ready")
    assert find(".orchard").get_attribute("dir") == ("rtl" if ar else "ltr")
    assert find("#storyTitle").inner_text() == (
        "الجنان على ثنيّة تنيور" if ar else "The Orchard on the Téniour Road")
    assert "«سعيد المعالج من صفاقس»" in find(".orchardExcerpt blockquote").inner_text()
    assert find(".samplesChart li").count() == 6
    assert find(".householdChart li").count() == 20
    assert sum(map(int, find(".householdChart li bdi").all_text_contents())) == 401
    assert find(".claimTree .inClaim").count() == 2
    assert find(".traditionList>div").count() == 6
    assert find(".sourceGroup li").count() == 21
    assert find(".orchardBy").inner_text() == ("22 ديسمبر 2026" if ar else "December 22, 2026")
    assert find('.orchardBy time[datetime="2026-12-22"]').count() == 1
    assert find("#orchardChapters a").count() == 10
    assert not find('.orchard [data-era="appendix"], .deedPair, .deedColumns').count()
    assert not find('.orchard [data-go="chapter|appendix"], .orchard a[href*="chapter=appendix"]').count()
    assert find(f'.orchard a[href="#dna{suffix}"]').count() == 1
    story = find(".orchard").inner_text().lower()
    assert all(term not in story for term in ("(ref", "@ameen", "appendix", "ملحق"))
    fits()
    if find(".orchardIndex button").is_visible():
        find(".orchardIndex button").click()
    find('.orchardIndex [data-go="chapter|journeys"]').click()
    assert page.url.endswith(f"#history{suffix}?chapter=journeys")
    assert 80 <= find('[data-era="journeys"]').bounding_box()["y"] < 150
    find('[data-journey="medina"]').click()
    assert find(".journeyPin.medina").is_visible()
    page.goto(f"{ORIGIN}/#history{suffix}?chapter=appendix")
    find('[data-era="documents"]:focus').wait_for()
    find('.orchardPlates [data-go="chapter|documents"]').click()
    assert page.url.endswith(f"#history{suffix}?chapter=documents")
    assert 80 <= find('[data-era="documents"]').bounding_box()["y"] < 150
    find('.deedInset [data-go="media|q71"]').click()
    assert find("#viewer").is_visible()
    page.keyboard.press("Escape")
    find('header [data-go="view|Records"]').click()
    records()
    find('.collectionGuide [data-go="selectDocs|family"]').click()
    find('.shelves [data-go="selectDocs|all"]').click()
    records()
    page.goto(ORIGIN + "/#records" + suffix, wait_until="domcontentloaded")
    page.reload(wait_until="domcontentloaded")
    records()
    field = find("#docFinder")
    field.fill("١٥٩٨" if ar else "1598")
    assert find(".evidenceRow").count() == 3
    field.fill("")
    records()
    field.fill("المعالج" if ar else "Maalej")
    page.wait_for_function("document.querySelector('#archiveBlurb').textContent.includes(' · 63')")
    find('.archiveLaunch [data-go="archive|query"]').click()
    find('[data-entry="ibn-3718"]').wait_for()
    assert find("[data-entry]").first.get_attribute("data-entry") == "ibn-3718"
    assert find("#arcCount").inner_text().endswith("63")
    field.fill("فوريا" if ar else "Foria")
    find('[data-entry="uq-382-2"]').wait_for()
    assert find('[data-entry="chantre-1932"]').count()
    find("[data-reset]").click()
    page.wait_for_function("document.querySelector('#arcCount').textContent.includes('3,897')")
    for key, expected in GROUPS.items():
        find("#arcSource").select_option(key)
        page.wait_for_function("key=>location.hash.includes('collection='+key)", arg=key)
        actual = find("#arcResults [data-entry]").evaluate_all("els=>els.map(el=>el.dataset.entry)")
        assert len(actual) == len(expected) and set(actual) == expected, actual
        fits()
    find("[data-reset]").click()
    find("[data-mode=review]").click()
    page.wait_for_function("document.querySelector('#arcCount').textContent.endsWith('12')")
    find('button[data-step="1"]').click()
    assert find("#arcResults [data-entry]").count() == 2
    for trail in ["residence", "passage", "medina"]:
        find(f'[data-trail="{trail}"]').click()
        page.wait_for_function("key=>location.hash.includes('trail='+key)", arg=trail)
        panel = find("#medinaSummary .medinaFinding")
        assert panel.evaluate("el=>getComputedStyle(el).position") == "static"
        assert page.evaluate("""document.querySelector('#medinaSummary').getBoundingClientRect().bottom
                            <=document.querySelector('#arcResults').getBoundingClientRect().top+1""")
        click_target("#medinaSummary [data-go=medina]")
        fits()
    find("#medinaSummary [data-go=medina]").click()
    assert find(".medinaVerdict").evaluate("el=>getComputedStyle(el).position") == "static"
    files = find(".medinaFiles a").evaluate_all("""els=>Promise.all(els.map(async a=>{
        const res=await fetch(a.href);
        return [a.getAttribute("href"),res.status,(await res.arrayBuffer()).byteLength]
    }))""")
    assert files == [["./Maalej-Medina-1932.pdf", 200, 154127],
                     ["./Maalej-Medina-sources.csv", 200, 13919],
                     ["./Medina-enquiry-ar.txt", 200, 3420]], files
    find('.medinaEssay [data-go="archive|passage"]').first.click()
    find("#medinaSummary .medinaFinding").wait_for()
    find('.arcTop [data-go="selectDocs|all"]').click()
    records()
    assert not errors, errors
    ctx.close()
    print(f"PASS {width} × {height} · {lang} · navigation, history, records, archive, downloads", flush=True)


if __name__ == "__main__":
    with sync_playwright() as pw:
        chromium = os.environ.get("CHROMIUM") or shutil.which("chromium")
        browser = pw.chromium.launch(executable_path=chromium)
        for viewport in [(1024, 664), (390, 844), (1366, 800)]:
            for language in ("en", "ar"):
                inspect(browser, *viewport, language)
        browser.close()
