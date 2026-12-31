import { Suspense } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { cloudThumb } from "@/lib/media";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";
import ArticleMotion from "@/components/site/ArticleMotion";
import SectionMotion from "@/components/site/SectionMotion";
import ReadingProgress from "@/components/site/ReadingProgress";
import CopyLinkPill from "@/components/site/CopyLinkPill";
import PillButton from "@/components/site/PillButton";
import orangeLogoSadaya from "@/public/img/orangeLogoSadaya.png";

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const shortDate = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

type Block =
  | { kind: "h"; id: string; text: string; n: number }
  | { kind: "p"; text: string; lede: boolean };

type Heading = Extract<Block, { kind: "h" }>;

type Related = {
  title: string;
  slug: string;
  excerpt: string | null;
  thumbnail_url: string | null;
  created_at: string | Date;
};

function parseContent(content: string): Block[] {
  const blocks: Block[] = [];
  let n = 0;
  let first = true;

  content
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)
    .forEach((raw) => {
      const lines = raw.split("\n");
      if (lines[0].startsWith("## ")) {
        n += 1;
        blocks.push({ kind: "h", id: `bagian-${n}`, text: lines[0].slice(3).trim(), n });
        const rest = lines.slice(1).join("\n").trim();
        if (rest) blocks.push({ kind: "p", text: rest, lede: false });
      } else {
        blocks.push({ kind: "p", text: raw, lede: first });
      }
      first = false;
    });

  return blocks;
}

function renderBlocks(blocks: Block[]): ReactNode[] {
  return blocks.map((block, i) => {
    if (block.kind === "h") {
      return (
        <h2
          key={i}
          id={block.id}
          className="reveal-item mt-12 scroll-mt-28 break-words text-xl font-semibold leading-snug tracking-tight text-[#3B2A14] sm:mt-14 sm:text-[26px]"
        >
          {block.text}
        </h2>
      );
    }
    return (
      <RichText
        key={i}
        text={block.text}
        className={`reveal-item ${
          block.lede
            ? "mt-0 text-lg leading-[1.75] text-[#3B2A14] sm:text-[20px] sm:leading-[1.8]"
            : "mt-5 text-base leading-[1.85] text-[#4A3F36] sm:text-[17px] sm:leading-[1.9]"
        }`}
      />
    );
  });
}

