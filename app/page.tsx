import { Suspense } from "react";
import Link from "next/link";
import ArticleMotion from "@/components/site/ArticleMotion";
import ContactForm from "@/components/site/ContactForm";
import Footer from "@/components/site/Footer";
import HowToOrder from "@/components/site/HowToOrder";
import Navbar from "@/components/site/Navbar";
import PillButton from "@/components/site/PillButton";
import ScrollRefresh from "@/components/site/ScrollRefresh";
import MediaTile from "@/app/admin/MediaTile";
import { SERVICE_CATEGORIES, serviceSlug } from "@/lib/services";
import { sql } from "@/lib/db";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";

export const metadata = {
  title: "Sadaya Digital Printing & Advertising",
  description:
    "Cetak banner, stiker, kartu nama, sampai branding mobil. Ceritakan kebutuhan cetakmu, kami bantu pilihkan bahan dan ukuran yang pas.",
};

const HERO_IMAGES: (string | null)[] = [null, null, null, null, null];

const ADDRESS = "Jl. Kutisari No.24, Kutisari, Kec. Tenggilis Mejoyo, Surabaya, Jawa Timur 60291";

type GalleryRow = { id: number; title: string; image_url: string; media_type: string };

function Slot({ src, className }: { src: string | null; className: string }) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-[#F3DFC2] bg-white shadow-[0_18px_36px_-24px_rgba(201,111,6,0.5)] ${className}`}>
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

async function ResultStrip() {
  const rows = (await sql`
    SELECT id, title, image_url, media_type FROM gallery ORDER BY created_at DESC LIMIT 40
  `) as unknown as GalleryRow[];

  if (rows.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-[#DCCBB4] bg-[#FDF8F0] px-6 py-16 text-center text-sm text-[#7A6F65]">
        Hasil cetak terbaik kami akan segera tampil di sini.
      </div>
    );
  }

  return (
    <div
      data-lenis-prevent
      className="mt-8 overflow-x-auto overscroll-x-contain pb-3 [scroll-snap-type:x_proximity]"
    >
      <div className="grid grid-flow-col grid-rows-2 auto-rows-[10rem] gap-3 sm:auto-rows-[13rem] sm:gap-4 [grid-auto-columns:7.5rem] sm:[grid-auto-columns:10rem]">
        {rows.map((r) => (
          <Link
            key={r.id}
            href="/galeri"
            aria-label={`Lihat ${r.title} di galeri`}
            className="group relative overflow-hidden rounded-2xl border border-[#EADFD0] bg-[#F3EADC] outline-none transition-colors [scroll-snap-align:start] hover:border-[#EB8517] focus-visible:ring-2 focus-visible:ring-[#EB8517]"
          >
            <MediaTile url={r.image_url} alt={r.title} video={r.media_type === "video"} />
            <span className="pointer-events-none absolute inset-x-1.5 bottom-1.5 truncate rounded-lg bg-white/95 px-2 py-1 text-[10px] font-semibold text-[#3B2A14] sm:text-[11px]">
              {r.title}
            </span>
          </Link>
        ))}
      </div>
    </div>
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
        <section className="relative overflow-hidden bg-[#FDF0DF]">
          <ArticleMotion className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-10 sm:px-5 sm:pb-20 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
            <div>
              <p className="reveal-item text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B25E03]">
                Print apapun bisa dan tanpa ribet
              </p>
              <h1 className="reveal-item mt-4 text-4xl font-semibold leading-[1.12] tracking-tight text-[#3B2A14] sm:text-5xl lg:text-[56px]">
                Semua Kebutuhan Cetak,
                <br />
                <span className="text-[#EB8517]">Beres Tanpa Ribet!</span>
              </h1>
              <p className="reveal-item mt-5 max-w-md text-sm leading-relaxed text-[#6B6158] sm:text-base">
                Mulai dari cetak banner, kartu nama, sampai cetak stiker mobil. Ceritakan kebutuhan
                cetakmu, dan kami akan bantu pilihkan bahan dan ukuran yang pas.
              </p>
              <div className="reveal-item mt-7 flex flex-wrap items-center gap-4">
                <PillButton href={waHref("Halo Sadaya, saya ingin bertanya.")} external={hasWhatsApp}>
                  Yuk Bertanya!
                </PillButton>
                <Link href="/galeri" className="text-sm font-semibold text-[#B25E03] underline-offset-4 hover:underline">
                  Galeri Kami
                </Link>
              </div>
            </div>

            <div className="reveal-item relative mx-auto grid w-full max-w-md grid-cols-6 grid-rows-6 gap-3 sm:max-w-lg lg:max-w-none">
              <div className="col-span-2 row-span-3 row-start-2"><Slot src={HERO_IMAGES[0]} className="h-full min-h-[8rem]" /></div>
              <div className="col-span-2 col-start-3 row-span-3 row-start-1"><Slot src={HERO_IMAGES[1]} className="h-full min-h-[8rem]" /></div>
              <div className="col-span-2 col-start-5 row-span-2 row-start-2"><Slot src={HERO_IMAGES[2]} className="h-full min-h-[6rem]" /></div>
              <div className="col-span-2 col-start-3 row-span-3 row-start-4"><Slot src={HERO_IMAGES[3]} className="h-full min-h-[8rem]" /></div>
              <div className="col-span-2 col-start-5 row-span-3 row-start-4"><Slot src={HERO_IMAGES[4]} className="h-full min-h-[8rem]" /></div>
            </div>
          </ArticleMotion>
        </section>

        <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-5 sm:pt-20">
          <ArticleMotion>
            <div className="reveal-item">
              <h2 className="text-3xl font-semibold tracking-tight text-[#3B2A14] sm:text-4xl">
                Layanan <span className="text-[#EB8517]">Kami</span>
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#6B6158] sm:text-base">
                Kami melayani berbagai kebutuhan digital printing dan advertising untuk usaha, acara,
                maupun keperluan pribadi.
              </p>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
              {SERVICE_CATEGORIES.map((c, i) => (
                <div
                  key={c.value}
                  className={`reveal-item rounded-2xl border p-5 ${
                    i % 2 === 0 ? "border-[#F3DFC2] bg-[#FDF0DF]" : "border-[#EADFD0] bg-white"
                  }`}
                >
                  <Link
                    href={`/layanan#${c.value}`}
                    className="text-lg font-semibold text-[#3B2A14] transition-colors hover:text-[#EB8517]"
                  >
                    {c.label}
                  </Link>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {c.items.map((item) => (
                      <Link
                        key={item}
                        href={`/layanan/${c.value}/${serviceSlug(item)}`}
                        className="rounded-full border border-[#EBDCC6] bg-white px-3 py-1 text-xs font-medium text-[#3B332D] transition-colors hover:border-[#EB8517] hover:text-[#EB8517]"
                      >
                        {item}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}

              <div className="reveal-item flex flex-col justify-between gap-5 rounded-2xl bg-[#EB8517] p-5 text-white">
                <p className="text-lg font-semibold leading-snug">Tidak menemukan yang kamu cari?</p>
                <PillButton
                  href={waHref("Halo Sadaya, saya mencari layanan cetak yang belum ada di daftar.")}
                  external={hasWhatsApp}
                  size="sm"
                  className="!bg-white !text-[#B25E03]"
                >
                  Konsultasi
                </PillButton>
              </div>
            </div>
          </ArticleMotion>
        </section>

        <div className="mt-14 bg-[#FFFCF7] sm:mt-20">
          <HowToOrder />
        </div>

        <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-5 sm:pt-10">
          <ArticleMotion>
            <div className="reveal-item text-center">
              <h2 className="text-3xl font-semibold tracking-tight text-[#3B2A14] sm:text-4xl">
                Hasil Cetak <span className="text-[#EB8517]">Kami</span>
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#6B6158] sm:text-base">
                Kumpulan hasil produksi digital printing dan advertising terbaik kami untuk mendukung
                bisnis, acara, dan kebutuhan promosi Anda.
              </p>
            </div>
          </ArticleMotion>

          <Suspense fallback={<div className="mt-8 h-[21rem] animate-pulse rounded-2xl bg-[#F1E6D6]" />}>
            <ResultStrip />
          </Suspense>

          <div className="mt-6 flex justify-center">
            <PillButton href="/galeri" size="sm">
              Lihat Lebih Banyak
            </PillButton>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-5 sm:pt-20">
          <ArticleMotion>
            <div className="reveal-item grid gap-8 rounded-3xl bg-[#FDF0DF] p-5 sm:p-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12 lg:p-10">
              <div>
                <h2 className="text-3xl font-semibold tracking-tight text-[#3B2A14] sm:text-4xl">
                  Hubungi <span className="text-[#EB8517]">Kami</span>
                </h2>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#6B6158] sm:text-base">
                  Ceritakan kebutuhan cetakmu, kami bantu pilihkan bahan dan ukuran yang pas, lengkap
                  dengan penawaran yang cepat dan jelas.
                </p>
                <p className="mt-6 text-sm font-semibold text-[#3B2A14]">Lokasi</p>
                <p className="mt-1 max-w-xs text-sm leading-relaxed text-[#6B6158]">{ADDRESS}</p>
                <p className="mt-5 text-sm font-semibold text-[#3B2A14]">Jam Operasional</p>
                <p className="mt-1 text-sm text-[#6B6158]">Senin - Sabtu, Jam 09.00 - 02.00 WIB</p>
              </div>
              <div className="rounded-2xl border border-[#EADFD0] bg-white p-5 sm:p-7">
                <ContactForm />
              </div>
            </div>
          </ArticleMotion>
        </section>
      </main>

      <Footer />
    </div>
  );
}