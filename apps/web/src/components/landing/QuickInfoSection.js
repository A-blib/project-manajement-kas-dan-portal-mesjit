"use client";

import { usePortalContent } from "@/hooks/usePortalContent";

export default function QuickInfoSection() {
  const { homepage } = usePortalContent();

  return (
    <section className="px-4 pb-20">
      <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {homepage.quickStats.map((stat, index) => (
          <article
            key={stat.label}
            className="animate-fade-up rounded-3xl border border-white bg-white p-6 shadow-xl shadow-slate-950/5 transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-slate-950/10"
            style={{ animationDelay: `${index * 90}ms` }}
          >
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-xs font-black text-[#065f46]">
              {stat.icon}
            </span>
            <p className="mt-5 text-sm font-semibold text-slate-500">
              {stat.label}
            </p>
            <h3 className="mt-2 font-heading text-2xl font-bold text-[#0f172a]">
              {stat.value}
            </h3>
            <p className="mt-1 text-sm text-slate-500">{stat.note}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
