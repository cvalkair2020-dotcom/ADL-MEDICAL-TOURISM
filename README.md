# ADL MEDICAL TOURISM

A multilingual information website for administrative and logistical coordination of international patients travelling to Tunisia.

## Languages
- Arabic
- French
- English

## Scope
ADL Medical Tourism coordinates non-clinical arrangements such as appointment requests, accommodation, arrival transport, translation and administrative follow-up. Medical diagnosis, treatment and clinical decisions remain exclusively with appropriately licensed healthcare professionals and institutions.

## Privacy and safety
The current public website is an informational static site. It does not provide patient accounts, accept medical records or passports, or store patient submissions. Do not add sensitive patient-data collection to this static site without a separately reviewed, secure and legally compliant system.

## Internal operating documents
- [Operating playbook](docs/operating-playbook.md)
- [Partner verification register template](docs/partner-verification-register-template.md)
- [Inquiry intake and case workflow](docs/lead-intake-and-case-workflow.md)
- [Partner cooperation agreement draft (Arabic)](docs/partner-cooperation-agreement-draft-ar.md)
- [Non-medical services and packages guide (Arabic)](docs/non-medical-services-and-packages-ar.md)
- [International company profile (Arabic/French/English)](docs/international-company-profile-ar-fr-en.md)
- [Partner outreach templates (Arabic/French/English)](docs/partner-outreach-templates-ar-fr-en.md)
- [Management and governance manual (Arabic)](docs/management-and-governance-manual-ar.md)
- [Monthly KPI and management report template (Arabic)](docs/monthly-kpi-and-management-report-ar.md)
- [Commercial and financial operations guide (Arabic)](docs/commercial-and-financial-operations-ar.md)
- [Non-medical service quotation template (Arabic)](docs/non-medical-service-quotation-template-ar.md)

These documents are internal working templates. The agreement is a preliminary draft and requires review by a Tunisian lawyer before signature. Package descriptions are planning structures only; they are not published offers, confirmed supplier availability or approved prices. The company profile must be reviewed and completed with verified legal and contact details before external distribution. Outreach templates must be personalized and sent only after official contact details and company status are confirmed. Management, KPI and financial documents are proposed internal controls, not evidence of completed legal registration, actual business performance, approved prices or an activated accounting system. Do not publish confidential partner evidence or patient information in this repository.

## Deployment
A GitHub Actions workflow is configured in `.github/workflows/deploy.yml` to publish the site through GitHub Pages. The repository's Pages source must be set to **GitHub Actions** in Settings → Pages. Deployment success and the live website URL must be verified from the Actions run and Pages settings; configuration alone does not prove that publication succeeded.

## Status
The public-facing informational website, internal process templates, Worker API source, staff-console shell, and initial smoke tests are present in the repository. The API and staff console are not deployed or connected to a live database. Contact intake, partner onboarding, patient case management, quotation issuance and any secure data-handling or accounting system are not activated. Do not collect patient medical information or identity documents until the required legal, privacy and security controls are implemented and reviewed.

## إدارة الشركاء والموردين
- [سجل إدارة الشركاء والموردين والتحقق من الوثائق وتقييم الأداء](docs/supplier-management-register-ar.md)
- [قائمة مراجعة تقييم واعتماد طلبات الشراكة](docs/partner-onboarding-review-checklist-ar.md)
- [إجراءات متابعة طلبات الشراكة ومراحل الاعتماد](docs/partner-application-tracking-workflow-ar.md)
- [قالب سجل متابعة طلبات الشراكة الفارغ (CSV)](docs/partner-tracking-register-template.csv) — قالب فقط؛ لا تضع فيه بيانات حقيقية داخل المستودع العام.

## تنسيق الحجوزات والرحلات
- [إجراءات تنسيق الرحلات والحجوزات](docs/booking-and-trip-coordination-workflow-ar.md)

