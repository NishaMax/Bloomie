create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  slug text not null unique,
  description text not null default '' check (char_length(description) <= 500),
  price_lkr integer not null check (price_lkr > 0),
  image_url text not null,
  occasions text[] not null default '{}',
  featured boolean not null default false,
  is_published boolean not null default true,
  is_sold_out boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.products enable row level security;

revoke all on public.admin_users from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

create or replace function public.is_bloomie_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_bloomie_admin() from public;
grant execute on function public.is_bloomie_admin() to anon, authenticated;

drop policy if exists "Public can view published products" on public.products;
create policy "Public can view published products"
  on public.products for select
  to anon, authenticated
  using (is_published or (select public.is_bloomie_admin()));

drop policy if exists "Bloomie admins can add products" on public.products;
create policy "Bloomie admins can add products"
  on public.products for insert
  to authenticated
  with check ((select public.is_bloomie_admin()));

drop policy if exists "Bloomie admins can update products" on public.products;
create policy "Bloomie admins can update products"
  on public.products for update
  to authenticated
  using ((select public.is_bloomie_admin()))
  with check ((select public.is_bloomie_admin()));

drop policy if exists "Bloomie admins can delete products" on public.products;
create policy "Bloomie admins can delete products"
  on public.products for delete
  to authenticated
  using ((select public.is_bloomie_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('products', 'products', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "Public can view bouquet images" on storage.objects;
create policy "Public can view bouquet images"
  on storage.objects for select
  to public
  using (bucket_id = 'products');

drop policy if exists "Bloomie admins can upload bouquet images" on storage.objects;
create policy "Bloomie admins can upload bouquet images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'products' and (select public.is_bloomie_admin()));

drop policy if exists "Bloomie admins can update bouquet images" on storage.objects;
create policy "Bloomie admins can update bouquet images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'products' and (select public.is_bloomie_admin()))
  with check (bucket_id = 'products' and (select public.is_bloomie_admin()));

drop policy if exists "Bloomie admins can delete bouquet images" on storage.objects;
create policy "Bloomie admins can delete bouquet images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'products' and (select public.is_bloomie_admin()));

insert into public.products (name, slug, description, price_lkr, image_url, occasions, featured, sort_order)
values
  ('Crimson Rose Bouquet', 'crimson-rose-bouquet', 'Handmade red roses wrapped in ivory paper with gold details.', 600, '/products/crimson-rose-960.webp', array['Birthday', 'Anniversary', 'Proposal'], false, 1),
  ('Blue Daydream Bouquet', 'blue-daydream-bouquet', 'Handmade blue and pale-blue blooms with green accents and gold-edged wrapping.', 1200, '/products/blue-daydream-960.webp', array['Birthday', 'Graduation', 'Celebration'], true, 2),
  ('Blush Celebration Bouquet', 'blush-celebration-bouquet', 'A full, bright pink, blush, and ivory handmade bouquet.', 1200, '/products/blush-celebration-960.webp', array['Birthday', 'Wedding', 'Celebration'], true, 3),
  ('Ruby & Ivory Bouquet', 'ruby-and-ivory-bouquet', 'A red-and-white handmade arrangement with bold lily-style blooms and green accents.', 1500, '/products/ruby-ivory-960.webp', array['Wedding', 'Proposal', 'Anniversary'], false, 4)
on conflict (slug) do nothing;