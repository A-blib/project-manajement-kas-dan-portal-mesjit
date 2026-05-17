"use client";

import Image from "next/image";
import { usePortalContent } from "@/hooks/usePortalContent";

export default function HeroSection() {
  const { hero } = usePortalContent();

  return (
    <section id="home" className="relative px-4 pb-16 pt-32 md:pb-24 md:pt-40">
      <div className="absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(circle_at_top_left,rgba(6,95,70,0.14),transparent_34%),linear-gradient(180deg,#ecfdf5_0%,rgba(248,250,252,0)_80%)]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1fr_0.9fr]">
        <div className="animate-fade-up text-center md:text-left">
          <span className="inline-flex rounded-full border border-emerald-200 bg-white/80 px-4 py-2 text-sm font-semibold text-[#065f46] shadow-sm">
            {hero.eyebrow}
          </span>
          <h1 className="mt-6 font-heading text-4xl font-bold leading-tight text-[#0f172a] sm:text-5xl lg:text-6xl">
            {hero.title}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600 md:mx-0">
            {hero.subtitle}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row md:justify-start">
            <a
              href="#kegiatan"
              className="rounded-full bg-[#065f46] px-6 py-3.5 text-center text-sm font-bold text-white shadow-lg shadow-emerald-900/20 transition hover:-translate-y-0.5 hover:bg-[#054e3a]"
            >
              {hero.primaryButton}
            </a>
            <a
              href="#jadwal"
              className="rounded-full border border-slate-200 bg-white px-6 py-3.5 text-center text-sm font-bold text-[#0f172a] shadow-sm transition hover:-translate-y-0.5 hover:border-[#d4af37]"
            >
              {hero.secondaryButton}
            </a>
          </div>
        </div>

        <div className="animate-fade-up animation-delay-150">
          <div className="relative overflow-hidden rounded-[2rem] shadow-2xl shadow-emerald-950/20">
            <Image
              src={hero.image}
              alt="Bangunan masjid"
              width={1200}
              height={960}
              priority
              className="h-[380px] w-full object-cover sm:h-[480px]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/70 via-[#065f46]/15 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 rounded-3xl border border-white/20 bg-white/15 p-5 text-white backdrop-blur-md">
              <p className="text-sm font-semibold text-emerald-50">
                {hero.highlightLabel}
              </p>
              <p className="mt-1 font-heading text-2xl font-bold">
                {hero.highlightText}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