## الجودة وإدارة المخاطر
- [نظام الجودة وإدارة المخاطر](docs/quality-and-risk-management-ar.md)

## بوابة فريق العمل\n- [فتح بوابة الموظفين](staff/index.html) — واجهة أولية تتطلب Worker منشوراً وجلسة Cloudflare Access؛ لا تعرض بيانات قبل إكمال الإعداد والاختبارات.\n- [تعليمات تشغيل Worker](backend/DEPLOYMENT.md) و[مراجعة الأمن](SECURITY-REVIEW.md). الحالة الحالية NO-GO لاستقبال بيانات حقيقية.\n\n## لوحة الإدارة التجريبية
- [فتح لوحة الإدارة التجريبية](admin-demo.html) — بيانات وهمية فقط، لا تحفظ أو ترسل بيانات.

## الأمن والصلاحيات
- [البنية الأمنية والصلاحيات للنظام الداخلي](docs/security-and-access-control-architecture-ar.md)

## إدارة الموظفين والمهام
- [فتح لوحة الموظفين والمهام التجريبية](employee-workboard-demo.html) — واجهة توضيحية لا توفر مصادقة أو حفظاً دائماً.

## طلبات الشراكة — واجهة تجريبية
- [فتح نموذج طلب الشراكة بالعربية والفرنسية والإنجليزية](partner-application-demo.html) — يتحقق من الحقول محلياً فقط؛ لا يرسل الطلب ولا يحفظه ولا ينشئ سجلاً لدى الشركة.

## إدارة الجودة والشكاوى
- [إطار تقييم جودة المصحات والشركاء](docs/partner-quality-evaluation-framework-ar.md) — إطار تقييم إداري مقترح، لا يمثل اعتماداً طبياً أو حكومياً.
- [إجراء إدارة الشكاوى والحوادث والتصعيد](docs/incident-response-and-complaints-ar.md) — مسودة تشغيل داخلية للتعامل مع البلاغات والتصعيد.

## إدارة العملاء المحتملين وCRM
- [مسار إدارة العملاء المحتملين وضوابط الخصوصية](docs/crm-lead-management-workflow-ar.md) — تصميم تشغيلي داخلي؛ ليس نظام CRM فعلياً ولا يستقبل بيانات حقيقية.

## إدارة العقود والاتفاقيات
- [نظام إدارة العقود والاتفاقيات والشركاء](docs/contract-and-partner-agreement-management-ar.md) — إطار عمل داخلي للمراجعة والتحقق والمتابعة، وليس عقداً نافذاً أو نموذجاً جاهزاً للتوقيع.

## النظام المالي والإداري
- [إدارة الميزانية والمصاريف والإيرادات ومستحقات الشركاء](docs/financial-management-and-budget-controls-ar.md) — إطار رقابي داخلي أولي، وليس نظام محاسبة مفعّلاً أو سجلاً لمعاملات فعلية.

## الموارد البشرية وإدارة الموظفين
- [إطار إدارة الموظفين والتوظيف والحضور والإجازات والرواتب](docs/hr-employee-management-framework-ar.md) — سياسة تنظيمية أولية وليست نظام موارد بشرية مفعّلاً أو سجلاً لموظفين فعليين.

## إدارة العمليات اليومية وتنسيق الخدمات
- [دليل العمليات اليومية والحجوزات والنقل والإقامة والترجمة](docs/daily-operations-and-service-coordination-ar.md) — دليل إجراءات داخلي، وليس نظام حجوزات أو إدارة طلبات مفعّلاً.

## التسويق والمبيعات والعلاقات الدولية
- [نظام التسويق والمبيعات والعلاقات الدولية](docs/marketing-sales-and-international-relations-ar.md) — خطة تشغيل داخلية، وليست دليلاً على حملات أو شراكات أو مبيعات فعلية.

