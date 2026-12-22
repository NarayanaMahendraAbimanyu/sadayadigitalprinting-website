"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { SERVICE_CATEGORIES, serviceSlug } from "@/lib/services";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";
import { gsap, useGSAP, revealBatch } from "@/lib/gsap";
import PillButton from "@/components/site/PillButton";

export default function ServiceCatalog() {
  const root = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<string>("all");
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SERVICE_CATEGORIES.filter((c) => filter === "all" || c.value === filter)
      .map((c) => ({
        ...c,
        items: c.items.filter((name) => q === "" || name.toLowerCase().includes(q)),
      }))
      .filter((c) => c.items.length > 0);
  }, [filter, query]);

  const total = groups.reduce((sum, g) => sum + g.items.length, 0);
  const allTotal = SERVICE_CATEGORIES.reduce((sum, c) => sum + c.items.length, 0);
  const isDefault = filter === "all" && query.trim() === "";

  useGSAP(
    () => {
      if (!root.current) return;
      revealBatch(gsap.utils.toArray<HTMLElement>(".reveal-item", root.current));
    },
    { scope: root, dependencies: [filter, query], revertOnUpdate: true }
  );

  const chips = [
    { value: "all", label: "Semua" },
    ...SERVICE_CATEGORIES.map((c) => ({ value: c.value, label: c.short })),
  ];

  return (
    <div ref={root} className="mx-auto max-w-6xl px-5 pb-16 pt-10 sm:pt-12">
      <div className="flex flex-wrap justify-center gap-2">
        {chips.map((chip) => {
          const active = filter === chip.value;
          return (
            <button
              key={chip.value}
              type="button"
              onClick={() => setFilter(chip.value)}
              aria-pressed={active}
              className={`rounded-full border px-5 py-2 text-sm font-medium transition-colors ${
                active
                  ? "border-[#EB8517] bg-[#EB8517] text-white"
                  : "border-[#E5D8C4] bg-white text-[#3B332D] hover:border-[#EB8517] hover:text-[#EB8517]"
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      <div className="relative mx-auto mt-5 max-w-md">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari layanan..."
          aria-label="Cari layanan"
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
        {isDefault ? `Menampilkan semua layanan (${allTotal})` : `Menampilkan ${total} layanan`}
      </p>

      {groups.length === 0 ? (
        <div className="reveal-item mt-6 flex flex-col items-center rounded-2xl border border-dashed border-[#DCCBB4] bg-[#FDF8F0] px-6 py-16 text-center">
          <p className="text-base font-semibold">Layanan tidak ditemukan</p>
          <p className="mt-1 text-sm text-[#7A6F65]">Coba kata lain, atau tanyakan langsung ke kami.</p>
          <PillButton
            href={waHref(`Halo Sadaya, saya mencari layanan "${query.trim()}".`)}
            external={hasWhatsApp}
            className="mt-6"
          >
            Tanya via WhatsApp
          </PillButton>
        </div>
      ) : (
        groups.map((group, groupIndex) => {
          const tinted = groupIndex % 2 === 0;
          return (
            <section key={group.value} id={group.value} className="mt-8 scroll-mt-28">
              <div className="reveal-item flex items-center gap-3">
                <h2 className="text-[15px] font-semibold text-[#EB8517]">{group.label}</h2>
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EB8517] px-1.5 text-[11px] font-semibold tabular-nums text-white">
                  {group.items.length}
                </span>
                <span className="h-px flex-1 bg-[#F0E4D1]" />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {group.items.map((name, i) => (
                  <Link
                    key={name}
                    href={`/layanan/${group.value}/${serviceSlug(name)}`}
                    className={`reveal-item group relative flex min-h-[116px] flex-col justify-between overflow-hidden rounded-2xl border p-4 outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-[#EB8517]/50 ${
                      tinted
                        ? "border-[#F3DFC2] bg-[#FDF0DF] hover:border-[#EB8517]"
                        : "border-[#EADFD0] bg-white hover:border-[#EB8517]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 origin-bottom scale-y-0 bg-[#EB8517] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100 group-focus-visible:scale-y-100 motion-reduce:transition-none"
                    />
                    <span className="relative z-10 flex items-center justify-between">
                      <span className="text-[11px] font-semibold tabular-nums text-[#C9B79F] transition-colors duration-300 group-hover:text-white/80 group-focus-visible:text-white/80">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FDF0DF] text-[#EB8517] transition-all duration-300 group-hover:bg-white group-focus-visible:bg-white hover:-rotate-45 [@media(hover:hover)]:-translate-x-2 [@media(hover:hover)]:scale-75 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-x-0 [@media(hover:hover)]:group-hover:scale-100 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-visible:translate-x-0 [@media(hover:hover)]:group-focus-visible:scale-100 [@media(hover:hover)]:group-focus-visible:opacity-100">
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      </span>
                    </span>
                    <span className="relative z-10 block text-base font-medium leading-snug text-[#1F1A17] transition-colors duration-300 group-hover:text-white group-focus-visible:text-white">
                      {name}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}