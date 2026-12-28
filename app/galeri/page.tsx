import { Suspense } from "react";
import ArticleMotion from "@/components/site/ArticleMotion";
import SectionMotion from "@/components/site/SectionMotion";
import GalleryShowcase from "@/components/site/GalleryShowcase";
import type { ShowcaseItem } from "@/components/site/GalleryShowcase";
import PillButton from "@/components/site/PillButton";
import { sql } from "@/lib/db";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";
import JudulAnimasi from "@/components/site/JudulAnimasi";
import { Fragment } from "react";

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
      <section className="bg-[#EB8717]/10 text-[#2b2b2b]">
        <ArticleMotion className="mx-auto grid max-w-6xl items-end gap-6 px-5 py-14 sm:py-20 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <JudulAnimasi
            className="text-5xl font-semibold leading-[1.02] tracking-[-0.03em] sm:text-7xl"
            lines={[
              <Fragment key="galeri-kami">
                  Hasil Cetak <span className="text-[#EB8717]">Kami</span>
              </Fragment>,]}
          />
          <p className="reveal-item max-w-md text-base leading-relaxed sm:text-lg">
            Kumpulan hasil produksi digital printing dan advertising terbaik kami untuk mendukung bisnis, acara, dan kebutuhan promosi Anda.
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
      <SectionMotion />
    </main>
  );
}