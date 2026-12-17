import { Suspense } from "react";
import Link from "next/link";
import ArticleMotion from "@/components/site/ArticleMotion";
import BlogList from "@/components/site/BlogList";
import type { BlogCardData } from "@/components/site/BlogList";
import PillButton from "@/components/site/PillButton";
import ScrollRefresh from "@/components/site/ScrollRefresh";
import { sql } from "@/lib/db";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";
import Footer from "@/components/site/Footer";

export const metadata = {
  title: "Tips & Panduan Cetak | Sadaya Digital Printing",
  description:
    "Artikel seputar bahan, desain, dan branding supaya hasil cetakmu rapi, tahan lama, dan sesuai kebutuhan.",
};

type DbRow = {
  slug: string;
  title: string;
  excerpt: string | null;
  thumbnail_url: string | null;
  created_at: string | Date;
  len: number;
};

const CMYK = ["#00AEEF", "#EC008C", "#FFD400", "#EB8517"];

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

function CropMark({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute hidden h-5 w-5 border-[#E8C79A] sm:block ${className}`}
    />
  );
}

async function BlogContent() {
  const rows = (await sql`
    SELECT slug, title, excerpt, thumbnail_url, created_at, LENGTH(content)::int AS len
    FROM blog_posts
    WHERE published = true
    ORDER BY created_at DESC
  `) as unknown as DbRow[];

  const posts: BlogCardData[] = rows.map((r) => ({
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt ?? "",
    thumbnail_url: r.thumbnail_url,
    date: dateFormat.format(new Date(r.created_at)),
    minutes: Math.max(1, Math.ceil(r.len / 6 / 200)),
  }));

  return <BlogList posts={posts} />;
}

function ListSkeleton() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-5 pt-14">
      <div className="h-8 w-56 rounded bg-[#F1E6D6]" />
      <div className="mt-8 h-[320px] rounded-3xl bg-[#F1E6D6]" />
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-[300px] rounded-2xl bg-[#F1E6D6]" />
        <div className="h-[300px] rounded-2xl bg-[#F1E6D6]" />
        <div className="h-[300px] rounded-2xl bg-[#F1E6D6]" />
      </div>
    </div>
  );
}

export default function BlogPage() {
  return (
    <main>
      <ScrollRefresh />

      <section className="relative overflow-hidden border-b border-[#F3E3CB] bg-[#FDF0DF]">
        <CropMark className="left-8 top-8 border-l border-t" />
        <CropMark className="right-8 top-8 border-r border-t" />
        <CropMark className="bottom-8 left-8 border-b border-l" />
        <CropMark className="bottom-8 right-8 border-b border-r" />

        <ArticleMotion className="mx-auto max-w-6xl px-5 pb-16 pt-14 text-center sm:pb-20 sm:pt-20">
          <p className="reveal-item inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B25E03]">
            <span className="flex items-center gap-1" aria-hidden="true">
              {CMYK.map((color) => (
                <span
                  key={color}
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: color }}
                />
              ))}
            </span>
            Blog
          </p>
          <h1 className="reveal-item mt-4 text-4xl font-semibold leading-tight tracking-tight text-[#3B2A14] sm:text-5xl">
            Tips &amp; Panduan <span className="text-[#EB8517]">Cetak</span>
          </h1>
          <p className="reveal-item mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#6B6158] sm:text-base">
            Artikel seputar bahan, desain, dan branding supaya hasil cetakmu rapi, tahan lama,
            dan sesuai kebutuhan.
          </p>
        </ArticleMotion>
      </section>

      <Suspense fallback={<ListSkeleton />}>
        <BlogContent />
      </Suspense>

      <section className="mx-auto max-w-5xl px-5 pb-20">
        <ArticleMotion>
          <div className="reveal-item flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#FDF0DF] p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-md">
              <h2 className="text-xl font-semibold tracking-tight text-[#3B2A14] sm:text-2xl">
                Masih bingung <span className="text-[#EB8517]">memilih bahan?</span>
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#6B6158]">
                Ceritakan kebutuhan cetakmu, kami bantu pilihkan bahan dan ukuran yang pas.
              </p>
            </div>

            <div className="flex w-full flex-col gap-2.5 sm:w-auto">
              <PillButton
                href={waHref("Halo Sadaya, saya masih bingung memilih bahan cetak.")}
                external={hasWhatsApp}
                full
              >
                Yuk Bertanya!
              </PillButton>
              <Link
                href="/layanan"
                className="group flex items-center justify-between gap-4 rounded-full border border-[#EBDCC6] bg-white py-1.5 pl-6 pr-1.5 text-sm font-semibold text-[#B25E03] outline-none transition-colors hover:border-[#EB8517] focus-visible:ring-2 focus-visible:ring-[#EB8517] focus-visible:ring-offset-2"
              >
                Lihat Layanan
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FDF0DF] text-[#EB8517] transition-transform duration-300 group-hover:translate-x-0.5">
                  <svg
                    className="h-4 w-4"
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
                </span>
              </Link>
            </div>
          </div>
        </ArticleMotion>
      </section>
      <Footer />
    </main>
  );
}