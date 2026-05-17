# Supabase Activation

Ikuti langkah ini untuk mengaktifkan Supabase remote di project.

## 1. Buat `.env.local`

Copy `.env.example` menjadi `.env.local`, lalu isi key asli dari Supabase:

```txt
NEXT_PUBLIC_SUPABASE_URL=https://project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=publishable_or_anon_key
SUPABASE_SECRET_KEY=service_role_or_secret_key

SUPERADMIN_EMAIL=superadmin@masjid.local
SUPERADMIN_PASSWORD=super123
SUPERADMIN_USERNAME=superadmin
SUPERADMIN_NAME=Ahmad Fauzi
```

`SUPABASE_SECRET_KEY` hanya boleh ada di server dan jangan pernah dipakai di
client component.

## 2. Link Project Supabase

Login dan link repository ke Supabase project:

```bash
npx supabase login
npm run supabase:link -- --project-ref PROJECT_REF
```

Contoh: kalau URL project adalah `https://abcdxyz.supabase.co`, maka
`PROJECT_REF` adalah `abcdxyz`.

## 3. Push Migration

```bash
npm run supabase:push
```

Ini membuat tabel `profiles`, `portal_content`, `audit_logs`, storage bucket
`portal-assets`, policies, dan seed konten portal.

## 4. Seed Superadmin

```bash
npm run supabase:setup-superadmin
```

Script ini membuat akun Supabase Auth untuk superadmin dan menghubungkannya ke
tabel `profiles`.

## 5. Restart Next.js

```bash
npm run dev
```

Setelah env terbaca, app otomatis memakai Supabase. User baru dari menu User
Management akan dibuat sebagai Supabase Auth user dan profile, bukan fallback
local development.
