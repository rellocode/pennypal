-- Hackathon Mode: Disable RLS / Enable All Access
-- Paste into Supabase SQL Editor

-- 1. Ensure Table Structure
create table if not exists public.spends (
  id uuid default gen_random_uuid() primary key,
  user_id uuid, -- nullable for openness
  amount numeric not null,
  category text,
  date date default current_date,
  description text,
  created_at timestamp with time zone default now()
);

create table if not exists public.income (
  id uuid default gen_random_uuid() primary key,
  user_id uuid, 
  amount numeric not null,
  date date default current_date,
  description text,
  created_at timestamp with time zone default now()
);

create table if not exists public.bills (
  id uuid default gen_random_uuid() primary key,
  user_id uuid,
  name text not null,
  amount numeric not null,
  due_date date not null,
  autopay boolean default false,
  created_at timestamp with time zone default now()
);

create table if not exists public.tips (
  id uuid default gen_random_uuid() primary key,
  content text not null,
  tags text[],
  created_at timestamp with time zone default now()
);

-- 2. Enable RLS but create permissive policies
alter table public.spends enable row level security;
alter table public.income enable row level security;
alter table public.bills enable row level security;
alter table public.tips enable row level security;

-- Drop existing restrictive policies to be safe
drop policy if exists "Users can view their own spends" on public.spends;
drop policy if exists "Users can insert their own spends" on public.spends;
drop policy if exists "Users can update their own spends" on public.spends;
drop policy if exists "Users can delete their own spends" on public.spends;
-- (Repeat for other tables if necessary, or just rely on the new ones below)

-- Create PERMISSIVE policies for EVERYTHING
create policy "Enable all access for spends" on public.spends for all using (true) with check (true);
create policy "Enable all access for income" on public.income for all using (true) with check (true);
create policy "Enable all access for bills" on public.bills for all using (true) with check (true);
create policy "Enable all access for tips" on public.tips for all using (true) with check (true);

-- 3. Seed Tips (Idempotent)
insert into public.tips (content, tags) values
('Skip the $6 latte and brew at home. Save $120/mo! ☕', ARRAY['coffee','food']),
('50/30/20 rule: Needs, Wants, Savings. 📈', ARRAY['budget']),
('Cancel one unused sub today. Check statements! 🚫', ARRAY['subscriptions'])
on conflict do nothing;
