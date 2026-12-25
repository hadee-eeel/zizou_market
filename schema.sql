create table admins(user_id uuid primary key references auth.users on delete cascade);
alter table admins enable row level security;
create function is_admin() returns boolean language sql security definer set search_path=public as
$$ select exists(select 1 from admins where user_id=auth.uid()) $$;
create table categories(id uuid primary key default gen_random_uuid(),name text not null,slug text unique not null check(slug~'^[a-z0-9-]+$'),image text,sort int not null default 0);
create table products(id uuid primary key default gen_random_uuid(),name text not null,description text not null default '',price int not null check(price>=0),stock int not null default 0 check(stock>=0),
 category_id uuid not null references categories,audience text not null default 'Unisexe' check(audience in('Homme','Femme','Unisexe')),available bool not null default true,
 is_best bool not null default false,is_new bool not null default false,is_featured bool not null default false,images text[] not null default '{}',variants text[] not null default '{}',
 created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table settings(id int primary key check(id=1),data jsonb not null default '{}');
insert into settings(id) values(1);
insert into categories(name,slug,sort) values('Montres homme','montres-homme',1),('Montres femme','montres-femme',2),('Montres de luxe','montres-luxe',3),('Bracelets','bracelets',4),('Bagues','bagues',5),('Accessoires','accessoires',6);
do $$ declare t text; begin foreach t in array array['categories','products','settings'] loop
 execute format('alter table %I enable row level security',t);
 execute format('create policy read on %I for select using(true)',t);
 execute format('create policy admin on %I for all to authenticated using(is_admin()) with check(is_admin())',t);
end loop; end $$;
grant usage on schema public to anon,authenticated;
grant select on categories,products,settings to anon,authenticated;
grant insert,update,delete on categories,products,settings to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('media','media',true,5242880,array['image/jpeg']);
create policy media_admin on storage.objects for all to authenticated using(bucket_id='media' and public.is_admin()) with check(bucket_id='media' and public.is_admin());
