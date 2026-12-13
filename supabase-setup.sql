create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  category text not null check (char_length(category) between 1 and 50),
  price integer not null check (price > 0),
  image_url text not null,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

drop policy if exists "Anyone can view products" on public.products;
create policy "Anyone can view products"
  on public.products for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can add products" on public.products;
create policy "Admin can add products"
  on public.products for insert
  to authenticated
  with check (lower((select auth.jwt() ->> 'email')) = 'ADMIN_EMAIL_HERE');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('products', 'products', true, 5242880, array['image/jpeg'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can view product photos" on storage.objects;
create policy "Anyone can view product photos"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'products');

drop policy if exists "Admin can upload product photos" on storage.objects;
create policy "Admin can upload product photos"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'products'
    and lower((select auth.jwt() ->> 'email')) = 'ADMIN_EMAIL_HERE'
  );
