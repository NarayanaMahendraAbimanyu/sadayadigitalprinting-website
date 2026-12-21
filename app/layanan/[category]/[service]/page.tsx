import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleMotion from "@/components/site/ArticleMotion";
import HowToOrder from "@/components/site/HowToOrder";
import PillButton from "@/components/site/PillButton";
import { CATEGORY_INTRO, findService } from "@/lib/services";
import { cloudThumb } from "@/lib/media";
import { sql } from "@/lib/db";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";

type Params = { category: string; service: string };

type GalleryRow = { id: number; title: string; image_url: string };

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { category, service } = await params;
  const found = findService(category, service);
  if (!found) return { title: "Layanan tidak ditemukan | Sadaya Digital Printing" };
  return {
    title: `${found.item} | Sadaya Digital Printing`,
    description: `${found.item} dari Sadaya Digital Printing & Advertising. Konsultasikan kebutuhan bahan dan ukuranmu lewat WhatsApp.`,
  };
}

function PlaceholderBox({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center rounded-2xl border border-dashed border-[#DCCBB4] bg-[#FDF8F0] ${className}`}>
      <svg
        className="h-8 w-8 text-[#D9B98A]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-5-5L5 21" />
      </svg>
    </div>
  );
}

async function ServiceMedia({ category }: { category: string }) {
  const rows = (await sql`
    SELECT id, title, image_url
    FROM gallery
    WHERE category = ${category}
    ORDER BY created_at DESC
    LIMIT 4
  `) as unknown as GalleryRow[];

  const main = rows[0] ?? null;
  const thumbs = rows.slice(1, 4);

  return (
    <div className="reveal-item">
      {main ? (
        <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[#EADFD0] bg-[#F3EADC]">
          <img
            src={cloudThumb(main.image_url, 900, 675)}
            alt={main.title}
            className="h-full w-full object-cover"
          />
        </div>
      ) : (
        <PlaceholderBox className="aspect-[4/3]" />
      )}

      <div className="mt-3 grid grid-cols-3 gap-3">
        {thumbs.map((t) => (
          <div
            key={t.id}
            className="aspect-square overflow-hidden rounded-xl border border-[#EADFD0] bg-[#F3EADC]"
          >
            <img
              src={cloudThumb(t.image_url, 200, 200)}
              alt={t.title}
              className="h-full w-full object-cover"
            />
          </div>
        ))}
        {Array.from({ length: Math.max(0, 3 - thumbs.length) }).map((_, i) => (
          <PlaceholderBox key={`thumb-ph-${i}`} className="aspect-square" />
        ))}
      </div>
    </div>
  );
}

export default async function ServiceDetailPage({ params }: { params: Promise<Params> }) {
  const { category, service } = await params;
  const found = findService(category, service);
  if (!found) notFound();

  const { category: cat, item } = found;
  const intro = CATEGORY_INTRO[category] ?? "Konsultasikan kebutuhan cetakmu bersama kami.";

  const rows = (await sql`
    SELECT id, title, image_url
    FROM gallery
    WHERE category = ${category}
    ORDER BY created_at DESC
    LIMIT 4
  `) as unknown as GalleryRow[];

  const main = rows[0] ?? null;
  const thumbs = rows.slice(1, 4);
  const gallery = rows.slice(0, 3);

  const waText = `Halo Sadaya, saya ingin konsultasi untuk layanan ${item}.`;

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-5 sm:pt-8">
      <nav aria-label="Jejak halaman" className="flex items-center gap-2 text-sm text-[#8C7B66]">
        <Link href="/layanan" className="font-medium text-[#B25E03] hover:underline">
          Layanan
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate text-[#3B2A14]">{item}</span>
      </nav>

      <ArticleMotion className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12">
        <div className="reveal-item">
          {main ? (
            <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[#EADFD0] bg-[#F3EADC]">
              <img
                src={cloudThumb(main.image_url, 900, 675)}
                alt={main.title}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <PlaceholderBox className="aspect-[4/3]" />
          )}

          <div className="mt-3 grid grid-cols-3 gap-3">
            {thumbs.map((t) => (
              <div
                key={t.id}
                className="aspect-square overflow-hidden rounded-xl border border-[#EADFD0] bg-[#F3EADC]"
              >
                <img
                  src={cloudThumb(t.image_url, 200, 200)}
                  alt={t.title}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
            {Array.from({ length: Math.max(0, 3 - thumbs.length) }).map((_, i) => (
              <PlaceholderBox key={`thumb-ph-${i}`} className="aspect-square" />
            ))}
          </div>
        </div>

        <div className="reveal-item">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B25E03]">
            {cat.label}
          </p>
          <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight text-[#3B2A14] sm:text-4xl">
            {item}
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#6B6158] sm:text-base">
            {intro} Kami bantu pilihkan bahan dan ukuran yang pas.
          </p>

          <form className="mt-7 space-y-4">
            <div>
              <label htmlFor="d-name" className="text-xs font-medium text-[#5C5148]">
                Nama anda <span className="text-[#EB8517]">*</span>
              </label>
              <input
                id="d-name"
                type="text"
                placeholder="Nama anda"
                className="mt-1.5 w-full rounded-xl border border-[#E5D8C4] bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[#A89B8D] focus:border-[#EB8517] focus:ring-2 focus:ring-[#EB8517]/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="d-bahan" className="text-xs font-medium text-[#5C5148]">
                  Bahan <span className="text-[#EB8517]">*</span>
                </label>
                <select
                  id="d-bahan"
                  disabled
                  defaultValue=""
                  className="mt-1.5 w-full appearance-none rounded-xl border border-[#E5D8C4] bg-[#FBF5EC] px-4 py-3 text-sm text-[#A89B8D] outline-none"
                >
                  <option value="">Segera hadir</option>
                </select>
              </div>
              <div>
                <label htmlFor="d-ukuran" className="text-xs font-medium text-[#5C5148]">
                  Ukuran <span className="text-[#EB8517]">*</span>
                </label>
                <select
                  id="d-ukuran"
                  disabled
                  defaultValue=""
                  className="mt-1.5 w-full appearance-none rounded-xl border border-[#E5D8C4] bg-[#FBF5EC] px-4 py-3 text-sm text-[#A89B8D] outline-none"
                >
                  <option value="">Segera hadir</option>
                </select>
              </div>
            </div>

            <p className="text-xs text-[#A89B8D]">
              Pilihan bahan dan ukuran sedang disiapkan. Untuk sekarang, ceritakan kebutuhanmu
              langsung lewat WhatsApp.
            </p>

            <a
              href={waHref(waText)}
              target={hasWhatsApp ? "_blank" : undefined}
              rel={hasWhatsApp ? "noopener noreferrer" : undefined}
              className="group relative inline-flex w-fit items-center gap-4 overflow-hidden rounded-full bg-[#EB8517] py-1.5 pl-6 pr-1.5 text-sm font-semibold text-white outline-none transition-transform duration-200 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-[#EB8517] focus-visible:ring-offset-2"
            >
              <span
                aria-hidden="true"
                className="absolute right-4 top-1/2 -mt-2 h-4 w-4 scale-0 rounded-full bg-[#ff8800] transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[32] group-focus-visible:scale-[32]"
              />
              <span className="relative z-10">Kirim melalui WhatsApp</span>
              <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#EB8517]">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2z" />
                </svg>
              </span>
            </a>
          </form>
        </div>
      </ArticleMotion>

      <ArticleMotion className="mt-16 rounded-3xl border border-dashed border-[#DCCBB4] bg-[#FDF8F0] p-6 sm:mt-20 sm:p-8">
        <div className="reveal-item">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B25E03]">
            Pilihan
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#3B2A14] sm:text-3xl">
            Bahan dan <span className="text-[#EB8517]">Ukuran</span>
          </h2>
          <p className="mt-2 max-w-md text-sm text-[#7A6F65]">
            Daftar bahan dan ukuran untuk {item} sedang kami siapkan dan akan segera dilengkapi
            di sini.
          </p>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-sm font-semibold text-[#3B2A14]">Bahan</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <PlaceholderBox className="h-16" />
              <PlaceholderBox className="h-16" />
              <PlaceholderBox className="h-16" />
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-[#3B2A14]">Ukuran</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <PlaceholderBox className="h-16" />
              <PlaceholderBox className="h-16" />
              <PlaceholderBox className="h-16" />
            </div>
          </div>
        </div>
      </ArticleMotion>

      <div className="mt-16 sm:mt-20">
        <HowToOrder />
      </div>

      <section className="mt-4 sm:mt-6">
        <ArticleMotion>
          <div className="reveal-item flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold tracking-tight text-[#3B2A14] sm:text-2xl">
              Hasil Karya <span className="text-[#EB8517]">{item}</span> Kami
            </h2>
            <Link
              href="/galeri"
              className="shrink-0 text-sm font-semibold text-[#B25E03] hover:underline"
            >
              Lihat Galeri →
            </Link>
          </div>

          {gallery.length === 0 ? (
            <div className="reveal-item mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <PlaceholderBox className="aspect-square" />
              <PlaceholderBox className="aspect-square" />
              <PlaceholderBox className="aspect-square" />
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
              {gallery.map((g) => (
                <div
                  key={g.id}
                  className="reveal-item aspect-square overflow-hidden rounded-2xl border border-[#EADFD0] bg-[#F3EADC]"
                >
                  <img
                    src={cloudThumb(g.image_url, 500, 500)}
                    alt={g.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </ArticleMotion>
      </section>

      <section className="mt-16 sm:mt-20">
        <ArticleMotion>
          <div className="reveal-item flex flex-col items-start justify-between gap-5 rounded-3xl bg-[#FDF0DF] p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[#3B2A14] sm:text-2xl">
                Tertarik memesan <span className="text-[#EB8517]">{item}?</span>
              </h2>
              <p className="mt-1.5 text-sm text-[#6B6158]">
                Ceritakan kebutuhan cetakmu, kami bantu pilihkan bahan dan ukuran yang pas.
              </p>
            </div>
            <PillButton href={waHref(waText)} external={hasWhatsApp} className="shrink-0">
              Yuk Bertanya!
            </PillButton>
          </div>
        </ArticleMotion>
      </section>
    </main>
  );
}