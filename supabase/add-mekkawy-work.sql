-- Add Mekkawy furniture store to the Pixo portfolio (works page).
-- Run once in the Supabase SQL editor. Safe to re-run: guarded by link.
insert into portfolio (title, image_url, link, category, sort_order)
select 'مكاوي للمفروشات', '/images/works/mekkawy.svg', 'https://www.mekkawy-ismalia.store', 'متجر مفروشات — بطاطين وملايات ومفارش عرايس', 11
where not exists (select 1 from portfolio where link = 'https://www.mekkawy-ismalia.store');
