"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

export function Gallery({ images }: { images: { url: string; alt: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (open === null) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((o) => (o! + 1) % images.length);
      if (e.key === "ArrowLeft") setOpen((o) => (o! - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, images.length]);
  return (
    <>
      <div className="columns-2 gap-3 md:columns-3 lg:columns-4">
        {images.map((img, i) => (
          <button key={i} onClick={() => setOpen(i)} className="group relative mb-3 block w-full overflow-hidden" aria-label={`Open photo: ${img.alt}`}>
            <Image src={img.url} alt={img.alt} width={600} height={i % 3 === 0 ? 760 : 420} sizes="(min-width:1024px) 25vw, 50vw" className="h-auto w-full object-cover transition duration-500 group-hover:scale-105" />
          </button>
        ))}
      </div>
      {open !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setOpen(null)}>
          <button className="absolute right-4 top-4 text-white" aria-label="Close"><X size={28} /></button>
          <button className="absolute left-2 text-white sm:left-6" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + images.length) % images.length); }} aria-label="Previous"><ChevronLeft size={36} /></button>
          <div className="relative h-[80vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <Image src={images[open].url} alt={images[open].alt} fill sizes="100vw" className="object-contain" />
          </div>
          <button className="absolute right-2 text-white sm:right-6" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % images.length); }} aria-label="Next"><ChevronRight size={36} /></button>
          <p className="absolute bottom-4 text-sm text-white/70">{images[open].alt}</p>
        </div>
      )}
    </>
  );
}
