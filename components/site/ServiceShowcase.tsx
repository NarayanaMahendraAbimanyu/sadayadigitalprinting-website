"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import PillButton from "@/components/site/PillButton";
import { CATEGORY_INTRO, SERVICE_CATEGORIES, serviceSlug } from "@/lib/services";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";

const INKS = [
  { ink: "#00AEEF", hover: "group-hover:text-[#2b2b2b] group-focus-visible:text-[#2b2b2b]" },
  { ink: "#EC008C", hover: "group-hover:text-white group-focus-visible:text-white" },
  { ink: "#FFD400", hover: "group-hover:text-[#2b2b2b] group-focus-visible:text-[#2b2b2b]" },
  { ink: "#2b2b2b", hover: "group-hover:text-white group-focus-visible:text-white" },
];

export default function ServiceShowcase() {
  const [active, setActive] = useState(0);

  return (
    <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-5 sm:pt-24">
      <div>
        <div className="max-w-2xl">
          <h2 className="mt-4 text-3xl font-semibold leading-[1.08] tracking-tight text-[#2b2b2b] sm:text-5xl">
            <span className="mask-line"><span className="mask-line-inner">Satu Tempat untuk</span></span>
            <span className="mask-line"><span className="mask-line-inner text-[#EB8717]">Semua Kebutuhan Cetakmu.</span></span>
          </h2>
          <p className="reveal-item mt-4 max-w-xl text-sm leading-relaxed text-[#2b2b2b]/72 sm:text-base">
            Dari promosi usaha sampai kebutuhan acara, kami siap bantu cetak dengan bahan yang tepat dan hasil yang rapi.
          </p>
        </div>

        <div className="reveal-item mt-10 flex flex-col gap-3 lg:h-[27rem] lg:flex-row">
          {SERVICE_CATEGORIES.map((c, i) => {
            const on = active === i;
            return (
              <div
                key={c.value}
                onMouseEnter={() => setActive(i)}
                className={`group/panel flex min-w-0 flex-col overflow-hidden rounded-3xl border transition-[flex-grow,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  on
                    ? "border-[#EB8717] bg-[#EB8717] text-white shadow-[0_24px_60px_-28px_rgba(235,135,23,0.75)] lg:flex-[3.4]"
                    : "border-[#EADFD0] bg-[#FFF8F1] text-[#2b2b2b] hover:border-[#EB8717]/40 hover:bg-[#FFF3E6] lg:flex-1"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-expanded={on}
                  className={`flex w-full items-center gap-4 p-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#EB8717] ${
                    on ? "lg:flex-none" : "lg:flex-1 lg:flex-col lg:items-start lg:justify-between"
                  }`}
                >
                  <span className={`text-xs font-semibold tabular-nums ${on ? "text-white/85" : "text-[#EB8717]"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`flex-1 text-lg font-semibold tracking-tight lg:text-xl ${
                      on ? "" : "lg:flex-none lg:rotate-180 lg:[writing-mode:vertical-rl]"
                    }`}
                  >
                    {c.label}
                  </span>
                  <svg
                    className={`h-4 w-4 shrink-0 transition-transform duration-300 lg:hidden ${on ? "rotate-180" : ""}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                <div
                  className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    on ? "grid-rows-[1fr] lg:flex-1" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="min-h-0 overflow-hidden" inert={!on}>
                    <div className="flex h-full flex-col px-5 pb-5">
                      <p className="max-w-sm text-sm leading-relaxed text-white/90">
                        {CATEGORY_INTRO[c.value] ?? ""}
                      </p>

                      <div className="mt-5 grid grid-cols-2 gap-2 pt-1">
                        {c.items.map((item, n) => {
                          const { ink, hover } = INKS[n % INKS.length];
                          return (
                            <Link
                              key={item}
                              href={`/layanan/${c.value}/${serviceSlug(item)}`}
                              className="group relative flex min-h-11 items-center overflow-hidden rounded-xl bg-white py-2.5 pl-5 pr-3 text-xs font-semibold leading-snug text-[#2b2b2b] outline-none transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_20px_-12px_rgba(43,43,43,0.45)] focus-visible:ring-2 focus-visible:ring-white active:translate-y-0 motion-reduce:transition-none"
                              style={{ "--ink": ink } as CSSProperties}
                            >
                              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5 bg-[var(--ink)] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:w-full group-focus-visible:w-full motion-reduce:transition-none" />
                              <span className={`relative transition-colors duration-300 ${hover}`}>{item}</span>
                            </Link>
                          );
                        })}
                      </div>

                      <Link
                        href={`/layanan#${c.value}`}
                        className="mt-auto inline-flex items-center gap-1.5 pt-6 text-xs font-semibold text-white/95 underline decoration-white/30 underline-offset-4 hover:decoration-white"
                      >
                        Lihat semua layanan
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="reveal-item mt-5 flex flex-col items-start justify-between gap-4 rounded-3xl border border-[#EADFD0] bg-white p-5 shadow-[0_10px_30px_-24px_rgba(43,43,43,0.35)] sm:flex-row sm:items-center sm:p-6">
          <div>
            <p className="text-lg font-semibold tracking-tight text-[#2b2b2b]">
              Tidak menemukan yang kamu cari? <span className="text-[#EB8717]">Tanyakan saja.</span>
            </p>
            <p className="mt-1 text-sm text-[#3c3c3c]/65">Tim Sadaya siap bantu rekomendasikan bahan dan ukuran yang pas.</p>
          </div>
          <PillButton
            href={waHref("Halo Sadaya, saya mencari layanan cetak yang belum ada di daftar.")}
            external={hasWhatsApp}
            size="sm"
          >
            Konsultasi Gratis
          </PillButton>
        </div>
      </div>
    </section>
  );
}