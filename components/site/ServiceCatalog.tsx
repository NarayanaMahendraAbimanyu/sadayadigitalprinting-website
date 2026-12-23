"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CATEGORY_INTRO, SERVICE_CATEGORIES, serviceSlug } from "@/lib/services";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";
import { gsap, useGSAP, revealBatch } from "@/lib/gsap";
import PillButton from "@/components/site/PillButton";

const INKS = [
  { line: "border-[#00AEEF]", fill: "bg-[#00AEEF]", arrow: "text-[#00AEEF]", hover: "group-hover:text-[#082B40] group-focus-visible:text-[#082B40]" },
  { line: "border-[#EC008C]", fill: "bg-[#EC008C]", arrow: "text-[#EC008C]", hover: "group-hover:text-white group-focus-visible:text-white" },
  { line: "border-[#FFD400]", fill: "bg-[#FFD400]", arrow: "text-[#D4A900]", hover: "group-hover:text-[#082B40] group-focus-visible:text-[#082B40]" },
];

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
    { value: "all", label: "Semua", count: allTotal },
    ...SERVICE_CATEGORIES.map((c) => ({ value: c.value, label: c.short, count: c.items.length })),
  ];

  return (
    <div ref={root} className="mx-auto max-w-6xl px-5 py-12 sm:py-16 lg:grid lg:grid-cols-[15rem_1fr] lg:gap-16">
      <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari layanan..."
          aria-label="Cari layanan"
          className="w-full border-b-1 border-black/20 bg-transparent py-3 text-base text-black outline-none transition-colors placeholder:text-black/30 focus:border-black"
        />

        <div className="mt-5 flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
          {chips.map((chip) => {
            const active = filter === chip.value;
            return (
              <button
                key={chip.value}
                type="button"
                onClick={() => setFilter(chip.value)}
                aria-pressed={active}
                className={`flex shrink-0 items-center justify-between gap-3 rounded-lg px-4 py-2.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#EB8717] ${
                  active ? "bg-[#EB8717] text-white font-semibold" : "text-black/50 hover:bg-[#EB8717]/10 font-normal"
                }`}
              >
                {chip.label}
                <span className="text-xs tabular-nums">{chip.count}</span>
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-sm text-black/50 font-normal" aria-live="polite">
          {isDefault ? `Menampilkan semua layanan (${allTotal})` : `Menampilkan ${total} layanan`}
        </p>
      </aside>

      <div className="mt-10 min-w-0 lg:mt-0">
        {groups.length === 0 ? (
          <div className="reveal-item flex flex-col items-center rounded-2xl bg-[#EB8717]/10 px-6 py-16 text-center">
            <p className="text-lg font-semibold text-[#464646]">Layanan tidak ditemukan</p>
            <p className="mt-1 text-sm text-[#464646]">Coba kata lain, atau tanyakan langsung ke kami.</p>
            <PillButton
              href={waHref(`Halo Sadaya, saya mencari layanan "${query.trim()}".`)}
              external={hasWhatsApp}
              className="mt-6"
            >
              Tanya via WhatsApp
            </PillButton>
          </div>
        ) : (
          groups.map((group) => {
            const ink = INKS[SERVICE_CATEGORIES.findIndex((c) => c.value === group.value) % INKS.length];
            return (
            <section key={group.value} id={group.value} className="mb-16 scroll-mt-28 last:mb-0">
              <div className={`reveal-item border-b-4 pb-4 ${ink.line}`}>
                <h2 className="text-2xl font-semibold tracking-tight text-[#3c3c3c] sm:text-3xl">{group.label}</h2>
                <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-black/60">{CATEGORY_INTRO[group.value] ?? ""}</p>
              </div>

              <ul className="grid sm:grid-cols-2 sm:gap-x-8">
                {group.items.map((name) => (
                  <li key={name} className="reveal-item border-b border-[#E3EDF3]">
                    <Link
                      href={`/layanan/${group.value}/${serviceSlug(name)}`}
                      className="group relative flex min-h-[72px] items-center justify-between gap-4 overflow-hidden px-3 py-4 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#14405C]"
                    >
                      <span aria-hidden="true" className={`${ink.fill} absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none`} />
                      <span className={`${ink.hover} relative text-lg font-medium leading-snug text-[#3c3c3c] transition-colors duration-300`}>
                        {name}
                      </span>
                      <svg className={`${ink.arrow} ${ink.hover} relative h-5 w-5 shrink-0 transition duration-300 group-hover:translate-x-1 motion-reduce:transition-none`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            );
          })
        )}
      </div>
    </div>
  );
}