-- Pilotor — schéma Supabase (PostgreSQL) v0.1
-- À exécuter dans Supabase : SQL Editor > New query > coller tout > Run.
-- Multi-tenant : chaque entreprise (tenant) ne voit que ses données (RLS).

create extension if not exists pgcrypto;

-- Entreprises clientes du SaaS (un cabinet, une boutique, un restaurant…)
create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  business_type text not null check (business_type in ('cabinet','commerce','restaurant','formateur','autre')),
  owner_id uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- Membres d'une entreprise et leur rôle
create table if not exists public.tenant_members (
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'membre' check (role in ('proprietaire','admin','membre','lecture')),
  primary key (tenant_id, user_id)
);

create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  company text,
  phone text not null,
  email text,
  source text,
  stage text not null default 'Nouveau',
  segment text,
  need text,
  opt_in boolean not null default false,
  opt_in_at timestamptz,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  contact_id uuid not null references public.contacts(id) on delete cascade,
  direction text not null check (direction in ('in','out')),
  body text not null,
  simulated boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  contact_id uuid not null references public.contacts(id) on delete cascade,
  status text not null default 'a_valider' check (status in ('a_valider','valide','envoye','accepte','refuse')),
  billing_model text check (billing_model in ('contrat_mensuel','ponctuel')),
  lines jsonb not null default '[]',
  note text,
  validated_by uuid references auth.users(id),
  validated_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  contact_id uuid not null references public.contacts(id) on delete cascade,
  starts_at timestamptz,
  mode text,
  status text not null default 'confirme',
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  contact_id uuid not null references public.contacts(id) on delete cascade,
  label text not null,
  status text not null default 'manquante' check (status in ('manquante','recue','validee','illisible')),
  channel text check (channel in ('whatsapp','email','physique','portail')),
  storage_path text,
  due_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.deadlines (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete cascade,
  title text not null,
  due_at timestamptz,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  contact_id uuid not null references public.contacts(id) on delete cascade,
  label text not null,
  amount_fcfa integer not null check (amount_fcfa >= 0),
  status text not null default 'a_payer' check (status in ('a_payer','paye','annule')),
  method text check (method in ('mtn_momo','orange_money','especes','virement')),
  work_status text check (work_status in ('bloque','en_cours','termine')),
  due_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid references public.tenants(id) on delete cascade,
  actor_id uuid references auth.users(id),
  action text not null,
  details jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_contacts_tenant on public.contacts(tenant_id);
create index if not exists idx_messages_contact on public.messages(contact_id);
create index if not exists idx_quotes_tenant on public.quotes(tenant_id);
create index if not exists idx_invoices_tenant on public.invoices(tenant_id);
create index if not exists idx_deadlines_tenant on public.deadlines(tenant_id);

-- Row Level Security : un utilisateur ne voit que les entreprises dont il est membre.
alter table public.tenants enable row level security;
alter table public.tenant_members enable row level security;
alter table public.contacts enable row level security;
alter table public.messages enable row level security;
alter table public.quotes enable row level security;
alter table public.appointments enable row level security;
alter table public.documents enable row level security;
alter table public.deadlines enable row level security;
alter table public.invoices enable row level security;
alter table public.audit_log enable row level security;

create or replace function public.is_tenant_member(t uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.tenant_members m where m.tenant_id = t and m.user_id = auth.uid())
     or exists (select 1 from public.tenants x where x.id = t and x.owner_id = auth.uid());
$$;

drop policy if exists tenants_member on public.tenants;
create policy tenants_member on public.tenants
  for all using (owner_id = auth.uid() or public.is_tenant_member(id))
  with check (owner_id = auth.uid());

drop policy if exists members_self on public.tenant_members;
create policy members_self on public.tenant_members
  for select using (user_id = auth.uid() or public.is_tenant_member(tenant_id));

-- Politique commune pour les tables métier (toutes ont tenant_id)
do $$
declare t text;
begin
  foreach t in array array['contacts','messages','quotes','appointments','documents','deadlines','invoices','audit_log']
  loop
    execute format('drop policy if exists %I_member on public.%I', t, t);
    execute format(
      'create policy %I_member on public.%I for all using (public.is_tenant_member(tenant_id)) with check (public.is_tenant_member(tenant_id))',
      t, t);
  end loop;
end $$;
