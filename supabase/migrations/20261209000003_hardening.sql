-- Advisor fixes: internal functions not callable over the API; drop single-column FKs
-- superseded by the (id, business_id) tenant FKs and index those instead.

revoke execute on function public.create_business_for_user(text) from public, anon;
grant execute on function public.create_business_for_user(text) to authenticated;
revoke execute on function public.sync_invoice_payments() from public, anon, authenticated;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;

alter table public.invoices
  drop constraint invoices_customer_id_fkey,
  drop constraint invoices_converted_invoice_id_fkey,
  drop constraint invoices_recurring_schedule_id_fkey;
alter table public.invoice_items
  drop constraint invoice_items_invoice_id_fkey,
  drop constraint invoice_items_item_id_fkey;
alter table public.recurring_schedules drop constraint recurring_schedules_customer_id_fkey;
alter table public.payment_links drop constraint payment_links_customer_id_fkey;
alter table public.payments
  drop constraint payments_invoice_id_fkey,
  drop constraint payments_payment_link_id_fkey,
  drop constraint payments_customer_id_fkey;
alter table public.email_outbox drop constraint email_outbox_invoice_id_fkey;
alter table public.activity
  drop constraint activity_invoice_id_fkey,
  drop constraint activity_payment_link_id_fkey;

drop index public.invoices_customer_idx;
drop index public.invoice_items_invoice_idx;
drop index public.payments_invoice_idx;
drop index public.activity_invoice_idx;

create index invoices_customer_idx on public.invoices (customer_id, business_id);
create index invoices_converted_idx on public.invoices (converted_invoice_id, business_id);
create index invoices_recurring_idx on public.invoices (recurring_schedule_id, business_id);
create index invoice_items_invoice_idx on public.invoice_items (invoice_id, business_id, position);
create index invoice_items_item_idx on public.invoice_items (item_id, business_id);
create index recurring_customer_idx on public.recurring_schedules (customer_id, business_id);
create index payment_links_customer_idx on public.payment_links (customer_id, business_id);
create index payments_invoice_idx on public.payments (invoice_id, business_id);
create index payments_link_idx on public.payments (payment_link_id, business_id);
create index payments_customer_idx on public.payments (customer_id, business_id);
create index email_outbox_invoice_idx on public.email_outbox (invoice_id, business_id);
create index activity_invoice_idx on public.activity (invoice_id, business_id, created_at desc);
create index activity_link_idx on public.activity (payment_link_id, business_id);
