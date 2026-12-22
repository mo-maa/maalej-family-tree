# Historical member proposals
[العربية](#العربية)

**This folder is public.** Use it only for a deceased adult whose identity, death and connection to a deceased parent in the tree are supported by publishable sources. For a living person, a minor, an uncertain death or any private detail, use the [private draft form](https://maalejfamily.themaalej.chatgpt.site/#contribute) and keep the file off GitHub.

1. Check for an existing profile under both spellings. If the parent is uncertain, submit an [archive note](../archive/README.md) about the public evidence instead of guessing a branch.
2. Open [Propose a member](https://maalejfamily.themaalej.chatgpt.site/#propose). Verify the parent’s family line, enter the names and evidence below, then review and download the proposal. Downloading sends nothing.
3. Keep the generated filename. In your fork, upload just this file under `members/`. Put any public links and additional citations in the [pull request](../CONTRIBUTING.md). Keep private details out of the file and the request.

A valid file is a proposal. Editors weigh the evidence, check competing explanations and decide whether the relationship is established. There is no fixed source count. Leave review decisions out of the file.

### File format

Each `m-xxxxxxxxxxxx.json` is one UTF-8 JSON object up to 8 KiB. The twelve characters after `m-` are lowercase hexadecimal digits. Use plain single-line strings without surrounding spaces or URLs. Each of the five evidence fields from `source` through `conflicts` requires at least three characters including a letter. Omit unknown years, even when a source confirms death. Never infer a year from a publication date.

| Field | What to enter |
| --- | --- |
| `id` | Generated ID matching the filename without `.json`. |
| `parent` | Existing parent ID selected in the form. |
| `en`, `ar` | Name in Latin and Arabic letters, up to 100 characters each. |
| `source` | Name the publication or archival collection and date if known. Up to 220 characters. |
| `locator` | Give the exact page, folio, record number or shelfmark. Up to 200 characters. |
| `relationshipEvidence` | Explain how you identified both people and what shows the parent–child link. Up to 500 characters. |
| `deathEvidence` | State what establishes death, even if the year is unknown. Up to 300 characters. |
| `conflicts` | Describe the namesakes, conflicting readings or other explanations you checked and any remaining doubts. Up to 400 characters. |
| `born`, `died` | Optional documented Gregorian years in four digits, 1000 through the current year. |

The example is fictional. Use the form to create your own file.

## العربية

**هذا المجلّد علني.** يقتصر على البالغين المتوفّين. يجب أن تُثبت مصادر صالحة للنشر هويّة الشخص ووفاته وصلته بأحد والديه، على أن يكون ذلك الوالد متوفّى ومسجّلًا في الشجرة. إذا كان الشخص حيًّا أو قاصرًا أو كانت الوفاة غير مؤكّدة أو كانت المعلومات خاصة، فاستعمل [استمارة المسوّدة الخاصة](https://maalejfamily.themaalej.chatgpt.site/#contribute-ar) واحتفظ بالملف خارج GitHub.

1. ابحث عن الشخص بالعربية والحروف اللاتينية لتفادي التكرار. إذا لم تتأكّد من هوية الأب أو الأم فاكتب [ملاحظة أرشيفية](../archive/README.md#العربية) عن الدليل المتاح دون تخمين الفرع.
2. افتح [استمارة اقتراح فرد](https://maalejfamily.themaalej.chatgpt.site/#propose). تحقّق من نسب الأب أو الأم وأدخل الاسم باللغتين والأدلّة المبيّنة أدناه. راجع الاقتراح ثم نزّله. لا يُرسل التنزيل أيّ بيانات.
3. احتفظ باسم الملف كما هو وارفعه وحده إلى مجلّد `members/` في نسختك من المستودع. أضف الروابط العلنية والمراجع الإضافية في [طلب الدمج](../CONTRIBUTING.md#العربية). لا تدرج معلومات خاصة في الملف أو الطلب.

يبقى الملف السليم من حيث الصيغة مجرّد اقتراح. يوازن المحرّرون بين الأدلّة ويدرسون التفسيرات البديلة ويقرّرون مدى ثبوت القرابة. لا يُشترط عدد محدّد من المصادر. لا تدرج قرار المراجعة في الملف.

### صيغة الملف

كلّ ملف `m-xxxxxxxxxxxx.json` يحتوي على كائن JSON واحد بترميز UTF-8 وحجم أقصاه 8 كيلوبايت. بعد `m-` اثنا عشر محرفًا من `0–9` و`a–f`. اكتب كلّ قيمة في سطر واحد دون تنسيق أو روابط أو مسافات في البداية والنهاية. أدخل في كلّ حقل من حقول الأدلّة الخمسة من `source` إلى `conflicts` ثلاثة محارف على الأقلّ بينها حرف. احذف حقل السنة إن لم تكن معلومة، حتى إذا ثبتت الوفاة. لا تستنتج السنة من تاريخ النشر.

| الحقل | المحتوى |
| --- | --- |
| `id` | المعرّف الذي تنشئه الاستمارة، مطابق لاسم الملف دون `.json`. |
| `parent` | معرّف الأب أو الأم الذي اخترته في الاستمارة. |
| `en` و`ar` | الاسم بالحروف اللاتينية وبالعربية، بما لا يتجاوز 100 محرف لكلّ منهما. |
| `source` | اسم المطبوع أو المجموعة الأرشيفية وتاريخها إن عُرف، حتى 220 محرفًا. |
| `locator` | رقم الصفحة أو الورقة أو الرسم أو رمز الحفظ بدقّة، حتى 200 محرف. |
| `relationshipEvidence` | كيف حدّدت هويّة كلّ من الشخصين وما الذي يثبت صلة البنوّة بينهما، حتى 500 محرف. |
| `deathEvidence` | ما يثبت الوفاة حتى إن جهلت سنتها، حتى 300 محرف. |
| `conflicts` | حالات تشابه الأسماء وتعارض القراءات والتفسيرات البديلة التي تحقّقت منها وما بقي محلّ شكّ، حتى 400 محرف. |
| `born` و`died` | سنتا الميلاد والوفاة اختياريّتان. استعمل أربع خانات للسنة الميلادية المثبتة من 1000 إلى السنة الجارية. |

المثال التالي خيالي. استخدم الاستمارة لإنشاء ملفّك.

```json
{
  "id": "m-012345abcdef",
  "parent": "exampleParent",
  "en": "Example Person",
  "ar": "شخص افتراضي",
  "source": "Fictional town register of deaths",
  "locator": "Volume B, folio 14, entry 6",
  "relationshipEvidence": "The entry gives the deceased's full name and trade. It names his father, whose occupation and birthplace match the parent in the tree.",
  "deathEvidence": "The register records his death at age 64 and describes his father as deceased.",
  "conflicts": "The other person with this name in the register had a different father and trade."
}
```
