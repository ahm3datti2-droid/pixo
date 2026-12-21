-- New Pixo section: restaurant menus (300 EGP) + first work (Spicy menu).
insert into categories (name, slug, sort_order, image_url)
select 'منيو المطاعم', 'منيو-المطاعم', 7, '/images/categories/restaurant-menus.jpg'
where not exists (select 1 from categories where slug = 'منيو-المطاعم');

insert into products (name, slug, category_id, delivery_type, short_description, description, features, price, delivery_time, is_active, is_featured, is_new, badge, sort_order)
select 'تصميم منيو مطعم', 'تصميم-منيو-مطعم', c.id, 'service',
'منيو مطعم مصمم باحتراف بألوان وهوية مطعمك، جاهز للطباعة والنشر على صفحتك.',
'بنصمملك منيو مطعم كامل بشكل يشد العين ويبيع: الأصناف والأقسام والأسعار مرتبة وواضحة، وصور الأكل في مكانها، وأرقام التوصيل والعنوان ظاهرين.

ابعتلنا الأصناف والأسعار ولوجو المطعم، وهنسلّمك المنيو جاهز للطباعة والنشر على فيسبوك وإنستجرام وواتساب.',
'["تصميم بألوان وهوية مطعمك","الأصناف والأقسام والأسعار مرتبة وواضحة","أرقام التوصيل والعنوان ظاهرين","جاهز للطباعة والنشر على السوشيال","تعديل الأسعار والأصناف عند الطلب"]'::jsonb,
300, 'حسب الاتفاق بعد استلام الأصناف والأسعار', true, true, true, 'جديد', 1
from categories c where c.slug = 'منيو-المطاعم'
and not exists (select 1 from products where slug = 'تصميم-منيو-مطعم');

insert into product_images (product_id, url, sort_order)
select p.id, '/images/products/restaurant-menu.jpg', 1 from products p
where p.slug = 'تصميم-منيو-مطعم'
and not exists (select 1 from product_images where product_id = p.id);

insert into portfolio (title, image_url, link, category, sort_order)
select 'منيو مطعم سبايسي', '/images/works/spicy-menu.jpg', 'https://www.pixoeg.store/products/تصميم-منيو-مطعم', 'منيو المطاعم — مطعم سبايسي، بلبيس', 0
where not exists (select 1 from portfolio where title = 'منيو مطعم سبايسي');