## مركز القيادة ولوحة المدير العام
- [فتح مركز القيادة ADL COMMAND CENTER](command-center.html) — لوحة روابط ثنائية اللغة تجمع وحدات العرض التجريبية؛ لا تتصل بقاعدة بيانات ولا تنفذ إدارة فعلية.
- [فتح مراجعة المدير العام التنفيذية](executive-review-demo.html) — مؤشرات جاهزية فعلية صفرية ومهام توضيحية قابلة للتحديد داخل الصفحة فقط؛ لا تحفظ بيانات ولا تمثل نظاماً تشغيلياً.
- [فتح مركز التنسيق الداخلي التجريبي](internal-coordination-demo.html) — سجل مهام وإعلانات داخلية تجريبية؛ تغييرات الحالة والمسودات مؤقتة ولا تُرسل أو تُحفظ.
- [فتح مركز الموافقات والقرارات](approvals-demo.html) — إضافة طلبات إدارية تجريبية، تحديث الحالة، وسجل تغييرات للجلسة الحالية فقط؛ لا يوجد اعتماد أو إشعار فعلي.
- [فتح إدارة الشركاء ومزودي الخدمات](partner-management-demo.html) — سجل تجريبي وتصنيف للخدمات وحالات التحقق وقائمة مراجعة قبل الاعتماد؛ لا يمثل تحققاً أو اعتماداً فعلياً.
- [فتح مركز خدمة العملاء والاستفسارات](customer-service-demo.html) — تذاكر استفسار تجريبية متعددة اللغات ومتابعة حالاتها محلياً؛ لا يوجد إرسال أو تخزين خادمي أو إشعارات.
- [فتح مركز تنسيق الرحلات والحجوزات](booking-coordination-demo.html) — متابعة خدمات الوصول والإقامة والنقل والترجمة والتنسيق الإداري؛ سجلات تجريبية مؤقتة ولا تنفذ حجوزات فعلية.
- [فتح مركز الوثائق والإدارة](document-admin-demo.html) — سجل تجريبي للمراسلات والعقود والفواتير والتقارير وحالات المراجعة؛ لا يرفع الملفات ولا يحفظ بيانات حقيقية.
- [فتح مركز التقارير والتحليل الإداري](management-reporting-demo.html) — مؤشرات وملخصات توضيحية قابلة للطباعة، بأرقام افتراضية لا تمثل أداءً فعلياً ولا تتصل بمصادر بيانات.
- [فتح مركز التخطيط الاستراتيجي](strategic-planning-demo.html) — مسودة أهداف ومبادرات ومراحل تخطيط مع فلترة وطباعة؛ لا تتضمن إنجازات فعلية أو اعتماداً رسمياً.
- [فتح مركز إدارة المخاطر والامتثال](risk-compliance-demo.html) — سجل مخاطر وضوابط وقائية ومسار تصعيد ومسؤوليات مراجعة؛ محتوى توضيحي يحتاج إلى مراجعة المختصين.

## إدارة الموارد البشرية
- [فتح مركز الموارد البشرية التجريبي](human-resources-demo.html) — هيكل وظيفي افتراضي، مسؤوليات، لوحة مهام ومعايير تقييم مقترحة؛ لا يمثل موظفين حقيقيين ولا يحفظ البيانات أو يدير الحضور والرواتب.

## المشتريات وإدارة الموردين
- [فتح مركز المشتريات والموردين التجريبي](procurement-supplier-demo.html) — سجل موردين توضيحي، طلبات شراء داخل الجلسة، ومسار مقارنة واعتماد مقترح؛ لا توجد معاملات أو موردون معتمدون فعلياً ولا حفظ دائم.

## الشؤون القانونية وإدارة العقود
- [فتح مركز الشؤون القانونية والعقود التجريبي](legal-contracts-center-demo.html) — سجل اتفاقيات توضيحي، حالات مراجعة ومتابعة، وقائمة تحقق قبل التوقيع؛ لا يمثل استشارة قانونية أو عقوداً نافذة ولا يحفظ البيانات.


