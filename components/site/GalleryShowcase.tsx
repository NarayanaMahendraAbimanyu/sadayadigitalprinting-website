"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import BentoGrid from "@/components/site/BentoGrid";
import { categoryLabel } from "@/lib/categories";
import { SERVICE_CATEGORIES, serviceSlug } from "@/lib/services";
import { cloudFit } from "@/lib/media";
import type { Placed, Slot } from "@/lib/bento";

export type ShowcaseItem = {
  id: number;
  title: string;
  category: string;
  service: string | null;
  url: string;
  video: boolean;
  landscape: boolean;
};

const STEP = 12;
const GENERAL = "umum";
const PRIMARY = "#EB8717";
const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";
const PRESS = `transition-all duration-300 ${EASE} active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100`;

const MOTION_CSS = `
.gp-in { animation: gp-in 0.55s cubic-bezier(0.22, 1, 0.36, 1) both; }
.gp-fade { animation: gp-fade 0.35s ease-out both; }
.gp-zoom { animation: gp-zoom 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes gp-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
@keyframes gp-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes gp-zoom { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
@media (prefers-reduced-motion: reduce) { .gp-in, .gp-fade, .gp-zoom { animation: none; } }
`;

const CHIPS = [
  { value: "all", label: "Semua" },
  { value: "banner", label: "Banner & Display" },
  { value: "stiker", label: "Stiker" },
  { value: "cetak-kertas", label: "Cetak Kertas" },
  { value: "media-lain", label: "Media Cetak Lain" },
  { value: "signage", label: "Signage & Akrilik" },
];

function servicesOf(category: string): { value: string; label: string }[] {
  const names = SERVICE_CATEGORIES.find((c) => c.value === category)?.items ?? [];
  return names.map((name) => ({ value: serviceSlug(name), label: name }));
}

function serviceOf(item: ShowcaseItem): string {
  return servicesOf(item.category).some((s) => s.value === item.service) ? (item.service as string) : GENERAL;
}

