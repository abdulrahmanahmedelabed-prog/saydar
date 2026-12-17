# صَيْدَر — محاكي الصيد الحلال

محاكي رماية ببنادق الصيد العالمية والشوزن والهوائية، لطرائد وطيور حلال، مع أكاديمية تدريب ومدرّب في الميدان.
تطبيق ويب تقدمي (PWA) بلا مكتبات خارجية: `index.html` صفحة البرنامج، و`game.html` اللعبة.

- العب الآن: https://abdulrahmanahmedelabed-prog.github.io/saydar/game.html
- أندرويد APK: https://github.com/abdulrahmanahmedelabed-prog/saydar/releases/latest/download/saydar.apk

## الرخصة — برنامج حر مفتوح المصدر
صَيْدَر مرخّص بـ **GNU Affero General Public License v3.0 أو أحدث** (`AGPL-3.0-or-later`). انظر ملف [LICENSE](LICENSE).
لك أن تستخدمه وتنسخه وتعدّله وتوزّعه، بشرط أن تبقى النسخ المعدّلة بالرخصة نفسها، وأن تتيح شيفرتها المصدرية لكل من يستخدمها، **ولو عبر الشبكة** (موقع أو خادم).

## التشغيل محليًا
```bash
python3 -m http.server 8080
```
ثم افتح http://localhost:8080

## نسخة أندرويد (APK)
يبنيها سير العمل `.github/workflows/apk.yml` تلقائيًا عند كل تعديل على `main`: يغلّف اللعبة بـ Capacitor (تعمل دون إنترنت) وينشر `saydar.apk` في الإصدار `apk-latest`.
للتوقيع الثابت أضف سرَّي المستودع `ANDROID_KEYSTORE` (ملف ‎.jks‎ بترميز base64، والاسم المستعار `zinad`) و`ANDROID_KEYSTORE_PASSWORD`؛ وبدونهما يُوقَّع بمفتاح تصحيح.

## ويندوز وآيفون
- ويندوز: افتح الرابط في Edge أو Chrome ثم «تثبيت التطبيق».
- آيفون: افتح الرابط في Safari ثم «إضافة إلى الشاشة الرئيسية».

## المساهمة
المساهمات مرحّب بها عبر Pull Requests، وتُقبل بالرخصة نفسها (AGPL-3.0-or-later).