## مراقبة الجودة والتدقيق
- [فتح مركز مراقبة الجودة والتدقيق التجريبي](quality-control-audit-demo.html) — سجل تدقيق وملاحظات وإجراءات تحسين توضيحية؛ لا يستقبل شكاوى حقيقية ولا يحفظ بيانات ولا يمثل اعتماداً طبياً أو قانونياً.


## الأمن السيبراني وحماية المعلومات
- [فتح مركز الأمن السيبراني وحماية المعلومات التجريبي](cybersecurity-information-protection-demo.html) — إطار أولي لإدارة الهوية والصلاحيات وحماية البيانات والنسخ الاحتياطي والاستجابة للحوادث؛ لا يطبق حماية تقنية فعلية ولا يستقبل بيانات حساسة.


## إدارة علاقات العملاء والشركاء (CRM)
- [فتح مركز CRM التجريبي](crm-relationship-management-demo.html) — سجل مؤقت للاستفسارات التجارية وعلاقات الشركاء، يعمل محلياً داخل جلسة المتصفح ولا يرسل أو يحفظ بيانات على خادم. يمنع إدخال بيانات المرضى أو المعلومات الحساسة.


## إدارة المشاريع والمهام
- [فتح مركز إدارة المشاريع والمهام التجريبي](project-management-demo.html) — متابعة مشاريع الشركة والمهام والمسؤوليات والأولويات؛ التغييرات مؤقتة داخل جلسة المتصفح ولا يوجد حفظ خادمي أو إدارة فعلية.


## إدارة الأداء المؤسسي
- [فتح مركز الأداء المؤسسي التجريبي](performance-management-demo.html) — مؤشرات توضيحية للأقسام ومعايير تقييم وسجل مراجعات وإجراءات تحسين مؤقتة؛ لا يمثل تقييماً فعلياً ولا يحفظ البيانات.


## الاجتماعات ومحاضر القرارات
- [فتح مركز الاجتماعات والقرارات التجريبي](meetings-decisions-demo.html) — جدول اجتماعات وسجل قرارات ومسؤوليات ومواعيد استحقاق؛ البيانات الافتراضية والإضافات وتحديثات الحالة مؤقتة داخل الصفحة ولا تُحفظ خادمياً أو تُعد محاضر رسمية.


## المراسلات الإدارية والصادر والوارد
- [فتح مركز المراسلات الإدارية التجريبي](correspondence-management-demo.html) — سجل الوارد والصادر والجهات والمواضيع والمسؤولين ومواعيد المتابعة، مع بحث وفلترة وتحديث الحالة داخل الصفحة. البيانات مؤقتة ولا يوجد إرسال بريد أو تخزين خادمي؛ يمنع إدخال بيانات مرضى أو معلومات سرية.


## الأرشيف الإداري
- [فتح مركز الأرشيف الإداري التجريبي](administrative-archive-demo.html) — فهرسة وتصنيف السجلات الإدارية وتحديد المسؤول ومكان الحفظ وموعد المراجعة؛ لا يرفع ملفات ولا يوفر تخزيناً خادمياً، ويمنع إدخال بيانات شخصية أو صحية أو سرية.


## إدارة الأصول والممتلكات
- [فتح مركز إدارة الأصول والممتلكات التجريبي](assets-property-management-demo.html) — سجل توضيحي لجرد الأصول ومتابعة المسؤولية والصيانة والحالة؛ البيانات مؤقتة داخل الصفحة ولا يوجد حفظ خادمي أو سجل فعلي.


## التحقق من تراخيص واعتمادات الشركاء
- [فتح سجل التحقق التجريبي](partner-licence-verification-demo.html) — لمتابعة الوثائق وتواريخ صلاحيتها وحالة مراجعتها. لا يثبت صحة الترخيص؛ يجب التحقق من الجهات الرسمية. البيانات مؤقتة ولا تُحفظ خادمياً.
