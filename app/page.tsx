import { Suspense } from "react";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import ArticleMotion from "@/components/site/ArticleMotion";
import ContactForm from "@/components/site/ContactForm";
import Footer from "@/components/site/Footer";
import HomeMotion from "@/components/site/HomeMotion";
import HowToOrder from "@/components/site/HowToOrder";
import Navbar from "@/components/site/Navbar";
import PillButton from "@/components/site/PillButton";
import ScrollRefresh from "@/components/site/ScrollRefresh";
import SmoothScroll from "@/components/site/SmoothScroll";
import BentoGrid from "@/components/site/BentoGrid";
import { bentoPlace } from "@/lib/bento";
import type { BentoItem } from "@/lib/bento";
import { sql } from "@/lib/db";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";
import ServiceShowcase from "@/components/site/ServiceShowcase";

export const metadata = {
  title: "Sadaya Digital Printing & Advertising",
  description:
    "Cetak banner, stiker, kartu nama, sampai branding mobil. Ceritakan kebutuhan cetakmu, kami bantu pilihkan bahan dan ukuran yang pas.",
};

const ADDRESS = "Jl. Kutisari No.24, Kutisari, Kec. Tenggilis Mejoyo, Surabaya, Jawa Timur 60291";
const MAPS_OPEN = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `Sadaya Digital Printing, ${ADDRESS}`
)}`;

const WALL_CSS = `
.wall {
  --fade-y: linear-gradient(to bottom, transparent, black 16%, black 84%, transparent);
  --fade-x: linear-gradient(to right, transparent, black 18%, black 82%, transparent);
  -webkit-mask-image: var(--fade-y), var(--fade-x);
  mask-image: var(--fade-y), var(--fade-x);
  -webkit-mask-composite: source-in;
  mask-composite: intersect;
}
@media (min-width: 1024px) {
  .wall { --fade-x: linear-gradient(to right, transparent, black 24%); }
}
.wall-track { animation: wall-up var(--speed) linear infinite; }
.wall-down { animation-direction: reverse; }
.wall-track { position: relative; }
.wall-track:hover, .wall-track:focus-within { animation-play-state: paused; z-index: 10; }
.wall-card { transition: transform .45s cubic-bezier(.34,1.56,.64,1), box-shadow .35s ease; }
.wall-card:hover, .wall-card:focus-visible { transform: rotate(8deg) scale(1.12); z-index: 20; box-shadow: 0 28px 50px -24px rgba(235,135,23,0.45); }
@keyframes wall-up { from { transform: translateY(0); } to { transform: translateY(-50%); } }
@media (prefers-reduced-motion: reduce) { .wall-track { animation: none; } .wall-card { transition: none; } }
`;

type GalleryRow = {
  id: number;
  title: string;
  category: string;
  image_url: string;
  media_type: string;
  orientation: string;
};

async function ResultGrid() {
  const rows = (await sql`
    SELECT id, title, category, image_url, media_type, orientation
    FROM gallery
    ORDER BY created_at DESC
    LIMIT 6
  `) as unknown as GalleryRow[];

  if (rows.length === 0) {
    return (
      <div className="reveal-item mt-8 rounded-2xl border border-dashed border-[#EB8717]/40 bg-[#FFF8F1] px-6 py-16 text-center">
        <p className="text-sm font-medium text-[#2B2B2B]">Hasil cetak terbaik kami akan segera tampil di sini.</p>
        <p className="mt-2 text-xs text-[#2B2B2B]/60">Sambil menunggu, kamu bisa lihat layanan atau konsultasi langsung via WhatsApp.</p>
      </div>
    );
  }

  const items: BentoItem[] = rows.map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    url: r.image_url,
    video: r.media_type === "video",
    landscape: r.orientation === "landscape",
  }));

  return (
    <ArticleMotion className="mt-8">
      <BentoGrid placed={bentoPlace(items)} href="/galeri" autoplay />
    </ArticleMotion>
  );
}


function DiagArrow({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

async function HeroWall() {
  const rows = (await sql`
    SELECT id, image_url, title
    FROM gallery
    WHERE media_type IS DISTINCT FROM 'video'
    ORDER BY created_at DESC
    LIMIT 15
  `) as unknown as { id: number; image_url: string; title: string }[];

  const resize = (url: string, width: number) =>
    url.replace("/image/upload/", `/image/upload/f_auto,q_auto,w_${width}/`);

  const photos = rows.length ? rows : [null];

  const columns = [0, 1, 2, 3].map((column) => {
    const own = photos.filter((_, i) => i % 4 === column);
    const source = own.length ? own : photos;
    return Array.from({ length: Math.max(7, source.length) }, (_, i) => source[(i + (own.length ? 0 : column)) % source.length]);
  });

  return (
    <>
      <div className="wall relative h-[26rem] overflow-hidden sm:h-[34rem] lg:h-full">
        <style dangerouslySetInnerHTML={{ __html: WALL_CSS }} />
        <div className="absolute -inset-x-16 -inset-y-24 grid rotate-[-10deg] grid-cols-4 items-start gap-2 sm:gap-3">
          {columns.map((items, column) => (
            <div
              key={column}
              className={`wall-track ${column % 2 ? "wall-down" : ""}`}
              style={{ "--speed": `${[52, 62, 56, 66][column]}s` } as CSSProperties}
            >
              {[...items, ...items].map((photo, i) => (
                <div key={i} className="pb-2 sm:pb-3" aria-hidden={i >= items.length}>
                  <button
                    type="button"
                    popoverTarget={photo ? `foto-${photo.id}` : undefined}
                    tabIndex={i >= items.length ? -1 : 0}
                    aria-label={photo ? `Perbesar foto ${photo.title}` : "Sadaya"}
                    className={`wall-card group relative block w-full cursor-zoom-in rounded-xl border border-[#E0E9E8] bg-white p-1.5 pb-3 shadow-[0_18px_36px_-20px_rgba(18,80,76,0.6)] outline-none focus-visible:ring-4 focus-visible:ring-[#EB8717] ${((i % items.length) + column) % 2 ? "aspect-square" : "aspect-[4/5]"}`}
                  >
                    {photo ? (
                      <img src={resize(photo.image_url, 500)} alt="" className="h-full w-full rounded-lg object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center rounded-xl bg-[#F6F9F9] text-sm font-semibold text-[#EB8717]">
                        Sadaya
                      </span>
                    )}
                    {photo && (
                      <span className="pointer-events-none absolute inset-x-3 bottom-4 translate-y-2 rounded-xl bg-[#2b2b2b] px-3 py-2 text-left text-white opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                        <span className="block truncate text-xs font-semibold">{photo.title}</span>
                        <span className="block text-[10px] text-[#FFFFFF]">Klik untuk perbesar</span>
                      </span>
                    )}
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {rows.map((photo) => (
        <div
          key={photo.id}
          id={`foto-${photo.id}`}
          popover="auto"
          className="m-auto max-w-[92vw] rounded-3xl bg-white p-3 shadow-2xl backdrop:bg-[#3c3c3c]/80"
        >
          <img src={resize(photo.image_url, 1600)} alt={photo.title} loading="lazy" className="max-h-[75svh] min-h-40 min-w-64 max-w-full rounded-2xl object-contain" />
          <div className="flex items-center justify-between gap-6 px-2 pb-1 pt-3">
            <p className="text-base font-semibold text-[#3c3c3c]">{photo.title}</p>
            <button
              type="button"
              popoverTarget={`foto-${photo.id}`}
              popoverTargetAction="hide"
              className="rounded-full bg-[#EB8717] px-5 py-2 text-sm font-semibold text-white hover:bg-[#EB8717]/80"
            >
              Tutup
            </button>
          </div>
        </div>
      ))}
    </>
  );
}

