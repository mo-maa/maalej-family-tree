# Contributing to the Maalej family archive
[العربية](#العربية)

Anyone can propose a change through a fork and a pull request. You can write the request in English or Arabic. You do not need to open an issue first.

## Choose what to share

- **A living relative, a minor or a private correction.** Use the [private draft form](https://maalejfamily.themaalej.chatgpt.site/#contribute). It prepares a file on your device. Keep it off GitHub and share it only with the family reviewer through a trusted private channel. If you are unsure whether someone has died, use this route.
- **A deceased person documented in public sources.** Use [Propose a member](https://maalejfamily.themaalej.chatgpt.site/#propose) only when the person, their death and their relationship to a deceased parent in the tree can be documented publicly. Follow the [member guide](members/README.md).
- **Historical evidence or an uncertain relationship.** Follow the [archive guide](archive/README.md). A deed, catalogue entry, book or newspaper can support a historical fact even when the branch is unknown. Preserve uncertainty.
- **A correction.** Edit the affected public file. Explain the old and new readings and cite the page or record. If the file is absent, add a sourced [archive note](archive/README.md) identifying the historical entry to check.
- **Software, translations or documentation.** Keep the change focused. Describe how you tested it. Use fictional data in tests and screenshots. Check both English and Arabic when the interface changes.

## Check before uploading

Public forks, commits and pull requests can be copied. Removing a file later may leave earlier copies accessible. Check filenames, commit messages, screenshots, links and the source itself for private material. Never include living relatives’ details, names of minors, private correspondence, contact or identity information, personal DNA or health information, family exports or private drafts. Cite protected material without uploading scans or long extracts. Share only material you have the right to publish.

## Open a pull request

1. On GitHub, choose **Fork** and create your copy. In your fork, create a branch from `main` and switch to it.
2. Edit the relevant file or use **Add file → Upload files** inside the correct folder. For a proposal, upload only its individual JSON file. Review the changes, then choose **Commit changes** on your branch.
3. If you work locally, run `python3 tools/validate_contributions.py` from the repository root. It checks file format and some common mistakes offline. A reviewer still needs to check the evidence, privacy and family link.
4. In your fork choose **Contribute → Open pull request**. Set the original repository’s `main` as the base and your fork’s branch as the comparison. Review **Files changed**, fill in the template and submit.
5. @momaa-msft reviews proposals. Respond by committing edits to the same branch. A proposal does not change the website automatically.

## العربية

**المساهمة في أرشيف عائلة المعالج**

يمكن لأيّ شخص اقتراح تعديل بإنشاء نسخة من المستودع وفتح طلب دمج بالعربية أو الإنجليزية. لا حاجة إلى فتح بلاغ مسبقًا.

### ما الذي تريد مشاركته؟

- **معلومات عن شخص حيّ أو قاصر، أو تصحيح خاص.** استعمل [استمارة المسوّدة الخاصة](https://maalejfamily.themaalej.chatgpt.site/#contribute-ar). تُعِدّ الاستمارة ملفًا على جهازك. احتفظ به خارج GitHub وشاركه مع مراجع العائلة وحده عبر قناة خاصة موثوقة. اتّبع هذا المسار أيضًا إذا لم تكن متأكّدًا من وفاة الشخص.
- **إضافة شخص متوفّى من مصادر علنية.** استعمل [استمارة اقتراح فرد](https://maalejfamily.themaalej.chatgpt.site/#propose) فقط إذا أمكن توثيق هوية الشخص ووفاته وإثبات صلته بأحد والديه من مصادر متاحة للنشر، على أن يكون ذلك الوالد متوفّى ومسجّلًا في الشجرة. راجع [دليل الأفراد](members/README.md#العربية).
- **وثيقة تاريخية أو قرابة غير مؤكّدة.** راجع [دليل الأرشيف](archive/README.md#العربية). قد يثبت عقد أو فهرس أو كتاب أو مقال صحفي واقعة تاريخية حتى إن ظلّ الفرع مجهولًا. وضّح ما بقي محلّ شكّ.
- **تصحيح معلومة.** عدّل الملف المنشور واذكر القراءة السابقة والتصحيح ومرجع الصفحة أو الوثيقة. إذا لم تجد الملف فأضف [ملاحظة أرشيفية موثّقة](archive/README.md#العربية) تحدّد المعلومة التاريخية المراد مراجعتها.
- **البرمجة أو الترجمة أو التوثيق.** ركّز على تعديل محدّد واشرح كيف اختبرته. استخدم بيانات خيالية في الاختبارات ولقطات الشاشة. إذا عدّلت الواجهة فراجعها بالعربية والإنجليزية.

### قبل رفع أي ملف

يمكن نسخ الملفات والتعديلات وطلبات الدمج العلنية، وقد تبقى النسخ السابقة متاحة بعد الحذف. راجع أسماء الملفات ورسائل الحفظ ولقطات الشاشة والروابط والمصدر نفسه. لا تنشر بيانات الأقارب الأحياء أو أسماء القاصرين أو المراسلات الخاصة أو بيانات الاتصال والهوية أو المعلومات الصحية والجينية أو نسخ الشجرة أو المسوّدات الخاصة. أحِل إلى المراجع المحمية دون رفع صور صفحاتها أو اقتباسات مطوّلة. شارك فقط ما تملك حق نشره.

### فتح طلب دمج

1. اختر **Fork** على GitHub لإنشاء نسختك من المستودع. أنشئ فيها فرعًا انطلاقًا من `main` وانتقل إليه.
2. عدّل الملف المعنيّ أو افتح المجلّد المناسب واختر **Add file → Upload files**. ارفع ملف JSON الخاص بالاقتراح وحده. راجع التعديلات ثم اختر **Commit changes** لحفظها في فرعك.
3. إذا كنت تعمل محليًا فنفّذ `python3 tools/validate_contributions.py` من المجلّد الرئيسي للمستودع. يفحص البرنامج بنية الملفات وبعض الأخطاء الشائعة دون اتصال بالشبكة. يبقى التحقّق من الدليل والخصوصية والقرابة من مهام المراجع.
4. اختر **Contribute → Open pull request** في نسختك. حدّد `main` في المستودع الأصلي وجهةً للدمج وفرعك مصدرًا للتعديلات. راجع **Files changed** وأكمل النموذج ثم أرسل الطلب.
5. يراجع @momaa-msft المقترحات. إذا طُلب منك تعديل فأضفه إلى الفرع نفسه. تقديم الطلب لا يغيّر الموقع تلقائيًا.