function serviceLabel(item: ShowcaseItem): string {
  return servicesOf(item.category).find((s) => s.value === item.service)?.label ?? "Umum";
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function matches(item: ShowcaseItem, query: string): boolean {
  const words = normalize(query).split(" ").filter(Boolean);
  if (words.length === 0) return true;
  const service = serviceOf(item) === GENERAL ? "" : serviceLabel(item);
  const haystack = normalize(`${item.title} ${categoryLabel(item.category)} ${service}`);
  const compact = haystack.replace(/ /g, "");
  return words.every((word) => haystack.includes(word)) || compact.includes(words.join(""));
}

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
  const [service, setService] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [sheet, setSheet] = useState<"category" | "service">("category");
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    if (!sheetOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheetOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [sheetOpen]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: items.length };
    for (const i of items) map[i.category] = (map[i.category] ?? 0) + 1;
    return map;
  }, [items]);

  const serviceChips = useMemo(() => {
    if (filter === "all") return [];
    const inCategory = items.filter((i) => i.category === filter);
    const count = (value: string) => inCategory.filter((i) => serviceOf(i) === value).length;
    const list = [
      { value: "all", label: "Semua layanan", total: inCategory.length },
      ...servicesOf(filter).map((s) => ({ ...s, total: count(s.value) })),
    ];
    const general = count(GENERAL);
    if (general > 0) list.push({ value: GENERAL, label: "Umum", total: general });
    return list;
  }, [items, filter]);

  const filtered = useMemo(() => {
    const result = items.filter(
      (i) =>
        (filter === "all" || i.category === filter) &&
        (service === "all" || serviceOf(i) === service) &&
        matches(i, query)
    );
    if (filter === "all" || service !== "all") return result;
    const order = [...servicesOf(filter).map((s) => s.value), GENERAL];
    return [...result].sort((a, b) => order.indexOf(serviceOf(a)) - order.indexOf(serviceOf(b)));
  }, [items, filter, service, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / STEP));
  const currentPage = Math.min(page, totalPages);
  const visible = useMemo(() => filtered.slice((currentPage - 1) * STEP, currentPage * STEP), [filtered, currentPage]);

  const groups = useMemo(() => {
    const grouped = filter !== "all" && service === "all";
    const list: { key: string; label: string | null; start: number; placed: Placed[] }[] = [];
    visible.forEach((item, index) => {
      const key = grouped ? serviceOf(item) : "all";
      let group = list[list.length - 1];
      if (!group || group.key !== key) {
        group = { key, label: grouped ? serviceLabel(item) : null, start: index, placed: [] };
        list.push(group);
      }
      group.placed.push({ item, slot: "big" as Slot });
    });
    return list;
  }, [visible, filter, service]);

  useLayoutEffect(() => {
    const container = root.current;
    if (!container || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const targets = Array.from(container.querySelectorAll<HTMLElement>(".reveal-item, [data-reveal]")).filter(
      (el) => !el.dataset.revealed
    );
    targets.forEach((el) => (el.style.opacity = "0"));

    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, i) => {
            const el = entry.target as HTMLElement;
            el.dataset.revealed = "true";
            el.style.opacity = "";
            el.animate(
              [
                { opacity: 0, transform: "translateY(32px) scale(0.98)" },
                { opacity: 1, transform: "translateY(0) scale(1)" },
              ],
              { duration: 800, delay: i * 80, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" }
            );
            observer.unobserve(el);
          });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    targets.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      targets.forEach((el) => (el.style.opacity = ""));
    };
  }, [filter, service, query, currentPage]);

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

  function openSheet(type: "category" | "service") {
    setSheet(type);
    setSheetOpen(true);
  }

  function pickFilter(value: string) {
    setFilter(value);
    setService("all");
    setPage(1);
    setOpenIndex(null);
  }

  function pickService(value: string) {
    setService(value);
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

  const pageButton = `flex h-11 min-w-11 items-center justify-center rounded-full px-3.5 text-sm font-semibold tabular-nums outline-none hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-[#EB8717]/30 disabled:pointer-events-none disabled:opacity-30 ${PRESS}`;
  const active = openIndex !== null ? visible[openIndex] : null;
  const arrow = `flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#2b2b2b]/15 bg-white text-[#2b2b2b] hover:border-[#EB8717] hover:bg-[#EB8717] hover:text-white disabled:pointer-events-none disabled:opacity-30 ${PRESS}`;

  return (
    <div ref={root} className="mx-auto max-w-6xl px-4 pb-16 pt-5 text-[#2b2b2b] sm:px-5 sm:pt-12">
      <style>{MOTION_CSS}</style>

      <div className="sticky top-[72px] z-20 -mx-4 mb-8 bg-white px-4 pt-4 sm:-mx-5 sm:px-5 md:mb-10">
        <div className="flex flex-col-reverse gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
          <p className="text-lg font-semibold tracking-tight md:text-[28px]" aria-live="polite">
            <span key={filtered.length} className="gp-in inline-block font-bold tabular-nums" style={{ color: PRIMARY }}>
              {filtered.length}
            </span>{" "}
            Hasil Cetak
          </p>

          <div className="relative w-full md:w-96">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#EB8717]">
              <Icon d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm10 2-4.3-4.3" />
            </span>
            <input
              type="text"
              inputMode="search"
              enterKeyHint="search"
              value={query}
              onChange={(e) => pickQuery(e.target.value)}
              placeholder="Cari produk, mis. roll up banner"
              aria-label="Cari hasil cetak"
              className={`h-12 w-full rounded-full border border-[#EB8717]/25 pl-12 pr-12 text-base font-medium outline-none transition-all duration-300 ${EASE} placeholder:font-normal placeholder:text-[#2b2b2b]/45 focus:border-[#EB8717] focus:ring-4 focus:ring-[#EB8717]/10 md:text-sm`}
            />
            {query !== "" && (
              <button
                type="button"
                onClick={() => pickQuery("")}
                aria-label="Hapus pencarian"
                className="gp-fade absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#EB8717] transition-colors hover:bg-[#EB8717]/10"
              >
                <Icon d="M7 7l10 10M17 7 7 17" />
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 grid gap-2.5 border-b border-[#2b2b2b]/10 pb-4 md:hidden">
          <button
            type="button"
            onClick={() => openSheet("category")}
            aria-haspopup="dialog"
            className={`flex min-h-[60px] items-center justify-between gap-3 rounded-2xl bg-[#EB8717] px-5 py-2.5 text-left text-white ${PRESS}`}
          >
            <span>
              <span className="block text-[10px] font-light text-white/85">Pilih jenis produk</span>
              <span className="mt-0.5 block text-base font-bold tracking-tight">
                {filter === "all" ? "Semua produk" : CHIPS.find((c) => c.value === filter)?.label}
              </span>
            </span>
            <Icon d="m6 9 6 6 6-6" />
          </button>
          {filter !== "all" && (
            <button
              type="button"
              onClick={() => openSheet("service")}
              aria-haspopup="dialog"
              className={`gp-in flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border-2 border-[#EB8717] px-5 py-2.5 text-left ${PRESS}`}
            >
              <span>
                <span className="block text-xs font-medium text-[#2b2b2b]/60">Pilih layanan</span>
                <span className="mt-0.5 block text-base font-bold tracking-tight">
                  {serviceChips.find((c) => c.value === service)?.label}
                </span>
              </span>
              <span className="text-[#EB8717]">
                <Icon d="m6 9 6 6 6-6" />
              </span>
            </button>
          )}
        </div>

        <div className="mt-4 hidden border-b border-[#2b2b2b]/10 md:block">
          <div role="group" aria-label="Pilih kategori" className="flex flex-wrap gap-x-7">
            {CHIPS.map((chip) => {
              const isActive = filter === chip.value;
              return (
                <button
                  key={chip.value}
                  type="button"
                  onClick={() => pickFilter(chip.value)}
                  aria-pressed={isActive}
                  className={`relative flex shrink-0 items-center gap-2 whitespace-nowrap pb-3.5 pt-2.5 text-sm outline-none transition-colors duration-300 after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-full after:bg-[#EB8717] after:transition-transform after:duration-500 after:ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:bg-[#EB8717]/10 motion-reduce:after:transition-none ${
                    isActive ? "font-semibold text-[#EB8717] after:scale-x-100" : "font-medium text-[#2b2b2b]/65 after:scale-x-0 hover:text-[#EB8717]"
                  }`}
                >
                  {chip.label}
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums transition-colors duration-300 ${isActive ? "bg-[#EB8717] text-white" : "bg-[#2b2b2b]/5"}`}>
                    {counts[chip.value] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {serviceChips.length > 0 && (
          <div key={filter} role="group" aria-label="Pilih layanan" className="hidden flex-wrap gap-2.5 py-4 md:flex">
            {serviceChips.map((chip, i) => {
              const isActive = service === chip.value;
              return (
                <span key={chip.value} className="gp-in" style={{ animationDelay: `${i * 40}ms` }}>
                  <button
                    type="button"
                    onClick={() => pickService(chip.value)}
                    aria-pressed={isActive}
                    className={`flex h-10 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#EB8717] ${PRESS} ${
                      isActive ? "border-[#EB8717] bg-[#EB8717] font-semibold text-white" : "border-[#2b2b2b]/12 font-medium hover:border-[#EB8717] hover:text-[#EB8717]"
                    }`}
                  >
                    {chip.label}
                    <span className="text-xs tabular-nums opacity-70">{chip.total}</span>
                  </button>
                </span>
              );
            })}
          </div>
        )}
      </div>

      <div
        className={`fixed inset-0 z-50 flex items-end transition-[visibility] duration-500 md:hidden ${sheetOpen ? "visible" : "invisible"}`}
      >
        <div
          aria-hidden="true"
          onClick={() => setSheetOpen(false)}
          className={`absolute inset-0 bg-black/50 transition-opacity duration-500 ${EASE} ${sheetOpen ? "opacity-100" : "opacity-0"}`}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label={sheet === "category" ? "Pilih jenis produk" : "Pilih layanan"}
          data-lenis-prevent
          className={`relative max-h-[85dvh] w-full overflow-y-auto rounded-t-[28px] bg-white px-5 pb-8 pt-5 transition-transform duration-500 ${EASE} motion-reduce:transition-none ${sheetOpen ? "translate-y-0" : "translate-y-full"}`}
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="text-xl font-bold tracking-tight">{sheet === "category" ? "Pilih jenis produk" : "Pilih layanan"}</p>
            <button type="button" onClick={() => setSheetOpen(false)} className={`rounded-full bg-[#2b2b2b]/5 px-4 py-2.5 text-sm font-semibold ${PRESS}`}>
              Tutup
            </button>
          </div>
          <div key={sheet} className="grid gap-2.5">
            {(sheet === "category" ? CHIPS.map((c) => ({ ...c, total: counts[c.value] ?? 0 })) : serviceChips).map((option, i) => {
              const selected = option.value === (sheet === "category" ? filter : service);
              return (
                <div key={option.value} className="gp-in" style={{ animationDelay: `${i * 40}ms` }}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      if (sheet === "category") {
                        pickFilter(option.value);
                        if (option.value === "all") setSheetOpen(false);
                        else setSheet("service");
                      } else {
                        pickService(option.value);
                        setSheetOpen(false);
                      }
                    }}
                    className={`flex min-h-[60px] w-full items-center justify-between gap-3 rounded-2xl border-2 px-5 text-left text-base ${PRESS} ${
                      selected ? "border-[#EB8717] bg-[#EB8717]/10 font-bold" : "border-[#2b2b2b]/10 font-medium"
                    }`}
                  >
                    {option.label}
                    <span className="shrink-0 text-sm font-medium text-[#2b2b2b]/55">{option.total} foto/video</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="gp-in rounded-3xl bg-[#EB8717]/10 px-6 py-20 text-center">
          <p className="text-lg font-bold tracking-tight">{items.length === 0 ? "Galeri segera hadir" : "Belum ada hasil cetak di sini"}</p>
          <p className="mt-2 text-sm leading-relaxed text-[#2b2b2b]/70">
            {items.length === 0 ? "Hasil cetak terbaik kami akan ditampilkan di sini." : "Coba layanan, kategori, atau kata lain."}
          </p>
        </div>
      ) : (
        <div className="space-y-12 md:space-y-16">
          {groups.map((group) => (
            <section key={`${filter}-${service}-${group.key}`}>
              {group.label && <h2 data-reveal className="mb-4 text-xl font-bold tracking-tight md:mb-5 md:text-2xl">{group.label}</h2>}
              <BentoGrid placed={group.placed} onOpen={(i: number) => setOpenIndex(group.start + i)} autoplay compact />
            </section>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <nav data-reveal aria-label="Halaman galeri" className="mt-14 flex flex-wrap items-center justify-center gap-2.5">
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
        <div role="dialog" aria-modal="true" aria-label={active.title} className="gp-fade fixed inset-0 z-50 flex flex-col bg-white">
          <div className="flex items-center justify-between gap-4 border-b border-[#2b2b2b]/10 px-4 py-3.5 sm:px-6">
            <div className="min-w-0">
              <p className="truncate text-base font-bold tracking-tight">{active.title}</p>
              <p className="mt-0.5 text-xs font-medium">
                <span className="font-semibold text-[#EB8717]">{categoryLabel(active.category)}</span>
                <span className="ml-3">{serviceLabel(active)}</span>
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
                <video key={active.id} src={active.url} controls autoPlay loop playsInline className="gp-zoom max-h-full max-w-full rounded-xl" />
              ) : (
                <img key={active.id} src={fullImage(active.url)} alt={active.title} className="gp-zoom max-h-full max-w-full rounded-xl object-contain" />
              )}
            </div>
            <button type="button" onClick={() => setOpenIndex(openIndex + 1)} disabled={openIndex === visible.length - 1} aria-label="Berikutnya" className={arrow}>
              <Icon d="m9 6 6 6-6 6" />
            </button>
          </div>

          <div className="flex overflow-x-auto border-t border-[#2b2b2b]/10 px-4 py-3.5" style={{ scrollbarWidth: "none" }}>
            <div className="mx-auto flex gap-2.5">
              {visible.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setOpenIndex(i)}
                  aria-label={`Lihat ${item.title}`}
                  aria-current={i === openIndex}
                  ref={i === openIndex ? (el) => el?.scrollIntoView({ block: "nearest", inline: "center" }) : undefined}
                  className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 bg-[#EB8717]/10 ${PRESS} ${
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