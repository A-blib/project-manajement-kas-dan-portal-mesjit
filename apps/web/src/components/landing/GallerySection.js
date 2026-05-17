import Image from "next/image";
import { gallery } from "@/data/landing";

export default function GallerySection() {
  return (
    <section id="galeri" className="px-4 py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <p className="section-eyebrow">Galeri</p>
          <h2 className="section-title">Momen kegiatan masjid.</h2>
        </div>
        <div className="grid auto-rows-[220px] gap-4 sm:grid-cols-2 md:grid-cols-4">
          {gallery.map((image) => (
            <div
              key={image.src}
              className={`group relative overflow-hidden rounded-[1.5rem] shadow-lg shadow-slate-950/5 ${image.className}`}
            >
              <Image
                src={image.src}
                alt="Galeri kegiatan masjid"
                fill
                sizes="(min-width: 768px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