function InfoRow({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-4 border-t border-[#EB8717]/15 py-5">
      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EB8717]/10 text-[#EB8717]">
        {icon}
      </span>
      <div className="min-w-0 text-sm leading-relaxed text-[#3c3c3c]">
        <p className="text-base font-semibold text-[#1F1A17]">{title}</p>
        {children}
      </div>
    </li>
  );
}

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

function MaskLine({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`mask-line ${className}`}>
      <span className="mask-line-inner">{children}</span>
    </span>
  );
}

function SectionHead({
  title,
  accent,
  desc,
  align = "left",
}: {
  title: string;
  accent: string;
  desc: string;
  align?: "left" | "center";
}) {
  const center = align === "center";
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <h2 className="mt-4 text-3xl font-semibold leading-[1.08] tracking-tight text-[#2B2B2B] sm:text-5xl">
        <MaskLine>{title}</MaskLine>
        <MaskLine className="text-[#EB8717]">{accent}</MaskLine>
      </h2>
      <p className={`reveal-item mt-4 text-sm leading-relaxed text-[#2B2B2B]/72 sm:text-base ${center ? "mx-auto max-w-xl" : "max-w-xl"}`}>
        {desc}
      </p>
    </div>
  );
}

export default function HomePage() {
  return (
    <SmoothScroll>
      <div className="min-h-screen bg-white text-[#3c3c3c] antialiased">
        <Suspense fallback={<div className="h-[72px] border-b border-[#E3E8E7] bg-white" />}>
          <Navbar />
        </Suspense>
        <ScrollRefresh />

        <HomeMotion>
          <main>
            {/* HERO */}
            <section className="relative flex min-h-[calc(100svh-72px)] items-center overflow-hidden bg-[#FFF8F1]">
              <div data-hero className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-12 sm:px-5 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
                <div>
                  <h1 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-tight text-[#2B2B2B] sm:text-5xl lg:text-[58px]">
                    <MaskLine>Semua Kebutuhan</MaskLine>
                    <MaskLine>Cetak,</MaskLine>
                    <MaskLine className="text-[#EB8717]">Beres Tanpa Ribet!</MaskLine>
                  </h1>

                  <p className="reveal-item mt-6 max-w-lg text-sm leading-relaxed text-[#3c3c3c]/85 sm:text-base">
                    Mulai dari banner, kartu nama, stiker, sampai branding mobil. Ceritakan kebutuhanmu,
                    kami bantu pilihkan bahan dan ukuran yang pas, langsung via WhatsApp.
                  </p>

                  <div className="reveal-item mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                    <PillButton href={waHref("Halo Sadaya, saya ingin konsultasi kebutuhan cetak.")} external={hasWhatsApp}>
                      Konsultasi via WhatsApp
                    </PillButton>

                    <Link
                      href="/galeri"
                      className="group relative inline-flex items-center gap-2.5 pb-2 text-sm font-semibold text-[#EB8717] outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-[#EB8717] focus-visible:ring-offset-4"
                    >
                      <span className="relative block h-5 overflow-hidden">
                        <span className="block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1/2 group-focus-visible:-translate-y-1/2 motion-reduce:transition-none">
                          <span className="block h-5 whitespace-nowrap leading-5">Lihat Hasil Cetak</span>
                          <span className="block h-5 whitespace-nowrap leading-5 text-[#EB8717]" aria-hidden="true">
                            Lihat Hasil Cetak
                          </span>
                        </span>
                      </span>
                      <span className="relative flex h-5 w-5 items-center justify-center overflow-hidden rounded-full bg-[#EB8717]/10 text-[#EB8717] transition-colors duration-300 group-hover:bg-[#EB8717] group-hover:text-white group-focus-visible:bg-[#EB8717] group-focus-visible:text-white">
                        <DiagArrow className="absolute h-3 w-3 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-5 group-hover:translate-x-5 group-focus-visible:-translate-y-5 group-focus-visible:translate-x-5 motion-reduce:transition-none" />
                        <DiagArrow className="absolute h-3 w-3 -translate-x-5 translate-y-5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:translate-y-0 group-focus-visible:translate-x-0 group-focus-visible:translate-y-0 motion-reduce:transition-none" />
                      </span>
                      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#EB8717]/25" />
                      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 origin-right scale-x-0 rounded-full bg-[#EB8717] transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:origin-left group-hover:scale-x-100 group-focus-visible:origin-left group-focus-visible:scale-x-100 motion-reduce:transition-none" />
                    </Link>
                  </div>

                  <div className="reveal-item mt-10 flex flex-wrap gap-x-8 gap-y-4 border-t border-[#EB8717]/15 pt-6">
                    {[
                      { value: "Cepat", label: "Respons via WhatsApp" },
                      { value: "Rapi", label: "Kualitas cetak terjaga" },
                      { value: "Lengkap", label: "Banyak pilihan bahan" },
                    ].map((item) => (
                      <div key={item.label} className="min-w-[120px]">
                        <p className="text-lg font-semibold tracking-tight text-[#EB8717]">{item.value}</p>
                        <p className="mt-1 text-xs leading-relaxed text-[#3c3c3c]/70">{item.label}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="reveal-item -mx-4 sm:-mx-5 lg:-my-16 lg:ml-0 lg:mr-0 lg:h-[calc(100svh-72px)] lg:min-h-[36rem]">
                  <Suspense fallback={<div className="h-[26rem] sm:h-[34rem] lg:h-full" />}>
                    <HeroWall />
                  </Suspense>
                </div>
              </div>
            </section>

            <ServiceShowcase />

            <div className="mt-16 bg-[#FFF8F1] sm:mt-24">
              <HowToOrder />
            </div>

            <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-5 sm:pt-24">
              <div className="flex flex-col items-start justify-between gap-6 border-b border-[#E3E8E7] pb-8 sm:flex-row sm:items-end">
                <SectionHead
                  title="Hasil Cetak"
                  accent="Yang Bikin Percaya"
                  desc="Kumpulan hasil produksi digital printing dan advertising terbaik kami untuk mendukung bisnis, acara, dan kebutuhan promosi Anda."
                />
                <div className="reveal-item">
                  <PillButton href="/galeri" size="sm">Lihat Semua Galeri</PillButton>
                </div>
              </div>

              <Suspense fallback={<div className="mt-8 aspect-[3/2] animate-pulse rounded-2xl bg-[#EEF2F2]" />}>
                <ResultGrid />
              </Suspense>
            </section>

            <section className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-5 sm:pt-24">
              <div className="reveal-item overflow-hidden rounded-[2rem] border border-[#EADFD0] bg-white shadow-[0_24px_70px_-40px_rgba(43,43,43,0.35)]">
                <div className="grid lg:grid-cols-[1fr_1.1fr]">
                  <div className="relative overflow-hidden bg-[#FFF8F1] p-6 sm:p-10">
                    <div className="print-dots pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
                    <div className="relative">
                      <h2 className="mt-4 text-3xl font-semibold leading-[1.08] tracking-tight text-[#1F1A17] sm:text-5xl">
                        <MaskLine>Konsultasi dulu &</MaskLine>
                        <MaskLine className="text-[#EB8717]">Langsung Cetak.</MaskLine>
                      </h2>
                      <p className="reveal-item mt-4 max-w-sm text-sm leading-relaxed text-[#3c3c3c]/80 sm:text-base">
                        Ceritakan kebutuhan cetakmu, kami bantu pilihkan bahan dan ukuran yang pas, lengkap dengan penawaran yang cepat dan jelas.
                      </p>

                      <ul className="reveal-item mt-8">
                        <InfoRow
                          title="Lokasi Workshop"
                          icon={
                            <Svg>
                              <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
                              <circle cx="12" cy="10" r="2.5" />
                            </Svg>
                          }
                        >
                          <p className="mt-1 text-[#3c3c3c]/75">{ADDRESS}</p>
                          <a
                            href={MAPS_OPEN}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#EB8717] underline decoration-[#EB8717]/30 underline-offset-4 hover:decoration-[#EB8717]"
                          >
                            Buka di Google Maps
                            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
                          </a>
                        </InfoRow>
                        <InfoRow
                          title="Jam Operasional"
                          icon={
                            <Svg>
                              <circle cx="12" cy="12" r="9" />
                              <path d="M12 7v5l3 2" />
                            </Svg>
                          }
                        >
                          <p className="mt-1 text-[#3c3c3c]/75">Senin - Sabtu, 09.00 - 02.00 WIB</p>
                          <p className="mt-2 text-xs font-medium text-[#3c3c3c]/70">
                            Respons cepat via WhatsApp
                          </p>
                        </InfoRow>
                      </ul>
                    </div>
                  </div>

                  <div className="p-6 sm:p-10">
                    <ContactForm />
                  </div>
                </div>
              </div>
            </section>
          </main>
        </HomeMotion>

        <Footer />
      </div>
    </SmoothScroll>
  );
}