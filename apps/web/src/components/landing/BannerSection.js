"use client";

import { usePortalContent } from "@/hooks/usePortalContent";

export default function BannerSection() {
  const { banner } = usePortalContent();

  if (!banner.enabled) {
    return null;
  }

  return (
    <section className="px-4 pb-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 rounded-[2rem] border border-amber-100 bg-[#fff9e6] p-5 shadow-xl shadow-amber-900/5 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-amber-700">
            Banner Informasi
          </p>
          <h2 className="mt-2 font-heading text-2xl font-bold text-[#0f172a]">
            {banner.title}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            {banner.description}
          </p>
        </div>
        <a
          href="#kegiatan"
          className="rounded-full bg-[#0f172a] px-5 py-3 text-center text-sm font-bold text-white"
        >
          {banner.actionText}
        </a>
      </div>
    </section>
  );
}
