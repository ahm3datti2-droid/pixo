-- إعادة صور المنتجات للبنرات الأصلية (أحمد طلب رجوع الصور 2026-12-13)
with m(slug,url) as (values
('pixo-ai-workforce','/images/products/ai-workforce.jpg?v=2'),
('باقة-الانطلاقة','/images/products/launch-bundle.jpg?v=2'),
('باقة-النمو','/images/products/growth-bundle.jpg?v=2'),
('باقة-التوسع','/images/products/expansion-bundle.jpg?v=2'),
('باقة-البداية-الكاملة-متجر-تسويق','/images/products/bundle-starter.jpg?v=2'),
('عرض-البلاك-فرايدي','/images/products/black-friday.jpg?v=2'),
('متجر-إلكتروني-بطلب-على-واتساب','/images/products/store-whatsapp.jpg?v=2'),
('منيو-ديجيتال-qr-للمطاعم-والكافيهات','/images/products/menu-qr.jpg?v=2'),
('بيزنسك-أونلاين-في-48-ساعة','/images/products/express-bundle-48h.jpg?v=2'),
('نظام-حجز-للعيادات-والصالونات','/images/products/booking-system.jpg?v=2'),
('لوجو-وهوية-بصرية','/images/products/logo-identity.jpg?v=2'),
('تصميمات-سوشيال-ميديا','/images/products/social-designs.jpg?v=2'),
('مونتاج-ريلز','/images/products/reels-editing.jpg?v=2'),
('فيديو-موشن-جرافيك-لافتتاح-محل','/images/products/motion-video.jpg?v=2'),
('صور-منتجات-احترافية-بالذكاء-الاصطناعي','/images/products/ai-product-photos.jpg?v=2'),
('باقة-تسويق-basic','/images/products/marketing-basic.jpg?v=2'),
('باقة-تسويق-professional','/images/products/marketing-pro.jpg?v=2'),
('باقة-تسويق-premium','/images/products/marketing-premium.jpg?v=2'),
('30-قالب-بوست-جاهز-للمطاعم','/images/products/templates-restaurants.jpg?v=2'),
('اشتراك-chatgpt-plus-شهري','/images/products/chatgpt-plus.jpg?v=2'),
('اشتراك-claude-plus-شهري','/images/products/claude-plus.jpg?v=2'))
update public.product_images pi set url = m.url
from m join public.products p on p.slug = m.slug
where pi.id = (select pi2.id from public.product_images pi2 where pi2.product_id = p.id order by pi2.sort_order, pi2.id limit 1);
