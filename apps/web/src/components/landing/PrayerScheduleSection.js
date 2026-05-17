import { prayerTimes } from "@/data/landing";

export default function PrayerScheduleSection() {
  return (
    <section id="jadwal" className="px-4 py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[0.85fr_1.15fr]">
        <div>
          <p className="section-eyebrow">Jadwal Sholat</p>
          <h2 className="section-title">Waktu sholat wilayah Pekanbaru.</h2>
          <p className="section-copy">
            Jadwal harian dibuat dengan tampilan besar agar jamaah mudah membaca
            waktu sholat berikutnya dari perangkat apa pun.
          </p>
        </div>
        <div className="rounded-[2rem] border border-white bg-white p-5 shadow-xl shadow-slate-950/5">
          <div className="mb-5 flex flex-col justify-between gap-3 rounded-3xl bg-[#065f46] p-5 text-white sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold text-emerald-100">
                Sholat berikutnya
              </p>
              <h3 className="mt-1 font-heading text-3xl font-bold">Maghrib</h3>
            </div>
            <div className="text-left sm:text-right">
              <p className="font-heading text-4xl font-bold">18:16</p>
              <p className="text-sm text-emerald-100">
                menuju maghrib 01:42:10
              </p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-5">
            {prayerTimes.map((item) => (
              <div
                key={item.name}
                className={`rounded-3xl border p-4 text-center transition ${
                  item.active
                    ? "border-[#d4af37] bg-[#fff9e6] shadow-md shadow-amber-900/10"
                    : "border-slate-100 bg-slate-50"
                }`}
              >
                <p className="text-sm font-semibold text-slate-500">
                  {item.name}
                </p>
                <p className="mt-2 font-heading text-2xl font-bold text-[#0f172a]">
                  {item.time}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
