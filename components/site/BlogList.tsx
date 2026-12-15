"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { cloudThumb } from "@/lib/media";
import { gsap, useGSAP, revealBatch } from "@/lib/gsap";

export type BlogCardData = {
  slug: string;
  title: string;
  excerpt: string;
  thumbnail_url: string | null;
  date: string;
  minutes: number;
};

const PAGE_SIZE = 10;

function pageList(current: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const sorted = Array.from(pages)
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  const result: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("gap");
    result.push(p);
  });
  return result;
}

function Arrow({ className = "h-4 w-4" }: { className?: string }) {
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

function Placeholder({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <span className="flex h-full w-full items-center justify-center bg-[#F6E7D0] text-[#D9B98A]">
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 4h10l4 4v12H5z" />
        <path d="M14 4v5h5M8 13h8M8 17h5" />
      </svg>
    </span>
  );
}

function Meta({ date, minutes }: { date: string; minutes: number }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-xs text-[#8C7B66]">
      <span className="tabular-nums">{date}</span>
      <span className="h-1 w-1 rounded-full bg-[#D9C7AC]" />
      <span>{minutes} menit baca</span>
    </p>
  );
}

function FeaturedCard({ post }: { post: BlogCardData }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="reveal-item group grid overflow-hidden rounded-3xl border border-[#F3DFC2] bg-[#FDF0DF] transition-colors hover:border-[#EB8517]/60 md:grid-cols-[1.15fr_1fr]"
    >
      <div className="aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[320px]">
        {post.thumbnail_url ? (
          <img
            src={cloudThumb(post.thumbnail_url, 1000, 700)}
            alt={post.title}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <Placeholder className="h-12 w-12" />
        )}
      </div>

      <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-10">
        <h2 className="line-clamp-3 break-words text-xl font-semibold leading-tight tracking-tight text-[#1e1e1e] group-hover:text-[#EB8517] duration-300 sm:text-2xl lg:text-[30px]">
          {post.title}
        </h2>
        {post.excerpt && (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#6B6158] sm:text-base">
            {post.excerpt}
          </p>
        )}
        <div className="mt-5">
          <Meta date={post.date} minutes={post.minutes} />
        </div>
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#EB8517] group-hover:underline">
          Baca artikel
          <Arrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
        </span>
      </div>
    </Link>
  );
}

