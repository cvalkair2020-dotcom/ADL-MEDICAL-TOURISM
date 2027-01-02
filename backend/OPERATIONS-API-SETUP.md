# تشغيل واجهة API التشغيلية — ADL Medical Tourism

## ما أصبح موجوداً في الكود

- استقبال استفسار إداري محدود عبر `POST /api/enquiries`.
- دخول داخلي عبر Cloudflare Access JWT مع التحقق من التوقيع والختم الزمني وAudience على الخادم.
- ربط البريد الموثق بسجل موظف نشط في D1.
- صلاحيات خادمية للأدوار: OWNER وOPERATIONS وFINANCE وPARTNERS وQUALITY وTECH.
- عرض الاستفسارات وتحديث حالتها وتعيين مسؤول لها.
- إنشاء المهام وعرضها وتغيير حالتها؛ لا يغيّر المهمة إلا المدير/العمليات أو الموظف المعيّن لها.
- سجل تدقيق للعرض والتغيير والإنشاء.
- انتهاء تلقائي لسجلات الاستفسار بعد 30 يوماً.

هذه وظائف خادم مكتوبة وليست دليلاً على أنها منشورة أو متصلة حالياً. لا تستخدم بيانات حقيقية حتى إتمام النشر والاختبارات.

## متطلبات الإعداد

1. أنشئ Cloudflare D1 خاصاً باسم `adl-medical-tourism`.
2. طبّق المخطط الأساسي ثم المخطط التشغيلي:
   ```sh
   npx wrangler d1 execute adl-medical-tourism --remote --file=backend/schema.sql
   npx wrangler d1 execute adl-medical-tourism --remote --file=backend/production-schema-v1.sql
   ```
3. أنشئ Cloudflare Access Application يحمي مسار Worker الإداري، واسمح فقط لموظفي الشركة المصرّح لهم.
4. اضبط متغيرات Worker التالية:
   - `CF_ACCESS_TEAM_DOMAIN`: نطاق فريق Access مثل `team-name.cloudflareaccess.com` دون https.
   - `CF_ACCESS_AUD`: Application AUD tag.
   - `ALLOWED_ORIGIN`: أصل الموقع العام فقط.
5. أضف السر `RATE_LIMIT_SALT` باستخدام Wrangler secret. لا تضعه في GitHub.
6. أنشئ حساب المالك في جدول `staff_users` بعد معرفة بريده الموثق في Cloudflare Access، ثم أضف الموظفين واحداً واحداً بأدوار محددة. لا تنشئ حسابات مشتركة.
7. انشر Worker، ثم اختبر `GET /api/health` وتسجيل الدخول وجميع الأدوار من متصفح/عميل فعلي.

## واجهة فريق العمليات\n\nبعد نشر Worker وتفعيل Access، افتح `https://cvalkair2020-dotcom.github.io/ADL-MEDICAL-TOURISM/staff/` وأدخل عنوان Worker HTTPS. يجب أن تكون جلسة Cloudflare Access فعالة على نطاق API. لا تضع أي مفتاح أو كلمة مرور في هذه الواجهة.\n\n## أوامر الإعداد

نفّذ من مجلد `backend` بعد تثبيت Wrangler وتسجيل الدخول:

```sh
npx wrangler d1 create adl-medical-tourism
# ضع database_id الحقيقي في wrangler.toml
npx wrangler d1 execute adl-medical-tourism --remote --file=schema.sql
npx wrangler d1 execute adl-medical-tourism --remote --file=production-schema-v1.sql
npx wrangler secret put RATE_LIMIT_SALT
npx wrangler deploy
```

ثم أضف متغيري Access في إعدادات Worker أو `wrangler.toml` قبل النشر. لا تضع قيمة سرية أو AUD غير مؤكدة في المستودع.

## حدود الأمان الحالية

- هذا الإصدار لا يدير كلمات مرور الموظفين؛ Cloudflare Access هو مزود الهوية المطلوب.
- أضيفت واجهة موظفين أولية في `/staff/` مرتبطة بهذه endpoints. الواجهة لا تحتوي أسراراً أو سجلات محلية، ولا تعمل قبل إدخال عنوان Worker وتسجيل الدخول عبر Cloudflare Access. وجودها على GitHub Pages لا يحمي ملفات الواجهة نفسها؛ حماية البيانات والصلاحيات تتم على API من الخادم. لا تستخدمها ببيانات حقيقية قبل إتمام النشر والاختبارات.
- لا توجد حالياً إدارة مستخدمين من الواجهة؛ إضافة/تعطيل الموظفين تتم بإجراء إداري مباشر على D1 إلى حين بناء واجهة مالك آمنة.
- لا توجد مرفقات أو ملفات طبية أو جوازات. لا تضفها إلى هذا النظام.
- سجل التدقيق الحالي يسجل عمليات القائمة والتغييرات التي ينفذها API؛ يجب اختبار الاحتفاظ به وحمايته قبل الإطلاق.
- لا يوجد بعد اختبار اختراق مستقل أو اعتماد قانوني. لا تُعلن جاهزية استقبال المرضى قبل ذلك.

## اختبارات قبول إلزامية قبل التشغيل

- مستخدم غير مسجل في `staff_users` يحصل على 403.
- JWT منتهي أو Audience غير مطابق يحصل على 401.
- موظف OPERATIONS يستطيع إدارة الاستفسارات والمهام.
- موظف FINANCE لا يستطيع قراءة الاستفسارات أو تغيير حالاتها.
- موظف لا يستطيع تحديث مهمة ليست مسندة إليه، ما لم يكن OWNER أو OPERATIONS.
- لا يمكن قراءة أي endpoint إداري دون JWT صحيح.
- الطلب العام محدود المعدل ولا يقبل إلا الحقول الإدارية المحددة.
- حذف/انتهاء الاستفسارات وسجل التدقيق والنسخ الاحتياطي يجري اختبارها قبل بيانات فعلية.
