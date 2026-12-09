-- Finlio Payments & Invoicing – core schema, row level security.
-- Money is stored in paise (bigint). Every business-owned row carries business_id.

create extension if not exists pgcrypto with schema extensions;

-- Enums ---------------------------------------------------------------------
create type public.member_role as enum ('owner', 'admin', 'member');
create type public.doc_kind as enum ('invoice', 'quote');
create type public.doc_status as enum ('draft', 'sent', 'partially_paid', 'paid', 'void', 'accepted', 'declined', 'converted');
create type public.payment_method as enum ('upi', 'card', 'netbanking', 'wallet', 'bank_transfer', 'cash', 'cheque', 'other');
create type public.payment_status as enum ('succeeded', 'failed', 'refunded');
create type public.payment_source as enum ('manual', 'simulated', 'gateway');
create type public.recur_frequency as enum ('weekly', 'monthly', 'quarterly', 'yearly');
create type public.customer_type as enum ('company', 'individual');
create type public.email_kind as enum ('invoice_sent', 'quote_sent', 'reminder', 'receipt', 'payment_link');
create type public.email_status as enum ('queued', 'simulated', 'sent', 'failed');

-- Platform config (single row, readable only by security definer functions) --
create table public.platform_config (
  id boolean primary key default true check (id),
  payments_mode text not null default 'simulated' check (payments_mode in ('simulated', 'gateway')),
  site_url text not null default 'http://localhost:3000'
);
insert into public.platform_config default values;
alter table public.platform_config enable row level security;

-- Businesses & membership ---------------------------------------------------
create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  legal_name text,
  gstin text,
  pan text,
  email text,
  phone text,
  address_line1 text,
  address_line2 text,
  city text,
  state_code text,
  postal_code text,
  country text not null default 'IN',
  upi_id text,
  bank_account_name text,
  bank_account_number text,
  bank_ifsc text,
  bank_name text,
  logo_url text,
  brand_color text not null default '#000000',
  invoice_prefix text not null default 'INV-',
  next_invoice_number integer not null default 1 check (next_invoice_number > 0),
  quote_prefix text not null default 'QUO-',
  next_quote_number integer not null default 1 check (next_quote_number > 0),
  default_due_days integer not null default 15 check (default_due_days between 0 and 365),
  default_notes text,
  default_terms text,
  created_at timestamptz not null default now()
);

create table public.business_members (
  business_id uuid not null references public.businesses (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.member_role not null default 'owner',
  created_at timestamptz not null default now(),
  primary key (business_id, user_id)
);
create index business_members_user_idx on public.business_members (user_id);

-- Membership check used by every policy. Security definer so policies on
-- business_members itself don't recurse.
create function public.is_member(b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.business_members m
    where m.business_id = b and m.user_id = (select auth.uid())
  );
$$;
revoke execute on function public.is_member(uuid) from public, anon;
grant execute on function public.is_member(uuid) to authenticated;

-- Customers & products --------------------------------------------------------
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  type public.customer_type not null default 'company',
  name text not null check (char_length(name) between 1 and 160),
  contact_name text,
  email text,
  phone text,
  gstin text,
  address_line1 text,
  address_line2 text,
  city text,
  state_code text,
  postal_code text,
  country text not null default 'IN',
  notes text,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index customers_business_idx on public.customers (business_id, archived, name);

create table public.items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  description text,
  hsn_sac text,
  unit text not null default 'nos',
  unit_price bigint not null default 0 check (unit_price >= 0),
  tax_rate numeric(5, 2) not null default 18 check (tax_rate between 0 and 100),
  archived boolean not null default false,
  created_at timestamptz not null default now()
);
create index items_business_idx on public.items (business_id, archived, name);

-- Recurring schedules (before invoices, which reference them) -----------------
create table public.recurring_schedules (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  customer_id uuid not null references public.customers (id) on delete cascade,
  name text not null default 'Recurring invoice',
  frequency public.recur_frequency not null default 'monthly',
  start_date date not null default current_date,
  next_run_date date not null default current_date,
  end_date date,
  due_days integer not null default 15 check (due_days between 0 and 365),
  place_of_supply text,
  -- Lines and totals are computed by the app when the schedule is saved.
  line_items jsonb not null default '[]'::jsonb,
  subtotal bigint not null default 0,
  discount_total bigint not null default 0,
  cgst bigint not null default 0,
  sgst bigint not null default 0,
  igst bigint not null default 0,
  total bigint not null default 0,
  notes text,
  terms text,
  auto_send boolean not null default false,
  active boolean not null default true,
  last_run_at timestamptz,
  created_at timestamptz not null default now()
);
create index recurring_business_idx on public.recurring_schedules (business_id, active, next_run_date);

