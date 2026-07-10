create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references auth.users(id) on delete cascade,
  name text not null,
  slug text not null unique,
  category text not null,
  type text not null default 'Local' check (type in ('Handmade', 'Organic', 'Cultural', 'Local')),
  price numeric(12, 2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  description text not null,
  image_url text not null,
  image_path text,
  seller_name text not null,
  location text not null,
  rating numeric(2, 1) not null default 4.8 check (rating >= 0 and rating <= 5),
  views integer not null default 0 check (views >= 0),
  status text not null default 'Active' check (status in ('Active', 'Pending', 'Sold', 'Paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_status_created_at_idx on public.products(status, created_at desc);
create index if not exists products_seller_id_idx on public.products(seller_id);
create index if not exists products_category_idx on public.products(category);
create index if not exists products_slug_idx on public.products(slug);

drop trigger if exists set_products_updated_at on public.products;
create trigger set_products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

alter table public.products enable row level security;

drop policy if exists "Anyone can read active products" on public.products;
create policy "Anyone can read active products"
on public.products for select
to anon, authenticated
using (status = 'Active' or auth.uid() = seller_id);

drop policy if exists "Sellers can create own products" on public.products;
create policy "Sellers can create own products"
on public.products for insert
to authenticated
with check (
  auth.uid() = seller_id
  and exists (
    select 1 from public.user_profiles
    where user_profiles.id = auth.uid()
      and user_profiles.role = 'seller'
  )
);

drop policy if exists "Sellers can update own products" on public.products;
create policy "Sellers can update own products"
on public.products for update
to authenticated
using (auth.uid() = seller_id)
with check (auth.uid() = seller_id);

drop policy if exists "Sellers can delete own products" on public.products;
create policy "Sellers can delete own products"
on public.products for delete
to authenticated
using (auth.uid() = seller_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Product images are publicly readable" on storage.objects;
create policy "Product images are publicly readable"
on storage.objects for select
to public
using (bucket_id = 'product-images');

drop policy if exists "Sellers can upload product images" on storage.objects;
create policy "Sellers can upload product images"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'product-images'
  and (storage.foldername(name))[1] = auth.uid()::text
  and exists (
    select 1 from public.user_profiles
    where user_profiles.id = auth.uid()
      and user_profiles.role = 'seller'
  )
);

drop policy if exists "Sellers can update own product images" on storage.objects;
create policy "Sellers can update own product images"
on storage.objects for update
to authenticated
using (bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Sellers can delete own product images" on storage.objects;
create policy "Sellers can delete own product images"
on storage.objects for delete
to authenticated
using (bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text);

insert into public.products (
  name,
  slug,
  category,
  type,
  price,
  seller_name,
  location,
  rating,
  stock,
  views,
  status,
  image_url,
  description
)
values
  ('Handmade Dhaka Topi', 'handmade-dhaka-topi', 'Traditional Clothing', 'Cultural', 1450, 'Aama Craft House', 'Kathmandu', 4.9, 18, 740, 'Active', 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/01/A_Typical_Nepali_Dhaka_Topi_laid_on_a_level_surface.jpg/960px-A_Typical_Nepali_Dhaka_Topi_laid_on_a_level_surface.jpg', 'A carefully stitched Dhaka topi made with bold red and gold geometric patterns for everyday wear and gifting.'),
  ('Lokta Paper Notebook', 'lokta-paper-notebook', 'Handmade Crafts', 'Handmade', 620, 'Himalayan Lokta Studio', 'Lalitpur', 4.8, 45, 520, 'Active', 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Handmade_wildcrafted_lokta_paper_packaging.png/960px-Handmade_wildcrafted_lokta_paper_packaging.png', 'Eco-friendly Lokta paper notebook with a textured handmade cover and sturdy binding.'),
  ('Nepali Tea Pack', 'nepali-tea-pack', 'Local Food', 'Local', 890, 'Pokhara Organic Pantry', 'Pokhara', 4.7, 60, 410, 'Active', 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/Loose_leaf_darjeeling_tea_twinings.jpg/960px-Loose_leaf_darjeeling_tea_twinings.jpg', 'Aromatic loose-leaf tea sourced from Nepali growers and packed for fresh daily brewing.'),
  ('Mithila Art Painting', 'mithila-art-painting', 'Art & Paintings', 'Cultural', 3200, 'Janakpur Art Collective', 'Janakpur', 5.0, 8, 890, 'Active', 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/Colorful_Madhubani_painting.jpg/960px-Colorful_Madhubani_painting.jpg', 'Original Mithila-inspired artwork with symbolic patterns, bright linework, and a gallery-ready finish.'),
  ('Handmade Beaded Necklace', 'handmade-beaded-necklace', 'Jewelry', 'Handmade', 1250, 'Aama Craft House', 'Bhaktapur', 4.6, 22, 305, 'Active', 'https://commons.wikimedia.org/wiki/Special:FilePath/Hand%20made%20necklace%20with%20beads.jpg?width=900', 'Layered beaded necklace made by hand with warm colors that pair well with traditional and modern outfits.'),
  ('Bamboo Basket', 'bamboo-basket', 'Bamboo & Wood Products', 'Handmade', 980, 'Himalayan Lokta Studio', 'Chitwan', 4.5, 15, 290, 'Active', 'https://commons.wikimedia.org/wiki/Special:FilePath/A%20bamboo%20basket%20image%204.JPG?width=900', 'Lightweight bamboo basket woven for home storage, market visits, and decorative use.'),
  ('Traditional Shawl', 'traditional-shawl', 'Traditional Clothing', 'Cultural', 2650, 'Aama Craft House', 'Dharan', 4.8, 12, 610, 'Active', 'https://commons.wikimedia.org/wiki/Special:FilePath/Traditional%20handwoven%20Sindhi%20Lungi%20shawl1.jpg?width=900', 'Soft woven shawl with a traditional border, ideal for cool evenings and festive gatherings.'),
  ('Organic Honey', 'organic-honey', 'Organic Products', 'Organic', 780, 'Pokhara Organic Pantry', 'Chitwan', 4.9, 35, 455, 'Active', 'https://commons.wikimedia.org/wiki/Special:FilePath/Honey%20%28Italian-miele%29%20in%20a%20jar.jpg?width=900', 'Raw honey from local beekeepers with a floral aroma and naturally rich sweetness.'),
  ('Clay Pottery Set', 'clay-pottery-set', 'Home Decor', 'Handmade', 1850, 'Janakpur Art Collective', 'Bhaktapur', 4.7, 10, 360, 'Active', 'https://commons.wikimedia.org/wiki/Special:FilePath/Clay%20pottery.jpeg?width=900', 'Hand-shaped clay pottery set for tea, snacks, or display in a warm natural interior.'),
  ('Pashmina Scarf', 'pashmina-scarf', 'Traditional Clothing', 'Local', 4200, 'Aama Craft House', 'Kathmandu', 4.9, 9, 980, 'Active', 'https://commons.wikimedia.org/wiki/Special:FilePath/Pashmina09.jpg?width=900', 'Elegant pashmina scarf with a soft handfeel and refined border detail.'),
  ('Wooden Carved Mask', 'wooden-carved-mask', 'Bamboo & Wood Products', 'Cultural', 2400, 'Himalayan Lokta Studio', 'Lalitpur', 4.6, 7, 335, 'Active', 'https://commons.wikimedia.org/wiki/Special:FilePath/Nepalese%20Typical%20Rai%20man%20and%20women%20mask%20Hand%20carved%20Wooden%20Mask%20laughing%20ritual%20Tribal%20Vintage%20wood%20Art.jpg?width=900', 'Decorative wooden mask carved by local artisans and finished with earthy natural tones.'),
  ('Local Spice Box', 'local-spice-box', 'Local Food', 'Local', 1150, 'Pokhara Organic Pantry', 'Biratnagar', 4.8, 28, 505, 'Active', 'https://commons.wikimedia.org/wiki/Special:FilePath/Tole%20Spice%20Box.jpg?width=900', 'Curated Nepali spice box for everyday cooking, gifting, and discovering regional flavors.')
on conflict (slug) do update
set category = excluded.category,
    type = excluded.type,
    price = excluded.price,
    seller_name = excluded.seller_name,
    location = excluded.location,
    rating = excluded.rating,
    stock = excluded.stock,
    views = excluded.views,
    status = excluded.status,
    image_url = excluded.image_url,
    description = excluded.description;
