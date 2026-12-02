-- Migration: عرض «البلاك فرايدي» (7,500 جنيه) + نقل «باقة البداية الكاملة» للمركز التاني
-- Idempotent — آمن يتطبق أكتر من مرة.
-- طبّقه من Supabase Dashboard → SQL Editor على مشروع pixo.
-- ملاحظة: العرض من غير سعر قديم (old_price = null) — الموشن والتصميمات في الباقة
-- فيديوهات/تصميمات قصيرة للسوشيال، مش بنفس سعر الفيديو الكامل، فمفيش «قبل» مختلق.

update products set sort_order = 1 where slug = 'باقة-البداية-الكاملة-متجر-تسويق' and sort_order = 0;

insert into products (name, slug, category_id, delivery_type, short_description, description, features, price, old_price, delivery_time, is_featured, is_new, badge, highlighted, details, sort_order) values
(
  'عرض البلاك فرايدي',
  'عرض-البلاك-فرايدي',
  (select id from categories where slug = 'أنظمة-ومواقع-جاهزة'),
  'service',
  'موقع إلكتروني كامل + منيو ديجيتال أو نظام حجز أو كتالوج + لوجو وهوية + 5 موشن + 10 تصميمات — كل ده بـ 7,500 جنيه بس، والعرض ممتد لحد 7 ديسمبر.',
  'كل اللي بيزنسك محتاجه عشان يبقى أونلاين، في عرض واحد وبسعر واحد: موقع إلكتروني كامل بطلب على واتساب، ومنيو ديجيتال QR لو مطعم أو كافيه (أو نظام حجز أونلاين للعيادات والصالونات والمراكز، أو كتالوج منتجات واتساب للمحلات والمتاجر)، ولوجو وهوية بصرية كاملة، و5 فيديوهات موشن قصيرة للسوشيال، و10 تصميمات سوشيال ميديا. العرض ده امتداد من البلاك فرايدي وساري لحد 7 ديسمبر 2026 — بعدها كل خدمة بترجع لسعرها لوحدها.',
  '["موقع إلكتروني كامل بطلب على واتساب", "منيو ديجيتال أو نظام حجز أو كتالوج — حسب نشاطك", "لوجو وهوية بصرية كاملة", "5 فيديوهات موشن قصيرة للسوشيال", "10 تصميمات سوشيال ميديا"]'::jsonb,
  7500, null, 'حسب كل خدمة في الباقة', true, true, 'بلاك فرايدي', true,
  '{"included":{"title":"العرض فيه إيه؟","items":[{"title":"موقع إلكتروني كامل","desc":"متجر بطلب على واتساب، بتصميم بألوانك وصفحات منتجاتك"},{"title":"منيو ديجيتال أو البديل","desc":"منيو QR للمطاعم والكافيهات — أو نظام حجز أونلاين للعيادات والصالونات والمراكز — أو كتالوج منتجات واتساب للمحلات والمتاجر"},{"title":"لوجو وهوية بصرية","desc":"لوجو احترافي + ألوان وخطوط الهوية، بكل الصيغ"},{"title":"5 موشن جرافيك","desc":"5 فيديوهات موشن قصيرة جاهزة للنشر على السوشيال"},{"title":"10 تصميمات","desc":"10 تصميمات سوشيال ميديا بكتابة المحتوى"}]},"note":"العرض ممتد من البلاك فرايدي وساري لحد 7 ديسمبر 2026 — بعدها كل خدمة بترجع لسعرها لوحدها.","steps":{"title":"إزاي بتشتغل؟","items":["اطلب العرض وادفع","املأ بيانات البيزنس واختار البديل المناسب لنشاطك","استلم كل حاجة على مراحل حسب كل خدمة"]},"faq":[{"q":"العرض ساري لحد إمتى؟","a":"لحد 7 ديسمبر 2026، وبعدها كل خدمة بترجع لسعرها لوحدها."},{"q":"أنا مش مطعم ولا كافيه، أخد إيه بدل المنيو؟","a":"بتاخد نظام حجز أونلاين لو عيادة أو صالون أو مركز، أو كتالوج منتجات واتساب لو محل أو متجر — بتختار البديل وانت بتملأ بيانات الطلب."},{"q":"ينفع أطلب حاجة واحدة بس من العرض؟","a":"أكيد، كل خدمة متاحة لوحدها على المتجر بسعرها — بس سعر العرض 7,500 أرخص من طلبهم منفصلين."}],"order":{"require_business_name":true,"fields":[{"key":"activity_type","label":"نوع النشاط","type":"text","required":true,"placeholder":"مثال: مطعم، صيدلية، محل ملابس"},{"key":"menu_alternative","label":"البديل اللي عايزه بدل المنيو","type":"text","required":false,"placeholder":"مثال: نظام حجز / كتالوج منتجات / منيو ديجيتال"},{"key":"business_whatsapp","label":"رقم واتساب البيزنس","type":"tel","required":true,"placeholder":"01xxxxxxxxx"},{"key":"address","label":"عنوان المحل أو المنطقة","type":"text","required":true,"placeholder":"مثال: شارع الثلاثيني، الإسماعيلية"},{"key":"social_link","label":"لينك صفحة فيسبوك أو إنستجرام","type":"url","required":false,"placeholder":"https://facebook.com/..."},{"key":"favorite_colors","label":"ألوان بتحبها","type":"text","required":false,"placeholder":"مثال: أزرق وذهبي"}]},"success_message":"تم استلام طلبك ✓ العرض ساري لحد 7 ديسمبر 2026. هنبدأ التنفيذ بعد تأكيد الدفع، وهنراجع معاك البديل المناسب لنشاطك. لأي استفسار: واتساب 01117543009"}'::jsonb,
  0
)
on conflict (slug) do nothing;

insert into product_images (product_id, url, sort_order)
select id, '/images/products/black-friday.svg', 1 from products where slug = 'عرض-البلاك-فرايدي'
and not exists (select 1 from product_images where product_id = products.id and url = '/images/products/black-friday.svg');

-- Verification (النتايج لازم تظهر):
select name, slug, price, old_price, badge, highlighted, is_featured, is_new, sort_order from products where slug = 'عرض-البلاك-فرايدي';
select name, sort_order from products where slug = 'باقة-البداية-الكاملة-متجر-تسويق';
select count(*) as products_count from products;
