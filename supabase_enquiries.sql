-- Customer Product Enquiry / RFQ Prep Table for Sealthai Shop Dashboard
-- Run in Supabase SQL Editor to enable multi-device cloud sync for Enquiries

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null,
  enquiry_no text not null,
  enquiry_date date not null default current_date,
  customer_id uuid null,
  customer_name text not null default '',
  customer_contact text null,
  supplier_id uuid null,
  supplier_name text null,
  status text not null default 'pending', -- pending | quoted | converted_po | cancelled
  items jsonb not null default '[]'::jsonb,
  note text null,
  linked_po_no text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_enquiries_shop_date on public.enquiries(shop_id, enquiry_date desc);
create index if not exists idx_enquiries_status on public.enquiries(shop_id, status);

alter table public.enquiries enable row level security;

drop policy if exists "enquiries_all_authenticated" on public.enquiries;
create policy "enquiries_all_authenticated"
  on public.enquiries
  for all
  using (true)
  with check (true);
