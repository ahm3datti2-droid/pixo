-- CRM stages v2: مراحل العملاء المحتملين الجديدة
-- new / contacted / interested / quote_sent / awaiting_payment /
-- won / in_progress / delivered / not_agreed
-- ترحيل الحالات القديمة: negotiating -> interested ، not_interested -> not_agreed
-- آمن للتشغيل أكتر من مرة (idempotent): بيتحقق من وجود الجدول والقيد قبل أي تغيير.

do $$
declare
  constraint_name text;
begin
  -- لو جدول leads مش موجود أصلاً (add-leads-crm.sql لسه ما اتنفذش) منعملش حاجة
  if to_regclass('public.leads') is null then
    raise notice 'leads table does not exist yet, skipping crm-stages-v2';
    return;
  end if;

  -- إسقاط قيد التحقق القديم على status أياً كان اسمه
  -- (القيد inline في add-leads-crm.sql فاسمه الافتراضي leads_status_check،
  --  بس بندور على أي check constraint بيشير لعمود status عشان نكون في الأمان)
  for constraint_name in
    select con.conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace nsp on nsp.oid = rel.relnamespace
    where nsp.nspname = 'public'
      and rel.relname = 'leads'
      and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ilike '%status%'
  loop
    execute format('alter table public.leads drop constraint if exists %I', constraint_name);
  end loop;

  -- ترحيل القيم القديمة للحالات الجديدة المقابلة
  update public.leads set status = 'interested' where status = 'negotiating';
  update public.leads set status = 'not_agreed' where status = 'not_interested';

  -- أي قيمة غريبة تانية ترجع لعميل جديد بدل ما القيد الجديد يفشل
  update public.leads
  set status = 'new'
  where status not in (
    'new', 'contacted', 'interested', 'quote_sent', 'awaiting_payment',
    'won', 'in_progress', 'delivered', 'not_agreed'
  );

  -- القيد الجديد بالمراحل التسعة
  alter table public.leads
    add constraint leads_status_check
    check (status in (
      'new', 'contacted', 'interested', 'quote_sent', 'awaiting_payment',
      'won', 'in_progress', 'delivered', 'not_agreed'
    ));
end $$;
