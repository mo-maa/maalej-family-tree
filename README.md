# Maalej Family Tree · شجرة آل المعالج

[Family history](https://maalejfamily.themaalej.chatgpt.site/#history) · [The journey to Medina](https://maalejfamily.themaalej.chatgpt.site/#medina) · [Explore the tree](https://maalejfamily.themaalej.chatgpt.site/#tree) · [Places](https://maalejfamily.themaalej.chatgpt.site/#places) · [Records](https://maalejfamily.themaalej.chatgpt.site/#records) · [الموقع بالعربية](https://maalejfamily.themaalej.chatgpt.site/#ar)

**Anyone can contribute to the tree or the archive.** This open-source project grew out of Professor Mohamed Maalej’s family history, published in Sfax. Mohammed Nabil Mohammed Maalej initiated the digital edition, bringing the charts in the 2018 second edition together with family accounts, deeds, newspapers and other public sources.

Read [Evidence & proof](https://maalejfamily.themaalej.chatgpt.site/#proof) for six examples and the [review policy](EVIDENCE.md) for how decisions are made.

### Make a contribution

- [Propose a historical member](members/README.md) when a public source identifies the deceased adult and their parent.
- [Add a source to the archive](archive/README.md) when you find a public record, a book or a newspaper article. A source is welcome even when the family connection remains uncertain.
- [Improve the code, translations or country research](CONTRIBUTING.md) through a fork and a pull request to `main`. @momaa-msft reviews proposals before inclusion in the website.
- [Prepare a private contribution](https://maalej.org/#contribute) for information on living relatives, children, photographs or personal corrections. When online submissions are enabled, you can send a claim, suggest a relative and attach supporting files for owner review. The offline forms still produce a local file for private delivery. Never post private family information, genetic data or identifying documents on GitHub.

A shared surname is a research lead. Confirm the family link independently before proposing a parent. Changes to the public archive go through a separate editorial review and site release.

### Run the viewer

The complete public edition builds from this repository with Python 3.10+ and its standard library. Use Node 24 for the JavaScript tests and Python 3.10+ on macOS or Linux for the offline review tool. No build step downloads content. Run these commands from the repository root.

```sh
python3 tools/validate_contributions.py
python3 -m unittest discover -s tests
node tests/check-proposal.cjs
node tests/check-ged-proof.cjs
python3 tools/build.py
node tests/check-archive.cjs dist/index.html
node tests/check-places.cjs
node --test tests/*.test.mjs
python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

Open [Records](http://127.0.0.1:3000/#records) or [الوثائق](http://127.0.0.1:3000/#records-ar). The search index loads over HTTP. Links at the top of this README point to the earlier hosted edition.

### Vercel and public content

[Build and review notes](BUILD.md) explain how to edit the public edition and run the optional browser tests. Vercel uses the project root, the Other preset, an empty install command, `python3 tools/build.py` and output directory `dist`. Serve static assets only from `dist/`. The separate [private intake function](PRIVATE-REVIEW.md) is disabled by default. The security widget loads only when reviewing an online submission. Public contribution proposals remain separate from published records.

### Country research

[Country data](data/country-index.json) gives one source for each register check. [Sources and methods](REGISTERS.md) explain how to repeat the counts. The map shows the number of public names in the archive per country. Its boundaries use a simplified Equal Earth projection of [Natural Earth data](https://www.naturalearthdata.com/).

The [country records](data/country-records.json) include public appointments, academic work and archival descriptions. A country link can be a professional or historical event. An unindexed name has no confirmed tree link in the reviewed material. Summing countries would count some people more than once. Surname frequency cannot tell us how many residents are missing from the tree.

### Rights

The [MIT license](LICENSE) covers the software and its documentation. It grants no rights to family records, third-party datasets, portraits, original books, illustrations, fonts or source scans. Respect the terms of each cited source.

---

## بالعربية

لبناء النسخة العامة محليًّا، شغّل `python3 tools/build.py` من جذر المشروع. يعتمد البناء على الملفات الموجودة هنا، ويضع الموقع في مجلّد `dist/`. راجع [دليل البناء والمراجعة](BUILD.md) قبل النشر. تبقى المقترحات منفصلة عن السجلّات المنشورة إلى حين مراجعتها.

[تاريخ العائلة](https://maalejfamily.themaalej.chatgpt.site/#history-ar) · [رحلة الحاج محمد إلى المدينة المنوّرة](https://maalejfamily.themaalej.chatgpt.site/#medina-ar)

تصفّح [الأدلّة وإثبات النسب](https://maalejfamily.themaalej.chatgpt.site/#proof-ar) للاطّلاع على ستّ مسائل، وراجع [منهج المراجعة](EVIDENCE.md#العربية).

**المشروع مفتوح المصدر، والمساهمة في الشجرة والأرشيف متاحة للجميع.** أعدّ الأستاذ محمد المعالج كتاب شجرة العائلة بصفاقس. وبادر محمد نبيل محمد المعالج إلى رقمنة مشجّرات الطبعة الثانية لسنة 2018 وجمعها مع روايات العائلة والعقود والصحف ومصادر أخرى.

- [اقترح إضافة شخص متوفّى](members/README.md) عندما يثبت مصدر علنيّ هويته ووفاته ونسبه.
- [أضف وثيقة للأرشيف](archive/README.md) حتى إن لم تتّضح صلتها بفرع معيّن.
- [راجع دليل المساهمة](CONTRIBUTING.md) وأنشئ نسخة من المشروع ثم افتح طلب دمج إلى الفرع الرئيسي. يراجع محمد المعالج المقترحات قبل إدراجها في الموقع.
- [جهّز ملفًا خاصًا](https://maalej.org/#contribute-ar) للمشاركة دون اتصال، وأرسله بصفة خاصّة. عند تفعيل الإرسال عبر الموقع يمكنك اقتراح فرد أو تقديم معلومة وإرفاق وثائق للمراجعة الخاصّة. لا ترفع معلومات عائلية خاصة أو بيانات جينية إلى المستودع العام.

تعرض [صفحة الأماكن](https://maalejfamily.themaalej.chatgpt.site/#places-ar) الأسماء الموثّقة في الأرشيف حسب البلد و[نتائج البحث في السجلّات الأصلية](REGISTERS.md). تعني عبارة «دون ربط» أن صلة الشخص الوارد في الوثائق بالشجرة لم تتأكّد. قد يرد اسم الشخص في أكثر من بلد بسبب الدراسة أو العمل أو المشاركة في مؤتمر. لا يُستنتج عدد أفراد العائلة غير المدرجين من هذه الأعداد.

ترخيص MIT للبرمجيات ووثائقها. تبقى حقوق الكتب والصور والسجلّات والمواد المنشورة لأصحابها.
