"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  activityChart,
  dashboardMenu,
  dashboardStats,
  upcomingActivities,
} from "@/data/dashboard";
import { clearSession, getStoredSession } from "@/lib/session";
import { hasSupabasePublicEnv } from "@/lib/env";
import { canAccessMenu, filterMenusByRole } from "@system-mosque/auth/rbac";
import { createClient } from "@/lib/supabase/browser";
import PortalManagementPanel from "./PortalManagementPanel";
import UserManagementPanel from "./UserManagementPanel";

export default function DashboardShell() {
  const router = useRouter();
  const [session, setSession] = useState(null);
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (hasSupabasePublicEnv()) {
        const supabase = createClient();

        supabase.auth.getUser().then(async ({ data }) => {
          if (!data.user) {
            router.replace("/login");
            return;
          }

          const response = await fetch("/api/auth/me");
          const result = await response.json();

          if (!response.ok || !result.user) {
            router.replace("/login");
            return;
          }

          setSession(result.user);
        });

        return;
      }

      const storedSession = getStoredSession();

      if (!storedSession) {
        router.replace("/login");
        return;
      }

      setSession(storedSession);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [router]);

  function handleLogout() {
    if (hasSupabasePublicEnv()) {
      const supabase = createClient();
      supabase.auth.signOut();
    }

    clearSession();
    router.replace("/");
  }

  if (!session) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f8fafc] text-sm font-semibold text-slate-500">
        Memeriksa akses dashboard...
      </div>
    );
  }

  const allowedMenus = filterMenusByRole(dashboardMenu, session.role);
  const resolvedActiveMenu = canAccessMenu(session.role, activeMenu)
    ? activeMenu
    : allowedMenus[0]?.id || "dashboard";
  const activeMenuData = allowedMenus.find(
    (menu) => menu.id === resolvedActiveMenu,
  );

  function handleChangeMenu(menuId) {
    if (canAccessMenu(session.role, menuId)) {
      setActiveMenu(menuId);
    }
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] lg:flex">
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-slate-200 bg-white px-5 py-6 lg:flex">
        <DashboardBrand />
        <DashboardNav
          activeMenu={resolvedActiveMenu}
          menus={allowedMenus}
          onChangeMenu={handleChangeMenu}
          onLogout={() => setIsLogoutOpen(true)}
        />
        <UserPanel user={session} onLogout={() => setIsLogoutOpen(true)} />
      </aside>

      <div className="min-w-0 flex-1">
        <Topbar
          user={session}
          activeMenu={activeMenuData}
          activeMenuId={resolvedActiveMenu}
          menus={allowedMenus}
          onChangeMenu={handleChangeMenu}
          onLogout={() => setIsLogoutOpen(true)}
        />

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {resolvedActiveMenu === "dashboard" ? <DashboardHome /> : null}
          {resolvedActiveMenu === "portal" ? (
            <PortalManagementPanel currentUser={session} />
          ) : null}
          {resolvedActiveMenu === "users" ? (
            <UserManagementPanel currentUser={session} />
          ) : null}
          {!["dashboard", "portal", "users"].includes(resolvedActiveMenu) ? (
            <PlaceholderSection menu={activeMenuData} />
          ) : null}
        </main>
      </div>

      {isLogoutOpen ? (
        <LogoutModal
          onCancel={() => setIsLogoutOpen(false)}
          onConfirm={handleLogout}
        />
      ) : null}
    </div>
  );
}

function DashboardBrand() {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#065f46] text-sm font-bold text-white">
        MI
      </span>
      <div>
        <p className="font-heading text-lg font-bold">Masjid Al Ikhlas</p>
        <p className="text-xs font-semibold text-slate-500">
          Management System
        </p>
      </div>
    </div>
  );
}