-- Invoices & quotes -------------------------------------------------------------
create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  kind public.doc_kind not null default 'invoice',
  customer_id uuid not null references public.customers (id) on delete restrict,
  number text,
  status public.doc_status not null default 'draft',
  issue_date date not null default current_date,
  due_date date,
  service_from date,
  service_to date,
  place_of_supply text,
  currency text not null default 'INR',
  subtotal bigint not null default 0,
  discount_total bigint not null default 0,
  cgst bigint not null default 0,
  sgst bigint not null default 0,
  igst bigint not null default 0,
  total bigint not null default 0 check (total >= 0),
  amount_paid bigint not null default 0 check (amount_paid >= 0),
  notes text,
  terms text,
  public_token text not null unique default encode(extensions.gen_random_bytes(16), 'hex'),
  sent_at timestamptz,
  paid_at timestamptz,
  voided_at timestamptz,
  first_viewed_at timestamptz,
  converted_invoice_id uuid references public.invoices (id) on delete set null,
  recurring_schedule_id uuid references public.recurring_schedules (id) on delete set null,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, kind, number)
);
create index invoices_business_idx on public.invoices (business_id, kind, status, due_date);
create index invoices_customer_idx on public.invoices (customer_id);

create table public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices (id) on delete cascade,
  business_id uuid not null references public.businesses (id) on delete cascade,
  position integer not null default 0,
  item_id uuid references public.items (id) on delete set null,
  description text not null,
  details text,
  hsn_sac text,
  quantity numeric(12, 3) not null default 1 check (quantity > 0),
  unit text not null default 'nos',
  unit_price bigint not null default 0 check (unit_price >= 0),
  discount_pct numeric(5, 2) not null default 0 check (discount_pct between 0 and 100),
  tax_rate numeric(5, 2) not null default 0 check (tax_rate between 0 and 100),
  amount bigint not null default 0
);
create index invoice_items_invoice_idx on public.invoice_items (invoice_id, position);

-- Payment links & payments --------------------------------------------------------
create table public.payment_links (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  customer_id uuid references public.customers (id) on delete set null,
  title text not null check (char_length(title) between 1 and 160),
  description text,
  amount bigint check (amount is null or amount > 0),
  currency text not null default 'INR',
  public_token text not null unique default encode(extensions.gen_random_bytes(16), 'hex'),
  active boolean not null default true,
  expires_at timestamptz,
  max_uses integer check (max_uses is null or max_uses > 0),
  uses integer not null default 0,
  created_at timestamptz not null default now()
);
create index payment_links_business_idx on public.payment_links (business_id, active);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  invoice_id uuid references public.invoices (id) on delete set null,
  payment_link_id uuid references public.payment_links (id) on delete set null,
  customer_id uuid references public.customers (id) on delete set null,
  amount bigint not null check (amount > 0),
  method public.payment_method not null default 'upi',
  status public.payment_status not null default 'succeeded',
  source public.payment_source not null default 'manual',
  gateway_ref text,
  payer_name text,
  payer_email text,
  note text,
  paid_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index payments_business_idx on public.payments (business_id, paid_at desc);
create index payments_invoice_idx on public.payments (invoice_id);

-- Reminders, outbox, activity --------------------------------------------------------
create table public.reminder_settings (
  business_id uuid primary key references public.businesses (id) on delete cascade,
  enabled boolean not null default true,
  days_before_due integer[] not null default '{3}',
  on_due boolean not null default true,
  days_after_due integer[] not null default '{3,7,14}',
  updated_at timestamptz not null default now()
);

create table public.email_outbox (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  invoice_id uuid references public.invoices (id) on delete set null,
  kind public.email_kind not null,
  to_email text not null,
  subject text not null,
  body text not null,
  status public.email_status not null default 'simulated',
  dedupe_key text unique,
  created_at timestamptz not null default now()
);
create index email_outbox_business_idx on public.email_outbox (business_id, created_at desc);

create table public.activity (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  invoice_id uuid references public.invoices (id) on delete cascade,
  payment_link_id uuid references public.payment_links (id) on delete cascade,
  type text not null,
  message text not null,
  created_at timestamptz not null default now()
);
create index activity_invoice_idx on public.activity (invoice_id, created_at desc);
create index activity_business_idx on public.activity (business_id, created_at desc);

