-- PRIZM initial schema. All tenant tables use RLS; service-role access remains server-only.
create extension if not exists pgcrypto;

create type public.organization_role as enum ('azva_admin', 'azva_analyst', 'client_admin', 'client_contributor', 'viewer');
create type public.assessment_status as enum ('draft', 'in_review', 'approved', 'published', 'archived');
create type public.profile_visibility as enum ('none', 'minimal', 'extended');
create type public.assessment_mode as enum ('pe_diligence', 'self_assessment');

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_memberships (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.organization_role not null,
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  name text not null check (char_length(name) between 1 and 200),
  industry_code text,
  region text,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz
);
create index companies_organization_id_idx on public.companies(organization_id);

create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  name text not null check (char_length(name) between 1 and 200),
  mode public.assessment_mode not null default 'pe_diligence',
  status public.assessment_status not null default 'draft',
  assessment_date date,
  scenario jsonb not null default '{"include_error_savings":false,"include_attrition_savings":false}'::jsonb,
  input_confidence text,
  version integer not null default 1 check (version > 0),
  created_by uuid not null references auth.users(id),
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz,
  check (jsonb_typeof(scenario) = 'object')
);
create index assessments_company_id_idx on public.assessments(company_id);

create table public.department_defaults (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  department text not null,
  defaults jsonb not null default '{}'::jsonb check (jsonb_typeof(defaults) = 'object'),
  created_by uuid not null references auth.users(id),
  updated_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, department)
);

create table public.processes (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  process_code text not null,
  department text not null,
  name text not null,
  category text,
  inputs jsonb not null default '{}'::jsonb check (jsonb_typeof(inputs) = 'object'),
  evidence jsonb not null default '{}'::jsonb check (jsonb_typeof(evidence) = 'object'),
  calculated_output jsonb check (calculated_output is null or jsonb_typeof(calculated_output) = 'object'),
  engine_version text,
  created_by uuid not null references auth.users(id),
  updated_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (assessment_id, process_code)
);
create index processes_assessment_id_idx on public.processes(assessment_id);

create table public.assessment_snapshots (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete restrict,
  sequence integer not null check (sequence > 0),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object'),
  engine_version text not null,
  reason text not null,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  unique (assessment_id, sequence)
);

create table public.assessment_comparisons (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  base_snapshot_id uuid not null references public.assessment_snapshots(id) on delete restrict,
  comparison_snapshot_id uuid not null references public.assessment_snapshots(id) on delete restrict,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  check (base_snapshot_id <> comparison_snapshot_id)
);

create table public.industry_baseline_packs (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  version integer not null check (version > 0),
  name text not null,
  industry text not null check (industry in ('Manufacturing', 'BFSI', 'Retail')),
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  status text not null default 'draft' check (status in ('draft', 'approved', 'retired')),
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  unique (code, version)
);

create table public.public_profiles (
  company_id uuid primary key references public.companies(id) on delete cascade,
  visibility public.profile_visibility not null default 'none',
  slug text unique check (slug is null or slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  content jsonb not null default '{}'::jsonb check (jsonb_typeof(content) = 'object'),
  published_snapshot_id uuid references public.assessment_snapshots(id) on delete restrict,
  published_by uuid references auth.users(id),
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  check ((visibility = 'none') or (slug is not null and published_snapshot_id is not null))
);

create table public.exports (
  id uuid primary key default gen_random_uuid(),
  assessment_snapshot_id uuid not null references public.assessment_snapshots(id) on delete restrict,
  format text not null check (format in ('pdf', 'xlsx', 'csv')),
  storage_path text not null,
  sha256 text not null check (sha256 ~ '^[a-f0-9]{64}$'),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  organization_id uuid references public.organizations(id) on delete set null,
  actor_id uuid references auth.users(id) on delete set null,
  request_id text,
  table_name text not null,
  record_id text not null,
  action text not null check (action in ('INSERT', 'UPDATE', 'DELETE')),
  old_values jsonb,
  new_values jsonb,
  occurred_at timestamptz not null default now()
);
create index audit_log_org_time_idx on public.audit_log(organization_id, occurred_at desc);

create or replace function public.current_user_has_org_role(org_id uuid, allowed public.organization_role[])
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.organization_memberships m
    where m.organization_id = org_id and m.user_id = auth.uid() and m.role = any(allowed)
  );
