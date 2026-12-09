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
      <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
        <span className={`text-xs ${error ? "text-[#A32B20]" : "text-[#5C5148]"}`}>
          {error || "Hapus artikel ini? Tidak bisa dikembalikan."}
        </span>
        <button
          type="button"
          onClick={() => {
            setConfirming(false);
            setError("");
          }}
          disabled={busy}
          className="rounded-md px-2.5 py-1.5 text-xs font-medium text-[#5C5148] hover:bg-[#F1E6D6] disabled:opacity-50"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={remove}
          disabled={busy}
          className="rounded-md bg-[#C73A2E] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#A32B20] disabled:opacity-60"
        >
          {busy ? "Menghapus..." : "Ya, hapus"}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
      {error && <span className="text-xs text-[#A32B20]">{error}</span>}
      <Link
        href={`/admin/blog/${post.id}`}
        className="rounded-md bg-[#1F1A17] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#E8820C]"
      >
        Edit
      </Link>
      <button
        type="button"
        onClick={togglePublish}
        disabled={busy}
        className="rounded-md border border-[#E2D4C1] px-3 py-1.5 text-xs font-medium text-[#5C5148] transition hover:border-[#E8820C]/60 hover:text-[#1F1A17] disabled:opacity-50"
      >
        {busy ? "Menyimpan..." : post.published ? "Jadikan draf" : "Terbitkan"}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        aria-label={`Hapus artikel ${post.title}`}
        className="rounded-md p-1.5 text-[#A89B8D] transition hover:bg-[#FCEBE9] hover:text-[#A32B20]"
      >
        <svg
          className="h-4 w-4"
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
      </button>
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
    <section ref={root}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const active = filter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setFilter(tab.value)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border-[#E8820C] bg-[#E8820C] text-white"
                    : "border-[#E2D4C1] bg-white text-[#5C5148] hover:border-[#E8820C]/60"
                }`}
              >
                {tab.label}
                <span className={`ml-1.5 tabular-nums ${active ? "text-white/80" : "text-[#A89B8D]"}`}>
                  {counts[tab.value]}
                </span>
              </button>
            );
          })}
        </div>

        {posts.length > 0 && (
          <div className="relative w-full sm:w-64">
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
              className="w-full rounded-md border border-[#E2D4C1] bg-white py-2 pl-9 pr-3 text-sm outline-none transition placeholder:text-[#A89B8D] focus:border-[#E8820C] focus:ring-2 focus:ring-[#E8820C]/20"
            />
          </div>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-[#DCCBB4] bg-white/60 px-6 py-16 text-center">
          <p className="text-sm font-medium">
            {posts.length === 0 ? "Belum ada artikel" : "Tidak ada artikel yang cocok"}
          </p>
          <p className="mt-1 text-sm text-[#7A6F65]">
            {posts.length === 0
              ? "Artikel yang kamu tulis akan muncul di sini."
              : "Coba ganti tab atau kata pencarian."}
          </p>
          {posts.length === 0 && (
            <Link
              href="/admin/blog/new"
              className="mt-4 inline-block rounded-md bg-[#E8820C] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#C96F06]"
            >
              Tulis artikel pertama
            </Link>
          )}
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {visible.map((post) => (
            <li
              key={post.id}
              className="reveal-item flex flex-col gap-4 rounded-xl border border-[#EADFD0] bg-white p-3 sm:flex-row sm:items-center"
            >
              <Link
                href={`/blog/${post.slug}`}
                className="group flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center"
              >
                <div className="h-32 w-full shrink-0 overflow-hidden rounded-lg bg-[#F3EADC] sm:h-[76px] sm:w-28">
                  {post.thumbnail_url ? (
                    <img
                      src={cloudThumb(post.thumbnail_url, 336, 228)}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#C9B79F]">
                      <svg
                        className="h-6 w-6"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M5 4h10l4 4v12H5z" />
                        <path d="M14 4v5h5M8 13h8M8 17h5" />
                      </svg>
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-sm font-semibold transition-colors group-hover:text-[#B25E03]">
                      {post.title}
                    </h3>
                    <StatusPill published={post.published} />
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs text-[#7A6F65]">
                    {post.excerpt || "Belum ada ringkasan"}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] tabular-nums text-[#A89B8D]">
                      {post.date} · /blog/{post.slug}
                    </span>
                    {!post.excerpt && <Warning>Belum ada ringkasan</Warning>}
                    {!post.thumbnail_url && <Warning>Belum ada gambar sampul</Warning>}
                  </div>
                </div>
              </Link>

              <PostActions post={post} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}