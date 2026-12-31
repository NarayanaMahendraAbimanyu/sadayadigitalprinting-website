"use client";

import Link from "next/link";
import PillButton from "@/components/site/PillButton";
import { CATEGORY_INTRO, SERVICE_CATEGORIES, serviceSlug } from "@/lib/services";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";

const LOOKS: Record<string, { ink: string; text: string; icon: string }> = {
  banner: { ink: "#00AEEF", text: "#2b2b2b", icon: "M4 3h16M6 3v13h12V3M12 16v5M8 21h8" },
  stiker: { ink: "#EC008C", text: "#ffffff", icon: "M5 4h14v9l-6 7H5zM19 13h-6v7" },
  "cetak-kertas": { ink: "#FFD400", text: "#2b2b2b", icon: "M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6" },
  "media-lain": { ink: "#2b2b2b", text: "#ffffff", icon: "M4 5h16v12H4zM4 14l5-4 4 3 3-2 4 3M9 17l-2 4M15 17l2 4" },
  signage: { ink: "#EB8717", text: "#ffffff", icon: "M12 2v4M8 6h8M3 9h18v9H3zM7 14h10" },
};

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

function Icon({ d, className }: { d: string; className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function ServiceShowcase() {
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

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-6 lg:gap-5">
          {SERVICE_CATEGORIES.map((c, i) => {
            const look = LOOKS[c.value] ?? LOOKS.signage;
            const span = i < 2 ? "lg:col-span-3" : "lg:col-span-2";
            const last = i === SERVICE_CATEGORIES.length - 1 ? "md:col-span-2" : "";
            return (
              <div key={c.value} className={`reveal-item ${span} ${last}`}>
                <article className={`group/card flex h-full flex-col rounded-[28px] border border-[#EADFD0] p-4 transition-all duration-500 ${EASE} hover:-translate-y-1 hover:border-[#EB8717]/60 hover:shadow-[0_24px_50px_-30px_rgba(235,135,23,0.6)] motion-reduce:transform-none motion-reduce:transition-none sm:p-5`}>
                  <div className="flex items-start gap-4">
                    <span
                      className={`flex h-16 w-16 shrink-0 -rotate-6 items-center justify-center rounded-2xl transition-transform duration-500 ${EASE} group-hover/card:rotate-0 group-hover/card:scale-105 motion-reduce:transition-none`}
                      style={{ backgroundColor: look.ink, color: look.text }}
                    >
                      <Icon d={look.icon} className="h-8 w-8" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-xl font-bold tracking-tight text-[#2b2b2b]">{c.label}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#2b2b2b]/70">{CATEGORY_INTRO[c.value] ?? ""}</p>
                    </div>
                  </div>

                  <ul className={`mt-5 grid gap-2 ${i < 2 ? "sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2" : ""}`}>
                    {c.items.map((item) => (
                      <li key={item}>
                        <Link
                          href={`/layanan/${c.value}/${serviceSlug(item)}`}
                          className={`group flex h-full min-h-[52px] items-center justify-between gap-3 rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-[#2b2b2b] outline-none transition-all duration-300 ${EASE} hover:bg-[#EB8717] hover:text-white focus-visible:ring-2 focus-visible:ring-[#EB8717] focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:transition-none`}
                        >
                          {item}
                          <Icon d="m9 6 6 6-6 6" className="h-4 w-4 shrink-0 text-[#EB8717] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-white" />
                        </Link>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={`/layanan#${c.value}`}
                    className="mt-auto inline-flex items-center gap-1.5 self-start pt-5 text-sm font-semibold text-[#B25E03] underline-offset-4 hover:underline"
                  >
                    Lihat semua layanan
                    <Icon d="M5 12h14M13 6l6 6-6 6" className="h-4 w-4" />
                  </Link>
                </article>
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