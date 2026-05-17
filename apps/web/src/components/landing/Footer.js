"use client";

import { usePortalContent } from "@/hooks/usePortalContent";

export default function Footer() {
  const { footer } = usePortalContent();

  return (
    <footer className="bg-[#0f172a] px-4 py-12 text-white">
      <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[1.2fr_0.8fr_0.8fr_1fr]">
        <div>
          <h2 className="font-heading text-2xl font-bold">{footer.title}</h2>
          <p className="mt-4 max-w-sm text-sm leading-7 text-slate-300">
            {footer.description}
          </p>
        </div>
        <div>
          <h3 className="font-bold">Alamat</h3>
          <p className="mt-3 text-sm leading-7 text-slate-300">
            {footer.address}
          </p>
        </div>
        <div>
          <h3 className="font-bold">Kontak</h3>
          <p className="mt-3 text-sm leading-7 text-slate-300">
            {footer.phone}
            <br />
            {footer.social}
          </p>
        </div>
        <div>
          <h3 className="font-bold">Maps</h3>
          <div className="mt-3 grid h-28 place-items-center rounded-3xl border border-white/10 bg-white/5 text-sm text-slate-300">
              {footer.mapLabel}
          </div>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-6xl border-t border-white/10 pt-6 text-sm text-slate-400">
        {footer.copyright}
      </div>
    </footer>
  );
}