function DashboardNav({ activeMenu, menus, onChangeMenu, onLogout }) {
  return (
    <nav className="mt-8 flex-1 space-y-1">
      {menus.map((menu) => (
        <button
          key={menu.id}
          onClick={() => onChangeMenu(menu.id)}
          className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-bold transition ${
            activeMenu === menu.id
              ? "bg-[#065f46] text-white shadow-lg shadow-emerald-900/15"
              : "text-slate-600 hover:bg-emerald-50 hover:text-[#065f46]"
          }`}
        >
          {menu.label}
        </button>
      ))}
      <button
        onClick={onLogout}
        className="w-full rounded-2xl px-4 py-3 text-left text-sm font-bold text-red-600 transition hover:bg-red-50"
      >
        Log Out
      </button>
    </nav>
  );
}

function UserPanel({ user, onLogout }) {
  return (
    <div className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-[#0f172a] text-sm font-bold text-white">
          {user.name
            .split(" ")
            .map((item) => item[0])
            .slice(0, 2)
            .join("")}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{user.name}</p>
          <p className="truncate text-xs font-semibold text-slate-500">
            {user.role}
          </p>
        </div>
      </div>
      <button
        onClick={onLogout}
        className="mt-4 w-full rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-red-200 hover:text-red-600"
      >
        Log Out
      </button>
    </div>
  );
}

function Topbar({
  user,
  activeMenu,
  activeMenuId,
  menus,
  onChangeMenu,
  onLogout,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/85 px-4 py-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#065f46]">
            Dashboard
          </p>
          <h1 className="font-heading text-xl font-bold sm:text-2xl">
            {activeMenu?.label || "Dashboard"}
          </h1>
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <span className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-bold text-[#065f46]">
            {user.role}
          </span>
          <span className="text-sm font-semibold text-slate-600">
            {user.name}
          </span>
        </div>

        <details className="relative lg:hidden">
          <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full border border-slate-200 bg-white">
            <span className="hamburger-lines" />
          </summary>
          <div className="absolute right-0 top-14 max-h-[75vh] w-72 overflow-y-auto rounded-3xl border border-white bg-white p-3 shadow-2xl shadow-slate-950/10">
            {menus.map((menu) => (
              <button
                key={menu.id}
                onClick={() => onChangeMenu(menu.id)}
                className={`block w-full rounded-2xl px-4 py-3 text-left text-sm font-bold ${
                  activeMenuId === menu.id
                    ? "bg-[#065f46] text-white"
                    : "text-slate-600 hover:bg-emerald-50"
                }`}
              >
                {menu.label}
              </button>
            ))}
            <button
              onClick={onLogout}
              className="mt-2 w-full rounded-2xl px-4 py-3 text-left text-sm font-bold text-red-600 hover:bg-red-50"
            >
              Log Out
            </button>
          </div>
        </details>
      </div>
    </header>
  );
}

function DashboardHome() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((stat) => (
          <article
            key={stat.label}
            className="rounded-3xl border border-white bg-white p-5 shadow-xl shadow-slate-950/5"
          >
            <p className="text-sm font-bold text-slate-500">{stat.label}</p>
            <h2 className="mt-3 font-heading text-3xl font-bold">
              {stat.value}
            </h2>
            <p className="mt-2 text-sm text-slate-500">{stat.note}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <article className="rounded-[2rem] border border-white bg-white p-6 shadow-xl shadow-slate-950/5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="section-eyebrow">Aktivitas Terbaru</p>
              <h2 className="mt-2 font-heading text-2xl font-bold">
                Grafik aktivitas pekan ini.
              </h2>
            </div>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
              Stabil
            </span>
          </div>
          <div className="mt-8 flex h-72 items-end gap-3 rounded-3xl bg-slate-50 p-4">
            {activityChart.map((item) => (
              <div
                key={item.label}
                className="flex flex-1 flex-col items-center gap-3"
              >
                <div
                  className="w-full rounded-t-2xl bg-gradient-to-t from-[#065f46] to-emerald-300"
                  style={{ height: `${item.value}%` }}
                />
                <span className="text-xs font-bold text-slate-500">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-[2rem] border border-white bg-white p-6 shadow-xl shadow-slate-950/5">
          <p className="section-eyebrow">Kegiatan Mendatang</p>
          <h2 className="mt-2 font-heading text-2xl font-bold">
            Agenda terdekat.
          </h2>
          <div className="mt-6 space-y-4">
            {upcomingActivities.map((activity) => (
              <div
                key={activity.title}
                className="rounded-3xl border border-slate-100 bg-slate-50 p-4"
              >
                <h3 className="font-heading text-base font-bold">
                  {activity.title}
                </h3>
                <p className="mt-2 text-sm font-semibold text-slate-500">
                  {activity.date}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {activity.location}
                </p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}

function PlaceholderSection({ menu }) {
  return (
    <section className="rounded-[2rem] border border-white bg-white p-8 shadow-xl shadow-slate-950/5">
      <p className="section-eyebrow">{menu?.label}</p>
      <h2 className="mt-3 font-heading text-3xl font-bold">
        {menu?.description}
      </h2>
      <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
        Section ini sudah tersedia di navigasi dashboard, tetapi implementasi
        detailnya akan dikerjakan pada tahap berikutnya oleh tim.
      </p>
    </section>
  );
}

function LogoutModal({ onCancel, onConfirm }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#0f172a]/50 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl shadow-slate-950/20">
        <p className="section-eyebrow">Konfirmasi Logout</p>
        <h2 className="mt-3 font-heading text-2xl font-bold">
          Apakah kamu yakin ingin keluar?
        </h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Jika memilih ya, sesi dashboard akan ditutup dan kamu akan kembali ke
          portal website.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={onConfirm}
            className="flex-1 rounded-full bg-red-600 px-5 py-3 text-sm font-bold text-white"
          >
            Ya, Keluar
          </button>
          <button
            onClick={onCancel}
            className="flex-1 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700"
          >
            Tidak
          </button>
        </div>
      </div>
    </div>
  );
}
