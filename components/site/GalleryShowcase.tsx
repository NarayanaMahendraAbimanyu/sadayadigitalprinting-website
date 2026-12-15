"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, categoryLabel } from "@/lib/categories";
import { cloudFit } from "@/lib/media";
import { gsap, useGSAP, revealBatch } from "@/lib/gsap";

export type ShowcaseItem = {
  id: number;
  title: string;
  category: string;
  url: string;
  video: boolean;
  landscape: boolean;
};

const STEP = 12;

const CHIPS = [
  { value: "all", label: "Semua" },
  { value: "banner", label: "Banner" },
  { value: "stiker", label: "Stiker" },
  { value: "cetak-kertas", label: "Cetak" },
  { value: "media-lain", label: "Media Lain" },
  { value: "signage", label: "Signage" },
];

function fullImage(url: string): string {
  return url.includes("/upload/")
    ? url.replace("/upload/", "/upload/c_limit,w_1400,h_1600,q_auto,f_auto/")
    : url;
}

function Icon({ d, className = "h-5 w-5" }: { d: string; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

export default function GalleryShowcase({ items }: { items: ShowcaseItem[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(STEP);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const validCategories = useMemo(() => new Set(CATEGORIES.map((c) => c.value as string)), []);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: items.length };
    for (const i of items) map[i.category] = (map[i.category] ?? 0) + 1;
    return map;
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (i) =>
        (filter === "all" || i.category === filter) &&
        (q === "" || i.title.toLowerCase().includes(q))
    );
  }, [items, filter, query]);

  const visible = filtered.slice(0, shown);
  const hasMore = filtered.length > shown;

  useGSAP(
    () => {
      if (!root.current) return;
      revealBatch(gsap.utils.toArray<HTMLElement>(".reveal-item", root.current));
    },
    { scope: root, dependencies: [filter, query, shown], revertOnUpdate: true }
  );

  useEffect(() => {
    if (openIndex === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIndex(null);
      if (e.key === "ArrowRight") setOpenIndex((i) => (i === null ? i : Math.min(i + 1, visible.length - 1)));
      if (e.key === "ArrowLeft") setOpenIndex((i) => (i === null ? i : Math.max(i - 1, 0)));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [openIndex, visible.length]);

  function pickFilter(value: string) {
    setFilter(value);
    setShown(STEP);
  }

  function pickQuery(value: string) {
    setQuery(value);
    setShown(STEP);
  }

  const active = openIndex !== null ? visible[openIndex] : null;

  return (
    <div ref={root} className="mx-auto max-w-6xl overflow-x-clip px-4 pb-6 pt-8 sm:px-5 sm:pt-12">
      <div className="flex flex-wrap justify-center gap-2">
        {CHIPS.map((chip) => {
          const isActive = filter === chip.value;
          const count = counts[chip.value] ?? 0;
          return (
            <button
              key={chip.value}
              type="button"
              onClick={() => pickFilter(chip.value)}
              aria-pressed={isActive}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors sm:px-5 ${
                isActive
                  ? "border-[#EB8517] bg-[#EB8517] text-white"
                  : "border-[#E5D8C4] bg-white text-[#3B332D] hover:border-[#EB8517] hover:text-[#EB8517]"
              }`}
            >
              {chip.label}
              <span className={`ml-1.5 text-xs tabular-nums ${isActive ? "text-white/80" : "text-[#A89B8D]"}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="relative mx-auto mt-5 w-full max-w-md">
        <input
          type="search"
          value={query}
          onChange={(e) => pickQuery(e.target.value)}
          placeholder="Cari hasil cetak..."
          aria-label="Cari hasil cetak"
          className="w-full rounded-full border border-[#E5D8C4] bg-white py-3 pl-5 pr-14 text-sm outline-none transition placeholder:text-[#A89B8D] focus:border-[#EB8517] focus:ring-2 focus:ring-[#EB8517]/20 [&::-webkit-search-cancel-button]:appearance-none"
        />
        <span className="pointer-events-none absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#EB8517] text-white">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </span>
      </div>

      <p className="mt-8 text-sm text-[#7A6F65]" aria-live="polite">
        {filter === "all" && query.trim() === ""
          ? `Menampilkan semua hasil cetak (${items.length})`
          : `Menampilkan ${filtered.length} hasil cetak`}
      </p>

      {items.length === 0 ? (
        <div className="reveal-item mt-6 rounded-2xl border border-dashed border-[#DCCBB4] bg-[#FDF8F0] px-6 py-20 text-center">
          <p className="text-base font-semibold text-[#3B2A14]">Galeri segera hadir</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-[#7A6F65]">
            Hasil cetak terbaik kami akan ditampilkan di sini.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="reveal-item mt-6 rounded-2xl border border-dashed border-[#DCCBB4] bg-[#FDF8F0] px-6 py-16 text-center">
          <p className="text-base font-semibold text-[#3B2A14]">Tidak ada yang cocok</p>
          <p className="mt-1 text-sm text-[#7A6F65]">Coba kategori atau kata lain.</p>
        </div>
      ) : (
        <div className="mt-5 columns-2 gap-3 sm:columns-3 sm:gap-4 lg:columns-4">
          {visible.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setOpenIndex(index)}
              aria-label={`Lihat ${item.title}`}
              className="reveal-item group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-2xl border border-[#EADFD0] bg-[#F3EADC] text-left outline-none transition-colors hover:border-[#EB8517]/70 focus-visible:ring-2 focus-visible:ring-[#EB8517] sm:mb-4"
            >
              <div className={item.landscape ? "aspect-[4/3]" : "aspect-[3/4]"}>
                <img
                  src={cloudFit(item.url, item.landscape ? 640 : 480, item.landscape ? 480 : 640)}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              </div>

              {item.video && (
                <span className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#EB8517] text-white shadow-sm">
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              )}

              <span className="absolute inset-x-2 bottom-2 flex translate-y-1 items-center justify-between gap-2 rounded-xl bg-white/95 px-3 py-2 opacity-100 shadow-sm transition-transform duration-300 group-hover:translate-y-0 sm:inset-x-2.5 sm:bottom-2.5">
                <span className="min-w-0">
                  <span className="block truncate text-xs font-semibold text-[#3B2A14]">{item.title}</span>
                  <span className="block truncate text-[11px] text-[#B25E03]">
                    {validCategories.has(item.category) ? categoryLabel(item.category) : item.category}
                  </span>
                </span>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EB8517] text-white transition-transform duration-300 group-hover:scale-110">
                  <Icon d="M5 12h14M13 6l6 6-6 6" className="h-3 w-3" />
                </span>
              </span>
            </button>
          ))}
        </div>
      )}

      {hasMore && (
        <div className="mt-8 flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => setShown((n) => n + STEP)}
            className="rounded-full bg-[#EB8517] px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D9780F] active:scale-[0.97]"
          >
            Muat Lebih Banyak
          </button>
          <p className="text-xs tabular-nums text-[#8C7B66]">
            {visible.length} dari {filtered.length}
          </p>
        </div>
      )}

      {active && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={() => setOpenIndex(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FDF0DF]/95 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setOpenIndex(null)}
            aria-label="Tutup"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#EBDCC6] bg-white text-[#EB8517] shadow-sm transition-colors hover:bg-[#EB8517] hover:text-white"
          >
            <Icon d="M6 6l12 12M18 6 6 18" />
          </button>

          {openIndex !== null && openIndex > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpenIndex(openIndex - 1);
              }}
              aria-label="Sebelumnya"
              className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#EBDCC6] bg-white text-[#EB8517] shadow-sm transition-colors hover:bg-[#EB8517] hover:text-white sm:left-6"
            >
              <Icon d="m15 6-6 6 6 6" />
            </button>
          )}
          {openIndex !== null && openIndex < visible.length - 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpenIndex(openIndex + 1);
              }}
              aria-label="Berikutnya"
              className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#EBDCC6] bg-white text-[#EB8517] shadow-sm transition-colors hover:bg-[#EB8517] hover:text-white sm:right-6"
            >
              <Icon d="m9 6 6 6-6 6" />
            </button>
          )}

          {active.video ? (
            <video
              key={active.id}
              src={active.url}
              controls
              autoPlay
              playsInline
              onClick={(e) => e.stopPropagation()}
              className="max-h-[78dvh] max-w-full rounded-2xl border border-[#EBDCC6] bg-white shadow-[0_24px_50px_-24px_rgba(201,111,6,0.5)]"
            />
          ) : (
            <img
              key={active.id}
              src={fullImage(active.url)}
              alt={active.title}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[78dvh] max-w-full rounded-2xl border border-[#EBDCC6] bg-white object-contain shadow-[0_24px_50px_-24px_rgba(201,111,6,0.5)]"
            />
          )}

          <div className="mt-4 text-center" onClick={(e) => e.stopPropagation()}>
            <p className="text-sm font-semibold text-[#3B2A14]">{active.title}</p>
            <p className="mt-0.5 text-xs text-[#B25E03]">
              {validCategories.has(active.category) ? categoryLabel(active.category) : active.category}
              {openIndex !== null && (
                <span className="ml-2 tabular-nums text-[#A89B8D]">
                  {openIndex + 1} / {visible.length}
                </span>
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}