$$;

create or replace function public.company_organization_id(company uuid)
returns uuid language sql stable security definer set search_path = '' as $$
  select organization_id from public.companies where id = company;
$$;

create or replace function public.assessment_organization_id(assessment uuid)
returns uuid language sql stable security definer set search_path = '' as $$
  select c.organization_id from public.assessments a join public.companies c on c.id = a.company_id where a.id = assessment;
$$;

revoke all on function public.current_user_has_org_role(uuid, public.organization_role[]) from public;
revoke all on function public.company_organization_id(uuid) from public;
revoke all on function public.assessment_organization_id(uuid) from public;
grant execute on function public.current_user_has_org_role(uuid, public.organization_role[]) to authenticated;
grant execute on function public.company_organization_id(uuid) to authenticated;
grant execute on function public.assessment_organization_id(uuid) to authenticated;

create or replace function public.set_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end; $$;

create trigger organizations_updated before update on public.organizations for each row execute function public.set_updated_at();
create trigger companies_updated before update on public.companies for each row execute function public.set_updated_at();
create trigger assessments_updated before update on public.assessments for each row execute function public.set_updated_at();
create trigger department_defaults_updated before update on public.department_defaults for each row execute function public.set_updated_at();
create trigger processes_updated before update on public.processes for each row execute function public.set_updated_at();
create trigger public_profiles_updated before update on public.public_profiles for each row execute function public.set_updated_at();

create or replace function public.audit_changes() returns trigger language plpgsql security definer set search_path = '' as $$
declare payload jsonb; org_id uuid;
begin
  payload := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  org_id := case
    when tg_table_name = 'organizations' then (payload->>'id')::uuid
    when payload ? 'organization_id' then (payload->>'organization_id')::uuid
    when payload ? 'company_id' then public.company_organization_id((payload->>'company_id')::uuid)
    when payload ? 'assessment_id' then public.assessment_organization_id((payload->>'assessment_id')::uuid)
    else null end;
  insert into public.audit_log(organization_id, actor_id, request_id, table_name, record_id, action, old_values, new_values)
  values (org_id, auth.uid(), current_setting('request.headers', true)::jsonb->>'x-request-id', tg_table_name,
    coalesce(payload->>'id', payload->>'company_id'), tg_op,
    case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) end);
  return case when tg_op = 'DELETE' then old else new end;
end; $$;

do $$ declare t text; begin
  foreach t in array array['organizations','organization_memberships','companies','assessments','department_defaults','processes','assessment_snapshots','assessment_comparisons','public_profiles','exports']
  loop execute format('create trigger audit_%I after insert or update or delete on public.%I for each row execute function public.audit_changes()', t, t); end loop;
end $$;

alter table public.organizations enable row level security;
alter table public.organization_memberships enable row level security;
alter table public.companies enable row level security;
alter table public.assessments enable row level security;
alter table public.department_defaults enable row level security;
alter table public.processes enable row level security;
alter table public.assessment_snapshots enable row level security;
alter table public.assessment_comparisons enable row level security;
alter table public.industry_baseline_packs enable row level security;
alter table public.public_profiles enable row level security;
alter table public.exports enable row level security;
alter table public.audit_log enable row level security;

