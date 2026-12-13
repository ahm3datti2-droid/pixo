-- Pixo: لقطات حقيقية للأعمال + حذف المشروع المتوقف + صور منتجات
-- آمن للتكرار
delete from public.portfolio where link ilike '%el-fasl%';

update public.portfolio set image_url = '/images/works/ismailia-hub.jpg' where link ilike '%ismailiahub.com%';
update public.portfolio set image_url = '/images/works/urbano.jpg' where link ilike '%urbano1.app%';
update public.portfolio set image_url = '/images/works/telkebir.jpg' where link ilike '%telkebir.com%';
update public.portfolio set image_url = '/images/works/ezz-gallery.jpg' where link ilike '%ezzgallery.com%';
update public.portfolio set image_url = '/images/works/darsak-ar.jpg' where link ilike '%drsak.online%';
update public.portfolio set image_url = '/images/works/ebnely.jpg' where link ilike '%ebnely.vercel.app%';
update public.portfolio set image_url = '/images/works/nexora-bi.jpg' where link ilike '%nexora-business-intelligence%';
update public.portfolio set image_url = '/images/works/ims.jpg' where link ilike '%integrated-management-system%';
update public.portfolio set image_url = '/images/works/al-hakamdar.jpg' where link ilike '%alhakamdar.store%';
update public.portfolio set image_url = '/images/works/mekkawy.jpg' where link ilike '%mekkawy-ismalia.store%';
update public.portfolio set image_url = '/images/works/heba-ramadan.jpg' where link ilike '%hebaramadan.com%';

-- متجر احترافي: لقطة متجر حقيقي بدل بانر المتجر الأساسي
update public.product_images pi set url = '/images/works/mekkawy.jpg'
from public.products p
where pi.product_id = p.id and p.slug = 'متجر-إلكتروني-احترافي';
insert into public.product_images (product_id, url, sort_order)
select id, '/images/works/mekkawy.jpg', 1 from public.products
where slug = 'متجر-إلكتروني-احترافي'
  and not exists (select 1 from public.product_images pi where pi.product_id = public.products.id);

-- تصميم مواقع الشركات: لقطة موقع حقيقي
insert into public.product_images (product_id, url, sort_order)
select id, '/images/works/heba-ramadan.jpg', 1 from public.products
where slug = 'تصميم-مواقع-الشركات'
  and not exists (select 1 from public.product_images pi where pi.product_id = public.products.id and pi.url = '/images/works/heba-ramadan.jpg');

select title, link, image_url from public.portfolio order by sort_order;
