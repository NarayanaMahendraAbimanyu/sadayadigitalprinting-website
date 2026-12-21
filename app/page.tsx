import { Suspense } from "react";
import type { ReactNode } from "react";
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

const HERO_IMAGES: (string | null)[] = [null, null, null, null, null];

const ADDRESS = "Jl. Kutisari No.24, Kutisari, Kec. Tenggilis Mejoyo, Surabaya, Jawa Timur 60291";
const MAPS_OPEN = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `Sadaya Digital Printing, ${ADDRESS}`
)}`;
const CMYK = ["#00AEEF", "#EC008C", "#FFD400", "#EB8517"];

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
      <span className="flex items-center gap-1" aria-hidden="true">
        {CMYK.map((c) => (
          <span key={c} className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: c }} />
        ))}
      </span>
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

function Slot({ src, className, delay }: { src: string | null; className: string; delay: string }) {
  return (
    <div
      className={`hero-float overflow-hidden rounded-2xl border border-[#F3DFC2] bg-white shadow-[0_18px_36px_-24px_rgba(201,111,6,0.5)] ${className}`}
      style={{ animationDelay: delay }}
    >
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[#FFFCF7] text-[#E8C79A]">
          <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-5-5L5 21" />
          </svg>
        </div>
      )}
    </div>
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
                Semua Kebutuhan Cetak,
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

            <div className="reveal-item relative mx-auto grid w-full max-w-md grid-cols-6 grid-rows-6 gap-3 sm:max-w-lg lg:max-w-none">
              <style>{`
                @keyframes hero-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
                .hero-float { animation: hero-float 6s ease-in-out infinite; }
                @media (prefers-reduced-motion: reduce) { .hero-float { animation: none; } }
              `}</style>
              <div className="col-span-2 row-span-3 row-start-2"><Slot src={HERO_IMAGES[0]} className="h-full min-h-[8rem]" delay="0s" /></div>
              <div className="col-span-2 col-start-3 row-span-3 row-start-1"><Slot src={HERO_IMAGES[1]} className="h-full min-h-[8rem]" delay="-1.2s" /></div>
              <div className="col-span-2 col-start-5 row-span-2 row-start-2"><Slot src={HERO_IMAGES[2]} className="h-full min-h-[6rem]" delay="-2.4s" /></div>
              <div className="col-span-2 col-start-3 row-span-3 row-start-4"><Slot src={HERO_IMAGES[3]} className="h-full min-h-[8rem]" delay="-3.6s" /></div>
              <div className="col-span-2 col-start-5 row-span-3 row-start-4"><Slot src={HERO_IMAGES[4]} className="h-full min-h-[8rem]" delay="-4.8s" /></div>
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
              <Eyebrow>Galeri</Eyebrow>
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
                  <Eyebrow>Kontak</Eyebrow>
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