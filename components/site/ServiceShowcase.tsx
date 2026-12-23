"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import ArticleMotion from "@/components/site/ArticleMotion";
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
      <ArticleMotion>
        <div className="reveal-item">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight text-[#2b2b2b] sm:text-5xl">
            Kami Melayani Berbagai
            <br />
            <span className="text-[#EB8717]">Kebutuhan Cetak Anda</span>
          </h2>
        </div>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#2b2b2b]/80 sm:text-base">
          Kami melayani berbagai kebutuhan digital printing dan advertising untuk usaha, acara, maupun keperluan pribadi.
        </p>

        <div className="reveal-item mt-8 flex flex-col gap-3 lg:h-[26rem] lg:flex-row">
          {SERVICE_CATEGORIES.map((c, i) => {
            const on = active === i;
            return (
              <div
                key={c.value}
                onMouseEnter={() => setActive(i)}
                className={`flex min-w-0 flex-col overflow-hidden rounded-3xl border transition-[flex-grow,background-color,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  on
                    ? "border-[#EB8717] bg-[#EB8717] text-white lg:flex-[3.4]"
                    : "border-[#EB8717]/10 bg-[#EB8717]/10 text-[#2b2b2b] hover:border-[#EB8717]/60 lg:flex-1"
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
                  <span className={`text-xs font-semibold tabular-nums ${on ? "text-white" : "text-[#EB8717]"}`}>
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
                      <p className="max-w-sm text-sm leading-relaxed text-white">
                        {CATEGORY_INTRO[c.value] ?? ""}
                      </p>

                      <div className="mt-4 grid grid-cols-2 gap-2 pt-1">
                        {c.items.map((item, n) => {
                          const { ink, hover } = INKS[n % INKS.length];
                          return (
                            <Link
                              key={item}
                              href={`/layanan/${c.value}/${serviceSlug(item)}`}
                              className="group relative flex min-h-11 items-center overflow-hidden rounded-lg bg-white py-2 pl-5 pr-3 text-xs font-semibold leading-snug text-[#2b2b2b] outline-none transition duration-300 hover:ring-2 hover:ring-white hover:shadow-[0_10px_18px_-10px_rgba(59,42,20,0.7)] focus-visible:ring-2 focus-visible:ring-white active:translate-y-0 motion-reduce:transition-none"
                              style={{ "--ink": ink } as CSSProperties}
                            >
                              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-2 bg-[var(--ink)] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:w-full group-focus-visible:w-full motion-reduce:transition-none" />
                              <span className={`relative transition-colors duration-300 ${hover}`}>{item}</span>
                            </Link>
                          );
                        })}
                      </div>

                      <Link
                        href={`/layanan#${c.value}`}
                        className="mt-auto inline-flex items-center gap-1.5 pt-6 text-xs font-semibold text-white hover:underline"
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

        <div className="reveal-item mt-4 flex flex-col items-start justify-between gap-4 rounded-3xl border-1 border-[#EB8717]/50 bg-white p-5 sm:flex-row sm:items-center sm:p-5">
          <p className="text-lg font-semibold tracking-tight text-[#2b2b2b]">
            Tidak menemukan yang kamu cari ? <span className="text-[#EB8717]">Silahkan hubungi kami</span>
          </p>
          <PillButton
            href={waHref("Halo Sadaya, saya mencari layanan cetak yang belum ada di daftar.")}
            external={hasWhatsApp}
            size="sm"
          >
            Konsultasi
          </PillButton>
        </div>
      </ArticleMotion>
    </section>
  );
}