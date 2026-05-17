"use client";

import Image from "next/image";
import { usePortalContent } from "@/hooks/usePortalContent";

export default function AboutSection() {
  const { mosqueInfo } = usePortalContent();

  return (
    <section className="px-4 py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[0.95fr_1.05fr]">
        <div className="overflow-hidden rounded-[2rem] shadow-2xl shadow-slate-950/10">
          <Image
            src={mosqueInfo.image}
            alt="Interior masjid"
            width={1100}
            height={840}
            className="h-[420px] w-full object-cover"
          />
        </div>
        <div>
          <p className="section-eyebrow">{mosqueInfo.eyebrow}</p>
          <h2 className="section-title">
            {mosqueInfo.title}
          </h2>
          <p className="section-copy">
            {mosqueInfo.description}
          </p>
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-white p-5 shadow-lg shadow-slate-950/5">
              <h3 className="font-heading text-lg font-bold">Visi</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {mosqueInfo.vision}
              </p>
            </div>
            <div className="rounded-3xl bg-white p-5 shadow-lg shadow-slate-950/5">
              <h3 className="font-heading text-lg font-bold">Misi</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {mosqueInfo.mission}
              </p>
            </div>
          </div>
          <p className="mt-6 font-semibold text-[#065f46]">
            {mosqueInfo.address}
          </p>
        </div>
      </div>
    </section>
  );
}
