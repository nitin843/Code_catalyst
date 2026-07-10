alter table public.products
  add column if not exists seller_description text,
  add column if not exists subcategory text,
  add column if not exists materials text[] not null default '{}'::text[],
  add column if not exists tags text[] not null default '{}'::text[],
  add column if not exists origin_place text,
  add column if not exists origin_country text not null default 'Nepal',
  add column if not exists production_time text;
