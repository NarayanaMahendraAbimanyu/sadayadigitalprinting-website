"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, categoryLabel } from "@/lib/categories";
import { cloudThumb } from "@/lib/media";
import DeleteButton from "./DeleteButton";

export type GalleryRow = {
  id: number;
  title: string;
  category: string;
  image_url: string;
  date: string;
};

export default function GalleryGrid({ items }: { items: GalleryRow[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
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

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (i) =>
        (filter === "all" || i.category === filter) &&
        (q === "" || i.title.toLowerCase().includes(q))
    );
  }, [items, filter, query]);

  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreview(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview]);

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
    if (failed > 0) setError(`${failed} foto gagal dihapus. Coba lagi.`);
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
    <section className="min-w-0">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-base font-semibold">
          Semua foto{" "}
          <span className="font-normal tabular-nums text-[#7A6F65]">({visible.length})</span>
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
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari judul foto"
              className="w-full rounded-md border border-[#E2D4C1] bg-white py-2 pl-9 pr-3 text-sm outline-none placeholder:text-[#A89B8D] focus:border-[#E8820C] focus:ring-2 focus:ring-[#E8820C]/20"
            />
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => (selecting ? exitSelecting() : setSelecting(true))}
              className={`shrink-0 rounded-md border px-3.5 py-2 text-sm font-medium ${
                selecting
                  ? "border-[#1F1A17] bg-[#1F1A17] text-white"
                  : "border-[#E2D4C1] bg-white text-[#5C5148] hover:border-[#E8820C]/60"
              }`}
            >
              {selecting ? "Selesai" : "Pilih foto"}
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 flex max-w-full gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0">
        {chips.map((chip) => {
          const active = filter === chip.value;
          return (
            <button
              key={chip.value}
              type="button"
              onClick={() => setFilter(chip.value)}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                active
                  ? "border-[#E8820C] bg-[#E8820C] text-white"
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
        <div className="sticky top-16 z-10 mt-4 flex flex-col gap-3 rounded-lg bg-[#1F1A17] px-4 py-3 text-white sm:flex-row sm:items-center sm:justify-between lg:top-4">
          <div className="flex items-center justify-between gap-3 text-sm sm:justify-start">
            <span className="font-medium tabular-nums">{selected.size} dipilih</span>
            <button
              type="button"
              onClick={selectAllVisible}
              className="text-xs font-medium text-[#F3B466] hover:text-white"
            >
              {allVisibleSelected ? "Batalkan semua" : "Pilih semua yang tampil"}
            </button>
          </div>

          {confirming ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#D9CDBD]">
                Hapus {selected.size} foto? Tidak bisa dikembalikan.
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  disabled={busy}
                  className="rounded-md px-3 py-1.5 text-xs font-medium text-[#D9CDBD] hover:bg-white/10 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={removeSelected}
                  disabled={busy}
                  className="rounded-md bg-[#C73A2E] px-3 py-1.5 text-xs font-semibold hover:bg-[#A32B20] disabled:opacity-60"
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
              className="rounded-md bg-[#C73A2E] px-3.5 py-2 text-xs font-semibold hover:bg-[#A32B20] disabled:cursor-not-allowed disabled:opacity-40"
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

      {visible.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-[#DCCBB4] bg-white/60 px-6 py-16 text-center">
          <p className="text-sm font-medium">
            {items.length === 0 ? "Galeri masih kosong" : "Tidak ada foto yang cocok"}
          </p>
          <p className="mt-1 text-sm text-[#7A6F65]">
            {items.length === 0
              ? "Upload foto pertama lewat panel Tambah foto."
              : "Coba ganti kategori atau kata pencarian."}
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))] gap-4">
          {visible.map((item) => {
            const isSelected = selected.has(item.id);
            return (
              <article
                key={item.id}
                onClick={selecting ? () => toggle(item.id) : undefined}
                className={`relative flex min-w-0 flex-col overflow-hidden rounded-xl border bg-white ${
                  selecting ? "cursor-pointer" : ""
                } ${isSelected ? "border-[#E8820C] ring-2 ring-[#E8820C]/30" : "border-[#EADFD0]"}`}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (!selecting) setPreview(item);
                  }}
                  aria-label={selecting ? `Pilih ${item.title}` : `Lihat ${item.title}`}
                  className={`relative block aspect-[4/3] w-full overflow-hidden bg-[#F3EADC] ${
                    selecting ? "cursor-pointer" : "cursor-zoom-in"
                  }`}
                >
                  <img
                    src={cloudThumb(item.image_url)}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-medium text-[#5C5148] shadow-sm">
                    {categoryLabel(item.category)}
                  </span>
                  {selecting && (
                    <span
                      className={`absolute left-3 top-3 flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                        isSelected
                          ? "border-[#E8820C] bg-[#E8820C] text-white"
                          : "border-white bg-black/25 text-transparent"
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

                <div className="flex items-start justify-between gap-2 p-3.5">
                  <div className="min-w-0">
                    <h3 className="line-clamp-2 text-sm font-semibold leading-snug" title={item.title}>
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs tabular-nums text-[#A89B8D]">{item.date}</p>
                  </div>
                  {!selecting && <DeleteButton id={item.id} title={item.title} />}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={preview.title}
          onClick={() => setPreview(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1F1A17]/90 p-4"
        >
          <button
            type="button"
            onClick={() => setPreview(null)}
            aria-label="Tutup pratinjau"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <img
            src={cloudThumb(preview.image_url, 1600, 1200)}
            alt={preview.title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[78vh] max-w-full rounded-lg object-contain"
          />
          <div className="mt-4 text-center text-white" onClick={(e) => e.stopPropagation()}>
            <p className="text-sm font-semibold">{preview.title}</p>
            <p className="mt-0.5 text-xs text-white/70">
              {categoryLabel(preview.category)} · {preview.date}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}