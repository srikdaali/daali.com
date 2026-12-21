-- Products the site sells. The checkout looks plans up by tier and term.
-- provider_* ids are left empty until a real payment provider is connected.
begin;

insert into public.catalog (name)
select 'daali'
where not exists (select 1 from public.catalog where name = 'daali');

insert into public.plans (catalog_id, tier, term, is_trial)
select c.id, v.tier, v.term, false
from public.catalog c
cross join (values ('unlimited', 'monthly'), ('single', 'one_time')) as v(tier, term)
where c.name = 'daali'
  and not exists (select 1 from public.plans p where p.tier = v.tier and p.term = v.term);

commit;
