# Public historical evidence
[العربية](#العربية)

Add a source note when a document sheds light on family history, a place or a correction. You can submit a useful record even if you cannot connect it to a branch. A shared surname alone does not establish kinship.

Each note starts as a research lead. Leave out proof status, approval and profile IDs. Editors assess the evidence and any conflicts separately, with no fixed source count.

- Describe only public historical material suitable for republication. Leave out any identifying details about living people or minors. Use the [private draft form](https://maalejfamily.themaalej.chatgpt.site/#contribute) for private research and keep the result off GitHub.
- Cite the original source as precisely as you can. If you saw only a catalogue description, say so. Separate what it states from your interpretation. Summarize in your own words. Leave scans and copyrighted extracts out of the repository.
- Add a single UTF-8 JSON object per note in `archive/`. Use a short descriptive filename such as `example-market-ledger.json`, in lowercase Latin letters, digits and single hyphens, up to 80 characters before `.json`. Keep the file within 8 KiB. Follow the [pull request steps](../CONTRIBUTING.md).

### Fields

Use plain text on one line per value. All fields except `url` are required.

| Field | What to enter |
| --- | --- |
| `title_en`, `title_ar` | Short title in English and Arabic, up to 140 characters each. |
| `source` | Archive or publisher, collection or publication, and date if known, up to 300 characters. |
| `locator` | Shelfmark, volume and page, catalogue number or another precise reference, up to 220 characters. |
| `evidence_en`, `evidence_ar` | Matching summaries in both languages, up to 800 characters each. Mention gaps or competing readings. |
| `url` | Optional stable public HTTPS link, up to 2,048 characters. Omit sign-in links, access tokens and private shares. |

The example below is fictional. A catalogue entry can document the existence of a ledger without identifying anyone in it.

## العربية

أضف ملاحظة عندما تلقي وثيقة ضوءًا على تاريخ العائلة أو أحد الأماكن أو تساعد على تصحيح معلومة. يمكنك تقديم سجلّ مفيد وإن لم تعرف الفرع الذي يتعلّق به. تشابه اللقب وحده لا يثبت القرابة.

كلّ ملاحظة نقطة انطلاق للبحث. لا تُدرج درجة الإثبات أو قرار الاعتماد أو معرّفات الأشخاص. يتولّى المحرّرون تقييم الأدلّة وأوجه التعارض في مراجعة مستقلّة دون اشتراط عدد محدّد من المصادر.

- اقتصر على مواد تاريخية علنية يجوز نشرها. احذف ما قد يكشف هوية شخص حيّ أو قاصر. للأبحاث الخاصة استعمل [استمارة المسوّدة الخاصة](https://maalejfamily.themaalej.chatgpt.site/#contribute-ar) واحتفظ بالملف خارج GitHub.
- حدّد مرجع الوثيقة بدقّة. إذا اطّلعت على وصف الفهرس فقط فاذكر ذلك. ميّز بين نصّ المصدر واستنتاجك. لخّص بأسلوبك دون رفع صور الوثائق أو مقتطفات محمية بحقوق النشر.
- أضف كلّ ملاحظة في ملف JSON مستقلّ بترميز UTF-8 في مجلّد `archive/`. اختر اسمًا وصفيًا قصيرًا مثل `example-market-ledger.json` بحروف لاتينية صغيرة وأرقام وشرطات مفردة، بحدّ أقصى 80 محرفًا قبل `.json`. لا يتجاوز حجم الملف 8 كيلوبايت. اتّبع [خطوات طلب الدمج](../CONTRIBUTING.md#العربية).

### الحقول

اكتب كلّ قيمة في سطر واحد دون تنسيق. جميع الحقول مطلوبة عدا `url`.

| الحقل | المحتوى |
| --- | --- |
| `title_en` و`title_ar` | عنوان موجز بالإنجليزية والعربية، حتى 140 محرفًا لكلّ منهما. |
| `source` | اسم الأرشيف أو الناشر، والمجموعة أو المطبوع، والتاريخ إن عُرف، حتى 300 محرف. |
| `locator` | رمز الحفظ أو المجلّد والصفحة أو رقم الفهرس أو أيّ مرجع دقيق آخر، حتى 220 محرفًا. |
| `evidence_en` و`evidence_ar` | ملخّصان متطابقان في المعنى بالإنجليزية والعربية، حتى 800 محرف لكلّ منهما. اذكر ما ينقص الدليل أو ما يحتمل أكثر من قراءة. |
| `url` | رابط HTTPS علني ثابت واختياري، حتى 2048 محرفًا. تجنّب روابط تسجيل الدخول ورموز النفاذ والمشاركة الخاصة. |

المثال التالي خيالي. قد يثبت الفهرس وجود دفتر دون أن يحدّد أسماء من وردوا فيه.

```json
{
  "title_en": "Market ledger in a municipal catalogue",
  "title_ar": "دفتر السوق في فهرس بلدي",
  "source": "Example Municipal Archive, Market Collection",
  "locator": "Catalogue B, entry 14",
  "evidence_en": "The catalogue lists a market ledger. The description gives no names, and the ledger has not been examined.",
  "evidence_ar": "يذكر الفهرس دفترًا للسوق. لا يورد الوصف أسماء، ولم نطّلع على الدفتر بعد."
}
```
