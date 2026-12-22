# Historical member proposals
[العربية](#العربية)

**This folder is public.** Use it only for a deceased adult whose identity, death and connection to a deceased parent in the tree are supported by publishable sources. For a living person, a minor, an uncertain death or any private detail, use the [private draft form](https://maalejfamily.themaalej.chatgpt.site/#contribute) and keep the file off GitHub.

1. Check for an existing profile under both spellings. If the parent is uncertain, submit an [archive note](../archive/README.md) about the public evidence instead of guessing a branch.
2. Open [Propose a member](https://maalejfamily.themaalej.chatgpt.site/#propose). Verify the parent’s family line, enter the names and a brief public citation, then review and download the proposal. Downloading sends nothing.
3. Keep the generated filename. In your fork, upload just this file under `members/`. In the [pull request](../CONTRIBUTING.md), give the exact reference for the death and relationship. You may cite multiple sources there. Leave out private documents and living relatives’ details.

### File format

Each `m-xxxxxxxxxxxx.json` is one UTF-8 JSON object up to 8 KiB. The twelve characters after `m-` are lowercase hexadecimal digits. All values are single-line strings. Omit unknown years, even when a source confirms death. Never infer a year from a publication date.

| Field | What to enter |
| --- | --- |
| `id` | Generated ID matching the filename without `.json`. |
| `parent` | Existing parent ID selected in the form. |
| `en`, `ar` | Name in Latin and Arabic letters, up to 100 characters each. |
| `source` | Plain citation, 3–220 characters, with title and page or archive reference. Put public links in the pull request. |
| `born`, `died` | Optional documented Gregorian years in four digits, 1000 through the current year. |

The example is fictional. Use the form to create your own file.

## العربية

**هذا المجلّد علني.** يقتصر على البالغين المتوفّين. يجب أن تُثبت مصادر صالحة للنشر هويّة الشخص ووفاته وصلته بأحد والديه، على أن يكون ذلك الوالد متوفّى ومسجّلًا في الشجرة. إذا كان الشخص حيًّا أو قاصرًا أو كانت الوفاة غير مؤكّدة أو كانت المعلومات خاصة، فاستعمل [استمارة المسوّدة الخاصة](https://maalejfamily.themaalej.chatgpt.site/#contribute-ar) واحتفظ بالملف خارج GitHub.

1. ابحث عن الشخص بالعربية والحروف اللاتينية لتفادي التكرار. إذا لم تتأكّد من هوية الأب أو الأم فاكتب [ملاحظة أرشيفية](../archive/README.md#العربية) عن الدليل المتاح دون تخمين الفرع.
2. افتح [استمارة اقتراح فرد](https://maalejfamily.themaalej.chatgpt.site/#propose). تحقّق من نسب الأب أو الأم وأدخل الاسم باللغتين ومرجعًا علنيًا موجزًا. راجع الاقتراح ثم نزّله. لا يُرسل التنزيل أيّ بيانات.
3. احتفظ باسم الملف كما هو وارفعه وحده إلى مجلّد `members/` في نسختك من المستودع. في [طلب الدمج](../CONTRIBUTING.md#العربية) حدّد موضع إثبات الوفاة والقرابة. يمكنك ذكر أكثر من مصدر. لا ترفق مستندات خاصة أو معلومات عن أقارب أحياء.

### صيغة الملف

كلّ ملف `m-xxxxxxxxxxxx.json` يحتوي على كائن JSON واحد بترميز UTF-8 وحجم أقصاه 8 كيلوبايت. بعد `m-` اثنا عشر محرفًا من `0–9` و`a–f`. كلّ قيمة نصّ من سطر واحد. احذف حقل السنة إن لم تكن معلومة، حتى إذا ثبتت الوفاة. لا تستنتج السنة من تاريخ النشر.

| الحقل | المحتوى |
| --- | --- |
| `id` | المعرّف الذي تنشئه الاستمارة، مطابق لاسم الملف دون `.json`. |
| `parent` | معرّف الأب أو الأم الذي اخترته في الاستمارة. |
| `en` و`ar` | الاسم بالحروف اللاتينية وبالعربية، بما لا يتجاوز 100 محرف لكلّ منهما. |
| `source` | مرجع نصي من 3 إلى 220 محرفًا يضمّ اسم المصدر ورقم الصفحة أو مرجع الأرشيف. ضع الروابط العلنية في طلب الدمج. |
| `born` و`died` | سنتا الميلاد والوفاة اختياريّتان. استعمل أربع خانات للسنة الميلادية المثبتة من 1000 إلى السنة الجارية. |

المثال التالي خيالي. استخدم الاستمارة لإنشاء ملفّك.

```json
{
  "id": "m-012345abcdef",
  "parent": "exampleParent",
  "en": "Example Person",
  "ar": "شخص افتراضي",
  "source": "Fictional historical register, volume B, folio 14"
}
```
