-- Add Heba Ramadan bridal atelier to the Pixo portfolio (works page).
-- Run once in the Supabase SQL editor. Safe to re-run: guarded by link.
insert into portfolio (title, image_url, link, category, sort_order)
select 'هبة رمضان', '/images/works/heba-ramadan.svg', 'https://www.hebaramadan.com', 'أتيليه فساتين زفاف وميكب — حجز موعد أونلاين', 12
where not exists (select 1 from portfolio where link = 'https://www.hebaramadan.com');
