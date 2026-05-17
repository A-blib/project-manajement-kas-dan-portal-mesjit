"use client";

import { useEffect, useState } from "react";
import { roleAccess } from "@/data/auth";
import { canPerformAction } from "@system-mosque/auth/rbac";
import {
  createFallbackUser,
  deleteFallbackUser,
  getFallbackUsers,
  updateFallbackUser,
} from "@/lib/fallbackUsers";

const roleOptions = [
  "Super Admin",
  "Admin Masjid",
  "Bendahara",
  "Admin Media",
  "Editor Portal",
  "Viewer",
];

const statusOptions = ["Aktif", "Nonaktif", "Read Only"];

const emptyForm = {
  name: "",
  username: "",
  email: "",
  password: "",
  role: "Admin Masjid",
  status: "Aktif",
};

export default function UserManagementPanel({ currentUser }) {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingUser, setEditingUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const isEditing = Boolean(editingUser);
  const canManageUsers = canPerformAction(currentUser?.role, "manage-users");

  useEffect(() => {
    let isMounted = true;

    fetch("/api/users")
      .then((response) => response.json())
      .then((result) => {
        if (isMounted) {
          setUsers(
            result.source === "fallback" ? getFallbackUsers() : result.users || [],
          );
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setMessage("");
  }

  function openCreateForm() {
    if (!canManageUsers) {
      setMessage("Role kamu tidak memiliki izin untuk menambah user.");
      return;
    }

    setEditingUser(null);
    setForm(emptyForm);
    setIsFormOpen(true);
    setMessage("");
  }

  function openEditForm(user) {
    if (!canManageUsers) {
      setMessage("Role kamu tidak memiliki izin untuk mengedit user.");
      return;
    }

    setEditingUser(user);
    setForm({
      name: user.name,
      username: user.username,
      email: user.email || "",
      password: "",
      role: user.role,
      status: user.status || "Aktif",
    });
    setIsFormOpen(true);
    setMessage("");
  }

  function closeForm() {
    setEditingUser(null);
    setForm(emptyForm);
    setIsFormOpen(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setMessage("");

    try {
      if (!canManageUsers) {
        throw new Error("Role kamu tidak memiliki izin untuk mengelola user.");
      }

      if (isEditing) {
        await handleUpdateUser();
      } else {
        await handleCreateUser();
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCreateUser() {
    const response = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Gagal membuat user.");
    }

    if (result.source === "fallback") {
      createFallbackUser(form);
      setUsers(getFallbackUsers());
    } else {
      setUsers((current) => [result.user, ...current]);
    }

    closeForm();
    setMessage(
      result.source === "fallback"
        ? "Mode development: user tersimpan lokal dan sudah bisa dipakai login di browser ini."
        : "User berhasil dibuat. Berikan username dan password ke user terkait.",
    );
  }

  async function handleUpdateUser() {
    const response = await fetch(`/api/users/${editingUser.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Gagal mengubah user.");
    }

    if (result.source === "fallback") {
      const updatedUser = updateFallbackUser(editingUser.id, form);
      setUsers((current) =>
        current.map((user) =>
          String(user.id) === String(editingUser.id) ? updatedUser : user,
        ),
      );
    } else {
      setUsers((current) =>
        current.map((user) =>
          String(user.id) === String(editingUser.id) ? result.user : user,
        ),
      );
    }

    closeForm();
    setMessage("User berhasil diperbarui.");
  }

  async function handleDeleteUser() {
    if (!deleteTarget) {
      return;
    }

    setIsSaving(true);
    setMessage("");

    try {
      if (!canManageUsers) {
        throw new Error("Role kamu tidak memiliki izin untuk menghapus user.");
      }

      const response = await fetch(`/api/users/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal menghapus user.");
      }

      if (result.source === "fallback") {
        deleteFallbackUser(deleteTarget.id);
      }

      setUsers((current) =>
        current.filter((user) => String(user.id) !== String(deleteTarget.id)),
      );
      setDeleteTarget(null);
      setMessage("User berhasil dihapus.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white bg-white p-6 shadow-xl shadow-slate-950/5">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="section-eyebrow">User Management</p>
            <h2 className="mt-3 font-heading text-3xl font-bold">
              Akun internal dibuat oleh super admin.
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
              Tambah, edit, dan hapus akun pengurus yang punya akses ke sistem.
              Minimal satu super admin harus tetap tersedia.
            </p>
            {!canManageUsers ? (
              <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-bold text-amber-700">
                Role kamu hanya bisa melihat data user. Aksi tambah, edit, dan
                hapus dibatasi untuk super admin.
              </p>
            ) : null}
          </div>
          <button
            onClick={isFormOpen ? closeForm : openCreateForm}
            disabled={!canManageUsers}
            className="rounded-full bg-[#065f46] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-900/20"
          >
            {isFormOpen ? "Tutup Form" : "Tambah User"}
          </button>
        </div>

        {message ? (
          <p className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-bold text-[#065f46]">
            {message}
          </p>
        ) : null}

        {isFormOpen ? (
          <form
            onSubmit={handleSubmit}
            className="mt-6 grid gap-4 rounded-3xl border border-slate-100 bg-slate-50 p-4 md:grid-cols-2"
          >
            <TextInput
              label="Nama Lengkap"
              value={form.name}
              onChange={(value) => updateForm("name", value)}
            />
            <TextInput
              label="Username"
              value={form.username}
              onChange={(value) => updateForm("username", value)}
            />
            <TextInput
              label="Email Auth"
              type="email"
              value={form.email}
              onChange={(value) => updateForm("email", value)}
            />
            <TextInput
              label={isEditing ? "Password Baru (opsional)" : "Password Awal"}
              type="password"
              required={!isEditing}
              value={form.password}
              onChange={(value) => updateForm("password", value)}
            />
            <SelectInput
              label="Role"
              value={form.role}
              options={roleOptions}
              onChange={(value) => updateForm("role", value)}
            />
            <SelectInput
              label="Status"
              value={form.status}
              options={statusOptions}
              onChange={(value) => updateForm("status", value)}
            />
            <div className="flex items-end gap-3 md:col-span-2">
              <button
                disabled={isSaving}
                className="h-12 flex-1 rounded-full bg-[#0f172a] px-5 text-sm font-bold text-white"
              >
                {isSaving
                  ? "Menyimpan..."
                  : isEditing
                    ? "Simpan Perubahan"
                    : "Buat User"}
              </button>
              {isEditing ? (
                <button
                  type="button"
                  onClick={closeForm}
                  className="h-12 rounded-full border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700"
                >
                  Batal
                </button>
              ) : null}
            </div>
          </form>
        ) : null}

        <div className="mt-8 overflow-x-auto rounded-3xl border border-slate-100">
          <div className="min-w-[760px]">
            <div className="grid grid-cols-[1.2fr_1fr_0.8fr_1fr] bg-slate-50 px-4 py-3 text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
              <span>Nama</span>
              <span>Role</span>
              <span>Status</span>
              <span>Aksi</span>
            </div>
            {isLoading ? (
              <div className="px-4 py-6 text-sm font-semibold text-slate-500">
                Memuat user...
              </div>
            ) : null}
            {!isLoading && users.length === 0 ? (
              <div className="px-4 py-6 text-sm font-semibold text-slate-500">
                Belum ada user internal.
              </div>
            ) : null}
            {users.map((user) => (
              <div
                key={user.id}
                className="grid grid-cols-[1.2fr_1fr_0.8fr_1fr] items-center border-t border-slate-100 px-4 py-4 text-sm"
              >
                <div>
                  <p className="font-bold">{user.name}</p>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    @{user.username}
                  </p>
                </div>
                <span className="font-semibold text-slate-600">
                  {user.role}
                </span>
                <span className="font-semibold text-[#065f46]">
                  {user.status}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => openEditForm(user)}
                    disabled={!canManageUsers}
                    className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-[#065f46]"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteTarget(user)}
                    disabled={!canManageUsers}
                    className="rounded-full bg-red-50 px-4 py-2 text-xs font-bold text-red-600"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {roleAccess.map((role) => (
          <article
            key={role.role}
            className="rounded-3xl border border-white bg-white p-5 shadow-xl shadow-slate-950/5"
          >
            <h3 className="font-heading text-lg font-bold">{role.role}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {role.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {role.access.map((item) => (
                <span
                  key={item}
                  className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#065f46]"
                >
                  {item}
                </span>
              ))}
            </div>
          </article>
        ))}
      </section>

      {deleteTarget ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#0f172a]/50 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl shadow-slate-950/20">
            <p className="section-eyebrow">Konfirmasi Hapus</p>
            <h2 className="mt-3 font-heading text-2xl font-bold">
              Hapus user {deleteTarget.name}?
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Akun login dan profile user akan dihapus dari sistem. Aksi ini
              tidak bisa dibatalkan.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={handleDeleteUser}
                disabled={isSaving}
                className="flex-1 rounded-full bg-red-600 px-5 py-3 text-sm font-bold text-white"
              >
                {isSaving ? "Menghapus..." : "Ya, Hapus"}
              </button>
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function TextInput({
  label,
  type = "text",
  value,
  required = true,
  onChange,
}) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-700">{label}</span>
      <input
        type={type}
        value={value}
        required={required}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-[#065f46] focus:ring-4 focus:ring-emerald-100"
      />
    </label>
  );
}

function SelectInput({ label, value, options, onChange }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-700">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold outline-none transition focus:border-[#065f46] focus:ring-4 focus:ring-emerald-100"
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}
