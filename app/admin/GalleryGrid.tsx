"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, categoryLabel } from "@/lib/categories";
import DeleteButton from "./DeleteButton";
import MediaTile from "./MediaTile";
import ServiceAssign from "./ServiceAssign";

export type GalleryRow = {
  id: number;
  title: string;
  category: string;
  image_url: string;
  media_type: "image" | "video";
  orientation: "portrait" | "landscape";
  date: string;
  service: string | null;
};

const PAGE_SIZE = 20;

function fullImage(url: string): string {
  return url.includes("/upload/")
    ? url.replace("/upload/", "/upload/c_limit,w_1200,h_1600,q_auto,f_auto/")
    : url;
}

function pageList(current: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const sorted = Array.from(pages)
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  const result: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("gap");
    result.push(p);
  });
  return result;
}

export default function GalleryGrid({ items }: { items: GalleryRow[] }) {
  const router = useRouter();
  const top = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<GalleryRow | null>(null);

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of items) map[item.category] = (map[item.category] ?? 0) + 1;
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

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreview(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview]);

  function changeFilter(value: string) {
    setFilter(value);
    setPage(1);
    setSelected(new Set());
    setConfirming(false);
  }

  function changeQuery(value: string) {
    setQuery(value);
    setPage(1);
    setSelected(new Set());
    setConfirming(false);
  }

  function goToPage(next: number) {
    setPage(next);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setSelected(new Set());
    setConfirming(false);
  }

  function toggle(id: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function exitSelecting() {
    setSelecting(false);
    setSelected(new Set());
    setConfirming(false);
    setError("");
  }

  const allVisibleSelected = visible.length > 0 && visible.every((v) => selected.has(v.id));

  function selectAllVisible() {
    setSelected(allVisibleSelected ? new Set() : new Set(visible.map((v) => v.id)));
  }

  async function removeSelected() {
    setBusy(true);
    setError("");
    let failed = 0;

    for (const id of Array.from(selected)) {
      try {
        const res = await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
        if (!res.ok) failed += 1;
      } catch {
        failed += 1;
      }
    }

    setBusy(false);
    setConfirming(false);
    setSelected(new Set());
    if (failed > 0) setError(`${failed} file gagal dihapus. Coba lagi.`);
    else setSelecting(false);
    router.refresh();
  }

  const chips = [
    { value: "all", label: "Semua", count: items.length },
    ...CATEGORIES.map((c) => ({
      value: c.value as string,
      label: c.label,
      count: counts[c.value] ?? 0,
    })),
  ];

  return (
    <section ref={top} className="min-w-0 scroll-mt-20 lg:scroll-mt-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-base font-semibold">
          Semua foto & video{" "}
          <span className="font-normal tabular-nums text-[#7A6F65]">({filtered.length})</span>
        </h2>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <div className="relative min-w-0 flex-1 sm:w-56 sm:flex-none">
            <svg
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A89B8D]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => changeQuery(e.target.value)}
              placeholder="Cari judul"
              className="w-full rounded-md border border-[#E2D4C1] bg-white py-2 pl-9 pr-3 text-sm outline-none placeholder:text-[#A89B8D] focus:border-[#E8820C] focus:ring-2 focus:ring-[#E8820C]/20"
            />
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => (selecting ? exitSelecting() : setSelecting(true))}
              className={`shrink-0 rounded-md border px-3.5 py-2 text-sm font-medium transition-colors ${
                selecting
                  ? "border-[#C96F06] bg-[#C96F06] text-white hover:bg-[#B25E03]"
                  : "border-[#E2D4C1] bg-white text-[#5C5148] hover:border-[#E8820C]/60"
              }`}
            >
              {selecting ? "Selesai" : "Pilih"}
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {chips.map((chip) => {
          const active = filter === chip.value;
          const empty = chip.count === 0 && chip.value !== "all";
          return (
            <button
              key={chip.value}
              type="button"
              onClick={() => changeFilter(chip.value)}
              aria-pressed={active}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                active
                  ? "border-[#E8820C] bg-[#E8820C] text-white"
                  : empty
                  ? "border-[#EFE6D8] bg-white/60 text-[#A89B8D] hover:border-[#E8820C]/40"
                  : "border-[#E2D4C1] bg-white text-[#5C5148] hover:border-[#E8820C]/60"
              }`}
            >
              {chip.label}
              <span className={`ml-1.5 tabular-nums ${active ? "text-white/80" : "text-[#A89B8D]"}`}>
                {chip.count}
              </span>
            </button>
          );
        })}
      </div>

      {selecting && (
        <div className="sticky top-16 z-10 mt-4 flex flex-col gap-3 rounded-xl bg-[#EB8517] px-4 py-3 text-white shadow-[0_12px_28px_-14px_rgba(201,111,6,0.7)] sm:flex-row sm:items-center sm:justify-between lg:top-4">
          <div className="flex items-center justify-between gap-3 text-sm sm:justify-start">
            <span className="font-semibold tabular-nums">{selected.size} dipilih</span>
            <button
              type="button"
              onClick={selectAllVisible}
              className="text-xs font-semibold underline underline-offset-2 hover:text-[#FDF0DF]"
            >
              {allVisibleSelected ? "Batalkan semua" : "Pilih semua di halaman ini"}
            </button>
          </div>

          {confirming ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-white/90">
                Hapus {selected.size} file? Tidak bisa dikembalikan.
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  disabled={busy}
                  className="rounded-md border border-white/50 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={removeSelected}
                  disabled={busy}
                  className="rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-[#C73A2E] hover:bg-[#FDF0DF] disabled:opacity-60"
                >
                  {busy ? "Menghapus..." : "Ya, hapus"}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              disabled={selected.size === 0}
              className="rounded-md bg-white px-3.5 py-2 text-xs font-semibold text-[#C73A2E] transition-colors hover:bg-[#FDF0DF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Hapus yang dipilih
            </button>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 rounded-md bg-[#FCEBE9] px-3 py-2 text-xs font-medium text-[#A32B20]">
          {error}
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-[#DCCBB4] bg-white/60 px-6 py-16 text-center">
          <p className="text-sm font-medium">
            {items.length === 0 ? "Galeri masih kosong" : "Tidak ada file yang cocok"}
          </p>
          <p className="mt-1 text-sm text-[#7A6F65]">
            {items.length === 0
              ? "Upload foto atau video pertama lewat panel Tambah foto atau video."
              : "Coba ganti kategori atau kata pencarian."}
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(170px,1fr))] sm:gap-4">
          {visible.map((item) => {
            const isSelected = selected.has(item.id);
            return (
              <article
                key={item.id}
                onClick={selecting ? () => toggle(item.id) : undefined}
                className={`relative flex min-w-0 flex-col overflow-hidden rounded-xl border bg-white ${
                  selecting ? "cursor-pointer" : ""
                } ${isSelected ? "border-[#E8820C] ring-2 ring-[#E8820C]/40" : "border-[#EADFD0]"}`}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (!selecting) setPreview(item);
                  }}
                  aria-label={selecting ? `Pilih ${item.title}` : `Lihat ${item.title}`}
                  className={`relative block aspect-[3/4] w-full overflow-hidden ${
                    selecting ? "cursor-pointer" : "cursor-zoom-in"
                  }`}
                >
                  <MediaTile
                    url={item.image_url}
                    alt={item.title}
                    video={item.media_type === "video"}
                  />
                  {isSelected && <span className="absolute inset-0 bg-[#EB8517]/20" />}
                  {selecting && (
                    <span
                      className={`absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 shadow-sm ${
                        isSelected
                          ? "border-white bg-[#EB8517] text-white"
                          : "border-white bg-white/60 text-transparent"
                      }`}
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m5 12 5 5 9-10" />
                      </svg>
                    </span>
                  )}
                </button>

                <div className="flex flex-1 items-start justify-between gap-1 p-2.5 sm:gap-2 sm:p-3">
                  <div className="min-w-0">
                    <h3 className="line-clamp-2 text-xs font-semibold leading-snug sm:text-[13px]" title={item.title}>
                      {item.title}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-[11px] text-[#7A6F65]">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#EB8517]" />
                      <span className="truncate">{categoryLabel(item.category)}</span>
                    </p>
                    <p className="mt-0.5 text-[11px] tabular-nums text-[#A89B8D]">{item.date}</p>
                  </div>
                  {!selecting && <DeleteButton id={item.id} title={item.title} />}
                </div>
                {!selecting && (
                  <ServiceAssign id={item.id} category={item.category} service={item.service} />
                )}
              </article>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <nav aria-label="Halaman galeri" className="mt-8 flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="rounded-md border border-[#E2D4C1] bg-white px-3 py-2 text-xs font-medium text-[#5C5148] hover:border-[#E8820C]/60 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Sebelumnya
            </button>

            {pageList(currentPage, totalPages).map((p, i) =>
              p === "gap" ? (
                <span key={`gap-${i}`} className="px-1 text-xs text-[#A89B8D]">
                  ...
                </span>
              ) : (
                <button
                  key={p}
                  type="button"
                  onClick={() => goToPage(p)}
                  aria-current={p === currentPage ? "page" : undefined}
                  className={`h-9 min-w-9 rounded-md border px-2 text-xs font-semibold tabular-nums ${
                    p === currentPage
                      ? "border-[#E8820C] bg-[#E8820C] text-white"
                      : "border-[#E2D4C1] bg-white text-[#5C5148] hover:border-[#E8820C]/60"
                  }`}
                >
                  {p}
                </button>
              )
            )}

            <button
              type="button"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="rounded-md border border-[#E2D4C1] bg-white px-3 py-2 text-xs font-medium text-[#5C5148] hover:border-[#E8820C]/60 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
          <p className="text-xs tabular-nums text-[#7A6F65]">
            Menampilkan {startIndex + 1} sampai {startIndex + visible.length} dari {filtered.length} file
          </p>
        </nav>
      )}

      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={preview.title}
          onClick={() => setPreview(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FDF0DF]/95 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setPreview(null)}
            aria-label="Tutup pratinjau"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#EBDCC6] bg-white text-[#EB8517] shadow-sm transition-colors hover:bg-[#EB8517] hover:text-white"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>

          {preview.media_type === "video" ? (
            <video
              src={preview.image_url}
              controls
              autoPlay
              playsInline
              onClick={(e) => e.stopPropagation()}
              className="max-h-[80dvh] max-w-full rounded-xl border border-[#EBDCC6] bg-black shadow-[0_24px_50px_-24px_rgba(201,111,6,0.5)]"
            />
          ) : (
            <img
              src={fullImage(preview.image_url)}
              alt={preview.title}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[80dvh] max-w-full rounded-xl border border-[#EBDCC6] bg-white object-contain shadow-[0_24px_50px_-24px_rgba(201,111,6,0.5)]"
            />
          )}

          <div className="mt-4 text-center" onClick={(e) => e.stopPropagation()}>
            <p className="text-sm font-semibold text-[#3B332D]">{preview.title}</p>
            <p className="mt-0.5 text-xs text-[#B25E03]">
              {categoryLabel(preview.category)} · {preview.date}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}