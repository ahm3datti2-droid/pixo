-- Remove stale 4,000 note from launch bundle; price stays 7,500.
update products
set details = details - 'note'
where slug = 'باقة-الانطلاقة'
  and details->>'note' like '%4,000%';
