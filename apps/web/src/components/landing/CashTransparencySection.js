import { cashChart, cashSummary } from "@/data/landing";

export default function CashTransparencySection() {
  return (
    <section id="kas" className="px-4 py-20">
      <div className="mx-auto grid max-w-6xl gap-8 rounded-[2rem] bg-[#0f172a] p-6 text-white shadow-2xl shadow-slate-950/20 md:grid-cols-[0.9fr_1.1fr] md:p-10">
        <div>
          <p className="font-bold uppercase tracking-[0.22em] text-[#d4af37]">
            Transparansi Kas
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold leading-tight sm:text-4xl">
            Ringkasan kas masjid yang jelas dan terpercaya.
          </h2>
          <div className="mt-8 grid gap-4">
            {cashSummary.map(([label, value]) => (
              <div
                key={label}
                className="rounded-3xl border border-white/10 bg-white/5 p-5"
              >
                <p className="text-sm text-slate-300">{label}</p>
                <p className="mt-2 font-heading text-2xl font-bold">{value}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-[1.5rem] bg-white p-5 text-[#0f172a]">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                Pergerakan kas
              </p>
              <h3 className="font-heading text-xl font-bold">
                6 bulan terakhir
              </h3>
            </div>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
              Stabil
            </span>
          </div>
          <div className="flex h-64 items-end gap-3 rounded-3xl bg-slate-50 p-4">
            {cashChart.map((item) => (
              <div
                key={item.month}
                className="flex flex-1 flex-col items-center gap-3"
              >
                <div
                  className="w-full rounded-t-2xl bg-gradient-to-t from-[#065f46] to-emerald-300"
                  style={{ height: `${item.height}%` }}
                />
                <span className="text-xs font-semibold text-slate-500">
                  {item.month}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
