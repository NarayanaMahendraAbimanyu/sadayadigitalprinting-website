"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CATEGORY_INTRO, SERVICE_CATEGORIES, serviceSlug } from "@/lib/services";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";
import { gsap, useGSAP, revealBatch } from "@/lib/gsap";
import PillButton from "@/components/site/PillButton";
import type { CSSProperties } from "react";

const INKS = ["#00AEEF", "#EC008C", "#FFD400"];

function ServiceCard({ name, category }: { name: string; category: string }) {
  const [missing, setMissing] = useState(false);
  const src = `/img/layanan/${category}/${serviceSlug(name)}.jpg`;
  const ink = INKS[SERVICE_CATEGORIES.findIndex((c) => c.value === category) % INKS.length];

  return (
    <Link
      href={`/layanan/${category}/${serviceSlug(name)}`}
      style={{ "--ink": ink } as CSSProperties}
      className="group flex h-full flex-col rounded-3xl border border-[#2b2b2b]/10 bg-white p-2 outline-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-x-1 hover:-translate-y-1 hover:border-[#2b2b2b]/20 hover:shadow-[8px_8px_0_var(--ink)] focus-visible:ring-4 focus-visible:ring-[#EB8717] active:translate-x-0 active:translate-y-0 active:shadow-none motion-reduce:transform-none motion-reduce:transition-none"
    >
      <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-[#EB8717]/10">
        {missing ? (
          <span className="flex h-full w-full flex-col items-center justify-center gap-3 p-3 text-center text-xs font-medium text-[#2b2b2b]/60">
            <svg className="h-9 w-9 text-[#EB8717]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01" />
            </svg>
            Foto segera hadir
            {process.env.NODE_ENV !== "production" && <span className="break-all text-[10px]">public{src}</span>}
          </span>
        ) : (
          <img
            ref={(el) => {
              if (el?.complete && el.naturalWidth === 0) setMissing(true);
            }}
            src={src}
            alt={name}
            loading="lazy"
            onError={() => setMissing(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 motion-reduce:transition-none"
          />
        )}
      </span>

      <span className="block flex-1 px-2 pb-3 pt-3.5 text-sm font-semibold leading-snug tracking-tight sm:text-base">
        {name}
      </span>

      <span className="flex min-h-11 items-center justify-between gap-2 rounded-2xl bg-[#EB8717]/10 pl-3.5 pr-1.5 text-xs font-normal text-[#2b2b2b] transition-colors duration-300 group-hover:bg-[#EB8717] group-hover:text-white sm:text-sm">
        Lihat detail
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#EB8717]">
          <svg className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </span>
    </Link>
  );
}

export default function ServiceCatalog() {
  const root = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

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

  const current = chips.find((chip) => chip.value === filter) ?? chips[0];

  function pick(value: string) {
    setFilter(value);
    setOpen(false);
    const top = root.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) window.scrollTo({ top: window.scrollY + top - 72, behavior: "smooth" });
  }

  return (
    <div ref={root} className="mx-auto max-w-6xl px-5 pb-16 pt-6 text-[#2b2b2b] lg:grid lg:grid-cols-[15rem_1fr] lg:gap-14 lg:pt-16">
      <aside className="sticky top-[72px] z-20 -mx-5 min-w-0 bg-white px-5 py-3 lg:top-28 lg:mx-0 lg:self-start lg:p-0">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari layanan..."
          aria-label="Cari layanan"
          className="w-full border-b border-[#2b2b2b]/20 bg-transparent py-2.5 text-base outline-none transition-colors placeholder:text-[#2b2b2b]/40 focus:border-[#EB8717]"
        />

        <div className="relative mt-3 lg:mt-5">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="flex w-full items-center justify-between rounded-xl border border-[#2b2b2b]/15 px-4 py-3 text-sm font-medium lg:hidden"
          >
            {current.label} ({current.count})
            <svg className={`h-4 w-4 text-[#EB8717] transition-transform ${open ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          <div className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full z-30 mt-2 flex-col gap-1 rounded-xl border border-[#2b2b2b]/10 bg-white p-2 shadow-xl lg:static lg:mt-0 lg:flex lg:border-0 lg:p-0 lg:shadow-none`}>
            {chips.map((chip) => {
              const active = filter === chip.value;
              return (
                <button
                  key={chip.value}
                  type="button"
                  onClick={() => pick(chip.value)}
                  aria-pressed={active}
                  className={`flex items-center justify-between gap-3 rounded-lg px-4 py-2.5 text-left text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#EB8717] ${
                    active ? "bg-[#EB8717] font-medium text-white" : "hover:bg-[#EB8717]/10"
                  }`}
                >
                  {chip.label}
                  <span className="text-xs tabular-nums">{chip.count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-4 hidden text-xs text-[#2b2b2b]/60 lg:block" aria-live="polite">
          {isDefault ? `Menampilkan semua layanan (${allTotal})` : `Menampilkan ${total} layanan`}
        </p>
      </aside>

      <div className="mt-8 min-w-0 lg:mt-0">
        {groups.length === 0 ? (
          <div className="reveal-item flex flex-col items-center rounded-2xl bg-[#EB8717]/10 px-6 py-16 text-center">
            <p className="text-lg font-medium">Layanan tidak ditemukan</p>
            <p className="mt-1 text-sm">Coba kata lain, atau tanyakan langsung ke kami.</p>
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
              <section key={group.value} id={group.value} className="mb-20 scroll-mt-48 last:mb-0 lg:scroll-mt-28">
                <div className="reveal-item">
                  <span aria-hidden="true" className="block h-1.5 w-14 rounded-full" style={{ backgroundColor: ink }} />
                  <h2 className="mt-3 text-2xl font-medium tracking-tight sm:text-3xl">{group.label}</h2>
                  <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#2b2b2b]/70">{CATEGORY_INTRO[group.value] ?? ""}</p>
                </div>

                <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-4 md:grid-cols-3 xl:grid-cols-4">
                  {group.items.map((name) => (
                    <li key={name} className="reveal-item">
                      <ServiceCard name={name} category={group.value} />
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