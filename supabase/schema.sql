-- =============================================
-- MoneyAgent Supabase Schema
-- =============================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- =============================================
-- Table: users (profiles)
-- =============================================
create table if not exists public.users (
  id uuid references auth.users on delete cascade primary key,
  name text,
  email text unique,
  avatar_url text,
  created_at timestamptz default now()
);

-- Auto-insert user profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, name, email, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email,
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =============================================
-- Table: opportunities
-- =============================================
create table if not exists public.opportunities (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  title text not null,
  description text,
  category text not null check (category in ('freelance','investment','side_business','affiliate','content','other')),
  projected_revenue numeric(12,0) default 0 not null,
  status text not null default 'active' check (status in ('active','paused','completed','cancelled')),
  created_at timestamptz default now()
);

-- =============================================
-- Table: plans
-- =============================================
create table if not exists public.plans (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  opportunity_id uuid references public.opportunities(id) on delete cascade not null,
  target_amount numeric(12,0) not null,
  start_date date not null,
  end_date date not null,
  notes text,
  created_at timestamptz default now()
);

-- =============================================
-- Row Level Security (RLS)
-- =============================================
alter table public.users enable row level security;
alter table public.opportunities enable row level security;
alter table public.plans enable row level security;

-- users policies
create policy "Users can view own profile" on public.users
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.users
  for update using (auth.uid() = id);

-- opportunities policies
create policy "Users can view own opportunities" on public.opportunities
  for select using (auth.uid() = user_id);

create policy "Users can insert own opportunities" on public.opportunities
  for insert with check (auth.uid() = user_id);

create policy "Users can update own opportunities" on public.opportunities
  for update using (auth.uid() = user_id);

create policy "Users can delete own opportunities" on public.opportunities
  for delete using (auth.uid() = user_id);

-- plans policies
create policy "Users can view own plans" on public.plans
  for select using (auth.uid() = user_id);

create policy "Users can insert own plans" on public.plans
  for insert with check (auth.uid() = user_id);

create policy "Users can update own plans" on public.plans
  for update using (auth.uid() = user_id);

create policy "Users can delete own plans" on public.plans
  for delete using (auth.uid() = user_id);