function RichText({ text, className }: { text: string; className: string }) {
  const inline = (value: string) =>
    value.split(/(\*\*[^*\n]+\*\*|\*[^*\s](?:[^*\n]*[^*\s])?\*)/g).map((part, i) => {
      if (/^\*\*.+\*\*$/.test(part)) return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
      if (/^\*.+\*$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>;
      return part;
    });
  const image = text.match(/^!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)$/);
  if (image) return <img src={image[2]} alt={image[1]} loading="lazy" className={`${className} w-full rounded-2xl`} />;
  const lines = text.split("\n");
  if (lines.every((line) => line.startsWith("- "))) {
    return (
      <ul className={`${className} list-disc space-y-1 pl-5`}>
        {lines.map((line, i) => (
          <li key={i}>{inline(line.slice(2))}</li>
        ))}
      </ul>
    );
  }
  return <p className={`${className} whitespace-pre-line break-words`}>{inline(text)}</p>;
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

function CalendarIcon() {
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
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}

function ArrowIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function AdminBar({ postId, published }: { postId: number; published: boolean }) {
  return (
    <div className="border-b border-[#F1DFC4] bg-[#FDF3E4]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href="/admin/blog"
            className="group flex shrink-0 items-center gap-1.5 text-[13px] font-medium text-[#8A4A04] transition-colors hover:text-[#EB8517]"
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
              published ? "bg-[#E3F3E7] text-[#1E6B34]" : "bg-[#F1E3CB] text-[#8A4A04]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                published ? "bg-[#2E9A4F]" : "bg-[#C9B79F]"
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
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#EB8517] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#C96F06]"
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

function ConsultCard({ title }: { title: string }) {
  return (
    <div className="reveal-item overflow-hidden rounded-2xl border border-[#F3DFC2] bg-[#FDF0DF] p-5 sm:p-6">
      <p className="text-2xl font-semibold leading-snug tracking-tight text-[#3B2A14]">
        Siap <span className="text-[#EB8517]">mencetak?</span>
      </p>
      <p className="mt-2 text-[13px] leading-relaxed text-[#6B6158]">
        Pesan lewat WhatsApp dan kami akan bantu pilihkan ukuran dan bahan yang pas.
      </p>

      <PillButton
        href={waHref(`Halo Sadaya, saya baca artikel "${title}" dan ingin konsultasi kebutuhan cetak.`)}
        external={hasWhatsApp}
        className="mt-5"
      >
        Konsultasi
      </PillButton>

      <p className="mt-4 text-xs text-[#7A6F65]">Buka Senin - Sabtu, 09.00 - 02.00 WIB</p>
    </div>
  );
}

function RelatedCard({ post }: { post: Related }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="reveal-item group flex flex-col overflow-hidden rounded-2xl border border-[#EADFD0] bg-white transition-colors hover:border-[#EB8517]/60"
    >
      <div className="aspect-[16/10] overflow-hidden bg-[#F3EADC]">
        {post.thumbnail_url ? (
          <img
            src={cloudThumb(post.thumbnail_url, 640, 400)}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-[#C9B79F]">
            <svg
              className="h-8 w-8"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 4h10l4 4v12H5z" />
              <path d="M14 4v5h5M8 13h8M8 17h5" />
            </svg>
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] tabular-nums text-[#A89B8D]">
          {shortDate.format(new Date(post.created_at))}
        </p>
        <h3 className="mt-1.5 line-clamp-2 text-[15px] font-semibold leading-snug text-[#3B2A14] transition-colors group-hover:text-[#B25E03]">
          {post.title}
        </h3>
        {post.excerpt && (
          <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-[#7A6F65]">
            {post.excerpt}
          </p>
        )}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-semibold text-[#EB8517]">
          Baca artikel
          <ArrowIcon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const [rows, relatedRows] = await Promise.all([
    sql`
      SELECT id, title, excerpt, content, thumbnail_url, published, created_at
      FROM blog_posts
      WHERE slug = ${slug}
    `,
    sql`
      SELECT title, slug, excerpt, thumbnail_url, created_at
      FROM blog_posts
      WHERE published = true AND slug <> ${slug}
      ORDER BY created_at DESC
      LIMIT 3
    `,
  ]);
  if (rows.length === 0) notFound();

  const post = rows[0];
  const admin = await isAdmin();
  const published = Boolean(post.published);

  if (!published && !admin) notFound();

  const title = String(post.title);
  const content = String(post.content);
  const thumb = (post.thumbnail_url as string | null) ?? null;
  const words = content.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  const blocks = parseContent(content);
  const headings = blocks.filter((b): b is Heading => b.kind === "h");
  const related = relatedRows as unknown as Related[];

  return (
    <>
      <title>{`${title} | Sadaya Digital Printing`}</title>
      <ReadingProgress />

      {admin && <AdminBar postId={Number(post.id)} published={published} />}

      <ArticleMotion className="mx-auto max-w-6xl px-5 pb-36 pt-8 sm:pt-12">
        <nav
          aria-label="Jejak halaman"
          className="reveal-item flex items-center gap-2 text-[13px] text-[#8C7B66]"
        >
          <Link
            href="/blog"
            className="group flex items-center justify-center gap-1 font-medium text-[#B25E03] hover:underline"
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
            Blog
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate">{title}</span>
        </nav>

        <header className="mt-6 max-w-3xl sm:mt-8">
          <h1 className="reveal-item break-words text-[30px] font-semibold leading-[1.15] tracking-tight text-[#3B2A14] sm:text-5xl lg:text-[54px]">
            {title}
          </h1>
          {post.excerpt ? (
            <p className="reveal-item mt-4 break-words text-base leading-relaxed text-[#6B6158] sm:mt-5 sm:text-xl">
              {String(post.excerpt)}
            </p>
          ) : null}

          <div className="reveal-item mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 sm:mt-7">
            <Image
              src={orangeLogoSadaya}
              alt="Sadaya Digital Printing & Advertising"
              className="h-10 w-auto"
            />
            <span className="hidden h-6 w-px bg-[#EADFD0] sm:block" />
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#7A6F65]">
              <span className="inline-flex items-center gap-1.5">
                <CalendarIcon />
                {dateFormat.format(new Date(post.created_at as string))}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ClockIcon />
                {minutes} menit baca
              </span>
            </p>
          </div>
        </header>

        {thumb && (
          <figure className="reveal-item mt-8 overflow-hidden rounded-2xl border border-[#EADFD0] bg-[#F3EADC] sm:mt-10 sm:rounded-3xl">
            <div className="aspect-[16/10] sm:aspect-[16/9]">
              <img
                src={cloudThumb(thumb, 1400, 788)}
                alt={title}
                className="h-full w-full object-cover"
              />
            </div>
          </figure>
        )}

        <div className="mt-10 grid gap-10 sm:mt-14 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14">
          <div className="min-w-0 max-w-[680px]">
            {headings.length > 1 && (
              <details className="reveal-item group mb-8 rounded-2xl border border-[#EADFD0] bg-[#FDF8F0] lg:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 text-sm font-semibold text-[#3B2A14] [&::-webkit-details-marker]:hidden">
                  Di artikel ini
                  <svg
                    className="h-4 w-4 text-[#EB8517] transition-transform duration-300 group-open:rotate-180"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </summary>
              </details>
            )}

            {renderBlocks(blocks)}

            <div className="reveal-item mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[#EADFD0] pt-6">
              <Link
                href="/blog"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[#B25E03] hover:underline"
              >
                <ArrowIcon className="h-4 w-4 rotate-180 transition-transform duration-300 group-hover:-translate-x-1" />
                Semua artikel
              </Link>
              <p className="text-xs text-[#A89B8D]">
                {minutes} menit baca · {words} kata
              </p>
            </div>
          </div>

          <aside className="lg:self-start">
            <div className="space-y-5 lg:sticky lg:top-24">
              <ConsultCard title={title} />
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-20 border-t border-[#EADFD0] pt-12 sm:mt-24">
            <div className="reveal-item flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B25E03]">
                  Lanjut membaca
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#3B2A14] sm:text-3xl">
                  Baca <span className="text-[#EB8517]">juga</span>
                </h2>
              </div>
              <Link
                href="/blog"
                className="hidden shrink-0 text-sm font-semibold text-[#B25E03] hover:underline sm:inline"
              >
                Lihat semua
              </Link>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <RelatedCard key={r.slug} post={r} />
              ))}
            </div>
          </section>
        )}
        <SectionMotion />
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
          <div className="h-4 w-40 rounded bg-[#F1E6D6]" />
          <div className="mt-6 h-12 w-2/3 rounded bg-[#F1E6D6]" />
          <div className="mt-4 h-5 w-1/3 rounded bg-[#F1E6D6]" />
          <div className="mt-8 aspect-[16/10] rounded-2xl bg-[#F1E6D6] sm:aspect-[16/9]" />
        </div>
      }
    >
      <Article params={params} />
    </Suspense>
  );
}