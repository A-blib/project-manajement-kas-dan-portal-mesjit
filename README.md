# System Mosque

Sistem manajemen dan portal masjid berbasis monorepo.

## Struktur

```txt
apps/
  web/      Next.js app untuk portal publik, auth, dan dashboard.
  api/      Reserved app untuk backend custom seperti webhook, cron, queue, email, dan export.
packages/
  auth/     Shared RBAC dan permission helper.
  config/   Shared config.
  types/    Shared domain types.
  ui/       Shared UI primitives.
  utils/    Shared utilities.
supabase/   Migration, policy, seed, dan edge function.
docs/       Dokumentasi internal.
scripts/    Automation scripts.
```

## Development

```bash
npm install
npm run dev
```

Web app berjalan dari `apps/web`, tetapi `.env.local` tetap berada di root.

## Supabase

Lihat:

- `docs/SUPABASE_ACTIVATION.md`
- `docs/BACKEND_ARCHITECTURE.md`
- `docs/ARCHITECTURE.md`

## Catatan Untuk AI Agent

Project ini adalah sistem manajemen dan portal masjid. Jangan mengubah arah
produk menjadi aplikasi umum. Semua fitur harus tetap berkaitan dengan:

- portal informasi masjid untuk publik
- dashboard internal pengurus
- manajemen kegiatan
- transparansi keuangan
- manajemen user dan role akses
- konten portal yang bisa diedit tanpa coding

Sebelum mengembangkan fitur baru, baca file berikut:

- `docs/ARCHITECTURE.md`
- `docs/BACKEND_ARCHITECTURE.md`
- `docs/SUPABASE_ACTIVATION.md`
- `packages/auth/src/rbac.js`
- `apps/web/src/data/dashboard.js`

Jangan halusinasi schema database, role, atau endpoint. Kalau fitur butuh data
baru, tambahkan migration di `supabase/migrations`, lalu gunakan alur:

```txt
Component -> API Route -> Repository/Service -> Supabase
```

Component dashboard tidak boleh langsung memanggil Supabase untuk operasi
server-sensitive. Secret key hanya boleh dipakai di server route, repository,
service, atau script backend.

## Arah Fitur Dashboard

Fitur yang sudah menjadi fokus utama:

- `Dashboard`: ringkasan sistem, aktivitas terbaru, dan kegiatan mendatang.
- `Portal Management`: edit hero, homepage, banner, footer, dan informasi
  masjid.
- `User Management`: super admin membuat, mengedit, menghapus user, dan
  mengatur role.
- `Logout`: keluar dari dashboard dan kembali ke portal publik.

Fitur dashboard yang belum dikembangkan harus mengikuti arah berikut:

### Keuangan

Tujuan fitur ini adalah mengelola transparansi kas masjid. Implementasi nanti
harus mencakup pemasukan, pengeluaran, kategori transaksi, saldo kas, grafik
kas, dan laporan keuangan.

Aturan akses:

- `Super Admin` bisa melihat dan mengelola semua data keuangan.
- `Bendahara` bisa input pemasukan, input pengeluaran, edit transaksi, dan
  melihat laporan/grafik kas.
- Role lain tidak boleh mengelola keuangan.

Data yang disarankan:

- `finance_transactions`
- `finance_categories`
- `finance_reports`

### Kegiatan

Tujuan fitur ini adalah mengelola agenda, kajian, pengumuman, dan event masjid.
Fitur minimal yang perlu dibuat: tambah kegiatan, edit kegiatan, hapus kegiatan,
status publikasi, tanggal, lokasi, poster, dan deskripsi.

Aturan akses:

- `Super Admin` dan `Admin Masjid` bisa mengelola semua kegiatan.
- `Admin Media` bisa menambah kegiatan dan mengelola konten media kegiatan.
- `Viewer` hanya read-only.

Data yang disarankan:

- `activities`
- `activity_categories`
- `announcements`

### Galeri

Tujuan fitur ini adalah mengelola dokumentasi visual kegiatan masjid. Upload
gambar harus memakai file dari perangkat user, lalu disimpan ke Supabase
Storage. Jangan gunakan input URL manual untuk aset utama.

Aturan akses:

- `Super Admin`, `Admin Masjid`, dan `Admin Media` bisa mengelola galeri.
- Role lain read-only atau tidak punya akses sesuai RBAC.

Data yang disarankan:

- `gallery_items`
- storage bucket `gallery-assets`

### Laporan

Tujuan fitur ini adalah menyediakan ringkasan kegiatan, keuangan, dan aktivitas
sistem. Laporan harus berbasis data nyata dari database, bukan angka statis.

Aturan akses:

- `Super Admin`, `Admin Masjid`, `Bendahara`, dan `Viewer` bisa melihat laporan
  sesuai batas role.
- Export PDF dapat ditempatkan di `apps/api` jika prosesnya berat atau butuh
  worker terpisah.

Data yang disarankan:

- query agregasi dari `finance_transactions`
- query agregasi dari `activities`
- `audit_logs`

### Pengaturan

Tujuan fitur ini adalah konfigurasi sistem internal, bukan tempat menaruh data
konten portal. Konten portal tetap di `Portal Management`.

Contoh pengaturan:

- profil masjid dasar
- timezone
- format mata uang
- preferensi notifikasi
- batasan jumlah super admin

Data yang disarankan:

- `system_settings`

### Notifikasi

Tujuan fitur ini adalah mengatur pemberitahuan internal, misalnya pengingat
kegiatan, update kas, approval konten, dan aktivitas user penting.

Aturan implementasi:

- Mulai dari notifikasi in-app sederhana.
- Email service atau automation dapat ditempatkan di `apps/api`.
- Jangan mengirim email langsung dari client component.

Data yang disarankan:

- `notifications`
- `notification_preferences`

## Aturan Kontribusi Teknis

- Simpan frontend di `apps/web`.
- Simpan backend custom/worker di `apps/api`.
- Simpan shared logic di `packages/*`.
- Simpan perubahan database di `supabase/migrations`.
- Simpan dokumentasi keputusan teknis di `docs`.
- Jangan commit `.env.local`, `.next`, `node_modules`, atau file secret lain.
- Jangan menambah role baru tanpa memperbarui `packages/auth/src/rbac.js` dan
  dokumentasi terkait.
- Jangan menghapus proteksi super admin tanpa alasan eksplisit.
- Jika membuat fitur baru, pastikan `npm run lint` dan `npm run build` tetap
  berhasil.
