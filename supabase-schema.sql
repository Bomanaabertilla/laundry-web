-- ─────────────────────────────────────────────────────────────────────────────
-- Laundry Services Booking App — Supabase Schema
-- Run this in your Supabase project SQL editor
-- ─────────────────────────────────────────────────────────────────────────────

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── Providers ─────────────────────────────────────────────────────────────────
create table providers (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  phone text not null,
  address text not null,
  description text,
  is_profile_complete boolean default false,
  created_at timestamptz default now()
);

-- ── Categories ────────────────────────────────────────────────────────────────
create table categories (
  id uuid primary key default uuid_generate_v4(),
  provider_id uuid not null references providers(id) on delete cascade,
  name text not null,
  is_active boolean default true,
  created_at timestamptz default now(),
  unique(provider_id, name)
);

-- ── Services ──────────────────────────────────────────────────────────────────
create table services (
  id uuid primary key default uuid_generate_v4(),
  provider_id uuid not null references providers(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  category_ids uuid[] default '{}',
  name text not null,
  price numeric(10,2) not null check (price > 0),
  is_active boolean default true,
  created_at timestamptz default now()
);

-- ── Availability Days ─────────────────────────────────────────────────────────
create table availability_days (
  id uuid primary key default uuid_generate_v4(),
  provider_id uuid not null references providers(id) on delete cascade,
  date date not null,
  is_published boolean default false,
  created_at timestamptz default now(),
  unique(provider_id, date)
);

-- ── Time Slots ────────────────────────────────────────────────────────────────
create table time_slots (
  id uuid primary key default uuid_generate_v4(),
  availability_day_id uuid not null references availability_days(id) on delete cascade,
  start_time time not null,
  end_time time not null,
  capacity int not null check (capacity > 0),
  booked_count int default 0 check (booked_count >= 0),
  created_at timestamptz default now()
);

-- ── Bookings ──────────────────────────────────────────────────────────────────
create table bookings (
  id uuid primary key default uuid_generate_v4(),
  reference text not null unique,
  provider_id uuid not null references providers(id) on delete cascade,
  service_id uuid not null references services(id),
  availability_day_id uuid not null references availability_days(id),
  slot_id uuid not null references time_slots(id),
  booking_date date not null,
  slot_start_time time not null,
  slot_end_time time not null,
  customer_name text not null,
  customer_phone text not null,
  notes text,
  status text default 'pending' check (status in ('pending','confirmed','processing','ready','completed','cancelled')),
  payment_status text default 'unpaid' check (payment_status in ('unpaid','paid')),
  payment_reference text,
  created_at timestamptz default now()
);

-- ── Sales ─────────────────────────────────────────────────────────────────────
create table sales (
  id uuid primary key default uuid_generate_v4(),
  reference text not null unique,
  provider_id uuid not null references providers(id) on delete cascade,
  customer_name text not null,
  customer_phone text not null,
  status text default 'received' check (status in ('received','processing','ready','completed','cancelled')),
  payment_status text default 'pending' check (payment_status in ('pending','partial','completed')),
  booking_id uuid references bookings(id) on delete set null,
  notes text,
  created_at timestamptz default now()
);

-- ── Sale Items ────────────────────────────────────────────────────────────────
create table sale_items (
  id uuid primary key default uuid_generate_v4(),
  sale_id uuid not null references sales(id) on delete cascade,
  service_id uuid not null references services(id),
  service_name text not null,
  unit_price numeric(10,2) not null,
  quantity int not null check (quantity > 0)
);

-- ── Expenses ──────────────────────────────────────────────────────────────────
create table expenses (
  id uuid primary key default uuid_generate_v4(),
  provider_id uuid not null references providers(id) on delete cascade,
  description text not null,
  amount numeric(10,2) not null check (amount > 0),
  category text not null,
  date date not null,
  payment_method text not null,
  notes text,
  created_at timestamptz default now()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- Row Level Security
-- ─────────────────────────────────────────────────────────────────────────────

alter table providers enable row level security;
alter table categories enable row level security;
alter table services enable row level security;
alter table availability_days enable row level security;
alter table time_slots enable row level security;
alter table bookings enable row level security;
alter table sales enable row level security;
alter table sale_items enable row level security;
alter table expenses enable row level security;

-- Providers: owner manages their own row
create policy "owner_manage_provider" on providers
  for all using (auth.uid() = id);

-- Public can read complete provider profiles
create policy "public_read_providers" on providers
  for select using (is_profile_complete = true);

-- Categories: owner manages, public reads active
create policy "owner_manage_categories" on categories
  for all using (auth.uid() = provider_id);
create policy "public_read_categories" on categories
  for select using (is_active = true);

-- Services: owner manages, public reads active
create policy "owner_manage_services" on services
  for all using (auth.uid() = provider_id);
create policy "public_read_services" on services
  for select using (is_active = true);

-- Availability: owner manages, public reads published
create policy "owner_manage_availability" on availability_days
  for all using (auth.uid() = provider_id);
create policy "public_read_availability" on availability_days
  for select using (is_published = true);

-- Time slots: owner manages, public reads
create policy "owner_manage_slots" on time_slots
  for all using (
    auth.uid() = (select provider_id from availability_days where id = availability_day_id)
  );
create policy "public_read_slots" on time_slots
  for select using (true);

-- Bookings: owner reads their bookings, customer reads their own by phone, anyone can insert
create policy "owner_read_bookings" on bookings
  for select using (auth.uid() = provider_id);
create policy "customer_read_own_bookings" on bookings
  for select using (
    customer_phone = (select phone from customers where id = auth.uid())
  );
create policy "owner_update_bookings" on bookings
  for update using (auth.uid() = provider_id);
create policy "public_create_booking" on bookings
  for insert with check (true);

-- Sales & expenses: owner only
create policy "owner_manage_sales" on sales
  for all using (auth.uid() = provider_id);
create policy "owner_manage_sale_items" on sale_items
  for all using (
    auth.uid() = (select provider_id from sales where id = sale_id)
  );
create policy "owner_manage_expenses" on expenses
  for all using (auth.uid() = provider_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- Function: increment booked_count atomically on booking insert
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function increment_booked_count(slot_id uuid)
returns void language plpgsql security definer as $$
begin
  update time_slots
  set booked_count = booked_count + 1
  where id = slot_id and booked_count < capacity;

  if not found then
    raise exception 'Slot is fully booked';
  end if;
end;
$$;
