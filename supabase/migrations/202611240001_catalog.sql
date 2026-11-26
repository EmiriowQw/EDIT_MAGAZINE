create table public.catalog_owners (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.catalog_owners enable row level security;
revoke all on public.catalog_owners from anon, authenticated;

create function public.is_catalog_owner()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.catalog_owners where user_id = (select auth.uid()));
$$;
revoke all on function public.is_catalog_owner() from public;
grant execute on function public.is_catalog_owner() to authenticated;

create table public.catalog_products (
  id text primary key,
  slug text not null unique,
  data jsonb not null,
  status text not null check (status in ('draft', 'published', 'archived')),
  version integer not null check (version > 0),
  check ((jsonb_typeof(data) = 'object' and data->>'id' = id and data->>'slug' = slug) is true),
  check ((jsonb_typeof(data->'price') = 'number' and data->>'price' ~ '^[0-9]{1,9}$') is true)
);
create index catalog_products_public on public.catalog_products(slug) where status = 'published';
alter table public.catalog_products enable row level security;
revoke all on public.catalog_products from anon, authenticated;
grant select on public.catalog_products to anon, authenticated;
grant insert, update on public.catalog_products to authenticated;
create policy "Public catalog" on public.catalog_products for select to anon, authenticated
  using (status = 'published');
create policy "Owners manage products" on public.catalog_products for all to authenticated
  using ((select public.is_catalog_owner())) with check ((select public.is_catalog_owner()));

create table public.catalog_photos (
  id uuid primary key,
  product_id text not null references public.catalog_products(id) on delete cascade
);
create index catalog_photos_product on public.catalog_photos(product_id);
alter table public.catalog_photos enable row level security;
revoke all on public.catalog_photos from anon, authenticated;
grant select on public.catalog_photos to anon, authenticated;
grant insert, delete on public.catalog_photos to authenticated;
create policy "Published photos" on public.catalog_photos for select to anon, authenticated
  using (exists (select 1 from public.catalog_products p where p.id = product_id and p.status = 'published'));
create policy "Owners manage photo links" on public.catalog_photos for all to authenticated
  using ((select public.is_catalog_owner())) with check ((select public.is_catalog_owner()));

create table public.catalog_content (
  kind text not null check (kind in ('category', 'collection', 'settings')),
  slug text not null,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  sort_order integer not null default 0,
  primary key (kind, slug)
);
alter table public.catalog_content enable row level security;
revoke all on public.catalog_content from anon, authenticated;
grant select on public.catalog_content to anon, authenticated;
grant insert, update on public.catalog_content to authenticated;
create policy "Read storefront content" on public.catalog_content for select to anon, authenticated using (true);
create policy "Owners manage storefront content" on public.catalog_content for all to authenticated
  using ((select public.is_catalog_owner())) with check ((select public.is_catalog_owner()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('edit-catalog', 'edit-catalog', false, 4194304, array['image/webp']),
  ('edit-uploads', 'edit-uploads', false, 6291456, array['image/jpeg','image/png','image/webp']);

create policy "Read published catalog images" on storage.objects for select to anon, authenticated
  using (bucket_id = 'edit-catalog' and exists (
    select 1 from public.catalog_photos p where p.id::text || '.webp' = name
  ));
create policy "Read storefront cover images" on storage.objects for select to anon, authenticated
  using (bucket_id = 'edit-catalog' and exists (
    select 1 from public.catalog_content c
    where coalesce(c.data->>'image', c.data->>'logo') = '/catalog-media/' || split_part(name, '.', 1)
  ));
create policy "Owners manage catalog images" on storage.objects for all to authenticated
  using (bucket_id = 'edit-catalog' and (select public.is_catalog_owner()))
  with check (bucket_id = 'edit-catalog' and (select public.is_catalog_owner()));
create policy "Owners manage their staging images" on storage.objects for all to authenticated
  using (bucket_id = 'edit-uploads' and (select public.is_catalog_owner()) and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'edit-uploads' and (select public.is_catalog_owner()) and (storage.foldername(name))[1] = (select auth.uid())::text);

create function public.save_catalog_product(
  product_data jsonb, product_status text, expected_version integer, keep_photos uuid[], new_photos uuid[]
)
returns uuid[] language plpgsql set search_path = '' as $$
declare
  target_id text := product_data->>'id';
  changed integer;
  removed uuid[];
begin
  if not public.is_catalog_owner() then raise insufficient_privilege; end if;
  if expected_version = 0 then
    insert into public.catalog_products (id, slug, data, status, version)
    values (target_id, product_data->>'slug', product_data, product_status, 1)
    on conflict (id) do nothing;
  else
    update public.catalog_products as p set data = product_data, status = product_status, version = p.version + 1
    where p.id = target_id and p.version = expected_version;
  end if;
  get diagnostics changed = row_count;
  if changed = 0 then return null; end if;
  with deleted as (
    delete from public.catalog_photos as photo
    where photo.product_id = target_id and not (photo.id = any(keep_photos))
    returning photo.id
  ) select coalesce(array_agg(id), array[]::uuid[]) into removed from deleted;
  insert into public.catalog_photos (id, product_id)
  select photo_id, target_id from unnest(new_photos) as photo(photo_id);
  return removed;
end;
$$;
revoke all on function public.save_catalog_product(jsonb,text,integer,uuid[],uuid[]) from public;
grant execute on function public.save_catalog_product(jsonb,text,integer,uuid[],uuid[]) to authenticated;
