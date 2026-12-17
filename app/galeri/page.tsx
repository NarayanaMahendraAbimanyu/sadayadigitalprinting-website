import { Suspense } from "react";
import ArticleMotion from "@/components/site/ArticleMotion";
import GalleryShowcase from "@/components/site/GalleryShowcase";
import type { ShowcaseItem } from "@/components/site/GalleryShowcase";
import PillButton from "@/components/site/PillButton";
import { sql } from "@/lib/db";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";
import Footer from "@/components/site/Footer";

export const metadata = {
  title: "Hasil Cetak Kami | Sadaya Digital Printing",
  description:
    "Kumpulan hasil produksi digital printing dan advertising terbaik kami untuk mendukung bisnis, acara, dan kebutuhan promosi Anda.",
};

type DbRow = {
  id: number;
  title: string;
  category: string;
  image_url: string;
  media_type: string;
  orientation: string;
};

const CMYK = ["#00AEEF", "#EC008C", "#FFD400", "#EB8517"];

function CropMark({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute hidden h-5 w-5 border-[#E8C79A] sm:block ${className}`}
    />
  );
}

async function GalleryContent() {
  const rows = (await sql`
    SELECT id, title, category, image_url, media_type, orientation
    FROM gallery
    ORDER BY created_at DESC
  `) as unknown as DbRow[];

  const items: ShowcaseItem[] = rows.map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    url: r.image_url,
    video: r.media_type === "video",
    landscape: r.orientation === "landscape",
  }));

  return <GalleryShowcase items={items} />;
}

function GallerySkeleton() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-5 pt-12">
      <div className="mx-auto h-10 w-2/3 rounded-full bg-[#F1E6D6]" />
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-[3/4] rounded-2xl bg-[#F1E6D6]" />
        ))}
      </div>
    </div>
  );
}

export default function GaleriPage() {
  return (
    <main>
      <section className="relative overflow-hidden border-b border-[#F3E3CB] bg-[#FDF0DF]">
        <CropMark className="left-8 top-8 border-l border-t" />
        <CropMark className="right-8 top-8 border-r border-t" />
        <CropMark className="bottom-8 left-8 border-b border-l" />
        <CropMark className="bottom-8 right-8 border-b border-r" />

        <ArticleMotion className="mx-auto max-w-6xl px-5 pb-16 pt-14 text-center sm:pb-20 sm:pt-20">
          <p className="reveal-item inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B25E03]">
            <span className="flex items-center gap-1" aria-hidden="true">
              {CMYK.map((color) => (
                <span key={color} className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
              ))}
            </span>
            Galeri
          </p>
          <h1 className="reveal-item mt-4 text-4xl font-semibold leading-tight tracking-tight text-[#3B2A14] sm:text-5xl">
            Hasil Cetak <span className="text-[#EB8517]">Kami</span>
          </h1>
          <p className="reveal-item mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#6B6158] sm:text-base">
            Kumpulan hasil produksi digital printing dan advertising terbaik kami untuk
            mendukung bisnis, acara, dan kebutuhan promosi Anda.
          </p>
        </ArticleMotion>
      </section>

      <Suspense fallback={<GallerySkeleton />}>
        <GalleryContent />
      </Suspense>

      <section className="mx-auto max-w-5xl px-5 pb-20 pt-10">
        <ArticleMotion>
          <div className="reveal-item flex flex-col items-start justify-between gap-5 rounded-3xl bg-[#FDF0DF] p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[#3B2A14] sm:text-2xl">
                Mau hasil <span className="text-[#EB8517]">seperti ini?</span>
              </h2>
              <p className="mt-1.5 text-sm text-[#6B6158]">
                Ceritakan kebutuhan cetakmu, kami bantu pilihkan bahan dan ukuran yang pas.
              </p>
            </div>
            <PillButton
              href={waHref("Halo Sadaya, saya tertarik dengan hasil cetak di galeri dan ingin konsultasi.")}
              external={hasWhatsApp}
              className="shrink-0"
            >
              Yuk Bertanya!
            </PillButton>
          </div>
        </ArticleMotion>
      </section>
      <Footer />
    </main>
  );
}