-- Row level security ------------------------------------------------------------------
alter table public.businesses enable row level security;
alter table public.business_members enable row level security;
alter table public.customers enable row level security;
alter table public.items enable row level security;
alter table public.recurring_schedules enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.payment_links enable row level security;
alter table public.payments enable row level security;
alter table public.reminder_settings enable row level security;
alter table public.email_outbox enable row level security;
alter table public.activity enable row level security;

create policy "members read business" on public.businesses
  for select to authenticated using (public.is_member(id));
create policy "members update business" on public.businesses
  for update to authenticated using (public.is_member(id)) with check (public.is_member(id));

create policy "read own memberships" on public.business_members
  for select to authenticated using (user_id = (select auth.uid()) or public.is_member(business_id));

-- Same rule for every business-owned table: full access for members only.
do $$
declare t text;
begin
  foreach t in array array[
    'customers', 'items', 'recurring_schedules', 'invoices', 'invoice_items',
    'payment_links', 'payments', 'reminder_settings', 'email_outbox', 'activity'
  ] loop
    execute format(
      'create policy "members manage" on public.%I for all to authenticated
         using (public.is_member(business_id)) with check (public.is_member(business_id))', t);
  end loop;
end $$;

-- Overdue is derived, never stored. security_invoker keeps RLS in force.
create view public.invoice_overview with (security_invoker = true) as
select
  i.*,
  c.name as customer_name,
  c.email as customer_email,
  (i.total - i.amount_paid) as amount_due,
  (i.kind = 'invoice' and i.status in ('sent', 'partially_paid') and i.due_date < current_date) as is_overdue
from public.invoices i
join public.customers c on c.id = i.customer_id;

-- Tenant integrity -----------------------------------------------------------------------
-- RLS checks each row's business_id, but a row must also point only at parents of the SAME
-- business (otherwise a member of A could attach a line item or payment to B's invoice).
alter table public.customers add constraint customers_id_business_key unique (id, business_id);
alter table public.items add constraint items_id_business_key unique (id, business_id);
alter table public.invoices add constraint invoices_id_business_key unique (id, business_id);
alter table public.payment_links add constraint payment_links_id_business_key unique (id, business_id);
alter table public.recurring_schedules add constraint recurring_id_business_key unique (id, business_id);

alter table public.invoices
  add constraint invoices_customer_tenant foreign key (customer_id, business_id)
    references public.customers (id, business_id),
  add constraint invoices_converted_tenant foreign key (converted_invoice_id, business_id)
    references public.invoices (id, business_id) on delete set null (converted_invoice_id),
  add constraint invoices_recurring_tenant foreign key (recurring_schedule_id, business_id)
    references public.recurring_schedules (id, business_id) on delete set null (recurring_schedule_id);
alter table public.invoice_items
  add constraint invoice_items_invoice_tenant foreign key (invoice_id, business_id)
    references public.invoices (id, business_id) on delete cascade,
  add constraint invoice_items_item_tenant foreign key (item_id, business_id)
    references public.items (id, business_id) on delete set null (item_id);
alter table public.recurring_schedules
  add constraint recurring_customer_tenant foreign key (customer_id, business_id)
    references public.customers (id, business_id) on delete cascade;
alter table public.payment_links
  add constraint payment_links_customer_tenant foreign key (customer_id, business_id)
    references public.customers (id, business_id) on delete set null (customer_id);
alter table public.payments
  add constraint payments_invoice_tenant foreign key (invoice_id, business_id)
    references public.invoices (id, business_id) on delete set null (invoice_id),
  add constraint payments_link_tenant foreign key (payment_link_id, business_id)
    references public.payment_links (id, business_id) on delete set null (payment_link_id),
  add constraint payments_customer_tenant foreign key (customer_id, business_id)
    references public.customers (id, business_id) on delete set null (customer_id);
alter table public.email_outbox
  add constraint email_outbox_invoice_tenant foreign key (invoice_id, business_id)
    references public.invoices (id, business_id) on delete set null (invoice_id);
alter table public.activity
  add constraint activity_invoice_tenant foreign key (invoice_id, business_id)
    references public.invoices (id, business_id) on delete cascade,
  add constraint activity_link_tenant foreign key (payment_link_id, business_id)
    references public.payment_links (id, business_id) on delete cascade;