create policy org_read on public.organizations for select to authenticated using (public.current_user_has_org_role(id, enum_range(null::public.organization_role)));
create policy membership_read on public.organization_memberships for select to authenticated using (user_id = auth.uid() or public.current_user_has_org_role(organization_id, array['azva_admin','client_admin']::public.organization_role[]));
create policy company_read on public.companies for select to authenticated using (public.current_user_has_org_role(organization_id, enum_range(null::public.organization_role)));
create policy company_write on public.companies for all to authenticated using (public.current_user_has_org_role(organization_id, array['azva_admin','azva_analyst','client_admin']::public.organization_role[])) with check (public.current_user_has_org_role(organization_id, array['azva_admin','azva_analyst','client_admin']::public.organization_role[]));
create policy assessment_read on public.assessments for select to authenticated using (public.current_user_has_org_role(public.company_organization_id(company_id), enum_range(null::public.organization_role)));
create policy assessment_write on public.assessments for all to authenticated using (public.current_user_has_org_role(public.company_organization_id(company_id), array['azva_admin','azva_analyst','client_admin','client_contributor']::public.organization_role[])) with check (public.current_user_has_org_role(public.company_organization_id(company_id), array['azva_admin','azva_analyst','client_admin','client_contributor']::public.organization_role[]));
create policy defaults_read on public.department_defaults for select to authenticated using (public.current_user_has_org_role(public.company_organization_id(company_id), enum_range(null::public.organization_role)));
create policy defaults_write on public.department_defaults for all to authenticated using (public.current_user_has_org_role(public.company_organization_id(company_id), array['azva_admin','azva_analyst','client_admin']::public.organization_role[])) with check (public.current_user_has_org_role(public.company_organization_id(company_id), array['azva_admin','azva_analyst','client_admin']::public.organization_role[]));
create policy process_read on public.processes for select to authenticated using (public.current_user_has_org_role(public.assessment_organization_id(assessment_id), enum_range(null::public.organization_role)));
create policy process_write on public.processes for all to authenticated using (public.current_user_has_org_role(public.assessment_organization_id(assessment_id), array['azva_admin','azva_analyst','client_admin','client_contributor']::public.organization_role[])) with check (public.current_user_has_org_role(public.assessment_organization_id(assessment_id), array['azva_admin','azva_analyst','client_admin','client_contributor']::public.organization_role[]));
create policy snapshot_read on public.assessment_snapshots for select to authenticated using (public.current_user_has_org_role(public.assessment_organization_id(assessment_id), enum_range(null::public.organization_role)));
create policy snapshot_insert on public.assessment_snapshots for insert to authenticated with check (public.current_user_has_org_role(public.assessment_organization_id(assessment_id), array['azva_admin','azva_analyst','client_admin']::public.organization_role[]));
create policy comparison_read on public.assessment_comparisons for select to authenticated using (public.current_user_has_org_role(public.company_organization_id(company_id), enum_range(null::public.organization_role)));
create policy comparison_insert on public.assessment_comparisons for insert to authenticated with check (public.current_user_has_org_role(public.company_organization_id(company_id), array['azva_admin','azva_analyst','client_admin']::public.organization_role[]));
create policy baseline_read on public.industry_baseline_packs for select to authenticated using (status = 'approved' or exists (select 1 from public.organization_memberships m where m.user_id = auth.uid() and m.role = 'azva_admin'));
create policy profile_tenant on public.public_profiles for all to authenticated using (public.current_user_has_org_role(public.company_organization_id(company_id), array['azva_admin','azva_analyst','client_admin']::public.organization_role[])) with check (public.current_user_has_org_role(public.company_organization_id(company_id), array['azva_admin','azva_analyst','client_admin']::public.organization_role[]));
create policy export_read on public.exports for select to authenticated using (public.current_user_has_org_role(public.assessment_organization_id((select assessment_id from public.assessment_snapshots where id = assessment_snapshot_id)), enum_range(null::public.organization_role)));
create policy export_insert on public.exports for insert to authenticated with check (public.current_user_has_org_role(public.assessment_organization_id((select assessment_id from public.assessment_snapshots where id = assessment_snapshot_id)), array['azva_admin','azva_analyst','client_admin']::public.organization_role[]));
create policy audit_read on public.audit_log for select to authenticated using (public.current_user_has_org_role(organization_id, array['azva_admin','client_admin']::public.organization_role[]));

-- No client UPDATE/DELETE policy for snapshots, exports, or audit_log: these records are append-only.
