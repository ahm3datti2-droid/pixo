-- طلبات لم تكتمل — 2026-12-06
-- بيتسجل فيها رقم موبايل العميل والمنتج اللي كان بيطلبه لما يسيب صفحة
-- الدفع من غير ما يكمل الطلب، عشان الأدمن يقدر يتابعه على واتساب.
-- الجدول مقفول تماماً: RLS مفعّل ومن غير أي سياسات عامة — الوصول ليه
-- بس من روابط Next.js (/api/*) بمفتاح Service Role، زي باقي الجداول
-- الحساسة (orders, messages). مفيش قراءة أو كتابة من المتصفح.
--
-- نفّذ هذا الملف في Supabase SQL Editor لمشروع pixo، ثم تحقق:
--   select * from abandoned_checkouts limit 1;
-- النتيجة المتوقعة: 0 صفوف ومن غير خطأ.

create table if not exists abandoned_checkouts (
  id uuid primary key default gen_random_uuid(),
  phone text not null,
  product_slug text not null,
  created_at timestamptz not null default now(),
  contacted boolean not null default false
);

alter table abandoned_checkouts enable row level security;

-- مفيش سياسات عامة عمداً: anon وauthenticated ميلهمش أي وصول للجدول.
-- Service Role بيتجاوز RLS أصلاً، فالروابط بتشتغل من غير سياسات.
