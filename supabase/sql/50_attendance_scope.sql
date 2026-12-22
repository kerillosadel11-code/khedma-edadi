-- ============================================================
-- 50: صلاحية تسجيل الحضور للخدام (من «الإعدادات» في التطبيق)
--   class   = الخادم يسجّل في فصله بس
--   section = في أي فصل في قسمه (بنين أو بنات)  ← الافتراضي، وده الوضع الحالي
--   all     = في أي فصل في الخدمة (لما يكون فيه عجز في الخدام)
--
-- كل دوال الحضور (kh_mark, kh_mark_excuse, kh_mark_rest, kh_checkin,
-- kh_mass_mark, kh_mass_mark_rest ...) بتسأل بوابتين بس:
-- kh_att_can_servee و kh_att_can_class. الملف ده بيغيّر البوابتين دول بس.
-- الأدمن والأمين مش بيتأثروا (الأمين على قسمه زي ما هو).
-- الحضور بيتسجّل على المخدوم نفسه، فبيتحسب على فصل المخدوم مش فصل الخادم.
--
-- شغّله مرة واحدة في SQL Editor. التعريفات القديمة بتتحفظ في جدول sql_backups
-- (طريقة الرجوع في آخر الملف).
-- ============================================================
begin;

-- ---------- 0) نسخة من التعريفات الحالية قبل أي تغيير ----------
create table if not exists public.sql_backups (
  id bigserial primary key,
  obj text not null,
  def text not null,
  saved_at timestamptz not null default now()
);
alter table public.sql_backups enable row level security;  -- مفيش سياسات = محدش يقراه من التطبيق
insert into public.sql_backups (obj, def)
select '50:' || p.proname, pg_get_functiondef(p.oid)
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in ('kh_att_can_servee', 'kh_att_can_class');

-- ---------- 1) جدول الإعدادات ----------
create table if not exists public.app_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
alter table public.app_settings enable row level security;
drop policy if exists "app_settings read" on public.app_settings;
create policy "app_settings read" on public.app_settings
  for select to authenticated using (true);
drop policy if exists "app_settings admin write" on public.app_settings;
create policy "app_settings admin write" on public.app_settings
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

alter table public.app_settings drop constraint if exists app_settings_att_scope_chk;
alter table public.app_settings add constraint app_settings_att_scope_chk
  check (key <> 'att_scope' or value in ('class', 'section', 'all'));

insert into public.app_settings (key, value) values ('att_scope', 'section')
on conflict (key) do nothing;

create or replace function public.kh_touch_setting() returns trigger
language plpgsql as $$
begin new.updated_at := now(); new.updated_by := auth.uid(); return new; end $$;
drop trigger if exists app_settings_touch on public.app_settings;
create trigger app_settings_touch before insert or update on public.app_settings
  for each row execute function public.kh_touch_setting();

-- ---------- 2) القاعدة الجديدة ----------
create or replace function public.kh_att_scope() returns text
language sql stable security definer set search_path to 'public' as $$
  select coalesce((select value from public.app_settings where key = 'att_scope'), 'section');
$$;

-- فصل: الأدمن والأمين وفصول الخادم نفسه زي الأول (kh_can_class_orig)،
-- والخادم يزيد عليهم حسب الإعداد.
create or replace function public.kh_att_class_ok(p_class uuid) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select p_class is not null and (
    public.kh_can_class_orig(p_class)
    or (select public.is_admin())
    or ((select public.kh_role()) = 'secretary' and exists (
          select 1 from public.classes c where c.id = p_class and c.section = (select public.kh_section())))
    or (
      (select public.kh_role()) = 'servant'
      and exists (select 1 from public.profiles me where me.id = auth.uid() and me.active)
      and case public.kh_att_scope()
            when 'all' then exists (select 1 from public.classes c where c.id = p_class)
            when 'section' then exists (
              select 1 from public.classes c
              where c.id = p_class and c.section in (select public.kh_my_sections()))
            else false
          end
    )
  );
$$;

create or replace function public.kh_att_servee_ok(p_servee uuid) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select public.kh_can_servee_orig(p_servee)
      or public.kh_att_class_ok((select s.class_id from public.servees s where s.id = p_servee));
$$;

revoke all on function public.kh_att_scope()           from public, anon;
revoke all on function public.kh_att_class_ok(uuid)    from public, anon;
revoke all on function public.kh_att_servee_ok(uuid)   from public, anon;
grant execute on function public.kh_att_scope()         to authenticated;
grant execute on function public.kh_att_class_ok(uuid)  to authenticated;
grant execute on function public.kh_att_servee_ok(uuid) to authenticated;

-- ---------- 3) البوابتين القدام يبقوا على القاعدة الجديدة ----------
-- بنحافظ على اسم البارامتر الموجود (Postgres ما بيسمحش بتغييره في create or replace).
do $do$
declare a text;
begin
  select split_part(pg_get_function_identity_arguments(p.oid), ' ', 1) into a
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'kh_att_can_class';
  if a is null then raise exception 'مش لاقي kh_att_can_class'; end if;
  execute format($f$create or replace function public.kh_att_can_class(%1$I uuid) returns boolean
    language sql stable security definer set search_path to 'public'
    as $b$ select public.kh_att_class_ok(%1$I) $b$$f$, a);

  select split_part(pg_get_function_identity_arguments(p.oid), ' ', 1) into a
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'kh_att_can_servee';
  if a is null then raise exception 'مش لاقي kh_att_can_servee'; end if;
  execute format($f$create or replace function public.kh_att_can_servee(%1$I uuid) returns boolean
    language sql stable security definer set search_path to 'public'
    as $b$ select public.kh_att_servee_ok(%1$I) $b$$f$, a);
end $do$;

commit;

-- ---------- فحص سريع (لازم يطلع section · ok · ok) ----------
select public.kh_att_scope() as scope,
       case when pg_get_functiondef('public.kh_att_can_class'::regproc) like '%kh_att_class_ok%' then 'ok' else 'لم يتغير' end as class_gate,
       case when pg_get_functiondef('public.kh_att_can_servee'::regproc) like '%kh_att_servee_ok%' then 'ok' else 'لم يتغير' end as servee_gate;

-- ---------- الرجوع (لو احتجت) ----------
-- أول نسختين اتحفظوا هما التعريفات الأصلية. شغّل ناتج الاستعلام ده (كل صف لوحده):
--   select def from public.sql_backups where obj like '50:%' order by id limit 2;
