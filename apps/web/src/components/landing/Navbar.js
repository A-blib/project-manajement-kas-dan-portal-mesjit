import Link from "next/link";
import { navItems } from "@/data/landing";

export default function Navbar() {
  return (
    <header className="fixed left-0 right-0 top-4 z-50 px-4">
      <nav className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-white/70 bg-white/75 px-4 py-3 shadow-lg shadow-emerald-950/5 backdrop-blur-xl transition-all duration-300 md:px-6">
        <a href="#home" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[#065f46] text-sm font-bold text-white">
            MI
          </span>
          <span className="font-heading text-base font-bold text-[#0f172a]">
            Masjid Al Ikhlas
          </span>
        </a>

        <div className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
          {navItems.map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              className="transition-colors hover:text-[#065f46]"
            >
              {item}
            </a>
          ))}
        </div>

        <Link
          href="/login"
          className="hidden rounded-full bg-[#065f46] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-900/20 transition hover:bg-[#054e3a] md:inline-flex"
        >
          Login
        </Link>

        <details className="group relative md:hidden">
          <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-slate-200 bg-white text-[#0f172a]">
            <span className="hamburger-lines" />
          </summary>
          <div className="absolute right-0 top-14 w-56 rounded-3xl border border-white/80 bg-white p-3 shadow-2xl shadow-slate-950/10">
            {navItems.map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="block rounded-2xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#065f46]"
              >
                {item}
              </a>
            ))}
            <Link
              href="/login"
              className="mt-2 block w-full rounded-full bg-[#065f46] px-4 py-3 text-center text-sm font-semibold text-white"
            >
              Login
            </Link>
          </div>
        </details>
      </nav>
    </header>
  );
}
