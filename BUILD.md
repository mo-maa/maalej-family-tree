# Building the public archive · بناء الأرشيف العام

## From a clean checkout

Run `python3 tools/build.py` with Python 3.10 or newer. Only the Python standard library is used. The command generates `dist/index.html`, the content-addressed search index, 176 media files and nine research files. It needs no previous release, private family archive, database, tokens or network. The old `--base` option has been retired. If an earlier build leaves stale files, move `dist/` aside before rebuilding.

The root [vercel.json](vercel.json) selects **Other**, an empty install command, build command `python3 tools/build.py` and output directory `dist`. Use project root `.`. The optional Node function at [api/contributions.mjs](api/contributions.mjs) runs separately. See [private review](PRIVATE-REVIEW.md) for production settings, testing and owner access. No secrets enter the static build. A new host must serve the HTML, JSON, media and documents from the same origin. Fragment links such as `#records-ar` and `#archive-search?collection=jd89` work from the site root.

## What to edit

| Change | Source |
| --- | --- |
| Interface, bilingual text and styling | `src/`, ordered by `src/order.json`. The shell is `src/shell.html`. The build joins the shell lines before filling the placeholders. |
| Public tree, evidence, stories and directory | `edition/records.json`. This is the filtered public edition. Its geography placeholder is populated from the three existing files in `data/`. |
| Search | `edition/archive.json`, one entry per line. Keep identifiers stable and update the archive totals in `edition/records.json`. Collection labels, ordering and research trails live in `src/document-archive.js`. |
| Images, maps and fonts | `edition/graphics.json`, `edition/media/`, `edition/coast.json`, `edition/fonts/` and `edition/embedded/`. External media filenames begin with the first 24 hex digits of the file's SHA-256. Retain the font notices. |
| PDFs, CSV, Arabic enquiries and the Habous index | `edition/downloads/`. The build ships the explicit list in `tools/build.py`. The guide, form and two directory CSVs in `edition/embedded/` are separate, precomputed downloads. Review them when their underlying material changes. |

Follow [CONTRIBUTING.md](CONTRIBUTING.md) and [EVIDENCE.md](EVIDENCE.md). New files under `members/` or `archive/` remain proposals. A reviewer must incorporate approved information in the public edition. Browser edits and portraits remain local to their origin. Changing the domain does not transfer them.

## Verification

Run the checks in [README.md](README.md). The archive test pages through every collection in English and Arabic. It checks all 3,897 IDs, the two Jeddah records and ten Umm al-Qura records, plus the hashes of the archive and three Medina files. For a deliberate new edition, review changes to the records and downloads before updating release counts or hashes in the tests.

The optional `python3 tests/check-layout.py` uses Python Playwright and Chromium. Set `CHROMIUM` to a browser executable if needed. It reads the build offline, checking both languages on mobile and desktop, reloads, input and navigation, the two collection filters and the essay downloads. These test tools are separate from the hosting build.

## Publication review

The repository's software license does not confer rights to family data, illustrations, text, fonts or scans. Before making this local edition part of permanent public Git history, check consent for identifiable profiles, portraits and the named paternal-line credit, and redistribution rights for page images, documents and transcriptions. Copies may remain in forks after deletion. Only the filtered edition belongs in this build. Keep private inputs, correspondence and personal exports outside the repository.

External evidence links and contribution links still point to their original destinations. Some source documents and offline fallback links cite the earlier hosted edition. None of them are used to fetch site assets during the build or normal web navigation.

## بالعربية

شغّل `python3 tools/build.py` من جذر المشروع باستعمال Python 3.10 أو أحدث. يقرأ البرنامج بيانات النسخة العامة من `edition/` وبيانات البلدان من `data/` ويجمعها مع ملفات الواجهة في `src/`. لا يحتاج البناء إلى خادم خارجي. تُنشَر الملفات الثابتة من `dist/` وحده. تعمل خدمة تلقّي المساهمات الخاصّة بشكل مستقلّ بعد إعدادها.

تظلّ ملفات `members/` و`archive/` مقترحات إلى أن يراجعها المسؤول ويُدرج المعلومات المعتمدة في النسخة العامة. قبل إتاحة الملفات في سجلّ Git عام، تحقّق من موافقة المعنيين على نشر الصور والبيانات الشخصية ونسبة نتيجة السلالة الأبوية إلى صاحبها، ومن حقوق إعادة نشر الصفحات والنصوص والوثائق. لا ترفع الأرشيف الخاص أو النسخ الشخصية.

يتحقّق اختبار الأرشيف من المداخل الـ 3,897 ومن مجموعتَي أمّ القرى وجدّة وملفّات البحث الثلاثة. ويفحص اختبار الواجهة الاختياري التنقّل والبحث بالعربية والإنجليزية على شاشات الهاتف والحاسوب.
