"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { gsap, useGSAP, revealBatch } from "@/lib/gsap";
import { cloudThumb } from "@/lib/media";
import StatusPill from "./StatusPill";

export type PostListRow = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  thumbnail_url: string | null;
  published: boolean;
  date: string;
};

type Filter = "all" | "live" | "draft";

function Warning({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF0DF] px-2 py-0.5 text-[11px] font-medium text-[#B25E03]">
      <span className="h-1 w-1 rounded-full bg-[#E8820C]" />
      {children}
    </span>
  );
}

const baseBtn =
  "inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3.5 text-xs font-semibold transition-colors";
const outlineBtn = `${baseBtn} border border-[#E2D4C1] bg-white text-[#5C5148] hover:border-[#E8820C]/60 hover:text-[#B25E03]`;

function PostActions({ post }: { post: PostListRow }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function request(init: RequestInit, failText: string) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/blog/${post.id}`, init);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? failText);
        return;
      }
      setConfirming(false);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server");
    } finally {
      setBusy(false);
    }
  }

  function togglePublish() {
    return request(
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !post.published }),
      },
      "Gagal mengubah status"
    );
  }

  function remove() {
    return request({ method: "DELETE" }, "Gagal menghapus");
  }

  if (confirming) {
    return (
      <div className="rounded-lg bg-[#FDF0DF] p-3">
        <p className={`text-xs font-medium ${error ? "text-[#A32B20]" : "text-[#8A4A04]"}`}>
          {error || "Hapus artikel ini? Artikel tidak bisa dikembalikan."}
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:flex">
          <button
            type="button"
            onClick={() => {
              setConfirming(false);
              setError("");
            }}
            disabled={busy}
            className={`${outlineBtn} disabled:opacity-50`}
          >
            Batal
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            className={`${baseBtn} bg-[#C73A2E] text-white hover:bg-[#A32B20] disabled:opacity-60`}
          >
            {busy ? "Menghapus..." : "Ya, hapus"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {error && <p className="mb-2 text-xs font-medium text-[#A32B20]">{error}</p>}
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <Link
          href={`/admin/blog/${post.id}`}
          className={`${baseBtn} bg-[#E8820C] text-white hover:bg-[#C96F06]`}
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
        <Link href={`/blog/${post.slug}`} className={outlineBtn}>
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
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          Lihat
        </Link>
        <button
          type="button"
          onClick={togglePublish}
          disabled={busy}
          className={`${outlineBtn} disabled:opacity-50`}
        >
          {busy ? "Menyimpan..." : post.published ? "Jadikan draf" : "Terbitkan"}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className={`${baseBtn} border border-[#E2D4C1] bg-white text-[#7A6F65] hover:border-[#F0B8B2] hover:bg-[#FCEBE9] hover:text-[#A32B20]`}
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
            <path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14" />
          </svg>
          Hapus
        </button>
      </div>
    </div>
  );
}

export default function BlogManager({ posts }: { posts: PostListRow[] }) {
  const root = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const counts = {
    all: posts.length,
    live: posts.filter((p) => p.published).length,
    draft: posts.filter((p) => !p.published).length,
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter(
      (p) =>
        (filter === "all" || (filter === "live" ? p.published : !p.published)) &&
        (q === "" || p.title.toLowerCase().includes(q))
    );
  }, [posts, filter, query]);

  useGSAP(
    () => {
      if (!root.current) return;
      revealBatch(gsap.utils.toArray<HTMLElement>(".reveal-item", root.current));
    },
    { scope: root, dependencies: [filter, query, posts.length], revertOnUpdate: true }
  );

  const tabs: { value: Filter; label: string }[] = [
    { value: "all", label: "Semua" },
    { value: "live", label: "Terbit" },
    { value: "draft", label: "Draf" },
  ];

  return (
    <section ref={root} className="min-w-0">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#F4ECDF] p-1 lg:inline-grid lg:w-auto">
          {tabs.map((tab) => {
            const active = filter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setFilter(tab.value)}
                aria-pressed={active}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#E8820C] text-white shadow-sm"
                    : "text-[#7A6F65] hover:text-[#1F1A17]"
                }`}
              >
                {tab.label}
                <span
                  className={`ml-1.5 tabular-nums ${active ? "text-white/80" : "text-[#A89B8D]"}`}
                >
                  {counts[tab.value]}
                </span>
              </button>
            );
          })}
        </div>

        {posts.length > 0 && (
          <div className="relative w-full lg:w-72">
            <svg
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A89B8D]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari judul artikel"
              className="w-full rounded-md border border-[#E2D4C1] bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-[#A89B8D] focus:border-[#E8820C] focus:ring-2 focus:ring-[#E8820C]/20"
            />
          </div>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-[#DCCBB4] bg-white/60 px-6 py-14 text-center">
          <p className="text-sm font-semibold">
            {posts.length === 0 ? "Belum ada artikel" : "Tidak ada artikel yang cocok"}
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-[#7A6F65]">
            {posts.length === 0
              ? "Mulai dengan menulis satu artikel. Kamu bisa menyimpannya sebagai draf dulu."
              : "Coba pilih tab lain atau ganti kata pencarian."}
          </p>
          {posts.length === 0 && (
            <Link
              href="/admin/blog/new"
              className="mt-5 inline-block rounded-md bg-[#E8820C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C96F06]"
            >
              Tulis artikel pertama
            </Link>
          )}
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {visible.map((post) => (
            <li
              key={post.id}
              className="reveal-item min-w-0 rounded-xl border border-[#EADFD0] bg-white p-3.5 sm:p-4"
            >
              <div className="flex gap-3.5 sm:gap-4">
                <Link
                  href={`/blog/${post.slug}`}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-lg bg-[#F3EADC] sm:h-[88px] sm:w-32"
                >
                  {post.thumbnail_url ? (
                    <img
                      src={cloudThumb(post.thumbnail_url, 336, 228)}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-[#C9B79F]">
                      <svg
                        className="h-6 w-6"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 4h10l4 4v12H5z" />
                        <path d="M14 4v5h5M8 13h8M8 17h5" />
                      </svg>
                    </span>
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <StatusPill published={post.published} />
                    <span className="text-[11px] tabular-nums text-[#A89B8D]">{post.date}</span>
                  </div>
                  <h3 className="mt-1.5 line-clamp-2 break-words text-sm font-semibold leading-snug sm:text-base">
                    {post.title}
                  </h3>
                  {post.excerpt && (
                    <p className="mt-1 line-clamp-1 text-xs text-[#7A6F65] sm:line-clamp-2 sm:text-[13px]">
                      {post.excerpt}
                    </p>
                  )}
                </div>
              </div>

              {(!post.excerpt || !post.thumbnail_url) && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {!post.excerpt && <Warning>Belum ada ringkasan</Warning>}
                  {!post.thumbnail_url && <Warning>Belum ada gambar sampul</Warning>}
                </div>
              )}

              <p className="mt-3 truncate text-[11px] text-[#A89B8D]">/blog/{post.slug}</p>

              <div className="mt-3 border-t border-[#F1E6D6] pt-3">
                <PostActions post={post} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}