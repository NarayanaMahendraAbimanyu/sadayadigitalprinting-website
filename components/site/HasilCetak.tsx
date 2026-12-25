"use client";

import { useEffect, useRef, useState } from "react";
import PillButton from "@/components/site/PillButton";

type Media = { id: number; title: string; image_url: string; media_type: string };

export default function HasilCetak({ items, name }: { items: Media[]; name: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<Media | null>(null);

  useEffect(() => {
    const videos = Array.from(root.current?.querySelectorAll("video") ?? []);
    const reset = (v: HTMLVideoElement) => {
      v.pause();
      v.currentTime = 0;
    };
    if (open) {
      videos.forEach(reset);
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          const v = entry.target as HTMLVideoElement;
          if (entry.isIntersecting) v.play().catch(() => {});
          else reset(v);
        }),
      { threshold: 0.5 }
    );
    videos.forEach((v) => observer.observe(v));
    return () => observer.disconnect();
  }, [open, items]);

  return (
    <section ref={root} className="mx-auto max-w-6xl px-5 pb-16 pt-6">
      <h2 className="border-t border-[#2b2b2b]/10 pt-10 text-2xl font-medium tracking-tight sm:text-3xl">
        Hasil cetak <span className="text-[#EB8717]">{name}</span>
      </h2>

      {items.length ? (
        <div className="mt-6 flex snap-x gap-4 overflow-x-auto pb-1">
          {items.map((m) => (
            <button key={m.id} type="button" onClick={() => setOpen(m)} aria-label={`Perbesar ${m.title}`} className="group w-44 shrink-0 snap-start cursor-zoom-in text-left outline-none sm:w-60">
              <span className="block aspect-[4/3] overflow-hidden rounded-2xl bg-[#EB8717]/10 group-focus-visible:ring-4 group-focus-visible:ring-[#EB8717]">
                {m.media_type === "video" ? (
                  <video src={m.image_url} muted loop playsInline preload="metadata" className="h-full w-full object-contain" />
                ) : (
                  <img src={m.image_url} alt={m.title} loading="lazy" className="h-full w-full object-contain" />
                )}
              </span>
              <span className="mt-3 block truncate text-sm font-medium group-hover:text-[#EB8717]">{m.title}</span>
            </button>
          ))}
        </div>
      ) : (
        <p className="mt-6 rounded-2xl bg-[#EB8717]/10 px-6 py-14 text-center text-sm">Hasil cetak {name} segera hadir</p>
      )}

      <div className="mt-8 flex justify-center">
        <PillButton href="/galeri" size="sm">
          Lihat semua hasil cetak
        </PillButton>
      </div>

      {open && (
        <div role="dialog" aria-modal="true" aria-label={open.title} onClick={() => setOpen(null)} className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-[#2b2b2b]/85 p-4">
          {open.media_type === "video" ? (
            <video src={open.image_url} controls autoPlay loop playsInline onClick={(e) => e.stopPropagation()} className="max-h-[75svh] max-w-full rounded-2xl" />
          ) : (
            <img src={open.image_url} alt={open.title} onClick={(e) => e.stopPropagation()} className="max-h-[75svh] max-w-full rounded-2xl bg-white object-contain" />
          )}
          <p className="text-sm text-white">{open.title}</p>
          <button type="button" autoFocus onClick={() => setOpen(null)} className="rounded-full bg-white px-6 py-2.5 text-sm font-medium text-[#2b2b2b]">
            Tutup
          </button>
        </div>
      )}
    </section>
  );
}