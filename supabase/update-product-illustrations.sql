-- تحديث صور المنتجات للرسومات الموحدة (products-illus)
-- يتشغل بعد موافقة أحمد على الرسومات ونشر ملفات public/images/products-illus/
-- البانرات القديمة لسه موجودة في public/images/products/ كنسخة احتياطية،
-- والتراجع بيكون بإعادة تشغيل تحديث بالروابط القديمة.
-- ملحوظة: الكروت وصفحة المنتج بيعرضوا الرسمة من lib/product-illustrations.ts
-- حتى قبل تشغيل الملف ده؛ الملف ده بيظبط قاعدة البيانات نفسها.
-- نظام ERP: السلاج مش موجود في ملفات supabase/ (المنتج من قاعدة البيانات بس)،
-- فالتحديث الأخير بيغطي الصيغ المحتملة وبيعدي من غير أثر لو مفيش منتج بيها.

begin;

-- 1) أول صورة لكل منتج تبقى الرسمة (أو إدخالها لو المنتج ملوش صور)

update public.product_images set url = '/images/products-illus/ai-workforce.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'pixo-ai-workforce' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/ai-workforce.svg', 1 from public.products p
where p.slug = 'pixo-ai-workforce'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/bundle.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'باقة-الانطلاقة' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/bundle.svg', 1 from public.products p
where p.slug = 'باقة-الانطلاقة'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/bundle.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'باقة-النمو' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/bundle.svg', 1 from public.products p
where p.slug = 'باقة-النمو'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/bundle.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'باقة-التوسع' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/bundle.svg', 1 from public.products p
where p.slug = 'باقة-التوسع'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/bundle.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'باقة-البداية-الكاملة-متجر-تسويق' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/bundle.svg', 1 from public.products p
where p.slug = 'باقة-البداية-الكاملة-متجر-تسويق'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/bundle.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'عرض-البلاك-فرايدي' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/bundle.svg', 1 from public.products p
where p.slug = 'عرض-البلاك-فرايدي'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/store.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'متجر-إلكتروني-بطلب-على-واتساب' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/store.svg', 1 from public.products p
where p.slug = 'متجر-إلكتروني-بطلب-على-واتساب'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/menu-qr.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'منيو-ديجيتال-qr-للمطاعم-والكافيهات' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/menu-qr.svg', 1 from public.products p
where p.slug = 'منيو-ديجيتال-qr-للمطاعم-والكافيهات'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/express-48.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'بيزنسك-أونلاين-في-48-ساعة' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/express-48.svg', 1 from public.products p
where p.slug = 'بيزنسك-أونلاين-في-48-ساعة'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/booking.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'نظام-حجز-للعيادات-والصالونات' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/booking.svg', 1 from public.products p
where p.slug = 'نظام-حجز-للعيادات-والصالونات'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/branding.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'لوجو-وهوية-بصرية' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/branding.svg', 1 from public.products p
where p.slug = 'لوجو-وهوية-بصرية'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/social-designs.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'تصميمات-سوشيال-ميديا' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/social-designs.svg', 1 from public.products p
where p.slug = 'تصميمات-سوشيال-ميديا'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/reels.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'مونتاج-ريلز' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/reels.svg', 1 from public.products p
where p.slug = 'مونتاج-ريلز'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/motion.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'فيديو-موشن-جرافيك-لافتتاح-محل' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/motion.svg', 1 from public.products p
where p.slug = 'فيديو-موشن-جرافيك-لافتتاح-محل'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/ai-photos.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'صور-منتجات-احترافية-بالذكاء-الاصطناعي' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/ai-photos.svg', 1 from public.products p
where p.slug = 'صور-منتجات-احترافية-بالذكاء-الاصطناعي'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/marketing.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'باقة-تسويق-basic' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/marketing.svg', 1 from public.products p
where p.slug = 'باقة-تسويق-basic'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/marketing-pro.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'باقة-تسويق-professional' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/marketing-pro.svg', 1 from public.products p
where p.slug = 'باقة-تسويق-professional'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/marketing-premium.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'باقة-تسويق-premium' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/marketing-premium.svg', 1 from public.products p
where p.slug = 'باقة-تسويق-premium'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/templates.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = '30-قالب-بوست-جاهز-للمطاعم' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/templates.svg', 1 from public.products p
where p.slug = '30-قالب-بوست-جاهز-للمطاعم'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/chatgpt.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'اشتراك-chatgpt-plus-شهري' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/chatgpt.svg', 1 from public.products p
where p.slug = 'اشتراك-chatgpt-plus-شهري'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.product_images set url = '/images/products-illus/claude.svg'
where id = (select pi.id from public.product_images pi
            join public.products p on p.id = pi.product_id
            where p.slug = 'اشتراك-claude-plus-شهري' order by pi.sort_order, pi.id limit 1);
insert into public.product_images (product_id, url, sort_order)
select p.id, '/images/products-illus/claude.svg', 1 from public.products p
where p.slug = 'اشتراك-claude-plus-شهري'
  and not exists (select 1 from public.product_images pi where pi.product_id = p.id);

-- نظام ERP (سلاج غير مؤكد، انظر الملاحظة فوق)
update public.product_images set url = '/images/products-illus/erp.svg'
where id in (select distinct on (pi.product_id) pi.id
             from public.product_images pi
             join public.products p on p.id = pi.product_id
             where p.slug in ('نظام-erp', 'erp', 'نظام-الإدارة-المتكامل', 'نظام-إدارة-الأعمال')
             order by pi.product_id, pi.sort_order, pi.id);

-- 2) باقة التسويق Professional = 2 ريلز شهريًا في كل النصوص
update public.products set
  features = '["20 تصميمًا ومنشورًا شهريًا","2 فيديو ريلز شهريًا","كتابة المحتوى","جدولة النشر","إدارة الحملات الإعلانية","تقرير أداء شهري"]'::jsonb
where slug = 'باقة-تسويق-professional';

update public.products set
  short_description = replace(replace(replace(short_description,
    '4 فيديوهات ريلز', '2 فيديو ريلز'), '4 ريلز', '2 ريلز'), '٤ ريلز', '2 ريلز'),
  description = replace(replace(replace(description,
    '4 فيديوهات ريلز', '2 فيديو ريلز'), '4 ريلز', '2 ريلز'), '٤ ريلز', '2 ريلز')
where slug in ('باقة-تسويق-professional', 'باقة-النمو')
  and (short_description like '%4%ريلز%' or description like '%4%ريلز%'
       or short_description like '%٤%ريلز%' or description like '%٤%ريلز%');

-- 3) باقة 48 ساعة: توضيح صريح إنها مش موقع/متجر كامل
update public.products set
  description = description || E'\nالباقة دي تجهيز بداية للبيزنس: لوجو وكارت ديجيتال وتجهيز واتساب بيزنس وتسجيل على خرائط جوجل. لا تشمل موقع أو متجر إلكتروني كامل، والكارت الديجيتال صفحة تعريف وتواصل واحدة، مش متجر بيع.'
where slug = 'بيزنسك-أونلاين-في-48-ساعة'
  and description not like '%لا تشمل موقع أو متجر%';

commit;

-- تحقق بعد التشغيل:
-- select p.slug, pi.url, pi.sort_order from public.products p
-- left join public.product_images pi on pi.product_id = p.id
-- order by p.sort_order, pi.sort_order;
