# Backend Architecture

Project ini memakai Next.js App Router sebagai frontend dan backend ringan.
Supabase dipakai untuk database, auth, dan nanti bisa diperluas ke storage.

## Struktur Folder

```txt
apps/
  web/
    src/app/
    api/
      auth/resolve-username/route.js
      portal-content/route.js
      uploads/portal-image/route.js
      users/route.js
    src/lib/
    env.js
    supabase/
      admin.js
      browser.js
      server.js
    src/server/
    repositories/
      portalRepository.js
      userRepository.js
    services/
      uploadService.js
  api/
    src/
      index.js
supabase/
  migrations/
    001_initial_schema.sql
  policies/
  functions/
  seed/
```

## Alur Data

- Component tidak langsung menyentuh Supabase.
- Component memanggil API route.
- API route memanggil repository.
- Repository berkomunikasi dengan Supabase.
- Schema database disimpan di `supabase/migrations`.

## Environment

Copy `.env.example` menjadi `.env.local`, lalu isi:

```txt
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
```

Gunakan publishable key untuk client dan secret key hanya untuk server route.
Jangan expose secret key ke client component.

## Tables

- `profiles`: data user internal, username, email auth, role, status.
- `portal_content`: semua konten editable untuk portal publik.
- `storage.portal-assets`: bucket public untuk gambar portal seperti hero dan
  informasi masjid.
- `audit_logs`: ruang untuk mencatat aktivitas penting admin.

## Upload Gambar Portal

Portal Management tidak memakai input URL manual untuk gambar. User memilih file
dari perangkat, lalu API `POST /api/uploads/portal-image` mengupload file ke
Supabase Storage bucket `portal-assets`. Public URL dari file itu disimpan ke
`portal_content`.

## Catatan Auth

Login tetap memakai input username/password. Backend akan resolve username ke
email Auth lewat `profiles.auth_email`, lalu client melakukan Supabase Auth
`signInWithPassword`.

Saat Supabase belum dikonfigurasi, app masih memakai fallback demo agar tim bisa
lanjut develop UI tanpa blocker.
