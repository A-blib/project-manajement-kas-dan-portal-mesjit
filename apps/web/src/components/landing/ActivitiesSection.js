import Image from "next/image";
import { events } from "@/data/landing";

export default function ActivitiesSection() {
  return (
    <section id="kegiatan" className="px-4 py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="section-eyebrow">Kegiatan dan Pengumuman</p>
            <h2 className="section-title">Agenda terbaru untuk jamaah.</h2>
          </div>
          <p className="max-w-xl text-base leading-7 text-slate-600">
            Informasi kegiatan dibuat dalam kartu yang mudah dipindai: poster,
            tanggal, lokasi, dan kategori agenda.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {events.map((event) => (
            <article
              key={event.title}
              className="group overflow-hidden rounded-[1.75rem] border border-white bg-white shadow-xl shadow-slate-950/5 transition duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-950/10"
            >
              <div className="relative h-56 overflow-hidden">
                <Image
                  src={event.image}
                  alt={event.title}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#065f46]">
                  {event.tag}
                </span>
                <h3 className="mt-4 font-heading text-xl font-bold text-[#0f172a]">
                  {event.title}
                </h3>
                <p className="mt-4 text-sm font-semibold text-slate-500">
                  {event.date}
                </p>
                <p className="mt-1 text-sm text-slate-500">{event.location}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
