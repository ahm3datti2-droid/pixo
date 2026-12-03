-- Add AL-HAKAMDAR STORE to the Pixo portfolio (works page).
-- Run once in the Supabase SQL editor. Safe to re-run: guarded by link.
insert into portfolio (title, image_url, link, category, sort_order)
select 'AL-HAKAMDAR STORE', '/images/works/al-hakamdar.svg', 'https://www.alhakamdar.store', 'متجر موبايلات — جديد ومستعمل وإكسسوارات وصيانة', 10
where not exists (select 1 from portfolio where link = 'https://www.alhakamdar.store');
