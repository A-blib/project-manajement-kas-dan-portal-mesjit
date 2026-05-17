export const rolePermissions = {
  "Super Admin": {
    menus: [
      "dashboard",
      "keuangan",
      "kegiatan",
      "galeri",
      "portal",
      "laporan",
      "users",
      "pengaturan",
      "notifikasi",
    ],
    actions: ["manage-users", "manage-portal", "manage-finance", "manage-content"],
  },
  "Admin Masjid": {
    menus: ["dashboard", "kegiatan", "galeri", "portal", "laporan"],
    actions: ["manage-portal", "manage-content"],
  },
  Bendahara: {
    menus: ["dashboard", "keuangan", "laporan"],
    actions: ["manage-finance"],
  },
  "Admin Media": {
    menus: ["dashboard", "kegiatan", "galeri", "portal"],
    actions: ["manage-content"],
  },
  "Editor Portal": {
    menus: ["dashboard", "portal"],
    actions: ["manage-portal"],
  },
  Viewer: {
    menus: ["dashboard", "laporan", "kegiatan"],
    actions: [],
  },
};

export function getRolePermissions(role) {
  return rolePermissions[role] || rolePermissions.Viewer;
}

export function canAccessMenu(role, menuId) {
  return getRolePermissions(role).menus.includes(menuId);
}

export function canPerformAction(role, action) {
  return getRolePermissions(role).actions.includes(action);
}

export function filterMenusByRole(menus, role) {
  return menus.filter((menu) => canAccessMenu(role, menu.id));
}
