export const defaultUsers = [
  {
    id: 1,
    name: "Ahmad Fauzi",
    username: "superadmin",
    email: "superadmin@masjid.local",
    password: "super123",
    role: "Super Admin",
    status: "Aktif",
  },
];

export const roleAccess = [
  {
    role: "Super Admin",
    description:
      "Akses penuh ke seluruh fitur sistem, termasuk user management dan pengaturan akses.",
    access: [
      "Dashboard",
      "Keuangan",
      "Kegiatan",
      "Galeri",
      "Portal Management",
      "Laporan",
      "User Management",
      "Pengaturan",
      "Notifikasi",
    ],
  },
  {
    role: "Admin Masjid",
    description:
      "Untuk sekretaris atau pengurus masjid yang mengelola operasional portal dan kegiatan.",
    access: [
      "Dashboard",
      "Kegiatan",
      "Galeri",
      "Portal Management",
      "Pengumuman",
      "Laporan",
    ],
  },
  {
    role: "Bendahara",
    description:
      "Fokus pada pencatatan pemasukan, pengeluaran, laporan keuangan, dan grafik kas.",
    access: [
      "Dashboard",
      "Input Pemasukan",
      "Input Pengeluaran",
      "Edit Transaksi",
      "Laporan Keuangan",
      "Grafik Kas",
    ],
  },
  {
    role: "Admin Media",
    description:
      "Untuk tim media yang mengelola galeri, banner, dan sebagian konten kegiatan.",
    access: ["Dashboard", "Galeri", "Kegiatan", "Banner", "Homepage"],
  },
  {
    role: "Editor Portal",
    description:
      "Fokus pada update konten portal seperti homepage, artikel, informasi masjid, dan pengumuman.",
    access: [
      "Dashboard",
      "Portal Management",
      "Homepage",
      "Banner",
      "Artikel",
      "Pengumuman",
    ],
  },
  {
    role: "Viewer",
    description:
      "Akses pengawasan dengan mode read only untuk melihat dashboard, laporan, dan kegiatan.",
    access: ["Dashboard", "Laporan", "Kegiatan"],
  },
];

export function authenticateUser(username, password) {
  return defaultUsers.find(
    (user) => user.username === username && user.password === password,
  );
}
