-- Paste into Supabase SQL editor and Run

-- Enable RLS
alter table auth.users enable row level security;

-- 1. Spends Table
create table if not exists public.spends (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) not null,
  amount numeric not null,
  category text not null,
  date date not null default current_date,
  description text,
  created_at timestamp with time zone default now()
);

alter table public.spends enable row level security;

create policy "Users can view their own spends"
on public.spends for select
using (auth.uid() = user_id);

create policy "Users can insert their own spends"
on public.spends for insert
with check (auth.uid() = user_id);

create policy "Users can update their own spends"
on public.spends for update
using (auth.uid() = user_id);

create policy "Users can delete their own spends"
on public.spends for delete
using (auth.uid() = user_id);

-- 2. Income Table
create table if not exists public.income (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) not null,
  amount numeric not null,
  date date not null default current_date,
  description text,
  created_at timestamp with time zone default now()
);

alter table public.income enable row level security;

create policy "Users can view their own income"
on public.income for select
using (auth.uid() = user_id);

create policy "Users can insert their own income"
on public.income for insert
with check (auth.uid() = user_id);

create policy "Users can update their own income"
on public.income for update
using (auth.uid() = user_id);

create policy "Users can delete their own income"
on public.income for delete
using (auth.uid() = user_id);

-- 3. Bills Table
create table if not exists public.bills (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) not null,
  name text not null,
  amount numeric not null,
  due_date date not null,
  autopay boolean default false,
  created_at timestamp with time zone default now()
);

alter table public.bills enable row level security;

create policy "Users can view their own bills"
on public.bills for select
using (auth.uid() = user_id);

create policy "Users can insert their own bills"
on public.bills for insert
with check (auth.uid() = user_id);

create policy "Users can update their own bills"
on public.bills for update
using (auth.uid() = user_id);

create policy "Users can delete their own bills"
on public.bills for delete
using (auth.uid() = user_id);

-- 4. Tips Table
create table if not exists public.tips (
  id uuid default gen_random_uuid() primary key,
  content text not null,
  tags text[] not null,
  created_at timestamp with time zone default now()
);

alter table public.tips enable row level security;

-- Everyone can read tips
create policy "Tips are public"
on public.tips for select
using (true);

-- Indexes
create index if not exists spends_user_id_idx on public.spends(user_id);
create index if not exists spends_date_idx on public.spends(date);
create index if not exists income_user_id_idx on public.income(user_id);
create index if not exists bills_user_id_idx on public.bills(user_id);
create index if not exists bills_due_date_idx on public.bills(due_date);

-- Seed Tips using upsert to avoid duplicates if re-run
insert into public.tips (content, tags) values
('Skip the $6 latte and brew at home to save $120/month. ☕', ARRAY['coffee','saving','food']),
('The 50/30/20 rule: 50% needs, 30% wants, 20% savings. 📈', ARRAY['budgeting','strategy']),
('Set up auto-savings on payday so you don''t even see the money. 💸', ARRAY['saving','automation']),
('Cancel one unused subscription today. Check your bank statement! 🔒', ARRAY['saving','subscriptions']),
('Meal prep on Sundays to avoid expensive Uber Eats during the week. 🍳', ARRAY['saving','food']),
('Wait 24 hours before any purchase over $50 to avoid impulse buys. ⏳', ARRAY['spending','strategy']),
('Use high-yield savings accounts (HYSA) for your emergency fund. 🏦', ARRAY['saving','investing']),
('Shop generic brands for groceries — they''re 30% cheaper! 🛒', ARRAY['saving','groceries']),
('Track every dollar for 30 days to see where your money really goes. 📝', ARRAY['budgeting']),
('Pay off highest-interest debt first (Debt Avalanche method). ❄️', ARRAY['debt','strategy'])
on conflict do nothing;
