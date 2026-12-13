-- ============================================================
-- Pixo — إضافة «متجر إلكتروني احترافي» و«تصميم مواقع الشركات»
-- نفّذ الملف ده في Supabase SQL Editor (مشروع pixo)
-- آمن لو اتنفذ أكتر من مرة (on conflict / not exists / شروط حماية)
-- ملحوظة: «تصميم مواقع الشركات» سعره صفر لأنه بعرض سعر فقط،
-- والموقع بيعرضه «اطلب عرض سعر» من غير شراء مباشر.
-- ============================================================

-- ---------- متجر إلكتروني احترافي ----------
insert into public.products (name, slug, category_id, delivery_type, short_description, description, features, price, old_price, delivery_time, is_active, is_featured, is_new, details, sort_order)
select
  'متجر إلكتروني احترافي',
  'متجر-إلكتروني-احترافي',
  (select id from public.categories where slug = 'أنظمة-ومواقع-جاهزة'),
  'service',
  'متجر إلكتروني بتصميم مخصص ومنتجات غير محدودة، والعميل يطلب بضغطة واحدة على واتساب.',
  'متجر إلكتروني احترافي للبراندات اللي عايزة حضور أقوى من المتجر الأساسي: تصميم مخصص بالكامل بألوان وهوية علامتك، ومنتجات غير محدودة بصور وأسعار وأقسام، وصفحة عروض وخصومات، والعميل يختار اللي عايزه ويبعت الطلب مباشرة على واتساب.' || E'\n\n' ||
  'المتجر بيشتغل على الموبايل والكمبيوتر بنفس الجودة، وبنربطه بجوجل أناليتكس عشان تتابع زيارات متجرك، وبنسلمك معاه فيديو شرح بسيط عشان تدير منتجاتك وأسعارك بنفسك في أي وقت.',
  '["منتجات غير محدودة بصور وأسعار وأقسام","تصميم مخصص بالكامل بألوان وهوية علامتك","زر طلب على واتساب لكل منتج وسلة طلبات","صفحة عروض وخصومات","ربط جوجل أناليتكس","ربط دومين خاص بك لو عندك","فيديو شرح لإدارة المتجر بنفسك"]'::jsonb,
  6500, null, '7 أيام', true, true, false,
  '{"note":"رسوم التجديد والاستضافة والدومين تُوضح قبل تأكيد الطلب."}'::jsonb,
  7
on conflict (slug) do nothing;

-- صورة الغلاف: إعادة استخدام بانر المتجر الحالي (مفيش store.jpg في المشروع)
insert into public.product_images (product_id, url, sort_order)
select id, '/images/products/store-whatsapp.jpg?v=2', 1 from public.products
where slug = 'متجر-إلكتروني-احترافي'
  and not exists (
    select 1 from public.product_images pi
    where pi.product_id = public.products.id
      and pi.url = '/images/products/store-whatsapp.jpg?v=2'
  );

-- ---------- تصميم مواقع الشركات (عرض سعر فقط) ----------
insert into public.products (name, slug, category_id, delivery_type, short_description, description, features, price, old_price, delivery_time, is_active, is_featured, is_new, details, sort_order)
select
  'تصميم مواقع الشركات',
  'تصميم-مواقع-الشركات',
  (select id from public.categories where slug = 'أنظمة-ومواقع-جاهزة'),
  'service',
  'موقع تعريفي احترافي لشركتك يعرض خدماتك ويحوّل الزوار لطلبات تواصل — السعر حسب نطاق الموقع، اطلب عرض سعر.',
  'موقع إلكتروني مصمم خصيصاً لشركتك: صفحات تعريفية بالشركة وخدماتها، وتصميم بألوان وهوية علامتك، ونموذج تواصل وزر واتساب عشان الزائر يوصلك بضغطة واحدة.' || E'\n\n' ||
  'لأن كل شركة ليها احتياج مختلف في عدد الصفحات والمحتوى والخصائص، سعر موقع الشركات بيتحدد حسب النطاق المطلوب. اطلب عرض سعر وهنرجع لك بتكلفة واضحة قبل ما تبدأ، من غير أي التزام.',
  '["صفحات تعريفية بالشركة وخدماتها","تصميم مخصص بألوان وهوية الشركة","نموذج تواصل وزر واتساب","تصميم متجاوب يشتغل على الموبايل والكمبيوتر","ربط دومين خاص بالشركة","السعر حسب نطاق الموقع — اطلب عرض سعر"]'::jsonb,
  0, null, 'يُتفق عليه حسب نطاق الموقع', true, true, false,
  '{"note":"السعر بيتحدد حسب نطاق الموقع وعدد الصفحات والخصائص المطلوبة. رسوم التجديد والاستضافة والدومين تُوضح في عرض السعر قبل تأكيد الطلب."}'::jsonb,
  8
on conflict (slug) do nothing;

-- ---------- باقات التسويق: ملحوظة ميزانية الإعلانات ----------
-- بتتضاف للمميزات والوصف بس لو مش موجودة، فتكرار التنفيذ آمن
update public.products
set features = features || '["ميزانية الإعلانات غير مشمولة"]'::jsonb
where slug in ('باقة-تسويق-basic', 'باقة-تسويق-professional', 'باقة-تسويق-premium')
  and not (features @> '["ميزانية الإعلانات غير مشمولة"]'::jsonb);

update public.products
set description = description || E'\nميزانية الإعلانات غير مشمولة في سعر الإدارة.'
where slug in ('باقة-تسويق-basic', 'باقة-تسويق-professional', 'باقة-تسويق-premium')
  and description not like '%ميزانية الإعلانات%غير مشمولة%';

-- ---------- AI Workforce: شيل الأسعار المكتوبة من الوصف ----------
-- الأسعار بتتعرض من الكتالوج نفسه (price + details.monthly_fee)
update public.products
set description = replace(
      replace(
        description,
        'رسوم التأسيس 12,000 جنيه والدعم الفني الشهري 500 جنيه، والدفع بعد التفعيل.',
        'الدفع بعد التفعيل، وسعر الإعداد والدعم الفني الشهري موضحين في صفحة المنتج.'
      ),
      'سعر الإعداد 12,000 جنيه، والدعم الفني الشهري 500 جنيه. والدفع بيكون بعد التفعيل،',
      'سعر الإعداد والدعم الفني الشهري موضحين في صفحة المنتج، والدفع بيكون بعد التفعيل،'
    )
where slug = 'pixo-ai-workforce'
  and description like '%12,000%';

-- ---------- تحقق ----------
select name, slug, price, old_price, delivery_type, is_active, is_featured, sort_order
from public.products
where slug in ('متجر-إلكتروني-احترافي', 'تصميم-مواقع-الشركات')
order by sort_order;

select p.name, pi.url
from public.product_images pi
join public.products p on p.id = pi.product_id
where p.slug = 'متجر-إلكتروني-احترافي';

select name, slug, features
from public.products
where slug in ('باقة-تسويق-basic', 'باقة-تسويق-professional', 'باقة-تسويق-premium')
order by sort_order;
