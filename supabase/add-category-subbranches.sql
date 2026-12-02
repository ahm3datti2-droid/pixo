-- ============================================================
-- Pixo — فروع داخل التصنيفات (sub-categories)
-- نفّذ الملف ده في Supabase: SQL Editor → New query → الصق الكود → Run
-- ============================================================

-- عمود الأب (null = تصنيف رئيسي) + صورة غلاف التصنيف
alter table categories add column if not exists parent_id uuid references categories(id) on delete cascade;
alter table categories add column if not exists image_url text;

-- غلاف التصنيف الرئيسي «زوّد تفاعل صفحتك»
update categories
set image_url = '/images/categories/page-engagement.jpg'
where slug = 'زوّد-تفاعل-صفحتك';

-- الفروع الأربعة داخل «زوّد تفاعل صفحتك»
insert into categories (name, slug, sort_order, parent_id, image_url) values
  ('تزويد متابعين', 'تزويد-متابعين', 1, (select id from categories where slug = 'زوّد-تفاعل-صفحتك'), '/images/categories/engagement-followers.jpg'),
  ('تزويد لايكات', 'تزويد-لايكات', 2, (select id from categories where slug = 'زوّد-تفاعل-صفحتك'), '/images/categories/engagement-likes.jpg'),
  ('تزويد مشاهدات', 'تزويد-مشاهدات', 3, (select id from categories where slug = 'زوّد-تفاعل-صفحتك'), '/images/categories/engagement-views.jpg'),
  ('دعم صفحات', 'دعم-صفحات', 4, (select id from categories where slug = 'زوّد-تفاعل-صفحتك'), '/images/categories/engagement-support.jpg')
on conflict (slug) do nothing;
