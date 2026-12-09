import { Suspense } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { cloudThumb } from "@/lib/media";
import ArticleMotion from "@/components/site/ArticleMotion";
import ReadingProgress from "@/components/site/ReadingProgress";
import CopyLinkPill from "@/components/site/CopyLinkPill";

const WA = process.env.NEXT_PUBLIC_WA_NUMBER;
const PRODUCT_HREF = WA
  ? `https://wa.me/${WA}?text=${encodeURIComponent(
      "Halo Sadaya, saya baca artikel di website dan ingin tahu produk cetaknya."
    )}`
  : "/layanan";

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

// Paragraf dipisah baris kosong, baris berawalan "## " menjadi judul bagian
function renderContent(content: string): ReactNode[] {
  return content
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((block, i) => {
      const lines = block.split("\n");
      if (lines[0].startsWith("## ")) {
        const rest = lines.slice(1).join("\n").trim();
        return (
          <div key={i} className="reveal-item">
            <h2 className="mt-10 break-words text-xl font-semibold leading-snug tracking-tight sm:mt-12 sm:text-[22px]">
              {lines[0].slice(3).trim()}
            </h2>
            {rest && (
              <p className="mt-4 whitespace-pre-line break-words text-base leading-[1.8] text-[#3B332D] sm:text-[17px] sm:leading-[1.85]">
                {rest}
              </p>
            )}
          </div>
        );
      }
      return (
        <p
          key={i}
          className="reveal-item mt-5 whitespace-pre-line break-words text-base leading-[1.8] text-[#3B332D] sm:text-[17px] sm:leading-[1.85]"
        >
          {block}
        </p>
      );
    });
}

function ClockIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

// Bar kecil khusus admin. Hanya dirender di server kalau cookie login admin ada.
function AdminBar({ postId, published }: { postId: number; published: boolean }) {
  return (
    <div className="border-b border-[#F1DFC4] bg-[#FDF3E4]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href="/admin/blog"
            className="group flex shrink-0 items-center gap-1.5 text-[13px] font-medium text-[#8A4A04] transition-colors hover:text-[#1F1A17]"
          >
            <svg
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
            Panel admin
          </Link>

          <span className="hidden h-4 w-px bg-[#E8D2B0] sm:block" />

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              published
                ? "bg-[#E3F3E7] text-[#1E6B34]"
                : "bg-[#EDE3D3] text-[#6B6158]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                published ? "bg-[#2E9A4F]" : "bg-[#A89B8D]"
              }`}
            />
            {published ? "Terbit" : "Draf"}
          </span>

          <span className="hidden truncate text-xs text-[#8C7B66] md:block">
            {published
              ? "Tampilan sama dengan yang dilihat pengunjung"
              : "Hanya admin yang bisa melihat halaman ini"}
          </span>
        </div>

        <Link
          href={`/admin/blog/${postId}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#1F1A17] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#E8820C]"
        >
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
          </svg>
          Edit
        </Link>
      </div>
    </div>
  );
}

async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const rows = await sql`
    SELECT id, title, excerpt, content, thumbnail_url, published, created_at
    FROM blog_posts
    WHERE slug = ${slug}
  `;
  if (rows.length === 0) notFound();

  const post = rows[0];
  const admin = await isAdmin();
  const published = Boolean(post.published);

  // Draf hanya boleh dilihat admin
  if (!published && !admin) notFound();

  const title = String(post.title);
  const content = String(post.content);
  const thumb = (post.thumbnail_url as string | null) ?? null;
  const words = content.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.ceil(words / 200));

  return (
    <>
      <title>{`${title} | Sadaya Digital Printing`}</title>
      <ReadingProgress />

      {admin && <AdminBar postId={Number(post.id)} published={published} />}

      <ArticleMotion className="mx-auto max-w-6xl px-5 pb-36 pt-8 sm:pt-14">
        <Link
          href="/blog"
          className="reveal-item inline-flex items-center gap-1.5 text-sm font-medium text-[#B25E03] hover:underline"
        >
          ← Kembali ke Blog
        </Link>

        <header className="mt-5 max-w-3xl sm:mt-6">
          <h1 className="reveal-item break-words text-[28px] font-semibold leading-[1.2] tracking-tight sm:text-4xl lg:text-[52px]">
            {title}
          </h1>
          {post.excerpt ? (
            <p className="reveal-item mt-3 break-words text-base leading-relaxed text-[#6B6158] sm:mt-4 sm:text-lg">
              {String(post.excerpt)}
            </p>
          ) : null}
          <p className="reveal-item mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[16px] text-[#7A6F65] sm:mt-5 sm:gap-x-4">
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon />
              {dateFormat.format(new Date(post.created_at as string))}
            </span>
            <span className="h-1 w-1 rounded-full bg-[#CDBFAE]" />
            <span>{minutes} menit baca</span>
          </p>
        </header>

        {thumb && (
          <div className="reveal-item mt-6 aspect-[16/10] overflow-hidden rounded-xl bg-[#EDE6DA] sm:mt-8 sm:aspect-[16/9] sm:rounded-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cloudThumb(thumb, 1400, 788)}
              alt={title}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="mt-2 grid gap-10 sm:mt-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12">
          <div className="min-w-0 max-w-[680px]">{renderContent(content)}</div>

          <aside className="lg:self-start">
            <div className="reveal-item rounded-xl bg-[#E8820C] p-5 text-white sm:p-6 lg:sticky lg:top-24">
              <p className="text-lg font-semibold leading-snug sm:text-xl">
                Siap mencetak?
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-white/85">
                Pesan lewat WhatsApp dan kami akan bantu pilihkan ukuran dan bahan yang pas.
              </p>
              <a
                href={PRODUCT_HREF}
                target={WA ? "_blank" : undefined}
                rel={WA ? "noopener noreferrer" : undefined}
                className="mt-5 flex w-full items-center justify-between gap-2 rounded-full bg-white py-1.5 pl-5 pr-1.5 text-sm font-semibold text-[#B25E03] transition-colors hover:bg-[#FDF0DF] sm:inline-flex sm:w-auto sm:justify-start sm:pl-4"
              >
                Lihat produk
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E8820C] text-white">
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
                </span>
              </a>
            </div>
          </aside>
        </div>
      </ArticleMotion>

      <CopyLinkPill />
    </>
  );
}

export default function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl animate-pulse px-5 pt-14">
          <div className="h-10 w-2/3 rounded bg-[#F1E6D6]" />
          <div className="mt-4 h-5 w-1/3 rounded bg-[#F1E6D6]" />
          <div className="mt-8 aspect-[16/10] rounded-xl bg-[#F1E6D6] sm:aspect-[16/9]" />
        </div>
      }
    >
      <Article params={params} />
    </Suspense>
  );
}