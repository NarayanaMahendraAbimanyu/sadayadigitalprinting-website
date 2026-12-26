"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import BentoGrid from "@/components/site/BentoGrid";
import { categoryLabel } from "@/lib/categories";
import { cloudFit } from "@/lib/media";
import type { Placed, Slot } from "@/lib/bento";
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
  { value: "banner", label: "Banner & Display" },
  { value: "stiker", label: "Stiker" },
  { value: "cetak-kertas", label: "Cetak Kertas" },
  { value: "media-lain", label: "Media Cetak Lain" },
  { value: "signage", label: "Signage & Akrilik" },
];

function fullImage(url: string): string {
  return url.includes("/upload/")
    ? url.replace("/upload/", "/upload/c_limit,w_1400,h_1600,q_auto,f_auto/")
    : url;
}

function Icon({ d }: { d: string }) {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function GalleryShowcase({ items }: { items: ShowcaseItem[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [menu, setMenu] = useState(false);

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

  const totalPages = Math.max(1, Math.ceil(filtered.length / STEP));
  const currentPage = Math.min(page, totalPages);
  const visible = useMemo(() => filtered.slice((currentPage - 1) * STEP, currentPage * STEP), [filtered, currentPage]);
  const placed = useMemo<Placed[]>(() => visible.map((item) => ({ item, slot: "big" as Slot })), [visible]);

  useGSAP(
    () => {
      if (!root.current) return;
      revealBatch(gsap.utils.toArray<HTMLElement>(".reveal-item", root.current));
    },
    { scope: root, dependencies: [filter, query, currentPage], revertOnUpdate: true }
  );

  useEffect(() => {
    if (openIndex === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIndex(null);
      if (e.key === "ArrowRight")
        setOpenIndex((i) => (i === null ? i : Math.min(i + 1, visible.length - 1)));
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
    setMenu(false);
    setPage(1);
    setOpenIndex(null);
  }

  function pickQuery(value: string) {
    setQuery(value);
    setPage(1);
    setOpenIndex(null);
  }

  function goToPage(next: number) {
    setPage(next);
    setOpenIndex(null);
    const top = root.current?.getBoundingClientRect().top ?? 0;
    window.scrollTo({ top: window.scrollY + top - 72, behavior: "smooth" });
  }

  const pageButton =
    "flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-sm font-medium tabular-nums outline-none transition hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-[#EB8717]/30 disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none";
  const current = CHIPS.find((chip) => chip.value === filter) ?? CHIPS[0];
  const active = openIndex !== null ? visible[openIndex] : null;
  const arrow =
    "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#2b2b2b]/20 bg-white text-[#2b2b2b] transition-colors hover:border-[#EB8717] hover:bg-[#EB8717] hover:text-white disabled:pointer-events-none disabled:opacity-30";

  return (
    <div ref={root} className="mx-auto max-w-6xl px-4 pb-12 pt-6 text-[#2b2b2b] sm:px-5 sm:pt-10">
      <div className="sticky top-[72px] z-20 -mx-4 mb-6 bg-white px-4 py-3 sm:-mx-5 sm:px-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p className="text-2xl font-medium tracking-tight" aria-live="polite">
            {filtered.length} hasil cetak
          </p>
          <input
            type="search"
            value={query}
            onChange={(e) => pickQuery(e.target.value)}
            placeholder="Cari hasil cetak..."
            aria-label="Cari hasil cetak"
            className="w-full rounded-xl border border-[#2b2b2b]/15 px-4 py-2.5 text-sm outline-none transition placeholder:text-[#2b2b2b]/40 focus:border-[#EB8717] focus:ring-2 focus:ring-[#EB8717]/20 md:w-80"
          />
        </div>

        <div className="relative mt-3">
          <button
            type="button"
            onClick={() => setMenu((v) => !v)}
            aria-expanded={menu}
            className="flex w-full items-center justify-between rounded-xl border border-[#2b2b2b]/15 px-4 py-2.5 text-sm font-medium md:hidden"
          >
            {current.label} ({counts[current.value] ?? 0})
            <span className={`text-[#EB8717] transition-transform ${menu ? "rotate-90" : "-rotate-90"}`}>
              <Icon d="m15 6-6 6 6 6" />
            </span>
          </button>

          <div className={`${menu ? "flex" : "hidden"} absolute inset-x-0 top-full z-30 mt-2 flex-col gap-1 rounded-xl border border-[#2b2b2b]/10 bg-white p-2 shadow-xl md:static md:mt-0 md:flex md:flex-row md:flex-wrap md:gap-2 md:border-0 md:p-0 md:shadow-none`}>
            {CHIPS.map((chip) => {
              const isActive = filter === chip.value;
              return (
                <button
                  key={chip.value}
                  type="button"
                  onClick={() => pickFilter(chip.value)}
                  aria-pressed={isActive}
                  className={`flex items-center justify-between gap-2 rounded-lg px-4 py-2 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#EB8717] ${
                    isActive ? "bg-[#EB8717] font-medium text-white" : "hover:bg-[#EB8717]/10 md:bg-[#EB8717]/5"
                  }`}
                >
                  {chip.label}
                  <span className="text-xs tabular-nums">{counts[chip.value] ?? 0}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="reveal-item rounded-2xl bg-[#EB8717]/10 px-6 py-20 text-center">
          <p className="text-lg font-medium">{items.length === 0 ? "Galeri segera hadir" : "Tidak ada yang cocok"}</p>
          <p className="mt-1 text-sm">
            {items.length === 0 ? "Hasil cetak terbaik kami akan ditampilkan di sini." : "Coba kategori atau kata lain."}
          </p>
        </div>
      ) : (
        <BentoGrid placed={placed} onOpen={setOpenIndex} autoplay compact />
      )}

      {totalPages > 1 && (
        <nav aria-label="Halaman galeri" className="mt-12 flex flex-wrap items-center justify-center gap-2">
          <button type="button" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1} aria-label="Halaman sebelumnya" className={`${pageButton} bg-[#EB8717]/10 text-[#EB8717]`}>
            <Icon d="m15 6-6 6 6 6" />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
            .map((p, i, list) => (
              <span key={p} className="flex items-center gap-2">
                {i > 0 && p - list[i - 1] > 1 && <span aria-hidden="true">…</span>}
                <button
                  type="button"
                  onClick={() => goToPage(p)}
                  aria-label={`Halaman ${p}`}
                  aria-current={p === currentPage ? "page" : undefined}
                  className={`${pageButton} ${p === currentPage ? "bg-[#EB8717] text-white" : "bg-[#EB8717]/10 hover:bg-[#EB8717]/20"}`}
                >
                  {p}
                </button>
              </span>
            ))}
          <button type="button" onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages} aria-label="Halaman berikutnya" className={`${pageButton} bg-[#EB8717]/10 text-[#EB8717]`}>
            <Icon d="m9 6 6 6-6 6" />
          </button>
        </nav>
      )}

      {active && openIndex !== null && (
        <div role="dialog" aria-modal="true" aria-label={active.title} className="fixed inset-0 z-50 flex flex-col bg-white">
          <div className="flex items-center justify-between gap-4 border-b border-[#2b2b2b]/10 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="truncate text-base font-medium">{active.title}</p>
              <p className="text-xs">
                <span className="font-medium text-[#EB8717]">{categoryLabel(active.category)}</span>
                <span className="ml-3 tabular-nums">
                  {openIndex + 1} / {visible.length}
                </span>
              </p>
            </div>
            <button type="button" onClick={() => setOpenIndex(null)} aria-label="Tutup" className={arrow}>
              <Icon d="M6 6l12 12M18 6 6 18" />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 items-center gap-2 bg-[#EB8717]/5 p-3 sm:gap-4 sm:p-6">
            <button type="button" onClick={() => setOpenIndex(openIndex - 1)} disabled={openIndex === 0} aria-label="Sebelumnya" className={arrow}>
              <Icon d="m15 6-6 6 6 6" />
            </button>
            <div className="flex h-full min-w-0 flex-1 items-center justify-center">
              {active.video ? (
                <video key={active.id} src={active.url} controls autoPlay loop playsInline className="max-h-full max-w-full rounded-xl" />
              ) : (
                <img key={active.id} src={fullImage(active.url)} alt={active.title} className="max-h-full max-w-full rounded-xl object-contain" />
              )}
            </div>
            <button type="button" onClick={() => setOpenIndex(openIndex + 1)} disabled={openIndex === visible.length - 1} aria-label="Berikutnya" className={arrow}>
              <Icon d="m9 6 6 6-6 6" />
            </button>
          </div>

          <div className="flex overflow-x-auto border-t border-[#2b2b2b]/10 px-4 py-3">
            <div className="mx-auto flex gap-2">
              {visible.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setOpenIndex(i)}
                  aria-label={`Lihat ${item.title}`}
                  aria-current={i === openIndex}
                  ref={i === openIndex ? (el) => el?.scrollIntoView({ block: "nearest", inline: "center" }) : undefined}
                  className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 bg-[#EB8717]/10 transition-opacity ${
                    i === openIndex ? "border-[#EB8717]" : "border-transparent opacity-50 hover:opacity-100"
                  }`}
                >
                  <img src={cloudFit(item.url, 120, 120)} alt="" loading="lazy" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}