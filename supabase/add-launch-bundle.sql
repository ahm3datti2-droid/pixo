-- باقة الانطلاقة — 2026-12-07
-- متجر إلكتروني + 20 تصميم احترافي + 4 ريلز بـ 4,000 جنيه بدل 6,000 (تصميم أحمد نفسه).
-- نفّذ هذا الملف في Supabase SQL Editor لمشروع pixo، ثم تحقق:
--   select name, slug, price, old_price, sort_order from products where slug = 'باقة-الانطلاقة';

insert into products (name, slug, category_id, delivery_type, short_description, description, features, price, old_price, delivery_time, is_featured, is_new, badge, highlighted, details, sort_order) values
(
  'باقة الانطلاقة',
  'باقة-الانطلاقة',
  (select id from categories where slug = 'أنظمة-ومواقع-جاهزة'),
  'service',
  'متجرك الإلكتروني + 20 تصميم احترافي + 4 ريلز — كل اللي محتاجه عشان تبدأ بيزنسك أونلاين، بـ 4,000 جنيه بس بدل 6,000، لفترة محدودة.',
  'متجرك الإلكتروني ومعاه محتوى جاهز يبدأ بيه بيزنسك: متجر إلكتروني كامل بطلب على واتساب، و20 تصميم احترافي للسوشيال، و4 ريلز جاهزة للنشر. الباقة دي معمولة للي عايز يبدأ صح من أول يوم — متجر شغال ومحتوى جاهز يتكلم عن بيزنسك من غير ما تستنى. عرض مؤقت لفترة محدودة: 4,000 جنيه بدل 6,000.',
  '["متجر إلكتروني كامل بطلب على واتساب", "20 تصميم احترافي للسوشيال", "4 ريلز جاهزة للنشر"]'::jsonb,
  4000, 6000, 'حسب كل خدمة في الباقة', true, true, 'عرض مؤقت', true,
  '{"included":{"title":"الباقة فيها إيه؟","items":[{"title":"متجر إلكتروني كامل","desc":"متجر بطلب على واتساب، بتصميم بألوانك وصفحات منتجاتك"},{"title":"20 تصميم احترافي","desc":"20 تصميم سوشيال ميديا بكتابة المحتوى، بألوانك وهويتك"},{"title":"4 ريلز","desc":"4 فيديوهات ريلز قصيرة جاهزة للنشر على السوشيال"}]},"note":"عرض مؤقت لفترة محدودة — السعر 4,000 جنيه بدل 6,000.","steps":{"title":"إزاي بتشتغل؟","items":["اطلب الباقة وادفع","املأ بيانات البيزنس","استلم كل حاجة على مراحل حسب كل خدمة"]},"faq":[{"q":"العرض ساري لحد إمتى؟","a":"العرض مؤقت لفترة محدودة — احجز بسعر 4,000 جنيه قبل ما يخلص."},{"q":"الـ 20 تصميم والـ 4 ريلز عن إيه؟","a":"محتوى جاهز لبيزنسك على السوشيال — بيتصمم بألوانك وهويتك، وبنراجع معاك المحتوى قبل النشر."},{"q":"ينفع أطلب حاجة واحدة بس من الباقة؟","a":"أكيد، كل خدمة متاحة لوحدها على المتجر بسعرها."}],"order":{"require_business_name":true,"fields":[{"key":"activity_type","label":"نوع النشاط","type":"text","required":true,"placeholder":"مثال: مطعم، صيدلية، محل ملابس"},{"key":"business_whatsapp","label":"رقم واتساب البيزنس","type":"tel","required":true,"placeholder":"01xxxxxxxxx"},{"key":"address","label":"عنوان المحل أو المنطقة","type":"text","required":true,"placeholder":"مثال: شارع الثلاثيني، الإسماعيلية"},{"key":"social_link","label":"لينك صفحة فيسبوك أو إنستجرام","type":"url","required":false,"placeholder":"https://facebook.com/..."},{"key":"favorite_colors","label":"ألوان بتحبها","type":"text","required":false,"placeholder":"مثال: أزرق وذهبي"}]},"success_message":"تم استلام طلبك ✓ هنبدأ التنفيذ بعد تأكيد الدفع، وهنراجع معاك المحتوى والتصميمات. لأي استفسار: واتساب 01117543009"}'::jsonb,
  0
)
on conflict (slug) do nothing;

-- صورة الغلاف (التصميم اللي بعته أحمد — public/images/products/launch-bundle.jpg)
insert into product_images (product_id, url, sort_order)
select id, '/images/products/launch-bundle.jpg', 1 from products where slug = 'باقة-الانطلاقة'
and not exists (
  select 1 from product_images pi
  where pi.product_id = products.id and pi.url = '/images/products/launch-bundle.jpg'
);

-- الباقة الجديدة أول المميزة، وعرض البلاك فرايدي يبقى بعدها (بينتهي 7 ديسمبر)
update products set sort_order = 1 where slug = 'عرض-البلاك-فرايدي';
