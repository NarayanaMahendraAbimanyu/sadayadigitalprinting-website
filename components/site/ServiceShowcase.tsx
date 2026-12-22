"use client";

import { useState } from "react";
import Link from "next/link";
import ArticleMotion from "@/components/site/ArticleMotion";
import PillButton from "@/components/site/PillButton";
import { CATEGORY_INTRO, SERVICE_CATEGORIES, serviceSlug } from "@/lib/services";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";

const CMYK = ["#00AEEF", "#EC008C", "#FFD400", "#EB8517"];

export default function ServiceShowcase() {
  const [active, setActive] = useState(0);

  return (
    <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-5 sm:pt-24">
      <ArticleMotion>
        <div className="reveal-item text-center">
          <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B25E03]">
            <span className="flex items-center gap-1" aria-hidden="true">
              {CMYK.map((c) => (
                <span key={c} className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: c }} />
              ))}
            </span>
            Layanan
          </p>
          <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-[#3B2A14] sm:text-4xl">
            Kami Melayani Berbagai
            <br />
            <span className="text-[#EB8517]">Kebutuhan Cetak Anda</span>
          </h2>
        </div>

        <p className="p-3 mt-2 text-center text-[#676767] text-medium font-light"
        >Kami melayani berbagai kebutuhan digital printing dan advertising <br />untuk usaha, acara, maupun keperluan pribadi.</p>

        <div className="reveal-item mt-8 flex flex-col gap-3 lg:h-[26rem] lg:flex-row">
          {SERVICE_CATEGORIES.map((c, i) => {
            const on = active === i;
            return (
              <div
                key={c.value}
                onMouseEnter={() => setActive(i)}
                className={`flex min-w-0 flex-col overflow-hidden rounded-3xl border transition-[flex-grow,background-color,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  on
                    ? "border-[#EB8517] bg-[#EB8517] text-white lg:flex-[3.4]"
                    : "border-[#F3DFC2] bg-[#FDF0DF] text-[#3B2A14] hover:border-[#EB8517]/60 lg:flex-1"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-expanded={on}
                  className={`flex w-full items-center gap-4 p-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#B25E03] ${
                    on ? "lg:flex-none" : "lg:flex-1 lg:flex-col lg:items-start lg:justify-between"
                  }`}
                >
                  <span
                    className={`text-xs font-semibold tabular-nums ${
                      on ? "text-white" : "text-[#EB8517]"
                    }`}
                  >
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
                    className={`h-4 w-4 shrink-0 transition-transform duration-300 lg:hidden ${
                      on ? "rotate-180" : ""
                    }`}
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
                      <div className="mt-4 flex flex-wrap gap-2">
                        {c.items.map((item) => (
                          <Link
                            key={item}
                            href={`/layanan/${c.value}/${serviceSlug(item)}`}
                            className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#B25E03] transition-colors hover:bg-[#FDF0DF]"
                          >
                            {item}
                          </Link>
                        ))}
                      </div>
                      <Link
                        href={`/layanan#${c.value}`}
                        className="mt-auto inline-flex items-center gap-1.5 pt-6 text-xs font-semibold text-white hover:underline"
                      >
                        Lihat semua layanan
                        <svg
                          className="h-3.5 w-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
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

        <div className="reveal-item mt-4 flex flex-col items-start justify-between gap-4 rounded-3xl border-1 border-[#EB8517]/50 bg-white p-5 sm:flex-row sm:items-center sm:p-6">
          <p className="text-lg font-semibold tracking-tight text-[#3B2A14]">
            Tidak menemukan yang kamu cari ? <span className="text-[#EB8517]">Silahkan hubungi kami</span>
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