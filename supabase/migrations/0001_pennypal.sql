-- Create tables if they don't exist
create table if not exists public.spends (
  id uuid default gen_random_uuid() primary key,
  user_id uuid, -- keeping nullable for hackathon ease
  amount numeric not null,
  category text,
  description text,
  date date default current_date,
  created_at timestamp with time zone default now()
);

create table if not exists public.income (
  id uuid default gen_random_uuid() primary key,
  user_id uuid,
  amount numeric not null,
  description text,
  date date default current_date,
  created_at timestamp with time zone default now()
);

create table if not exists public.bills (
  id uuid default gen_random_uuid() primary key,
  user_id uuid,
  name text,
  amount numeric not null,
  due_date date,
  autopay boolean default false,
  created_at timestamp with time zone default now()
);

create table if not exists public.tips (
  id uuid default gen_random_uuid() primary key,
  content text,
  tags text[],
  created_at timestamp with time zone default now()
);

-- Indexes for performance
create index if not exists spends_user_id_idx on public.spends(user_id);
create index if not exists income_user_id_idx on public.income(user_id);
create index if not exists bills_user_id_idx on public.bills(user_id);
