"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authenticateFallbackUser } from "@/lib/fallbackUsers";
import { hasSupabasePublicEnv } from "@/lib/env";
import { storeSession } from "@/lib/session";
import { createClient } from "@/lib/supabase/browser";

export default function LoginForm() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");

  function handleChange(event) {
    setError("");
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (hasSupabasePublicEnv()) {
      try {
        const response = await fetch("/api/auth/resolve-username", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ username: form.username.trim() }),
        });

        if (!response.ok) {
          const result = await response.json();
          setError(result.message || "Username tidak memiliki akses aktif.");
          return;
        }

        const { email } = await response.json();
        const supabase = createClient();
        const { error: authError } = await supabase.auth.signInWithPassword({
          email,
          password: form.password,
        });

        if (authError) {
          setError("Username atau password tidak sesuai dengan akses internal.");
          return;
        }

        router.push("/dashboard");
        return;
      } catch {
        setError("Koneksi Supabase belum siap. Periksa konfigurasi .env.local.");
        return;
      }
    }

    const user = authenticateFallbackUser(form.username.trim(), form.password);

    if (!user) {
      setError("Username atau password tidak sesuai dengan akses internal.");
      return;
    }

    storeSession(user);
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] px-4 py-10 text-[#0f172a]">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-10 md:grid-cols-[0.9fr_1.1fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-[#065f46] text-sm font-bold text-white">
              MI
            </span>
            <span className="font-heading text-lg font-bold">
              Masjid Al Ikhlas
            </span>
          </Link>
          <p className="section-eyebrow mt-12">Internal Login</p>
          <h1 className="mt-4 font-heading text-4xl font-bold leading-tight sm:text-5xl">
            Akses khusus pengurus yang diberi wewenang.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
            Sistem ini tidak menyediakan registrasi publik. Username dan
            password diberikan oleh super admin kepada pengurus masjid sesuai
            role akses masing-masing.
          </p>
          <div className="mt-8 rounded-3xl border border-emerald-100 bg-white p-5 shadow-xl shadow-slate-950/5">
            <p className="text-sm font-bold text-[#065f46]">Akun demo</p>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              Super admin default: <strong>superadmin</strong> /{" "}
              <strong>super123</strong>
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-[2rem] border border-white bg-white p-6 shadow-2xl shadow-slate-950/10 sm:p-8"
        >
          <div className="mb-8">
            <h2 className="font-heading text-3xl font-bold">Masuk Dashboard</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Gunakan akun yang sudah dibuat oleh super admin.
            </p>
          </div>

          <label className="block">
            <span className="text-sm font-bold text-slate-700">Username</span>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-base outline-none transition focus:border-[#065f46] focus:bg-white focus:ring-4 focus:ring-emerald-100"
              placeholder="Masukkan username"
              required
            />
          </label>

          <label className="mt-5 block">
            <span className="text-sm font-bold text-slate-700">Password</span>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-base outline-none transition focus:border-[#065f46] focus:bg-white focus:ring-4 focus:ring-emerald-100"
              placeholder="Masukkan password"
              required
            />
          </label>

          {error ? (
            <p className="mt-5 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {error}
            </p>
          ) : null}

          <button className="mt-7 h-12 w-full rounded-full bg-[#065f46] px-5 text-sm font-bold text-white shadow-lg shadow-emerald-900/20 transition hover:bg-[#054e3a]">
            Login
          </button>

          <Link
            href="/"
            className="mt-4 block text-center text-sm font-semibold text-slate-500 transition hover:text-[#065f46]"
          >
            Kembali ke portal
          </Link>
        </form>
      </div>
    </div>
  );
}
