create extension if not exists "pgcrypto";

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portal-assets',
  'portal-assets',
  true,
  4194304,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create type app_role as enum (
  'Super Admin',
  'Admin Masjid',
  'Bendahara',
  'Admin Media',
  'Editor Portal',
  'Viewer'
);

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid references auth.users(id) on delete cascade,
  auth_email text not null unique,
  username text not null unique,
  full_name text not null,
  role app_role not null default 'Viewer',
  status text not null default 'Aktif',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.portal_content (
  id text primary key default 'default',
  content jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_profile_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger portal_content_set_updated_at
before update on public.portal_content
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.portal_content enable row level security;
alter table public.audit_logs enable row level security;

create policy "Profiles are readable by authenticated users"
on public.profiles for select
to authenticated
using (true);

create policy "Portal content is readable by everyone"
on public.portal_content for select
to anon, authenticated
using (true);

create policy "Audit logs are readable by authenticated users"
on public.audit_logs for select
to authenticated
using (true);

create policy "Portal assets are publicly readable"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'portal-assets');

create policy "Authenticated users can upload portal assets"
on storage.objects for insert
to authenticated
with check (bucket_id = 'portal-assets');

create policy "Authenticated users can update portal assets"
on storage.objects for update
to authenticated
using (bucket_id = 'portal-assets')
with check (bucket_id = 'portal-assets');

insert into public.portal_content (id, content)
values (
  'default',
  '{
    "hero": {
      "eyebrow": "Portal informasi dan manajemen masjid",
      "title": "Kegiatan masjid, transparansi kas, dan informasi jamaah dalam satu portal.",
      "subtitle": "Akses jadwal sholat, pengumuman terbaru, agenda kajian, dan laporan kas masjid dengan tampilan yang rapi, jelas, dan mudah dibaca jamaah.",
      "primaryButton": "Lihat Kegiatan",
      "secondaryButton": "Jadwal Sholat",
      "image": "https://images.unsplash.com/photo-1564769662533-4f00a87b4056?auto=format&fit=crop&w=1200&q=85",
      "highlightLabel": "Informasi berikutnya",
      "highlightText": "Sholat Maghrib 18:16 WIB"
    },
    "homepage": {
      "quickStats": [
        { "label": "Total Kegiatan", "value": "28", "note": "Agenda aktif", "icon": "01" },
        { "label": "Kas Bulan Ini", "value": "Rp 24,8 jt", "note": "Saldo tersedia", "icon": "02" },
        { "label": "Jamaah Jumat", "value": "1.240", "note": "Estimasi pekan lalu", "icon": "03" },
        { "label": "Sholat Berikutnya", "value": "Maghrib", "note": "18:16 WIB", "icon": "04" }
      ]
    },
    "banner": {
      "enabled": true,
      "title": "Pengumuman Jumat Berkah",
      "description": "Donasi konsumsi Jumat Berkah dibuka setiap pekan melalui bendahara masjid.",
      "actionText": "Lihat Pengumuman"
    },
    "footer": {
      "title": "Masjid Al Ikhlas",
      "description": "Portal informasi kegiatan, jadwal sholat, dan transparansi kas untuk jamaah.",
      "address": "Jl. Melati Raya No. 12, Pekanbaru, Riau",
      "phone": "0812-3456-7890",
      "social": "Instagram | Facebook",
      "mapLabel": "Peta lokasi masjid",
      "copyright": "Copyright 2026 Masjid Al Ikhlas. Semua hak dilindungi."
    },
    "mosqueInfo": {
      "eyebrow": "Tentang Masjid",
      "title": "Rumah ibadah, pusat ilmu, dan ruang kebersamaan warga.",
      "description": "Masjid Al Ikhlas berdiri sebagai pusat kegiatan ibadah dan sosial masyarakat. Dengan semangat pelayanan, masjid ini terus menguatkan program kajian, pendidikan, kepedulian, dan transparansi pengelolaan amanah jamaah.",
      "vision": "Menjadi masjid yang makmur, terbuka, dan bermanfaat untuk seluruh jamaah.",
      "mission": "Menguatkan ibadah, pendidikan, sosial, dan pengelolaan kas yang amanah.",
      "address": "Jl. Melati Raya No. 12, Pekanbaru, Riau",
      "image": "https://images.unsplash.com/photo-1512632578888-169bbbc64f33?auto=format&fit=crop&w=1100&q=80"
    }
  }'::jsonb
)
on conflict (id) do nothing;

insert into public.profiles (
  id,
  auth_email,
  username,
  full_name,
  role,
  status
)
values (
  '00000000-0000-0000-0000-000000000001',
  'superadmin@masjid.local',
  'superadmin',
  'Ahmad Fauzi',
  'Super Admin',
  'Aktif'
)
on conflict (username) do nothing;