function PostCard({ post }: { post: BlogCardData }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="reveal-item group flex flex-col overflow-hidden rounded-2xl border border-[#EADFD0] bg-white transition-colors hover:border-[#EB8517]/60"
    >
      <div className="aspect-[16/10] overflow-hidden bg-[#F3EADC]">
        {post.thumbnail_url ? (
          <img
            src={cloudThumb(post.thumbnail_url, 700, 440)}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <Placeholder />
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <Meta date={post.date} minutes={post.minutes} />
        <h3 className="mt-2 line-clamp-2 break-words text-base font-semibold leading-snug text-[#1e1e1e] transition-colors group-hover:text-[#EB8517] sm:text-[17px]">
          {post.title}
        </h3>
        {post.excerpt && (
          <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[#7A6F65]">
            {post.excerpt}
          </p>
        )}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold text-[#EB8517] group-hover:underline">
          Baca artikel
          <Arrow className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

export default function BlogList({ posts }: { posts: BlogCardData[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const uniquePosts = useMemo(() => {
    const seen = new Set<string>();
    return posts.filter((p) => {
      if (seen.has(p.slug)) return false;
      seen.add(p.slug);
      return true;
    });
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return uniquePosts;
    return uniquePosts.filter(
      (p) => p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q)
    );
  }, [uniquePosts, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);

  const showFeatured = query.trim() === "" && currentPage === 1 && pageItems.length > 0;
  const featured = showFeatured ? pageItems[0] : null;
  const grid = showFeatured ? pageItems.slice(1) : pageItems;

  useGSAP(
    () => {
      if (!root.current) return;
      revealBatch(gsap.utils.toArray<HTMLElement>(".reveal-item", root.current));
    },
    { scope: root, dependencies: [query, currentPage], revertOnUpdate: true }
  );

  function changeQuery(value: string) {
    setQuery(value);
    setPage(1);
  }

  function goTo(next: number) {
    setPage(next);
    root.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div
      ref={root}
      className="mx-auto max-w-6xl scroll-mt-24 overflow-x-clip px-4 pb-16 pt-8 sm:px-5 sm:pt-12 lg:pt-14"
    >
      <div className="grid items-center gap-4 sm:grid-cols-[1fr_minmax(0,28rem)_1fr] sm:gap-6">
        <h2 className="text-2xl font-semibold tracking-tight text-[#3B2A14] sm:text-[28px]">
          <span className="text-[#EB8517]">Artikel</span> Terbaru
        </h2>

        <div className="relative w-full">
          <input
            type="search"
            value={query}
            onChange={(e) => changeQuery(e.target.value)}
            placeholder="Cari artikel..."
            aria-label="Cari artikel"
            className="w-full rounded-full border border-[#E5D8C4] bg-white py-3 pl-5 pr-14 text-sm outline-none transition placeholder:text-[#A89B8D] focus:border-[#EB8517] focus:ring-2 focus:ring-[#EB8517]/20 [&::-webkit-search-cancel-button]:appearance-none"
          />
          <span className="pointer-events-none absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#EB8517] text-white">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </span>
        </div>

        <p className="text-sm text-[#8C7B66] sm:text-right" aria-live="polite">
          {filtered.length === 0
            ? "Tidak ada artikel"
            : totalPages > 1
            ? `Menampilkan ${start + 1} sampai ${start + pageItems.length} dari ${filtered.length} artikel`
            : `Menampilkan ${filtered.length} artikel`}
        </p>
      </div>

      {uniquePosts.length === 0 ? (
        <div className="reveal-item mt-6 rounded-2xl border border-dashed border-[#DCCBB4] bg-[#FDF8F0] px-6 py-20 text-center">
          <p className="text-base font-semibold text-[#3B2A14]">Belum ada artikel</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-[#7A6F65]">
            Artikel tentang bahan, desain, dan branding akan segera hadir di sini.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="reveal-item mt-6 rounded-2xl border border-dashed border-[#DCCBB4] bg-[#FDF8F0] px-6 py-16 text-center">
          <p className="text-base font-semibold text-[#3B2A14]">Artikel tidak ditemukan</p>
          <p className="mt-1 text-sm text-[#7A6F65]">Coba kata kunci lain.</p>
          <button
            type="button"
            onClick={() => changeQuery("")}
            className="mt-4 text-sm font-semibold text-[#EB8517] hover:underline"
          >
            Tampilkan semua artikel
          </button>
        </div>
      ) : (
        <>
          {featured && (
            <div className="mt-5 sm:mt-6">
              <FeaturedCard post={featured} />
            </div>
          )}

          {grid.length > 0 && (
            <div
              className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5 ${
                featured ? "mt-4 sm:mt-5" : "mt-5 sm:mt-6"
              }`}
            >
              {grid.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>
          )}
        </>
      )}

      {totalPages > 1 && (
        <nav aria-label="Halaman artikel" className="mt-10 flex flex-col items-center gap-3 sm:mt-12">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => goTo(currentPage - 1)}
              disabled={currentPage === 1}
              className="rounded-full border border-[#E5D8C4] bg-white px-4 py-2 text-xs font-semibold text-[#5C5148] hover:border-[#EB8517] hover:text-[#EB8517] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Sebelumnya
            </button>

            {pageList(currentPage, totalPages).map((p, i) =>
              p === "gap" ? (
                <span key={`gap-${i}`} className="px-1 text-xs text-[#A89B8D]">
                  ...
                </span>
              ) : (
                <button
                  key={p}
                  type="button"
                  onClick={() => goTo(p)}
                  aria-current={p === currentPage ? "page" : undefined}
                  className={`h-9 min-w-9 rounded-full border px-2 text-xs font-semibold tabular-nums ${
                    p === currentPage
                      ? "border-[#EB8517] bg-[#EB8517] text-white"
                      : "border-[#E5D8C4] bg-white text-[#5C5148] hover:border-[#EB8517] hover:text-[#EB8517]"
                  }`}
                >
                  {p}
                </button>
              )
            )}

            <button
              type="button"
              onClick={() => goTo(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="rounded-full border border-[#E5D8C4] bg-white px-4 py-2 text-xs font-semibold text-[#5C5148] hover:border-[#EB8517] hover:text-[#EB8517] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
          <p className="text-xs tabular-nums text-[#8C7B66]">
            Halaman {currentPage} dari {totalPages}
          </p>
        </nav>
      )}
    </div>
  );
}