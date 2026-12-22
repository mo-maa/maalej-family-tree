# Maalej Family Tree · شجرة عائلة المعالج

[Explore the tree](https://maalejfamily.themaalej.chatgpt.site/#tree) · [Places](https://maalejfamily.themaalej.chatgpt.site/#places) · [Records](https://maalejfamily.themaalej.chatgpt.site/#records) · [الموقع بالعربية](https://maalejfamily.themaalej.chatgpt.site/#ar)

**Anyone can contribute to the tree or the archive.** This open-source project grew out of Professor Mohamed Maalej’s family history, published in Sfax. Mohammed Nabil Mohammed Maalej initiated the digital edition, bringing the charts in the 2018 second edition together with family accounts, deeds, newspapers and other public sources. On page 77, the author asks future generations to carry this work forward.

### Make a contribution

- [Propose a historical member](members/README.md) when a public source identifies the deceased adult and their parent.
- [Add a source to the archive](archive/README.md) when you find a public record, a book or a newspaper article. A source is welcome even when the family connection remains uncertain.
- [Improve the code, translations or country research](CONTRIBUTING.md) through a fork and a pull request to `main`. @momaa-msft reviews proposals before inclusion in the website.
- [Prepare a private contribution](https://maalejfamily.themaalej.chatgpt.site/#contribute) for information on living relatives, children, photographs or personal corrections. The form saves a local file for private delivery. Never post private family information, genetic data or identifying documents on GitHub.

A shared surname is a research lead. Confirm the family link independently before proposing a parent. Changes to the public archive go through a separate editorial review and site release.

### Run the viewer

Use Python 3.10+ and Node 18+. The viewer uses native browser APIs. Run these commands from the repository root.

```sh
python3 tools/validate_contributions.py
python3 tools/build.py
node tests/check-places.cjs
python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

Open [Places locally](http://127.0.0.1:3000/#places). The build reads the released public website for its content, typefaces and artwork, then uses this repository’s JavaScript, styles and country data. If the website is unavailable, supply a saved copy of the public HTML with `python3 tools/build.py --base /path/to/index.html`. An adjacent public `media/` directory enables local image loading. Keep downloaded and generated content outside version control. The private source archive is unnecessary for a viewer build.

### Country research

[Country data](data/country-index.json) keeps the [Mondonomo Maalej estimates](https://mondonomo.ai/surname/maalej) apart from [Forebears’ 2014 figures, captured in 2016](https://web.archive.org/web/20160531002910/http://forebears.io:80/surnames/maalej). The [Maâlej spelling](https://mondonomo.ai/surname/ma%C3%A2lej) overlaps with Maalej. Missing estimates stay blank. The British Forebears figure covers England only. Geography uses a simplified Equal Earth projection of [Natural Earth’s public-domain country boundaries](https://www.naturalearthdata.com/).

The [country records](data/country-records.json) include public appointments, academic work and archival descriptions. A country link can be a professional or historical event. An unindexed name has no confirmed tree link in the reviewed material. Summing countries would count some people more than once. Surname frequency cannot tell us how many residents are missing from the tree.

### Rights

The [MIT license](LICENSE) covers the software and its documentation. It grants no rights to family records, third-party datasets, portraits, original books, illustrations, fonts or source scans. Respect the terms of each cited source.

---

## بالعربية

**المشروع مفتوح المصدر، والمساهمة في الشجرة والأرشيف متاحة للجميع.** أعدّ الأستاذ محمد المعالج كتاب شجرة العائلة بصفاقس. وبادر محمد نبيل محمد المعالج إلى رقمنة مشجّرات الطبعة الثانية لسنة 2018 وجمعها مع روايات العائلة والعقود والصحف ومصادر أخرى، تلبية لدعوة المؤلف إلى الأجيال القادمة في الصفحة 77.

- [اقترح إضافة شخص متوفّى](members/README.md) عندما يثبت مصدر علنيّ هويته ووفاته ونسبه.
- [أضف وثيقة للأرشيف](archive/README.md) حتى إن لم تتّضح صلتها بفرع معيّن.
- [راجع دليل المساهمة](CONTRIBUTING.md) وأنشئ نسخة من المشروع ثم افتح طلب دمج إلى الفرع الرئيسي. يراجع محمد المعالج المقترحات قبل إدراجها في الموقع.
- [جهّز ملفًا خاصًا](https://maalejfamily.themaalej.chatgpt.site/#contribute-ar) لأخبار الأحياء والأطفال والصور والتصحيحات الشخصية، وأرسله بصفة خاصّة. لا ترفع معلومات عائلية خاصة أو بيانات جينية إلى المستودع العام.

تعرض [صفحة الأماكن](https://maalejfamily.themaalej.chatgpt.site/#places-ar) تقديرات انتشار اللقب ومصادرها. تعني عبارة «دون ربط» أن صلة الشخص الوارد في الوثائق بالشجرة لم تتأكّد. قد يرد اسم الشخص في أكثر من بلد بسبب الدراسة أو العمل أو المشاركة في مؤتمر. لا يُستنتج عدد أفراد العائلة غير المدرجين من هذه التقديرات.

ترخيص MIT للبرمجيات ووثائقها. تبقى حقوق الكتب والصور والسجلّات والمواد المنشورة لأصحابها.
