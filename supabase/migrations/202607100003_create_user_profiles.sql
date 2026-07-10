create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('buyer', 'seller')),
  full_name text,
  phone text,
  location text,
  preferred_location text,
  interests text,
  shop_name text,
  category text,
  description text,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_user_profiles_updated_at on public.user_profiles;
create trigger set_user_profiles_updated_at
before update on public.user_profiles
for each row execute function public.set_updated_at();

create or replace function public.handle_auth_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_profiles (
    id,
    role,
    full_name,
    phone,
    location,
    preferred_location,
    interests,
    shop_name,
    category,
    description,
    email
  ) values (
    new.id,
    coalesce(new.raw_user_meta_data->>'role', 'buyer'),
    new.raw_user_meta_data->>'fullName',
    new.raw_user_meta_data->>'phone',
    new.raw_user_meta_data->>'location',
    new.raw_user_meta_data->>'preferredLocation',
    new.raw_user_meta_data->>'interests',
    new.raw_user_meta_data->>'shopName',
    new.raw_user_meta_data->>'category',
    new.raw_user_meta_data->>'description',
    new.email
  )
  on conflict (id) do update set
    role = excluded.role,
    full_name = excluded.full_name,
    phone = excluded.phone,
    location = excluded.location,
    preferred_location = excluded.preferred_location,
    interests = excluded.interests,
    shop_name = excluded.shop_name,
    category = excluded.category,
    description = excluded.description,
    email = excluded.email;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert or update of raw_user_meta_data, email on auth.users
for each row execute function public.handle_auth_user_profile();

alter table public.user_profiles enable row level security;

drop policy if exists "Users can read own profile" on public.user_profiles;
create policy "Users can read own profile"
on public.user_profiles for select
to authenticated
using (auth.uid() = id);

drop policy if exists "Users can update own non-protected profile" on public.user_profiles;

insert into public.user_profiles (
  id,
  role,
  full_name,
  phone,
  location,
  preferred_location,
  interests,
  shop_name,
  category,
  description,
  email
)
select
  id,
  coalesce(raw_user_meta_data->>'role', 'buyer'),
  raw_user_meta_data->>'fullName',
  raw_user_meta_data->>'phone',
  raw_user_meta_data->>'location',
  raw_user_meta_data->>'preferredLocation',
  raw_user_meta_data->>'interests',
  raw_user_meta_data->>'shopName',
  raw_user_meta_data->>'category',
  raw_user_meta_data->>'description',
  email
from auth.users
on conflict (id) do nothing;
