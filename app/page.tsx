import { Suspense } from "react";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import ArticleMotion from "@/components/site/ArticleMotion";
import ContactForm from "@/components/site/ContactForm";
import Footer from "@/components/site/Footer";
import HowToOrder from "@/components/site/HowToOrder";
import Navbar from "@/components/site/Navbar";
import PillButton from "@/components/site/PillButton";
import ScrollRefresh from "@/components/site/ScrollRefresh";
import { WhatsAppIcon } from "@/components/site/Icons";
import BentoGrid from "@/components/site/BentoGrid";
import { bentoPlace } from "@/lib/bento";
import type { BentoItem } from "@/lib/bento";
import { SERVICE_CATEGORIES, serviceSlug } from "@/lib/services";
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
.wall-card { transition: transform .45s cubic-bezier(.34,1.56,.64,1); }
.wall-card:hover, .wall-card:focus-visible { transform: rotate(10deg) scale(1.14); z-index: 20; }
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
      <div className="mt-8 rounded-2xl border border-dashed border-[#DCCBB4] bg-[#FDF8F0] px-6 py-16 text-center text-sm text-[#7A6F65]">
        Hasil cetak terbaik kami akan segera tampil di sini.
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

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B25E03]">
      {children}
    </p>
  );
}

function Arrow({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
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
                    className={`wall-card group relative block w-full cursor-zoom-in rounded-xl border border-[#F3DFC2] bg-white p-1.5 pb-3 shadow-[0_18px_36px_-20px_rgba(201,111,6,0.6)] outline-none focus-visible:ring-4 focus-visible:ring-[#EB8517] ${((i % items.length) + column) % 2 ? "aspect-square" : "aspect-[4/5]"}`}
                  >
                    {photo ? (
                      <img src={resize(photo.image_url, 500)} alt="" className="h-full w-full rounded-lg object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center rounded-xl bg-[#FFFCF7] text-sm font-semibold text-[#EB8517]">
                        Sadaya
                      </span>
                    )}
                    {photo && (
                      <span className="pointer-events-none absolute inset-x-3 bottom-4 translate-y-2 rounded-xl bg-[#3B2A14] px-3 py-2 text-left text-white opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                        <span className="block truncate text-xs font-semibold">{photo.title}</span>
                        <span className="block text-[10px] text-[#FFD9A8]">Klik untuk perbesar</span>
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
          className="m-auto max-w-[92vw] rounded-3xl bg-white p-3 shadow-2xl backdrop:bg-[#3B2A14]/80"
        >
          <img src={resize(photo.image_url, 1600)} alt={photo.title} loading="lazy" className="max-h-[75svh] min-h-40 min-w-64 max-w-full rounded-2xl object-contain" />
          <div className="flex items-center justify-between gap-6 px-2 pb-1 pt-3">
            <p className="text-base font-semibold text-[#3B2A14]">{photo.title}</p>
            <button
              type="button"
              popoverTarget={`foto-${photo.id}`}
              popoverTargetAction="hide"
              className="rounded-full bg-[#EB8517] px-5 py-2 text-sm font-semibold text-white hover:bg-[#B25E03]"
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
    <li className="flex gap-4 rounded-2xl border border-[#F3DFC2] bg-white/70 p-4 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#EB8517]/50 hover:bg-white">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FDF0DF] text-[#EB8517]">
        {icon}
      </span>
      <div className="min-w-0 text-sm leading-relaxed text-[#6B6158]">
        <p className="font-semibold text-[#3B2A14]">{title}</p>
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

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-[#1F1A17] antialiased">
      <Suspense fallback={<div className="h-[72px] border-b border-[#EADFD0] bg-white" />}>
        <Navbar />
      </Suspense>
      <ScrollRefresh />

      <main>
        <section className="relative flex min-h-[calc(100svh-72px)] items-center overflow-hidden bg-[#FDF0DF]">
          <ArticleMotion className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-12 sm:px-5 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
            <div>
              <div className="reveal-item">
                <Eyebrow>Print apapun bisa dan tanpa ribet</Eyebrow>
              </div>
              <h1 className="reveal-item mt-4 text-4xl font-semibold leading-[1.12] tracking-tight text-[#3B2A14] sm:text-5xl lg:text-[56px]">
                Semua Kebutuhan
                <br />
                Cetak,
                <br />
                <span className="text-[#EB8517]">Beres Tanpa Ribet!</span>
              </h1>
              <p className="reveal-item mt-5 max-w-md text-sm leading-relaxed text-[#6B6158] sm:text-base">
                Mulai dari cetak banner, kartu nama, sampai cetak stiker mobil. Ceritakan kebutuhan
                cetakmu, dan kami akan bantu pilihkan bahan dan ukuran yang pas.
              </p>
              <div className="reveal-item mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
                <PillButton href={waHref("Halo Sadaya, saya ingin bertanya.")} external={hasWhatsApp}>
                  Yuk Bertanya!
                </PillButton>

                <Link
                  href="/galeri"
                  className="group relative inline-flex items-center gap-2.5 pb-2 text-sm font-semibold text-[#B25E03] outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-[#EB8517] focus-visible:ring-offset-4"
                >
                  <span className="relative block h-5 overflow-hidden">
                    <span className="block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1/2 group-focus-visible:-translate-y-1/2 motion-reduce:transition-none">
                      <span className="block h-5 whitespace-nowrap leading-5">Galeri Kami</span>
                      <span className="block h-5 whitespace-nowrap leading-5 text-[#EB8517]" aria-hidden="true">
                        Galeri Kami
                      </span>
                    </span>
                  </span>

                  <span className="relative flex h-5 w-5 items-center justify-center overflow-hidden rounded-full bg-[#EB8517]/10 text-[#EB8517] transition-colors duration-300 group-hover:bg-[#EB8517] group-hover:text-white group-focus-visible:bg-[#EB8517] group-focus-visible:text-white">
                    <DiagArrow className="absolute h-3 w-3 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-5 group-hover:translate-x-5 group-focus-visible:-translate-y-5 group-focus-visible:translate-x-5 motion-reduce:transition-none" />
                    <DiagArrow className="absolute h-3 w-3 -translate-x-5 translate-y-5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:translate-y-0 group-focus-visible:translate-x-0 group-focus-visible:translate-y-0 motion-reduce:transition-none" />
                  </span>

                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#EB8517]/30" />
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 origin-right scale-x-0 rounded-full bg-[#EB8517] transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:origin-left group-hover:scale-x-100 group-focus-visible:origin-left group-focus-visible:scale-x-100 motion-reduce:transition-none"
                  />
                </Link>
              </div>
            </div>

            <div className="reveal-item -mx-4 sm:-mx-5 lg:-my-16 lg:ml-0 lg:mr-0 lg:h-[calc(100svh-72px)] lg:min-h-[36rem]">
              <Suspense fallback={<div className="h-[26rem] sm:h-[34rem] lg:h-full" />}>
                <HeroWall />
              </Suspense>
            </div>
          </ArticleMotion>
        </section>

        <ServiceShowcase />

        <div className="mt-16 bg-[#FFFCF7] sm:mt-24">
          <HowToOrder />
        </div>

        <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-5 sm:pt-12">
          <ArticleMotion>
            <div className="reveal-item text-center">
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#3B2A14] sm:text-4xl">
                Hasil Cetak <span className="text-[#EB8517]">Kami</span>
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#6B6158] sm:text-base">
                Kumpulan hasil produksi digital printing dan advertising terbaik kami untuk mendukung
                bisnis, acara, dan kebutuhan promosi Anda.
              </p>
            </div>
          </ArticleMotion>

          <Suspense fallback={<div className="mt-8 aspect-[3/2] animate-pulse rounded-2xl bg-[#F1E6D6]" />}>
            <ResultGrid />
          </Suspense>

          <div className="mt-8 flex justify-center">
            <PillButton href="/galeri" size="sm">
              Lihat Lebih Banyak
            </PillButton>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-5 sm:pt-24">
          <ArticleMotion>
            <div className="reveal-item relative overflow-hidden rounded-[2rem] bg-[#FDF0DF] p-5 sm:p-8 lg:p-12">
              <div className="relative grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
                <div>
                  <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#3B2A14] sm:text-4xl">
                    Hubungi <span className="text-[#EB8517]">Kami</span>
                  </h2>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#6B6158] sm:text-base">
                    Ceritakan kebutuhan cetakmu, kami bantu pilihkan bahan dan ukuran yang pas, lengkap
                    dengan penawaran yang cepat dan jelas.
                  </p>

                  <ul className="mt-7 space-y-3">
                    <InfoRow
                      title="Lokasi"
                      icon={
                        <Svg>
                          <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
                          <circle cx="12" cy="10" r="2.5" />
                        </Svg>
                      }
                    >
                      <p>{ADDRESS}</p>
                      <a
                        href={MAPS_OPEN}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-block text-xs font-semibold text-[#EB8517] hover:underline"
                      >
                        Buka di Google Maps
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
                      <p>Senin - Sabtu, Jam 09.00 - 02.00 WIB</p>
                    </InfoRow>
                    <InfoRow title="WhatsApp" icon={<WhatsAppIcon />}>
                      <a
                        href={waHref("Halo Sadaya, saya ingin bertanya.")}
                        target={hasWhatsApp ? "_blank" : undefined}
                        rel={hasWhatsApp ? "noopener noreferrer" : undefined}
                        className="text-xs font-semibold text-[#EB8517] hover:underline"
                      >
                        Chat langsung, dibalas secepatnya
                      </a>
                    </InfoRow>
                  </ul>
                </div>

                <div className="rounded-3xl border border-[#EADFD0] bg-white p-5 shadow-[0_30px_60px_-36px_rgba(201,111,6,0.55)] sm:p-8">
                  <ContactForm />
                </div>
              </div>
            </div>
          </ArticleMotion>
        </section>
      </main>

      <Footer />
    </div>
  );
}