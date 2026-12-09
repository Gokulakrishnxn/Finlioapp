-- Finlio – business logic functions, triggers and public (anon) entry points.

-- updated_at ------------------------------------------------------------------
create function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger customers_touch before update on public.customers
  for each row execute function public.touch_updated_at();
create trigger invoices_touch before update on public.invoices
  for each row execute function public.touch_updated_at();

-- Onboarding: one business per new user ------------------------------------------
create function public.create_business_for_user(p_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business uuid;
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;

  select business_id into v_business
  from public.business_members where user_id = v_uid
  order by created_at limit 1;
  if v_business is not null then
    return v_business;
  end if;

  insert into public.businesses (name, email)
  values (coalesce(nullif(trim(p_name), ''), 'My business'),
          (select email from auth.users where id = v_uid))
  returning id into v_business;

  insert into public.business_members (business_id, user_id, role)
  values (v_business, v_uid, 'owner');

  insert into public.reminder_settings (business_id) values (v_business);
  return v_business;
end $$;

-- Document numbers ------------------------------------------------------------------
create function public.next_doc_number(p_business uuid, p_kind public.doc_kind)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare v_number text;
begin
  if p_kind = 'invoice' then
    update public.businesses
      set next_invoice_number = next_invoice_number + 1
      where id = p_business
      returning invoice_prefix || lpad((next_invoice_number - 1)::text, 4, '0') into v_number;
  else
    update public.businesses
      set next_quote_number = next_quote_number + 1
      where id = p_business
      returning quote_prefix || lpad((next_quote_number - 1)::text, 4, '0') into v_number;
  end if;
  return v_number;
end $$;
revoke execute on function public.next_doc_number(uuid, public.doc_kind) from public, anon, authenticated;

-- Activity helper ----------------------------------------------------------------------
create function public.log_activity(p_business uuid, p_invoice uuid, p_type text, p_message text, p_link uuid default null)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.activity (business_id, invoice_id, payment_link_id, type, message)
  values (p_business, p_invoice, p_link, p_type, p_message);
$$;
revoke execute on function public.log_activity(uuid, uuid, text, text, uuid) from public, anon, authenticated;

create function public.site_url()
returns text language sql stable security definer set search_path = '' as $$
  select site_url from public.platform_config limit 1;
$$;
revoke execute on function public.site_url() from public, anon, authenticated;

create function public.format_inr(p_paise bigint)
returns text language sql immutable set search_path = '' as $$
  select '₹' || to_char(p_paise / 100.0, 'FM99,99,99,99,990.00');
$$;

-- Save an invoice/quote with its lines in one transaction ------------------------------
-- p_doc: customer_id, issue_date, due_date, service_from, service_to, place_of_supply,
--        subtotal, discount_total, cgst, sgst, igst, total, notes, terms
-- p_items: [{description, details, hsn_sac, quantity, unit, unit_price, discount_pct, tax_rate, amount, item_id}]
create function public.save_document(
  p_business uuid, p_kind public.doc_kind, p_id uuid, p_doc jsonb, p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid := p_id;
  v_status public.doc_status;
begin
  if not public.is_member(p_business) then
    raise exception 'not allowed';
  end if;
  if not exists (select 1 from public.customers c
                 where c.id = (p_doc->>'customer_id')::uuid and c.business_id = p_business) then
    raise exception 'customer not found';
  end if;

  if v_id is null then
    insert into public.invoices (business_id, kind, customer_id)
    values (p_business, p_kind, (p_doc->>'customer_id')::uuid)
    returning id into v_id;
    perform public.log_activity(p_business, v_id, 'created',
      case when p_kind = 'invoice' then 'Invoice created' else 'Quote created' end);
  else
    select status into v_status from public.invoices
      where id = v_id and business_id = p_business and kind = p_kind for update;
    if v_status is null then raise exception 'document not found'; end if;
    if v_status <> 'draft' then raise exception 'only drafts can be edited'; end if;
  end if;

  update public.invoices set
    customer_id     = (p_doc->>'customer_id')::uuid,
    issue_date      = coalesce((p_doc->>'issue_date')::date, current_date),
    due_date        = (p_doc->>'due_date')::date,
    service_from    = (p_doc->>'service_from')::date,
    service_to      = (p_doc->>'service_to')::date,
    place_of_supply = p_doc->>'place_of_supply',
    subtotal        = coalesce((p_doc->>'subtotal')::bigint, 0),
    discount_total  = coalesce((p_doc->>'discount_total')::bigint, 0),
    cgst            = coalesce((p_doc->>'cgst')::bigint, 0),
    sgst            = coalesce((p_doc->>'sgst')::bigint, 0),
    igst            = coalesce((p_doc->>'igst')::bigint, 0),
    total           = coalesce((p_doc->>'total')::bigint, 0),
    notes           = p_doc->>'notes',
    terms           = p_doc->>'terms'
  where id = v_id;

  delete from public.invoice_items where invoice_id = v_id;
  insert into public.invoice_items (
    invoice_id, business_id, position, item_id, description, details, hsn_sac,
    quantity, unit, unit_price, discount_pct, tax_rate, amount)
  select v_id, p_business, (e.ord - 1)::int,
    nullif(e.v->>'item_id', '')::uuid,
    e.v->>'description', nullif(e.v->>'details', ''), nullif(e.v->>'hsn_sac', ''),
    coalesce((e.v->>'quantity')::numeric, 1), coalesce(nullif(e.v->>'unit', ''), 'nos'),
    coalesce((e.v->>'unit_price')::bigint, 0), coalesce((e.v->>'discount_pct')::numeric, 0),
    coalesce((e.v->>'tax_rate')::numeric, 0), coalesce((e.v->>'amount')::bigint, 0)
  from jsonb_array_elements(p_items) with ordinality as e(v, ord);

  return v_id;
end $$;
revoke execute on function public.save_document(uuid, public.doc_kind, uuid, jsonb, jsonb) from public, anon;
grant execute on function public.save_document(uuid, public.doc_kind, uuid, jsonb, jsonb) to authenticated;

-- Finalize & send ----------------------------------------------------------------------
-- Internal: number + status + outbox email. No membership check (callers do it).
create function public.finalize_document_internal(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  d record;
  v_number text;
  v_link text;
begin
  select i.*, c.email as customer_email, c.name as customer_name, b.name as business_name
    into d
    from public.invoices i
    join public.customers c on c.id = i.customer_id
    join public.businesses b on b.id = i.business_id
    where i.id = p_id for update of i;

  if d.status = 'void' then raise exception 'document is void'; end if;

  v_number := coalesce(d.number, public.next_doc_number(d.business_id, d.kind));
  update public.invoices set
    number = v_number,
    status = case when status = 'draft' then 'sent'::public.doc_status else status end,
    sent_at = coalesce(sent_at, now())
  where id = p_id;

  v_link := public.site_url() || '/i/' || d.public_token;
  perform public.log_activity(d.business_id, p_id, 'sent',
    initcap(d.kind::text) || ' ' || v_number || ' sent' ||
    coalesce(' to ' || d.customer_email, ''));

  if d.customer_email is not null then
    insert into public.email_outbox (business_id, invoice_id, kind, to_email, subject, body)
    values (d.business_id, p_id,
      case when d.kind = 'invoice' then 'invoice_sent'::public.email_kind else 'quote_sent'::public.email_kind end,
      d.customer_email,
      d.business_name || ': ' || initcap(d.kind::text) || ' ' || v_number,
      'Hi ' || d.customer_name || E',\n\n' ||
      d.business_name || ' has sent you ' ||
      case when d.kind = 'invoice'
        then 'invoice ' || v_number || ' for ' || public.format_inr(d.total) ||
             coalesce(', due ' || to_char(d.due_date, 'DD Mon YYYY'), '') || '.'
        else 'quote ' || v_number || ' for ' || public.format_inr(d.total) || '.'
      end ||
      E'\n\nView it online: ' || v_link || E'\n\nThank you!');
  end if;
end $$;
revoke execute on function public.finalize_document_internal(uuid) from public, anon, authenticated;

create function public.send_document(p_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare v_business uuid; v_number text;
begin
  select business_id into v_business from public.invoices where id = p_id;
  if v_business is null or not public.is_member(v_business) then
    raise exception 'not allowed';
  end if;
  perform public.finalize_document_internal(p_id);
  select number into v_number from public.invoices where id = p_id;
  return v_number;
end $$;
revoke execute on function public.send_document(uuid) from public, anon;
grant execute on function public.send_document(uuid) to authenticated;

-- Void ---------------------------------------------------------------------------------------
create function public.void_document(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_business uuid; v_number text;
begin
  select business_id, number into v_business, v_number from public.invoices where id = p_id;
  if v_business is null or not public.is_member(v_business) then
    raise exception 'not allowed';
  end if;
  update public.invoices set status = 'void', voided_at = now() where id = p_id;
  perform public.log_activity(v_business, p_id, 'voided', coalesce(v_number, 'Draft') || ' voided');
end $$;
revoke execute on function public.void_document(uuid) from public, anon;
grant execute on function public.void_document(uuid) to authenticated;

-- Duplicate (also used for quote -> invoice) -------------------------------------------------------
create function public.duplicate_document(p_id uuid, p_kind public.doc_kind default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  src public.invoices;
  v_new uuid;
  v_days integer;
begin
  select * into src from public.invoices where id = p_id;
  if src.id is null or not public.is_member(src.business_id) then
    raise exception 'not allowed';
  end if;
  select default_due_days into v_days from public.businesses where id = src.business_id;

  insert into public.invoices (
    business_id, kind, customer_id, issue_date, due_date, place_of_supply,
    subtotal, discount_total, cgst, sgst, igst, total, notes, terms)
  values (
    src.business_id, coalesce(p_kind, src.kind), src.customer_id, current_date,
    current_date + v_days, src.place_of_supply,
    src.subtotal, src.discount_total, src.cgst, src.sgst, src.igst, src.total, src.notes, src.terms)
  returning id into v_new;

  insert into public.invoice_items (
    invoice_id, business_id, position, item_id, description, details, hsn_sac,
    quantity, unit, unit_price, discount_pct, tax_rate, amount)
  select v_new, business_id, position, item_id, description, details, hsn_sac,
    quantity, unit, unit_price, discount_pct, tax_rate, amount
  from public.invoice_items where invoice_id = p_id;

  if src.kind = 'quote' and coalesce(p_kind, src.kind) = 'invoice' then
    update public.invoices set status = 'converted', converted_invoice_id = v_new where id = p_id;
    perform public.log_activity(src.business_id, p_id, 'converted', 'Converted to invoice');
    perform public.log_activity(src.business_id, v_new, 'created',
      'Invoice created from quote ' || coalesce(src.number, ''));
  else
    perform public.log_activity(src.business_id, v_new, 'created',
      'Duplicated from ' || coalesce(src.number, 'draft'));
  end if;
  return v_new;
end $$;
revoke execute on function public.duplicate_document(uuid, public.doc_kind) from public, anon;
grant execute on function public.duplicate_document(uuid, public.doc_kind) to authenticated;

-- Keep invoice amount_paid / status in sync with payments ------------------------------------
create function public.sync_invoice_payments()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invoice uuid := coalesce(new.invoice_id, old.invoice_id);
  v_paid bigint;
  inv public.invoices;
begin
  -- payments never move between invoices (the app has no such action)
  if v_invoice is null then return null; end if;

  select * into inv from public.invoices where id = v_invoice for update;
  if inv.id is null or inv.kind <> 'invoice' then return null; end if;

  select coalesce(sum(amount), 0) into v_paid
    from public.payments where invoice_id = v_invoice and status = 'succeeded';

  update public.invoices set
    amount_paid = v_paid,
    status = case
      when inv.status in ('void', 'draft') then inv.status
      when v_paid >= inv.total and inv.total > 0 then 'paid'::public.doc_status
      when v_paid > 0 then 'partially_paid'::public.doc_status
      else 'sent'::public.doc_status
    end,
    paid_at = case when v_paid >= inv.total and inv.total > 0 then coalesce(inv.paid_at, now()) else null end
  where id = v_invoice;
  return null;
end $$;

create trigger payments_sync after insert or update or delete on public.payments
  for each row execute function public.sync_invoice_payments();

-- Manual payment recording (from the app) ------------------------------------------------------
create function public.record_payment(
  p_invoice uuid, p_amount bigint, p_method public.payment_method,
  p_paid_at timestamptz default now(), p_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare inv public.invoices; v_id uuid;
begin
  select * into inv from public.invoices where id = p_invoice;
  if inv.id is null or not public.is_member(inv.business_id) then
    raise exception 'not allowed';
  end if;
  if inv.kind <> 'invoice' or inv.status in ('draft', 'void') then
    raise exception 'send the invoice before recording a payment';
  end if;
  if p_amount <= 0 then raise exception 'amount must be positive'; end if;

  insert into public.payments (business_id, invoice_id, customer_id, amount, method, source, paid_at, note)
  values (inv.business_id, inv.id, inv.customer_id, p_amount, p_method, 'manual', coalesce(p_paid_at, now()), p_note)
  returning id into v_id;

  perform public.log_activity(inv.business_id, inv.id, 'payment',
    public.format_inr(p_amount) || ' recorded via ' || replace(p_method::text, '_', ' '));
  return v_id;
end $$;
revoke execute on function public.record_payment(uuid, bigint, public.payment_method, timestamptz, text) from public, anon;
grant execute on function public.record_payment(uuid, bigint, public.payment_method, timestamptz, text) to authenticated;

-- Public (anon) read: invoice / quote by token ---------------------------------------------------------
create function public.public_document(p_token text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'document', jsonb_build_object(
      'id', i.id, 'kind', i.kind, 'number', i.number, 'status', i.status,
      'issue_date', i.issue_date, 'due_date', i.due_date,
      'service_from', i.service_from, 'service_to', i.service_to,
      'place_of_supply', i.place_of_supply, 'currency', i.currency,
      'subtotal', i.subtotal, 'discount_total', i.discount_total,
      'cgst', i.cgst, 'sgst', i.sgst, 'igst', i.igst, 'total', i.total,
      'amount_paid', i.amount_paid, 'amount_due', i.total - i.amount_paid,
      'notes', i.notes, 'terms', i.terms, 'paid_at', i.paid_at,
      'is_overdue', (i.kind = 'invoice' and i.status in ('sent', 'partially_paid') and i.due_date < current_date)),
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'description', it.description, 'details', it.details, 'hsn_sac', it.hsn_sac,
        'quantity', it.quantity, 'unit', it.unit, 'unit_price', it.unit_price,
        'discount_pct', it.discount_pct, 'tax_rate', it.tax_rate, 'amount', it.amount)
        order by it.position)
      from public.invoice_items it where it.invoice_id = i.id), '[]'::jsonb),
    'business', jsonb_build_object(
      'name', b.name, 'legal_name', b.legal_name, 'gstin', b.gstin, 'email', b.email, 'phone', b.phone,
      'address_line1', b.address_line1, 'address_line2', b.address_line2, 'city', b.city,
      'state_code', b.state_code, 'postal_code', b.postal_code, 'upi_id', b.upi_id,
      'bank_account_name', b.bank_account_name, 'bank_account_number', b.bank_account_number,
      'bank_ifsc', b.bank_ifsc, 'bank_name', b.bank_name, 'logo_url', b.logo_url, 'brand_color', b.brand_color),
    'customer', jsonb_build_object(
      'name', c.name, 'contact_name', c.contact_name, 'email', c.email, 'gstin', c.gstin,
      'address_line1', c.address_line1, 'address_line2', c.address_line2, 'city', c.city,
      'state_code', c.state_code, 'postal_code', c.postal_code),
    'payments_mode', (select payments_mode from public.platform_config limit 1))
  from public.invoices i
  join public.businesses b on b.id = i.business_id
  join public.customers c on c.id = i.customer_id
  where i.public_token = p_token and i.status <> 'draft';
$$;
grant execute on function public.public_document(text) to anon, authenticated;

create function public.mark_document_viewed(p_token text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare inv public.invoices;
begin
  select * into inv from public.invoices where public_token = p_token;
  if inv.id is null or inv.status = 'draft' or inv.first_viewed_at is not null then return; end if;
  -- the business's own members previewing don't count as a customer view
  if (select auth.uid()) is not null and public.is_member(inv.business_id) then return; end if;
  update public.invoices set first_viewed_at = now() where id = inv.id;
  perform public.log_activity(inv.business_id, inv.id, 'viewed', 'Viewed by customer');
end $$;
grant execute on function public.mark_document_viewed(text) to anon, authenticated;

create function public.respond_to_quote(p_token text, p_accept boolean)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare inv public.invoices;
begin
  select * into inv from public.invoices where public_token = p_token and kind = 'quote' for update;
  if inv.id is null or inv.status <> 'sent' then raise exception 'quote cannot be answered'; end if;
  update public.invoices set status = case when p_accept then 'accepted'::public.doc_status else 'declined'::public.doc_status end
    where id = inv.id;
  perform public.log_activity(inv.business_id, inv.id, case when p_accept then 'accepted' else 'declined' end,
    'Quote ' || case when p_accept then 'accepted' else 'declined' end || ' by customer');
  return case when p_accept then 'accepted' else 'declined' end;
end $$;
grant execute on function public.respond_to_quote(text, boolean) to anon, authenticated;

-- Simulated checkout (until a gateway is connected) ----------------------------------------------------
create function public.simulate_invoice_payment(
  p_token text, p_method public.payment_method, p_payer_name text default null, p_payer_email text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare inv public.invoices; v_due bigint; v_payment uuid;
begin
  if (select payments_mode from public.platform_config limit 1) <> 'simulated' then
    raise exception 'simulated payments are disabled';
  end if;
  if p_method not in ('upi', 'card', 'netbanking', 'wallet') then raise exception 'unsupported method'; end if;

  select * into inv from public.invoices where public_token = p_token and kind = 'invoice' for update;
  if inv.id is null or inv.status not in ('sent', 'partially_paid') then
    raise exception 'invoice is not payable';
  end if;
  v_due := inv.total - inv.amount_paid;
  if v_due <= 0 then raise exception 'nothing to pay'; end if;

  insert into public.payments (business_id, invoice_id, customer_id, amount, method, source,
                               gateway_ref, payer_name, payer_email)
  values (inv.business_id, inv.id, inv.customer_id, v_due, p_method, 'simulated',
          'sim_' || encode(extensions.gen_random_bytes(8), 'hex'),
          nullif(trim(p_payer_name), ''), nullif(trim(p_payer_email), ''))
  returning id into v_payment;

  perform public.log_activity(inv.business_id, inv.id, 'payment',
    public.format_inr(v_due) || ' paid online via ' || p_method::text || ' (test)');
  return jsonb_build_object('payment_id', v_payment, 'amount', v_due);
end $$;
grant execute on function public.simulate_invoice_payment(text, public.payment_method, text, text) to anon, authenticated;

-- Payment links ----------------------------------------------------------------------------------------
create function public.public_payment_link(p_token text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'link', jsonb_build_object(
      'title', l.title, 'description', l.description, 'amount', l.amount, 'currency', l.currency,
      'available', l.active and (l.expires_at is null or l.expires_at > now())
                   and (l.max_uses is null or l.uses < l.max_uses)),
    'business', jsonb_build_object('name', b.name, 'logo_url', b.logo_url, 'brand_color', b.brand_color,
                                   'email', b.email, 'gstin', b.gstin),
    'payments_mode', (select payments_mode from public.platform_config limit 1))
  from public.payment_links l
  join public.businesses b on b.id = l.business_id
  where l.public_token = p_token;
$$;
grant execute on function public.public_payment_link(text) to anon, authenticated;

create function public.simulate_link_payment(
  p_token text, p_amount bigint, p_method public.payment_method,
  p_payer_name text default null, p_payer_email text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare l public.payment_links; v_amount bigint; v_payment uuid;
begin
  if (select payments_mode from public.platform_config limit 1) <> 'simulated' then
    raise exception 'simulated payments are disabled';
  end if;
  if p_method not in ('upi', 'card', 'netbanking', 'wallet') then raise exception 'unsupported method'; end if;

  select * into l from public.payment_links where public_token = p_token for update;
  if l.id is null or not l.active
     or (l.expires_at is not null and l.expires_at <= now())
     or (l.max_uses is not null and l.uses >= l.max_uses) then
    raise exception 'payment link is not available';
  end if;
  v_amount := coalesce(l.amount, p_amount);
  if v_amount is null or v_amount < 100 or v_amount > 100000000 then
    raise exception 'enter an amount between ₹1 and ₹10,00,000';
  end if;

  insert into public.payments (business_id, payment_link_id, customer_id, amount, method, source,
                               gateway_ref, payer_name, payer_email)
  values (l.business_id, l.id, l.customer_id, v_amount, p_method, 'simulated',
          'sim_' || encode(extensions.gen_random_bytes(8), 'hex'),
          nullif(trim(p_payer_name), ''), nullif(trim(p_payer_email), ''))
  returning id into v_payment;

  update public.payment_links set uses = uses + 1 where id = l.id;
  perform public.log_activity(l.business_id, null, 'payment',
    public.format_inr(v_amount) || ' paid via link "' || l.title || '" (test)', l.id);
  return jsonb_build_object('payment_id', v_payment, 'amount', v_amount);
end $$;
grant execute on function public.simulate_link_payment(text, bigint, public.payment_method, text, text) to anon, authenticated;

-- Daily jobs: recurring invoices + reminders ---------------------------------------------------------------
-- p_business null = all businesses (pg_cron); otherwise only that business (caller must be a member).
create function public.run_daily_jobs(p_business uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.recurring_schedules;
  r record;
  v_invoice uuid;
  v_created int := 0;
  v_reminders int := 0;
  v_guard int;
  v_step interval;
  v_days int;
  v_kind text;
  v_rows int;
begin
  if p_business is null then
    if (select auth.uid()) is not null then raise exception 'not allowed'; end if;
  elsif not public.is_member(p_business) then
    raise exception 'not allowed';
  end if;

  -- 1. recurring invoices (catches up at most 12 missed periods per schedule)
  for s in
    select * from public.recurring_schedules
    where active and next_run_date <= current_date
      and (p_business is null or business_id = p_business)
    for update skip locked
  loop
    v_step := case s.frequency
      when 'weekly' then interval '1 week'
      when 'monthly' then interval '1 month'
      when 'quarterly' then interval '3 months'
      else interval '1 year' end;
    v_guard := 0;
    while s.next_run_date <= current_date
          and (s.end_date is null or s.next_run_date <= s.end_date)
          and v_guard < 12 loop
      insert into public.invoices (
        business_id, kind, customer_id, issue_date, due_date, place_of_supply,
        subtotal, discount_total, cgst, sgst, igst, total, notes, terms, recurring_schedule_id)
      values (
        s.business_id, 'invoice', s.customer_id, s.next_run_date, s.next_run_date + s.due_days,
        s.place_of_supply, s.subtotal, s.discount_total, s.cgst, s.sgst, s.igst, s.total,
        s.notes, s.terms, s.id)
      returning id into v_invoice;

      insert into public.invoice_items (
        invoice_id, business_id, position, description, details, hsn_sac,
        quantity, unit, unit_price, discount_pct, tax_rate, amount)
      select v_invoice, s.business_id, (e.ord - 1)::int,
        e.v->>'description', nullif(e.v->>'details', ''), nullif(e.v->>'hsn_sac', ''),
        coalesce((e.v->>'quantity')::numeric, 1), coalesce(nullif(e.v->>'unit', ''), 'nos'),
        coalesce((e.v->>'unit_price')::bigint, 0), coalesce((e.v->>'discount_pct')::numeric, 0),
        coalesce((e.v->>'tax_rate')::numeric, 0), coalesce((e.v->>'amount')::bigint, 0)
      from jsonb_array_elements(s.line_items) with ordinality as e(v, ord);

      perform public.log_activity(s.business_id, v_invoice, 'created',
        'Created from recurring schedule "' || s.name || '"');
      if s.auto_send then
        perform public.finalize_document_internal(v_invoice);
      end if;
      v_created := v_created + 1;
      s.next_run_date := (s.next_run_date + v_step)::date;
      v_guard := v_guard + 1;
    end loop;

    update public.recurring_schedules set
      next_run_date = s.next_run_date,
      last_run_at = case when v_guard > 0 then now() else last_run_at end,
      active = s.end_date is null or s.next_run_date <= s.end_date
    where id = s.id;
  end loop;

  -- 2. reminders for open invoices (dedupe per invoice + day offset)
  for r in
    select i.id, i.business_id, i.number, i.total, i.amount_paid, i.due_date, i.public_token,
           c.email, c.name as customer_name, b.name as business_name,
           rs.days_before_due, rs.on_due, rs.days_after_due,
           (i.due_date - current_date) as days_left
    from public.invoices i
    join public.customers c on c.id = i.customer_id
    join public.businesses b on b.id = i.business_id
    join public.reminder_settings rs on rs.business_id = i.business_id and rs.enabled
    where i.kind = 'invoice' and i.status in ('sent', 'partially_paid')
      and i.due_date is not null and c.email is not null
      and (p_business is null or i.business_id = p_business)
  loop
    v_days := r.days_left;
    v_kind := case
      when v_days > 0 and v_days = any (r.days_before_due) then 'before'
      when v_days = 0 and r.on_due then 'due'
      when v_days < 0 and (-v_days) = any (r.days_after_due) then 'after'
      else null end;
    continue when v_kind is null;

    insert into public.email_outbox (business_id, invoice_id, kind, to_email, subject, body, dedupe_key)
    values (r.business_id, r.id, 'reminder', r.email,
      case v_kind
        when 'before' then 'Reminder: invoice ' || r.number || ' is due in ' || v_days || ' day' || case when v_days = 1 then '' else 's' end
        when 'due' then 'Invoice ' || r.number || ' is due today'
        else 'Overdue: invoice ' || r.number || ' was due ' || (-v_days) || ' day' || case when v_days = -1 then '' else 's' end || ' ago'
      end,
      'Hi ' || r.customer_name || E',\n\nThis is a friendly reminder that invoice ' || r.number ||
      ' from ' || r.business_name || ' for ' || public.format_inr(r.total - r.amount_paid) ||
      ' is ' || case v_kind when 'after' then 'overdue' else 'due on ' || to_char(r.due_date, 'DD Mon YYYY') end ||
      E'.\n\nPay online: ' || public.site_url() || '/i/' || r.public_token || E'\n\nThank you!',
      'reminder:' || r.id || ':' || v_days)
    on conflict (dedupe_key) do nothing;
    get diagnostics v_rows = row_count;
    if v_rows > 0 then
      v_reminders := v_reminders + 1;
      perform public.log_activity(r.business_id, r.id, 'reminder', 'Reminder sent to ' || r.email);
    end if;
  end loop;

  return jsonb_build_object('invoices_created', v_created, 'reminders_queued', v_reminders);
end $$;
revoke execute on function public.run_daily_jobs(uuid) from public, anon;
grant execute on function public.run_daily_jobs(uuid) to authenticated;
