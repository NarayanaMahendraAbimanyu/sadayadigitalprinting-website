"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { DragEvent, FormEvent, ReactNode } from "react";
import Link from "next/link";
import { compressImage } from "@/lib/compress";
import { slugify } from "@/lib/slug";
import { cloudThumb } from "@/lib/media";
import { gsap, useGSAP, revealBatch } from "@/lib/gsap";

export type PostFormData = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  thumbnail_url: string | null;
  published: boolean;
};

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

function renderPreview(content: string): ReactNode[] {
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
          <div key={i}>
            <h2 className="mt-8 break-words text-xl font-semibold leading-snug tracking-tight">
              {lines[0].slice(3).trim()}
            </h2>
            {rest && (
              <p className="mt-3 whitespace-pre-line break-words text-[15px] leading-[1.8] text-[#3B332D]">
                {rest}
              </p>
            )}
          </div>
        );
      }
      return <RichText key={i} text={block} className="mt-4 text-[15px] leading-[1.8] text-[#3B332D]" />;
    });
}

function Check({ ok, required, children }: { ok: boolean; required?: boolean; children: string }) {
  return (
    <li className="flex items-center gap-2.5 text-xs">
      <span
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
          ok ? "bg-[#2E9A4F] text-white" : "border border-[#D9CDBD] text-transparent"
        }`}
      >
        <svg
          className="h-2.5 w-2.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m5 12 5 5 9-10" />
        </svg>
      </span>
      <span className={ok ? "text-[#7A6F65]" : "text-[#3B332D]"}>{children}</span>
      {!ok && (
        <span className="ml-auto text-[10px] font-medium uppercase tracking-wide text-[#A89B8D]">
          {required ? "Wajib" : "Disarankan"}
        </span>
      )}
    </li>
  );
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

export default function PostForm({ post }: { post?: PostFormData }) {
  const isEdit = Boolean(post);
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const savedRef = useRef(false);

  const initial = useRef({
    title: post?.title ?? "",
    slug: post?.slug ?? "",
    excerpt: post?.excerpt ?? "",
    content: post?.content ?? "",
    published: post?.published ?? false,
  });

  const [title, setTitle] = useState(initial.current.title);
  const [slug, setSlug] = useState(initial.current.slug);
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [excerpt, setExcerpt] = useState(initial.current.excerpt);
  const [content, setContent] = useState(initial.current.content);
  const [published, setPublished] = useState(initial.current.published);
  const [file, setFile] = useState<File | null>(null);
  const [removeThumb, setRemoveThumb] = useState(false);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useGSAP(
    () => {
      if (!formRef.current) return;
      revealBatch(gsap.utils.toArray<HTMLElement>(".reveal-item", formRef.current));
    },
    { scope: formRef }
  );

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const existingThumb =
    !removeThumb && post?.thumbnail_url ? cloudThumb(post.thumbnail_url, 800, 500) : null;
  const shownThumb = preview ?? existingThumb;

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  const dirty =
    file !== null ||
    removeThumb ||
    title !== initial.current.title ||
    slug !== initial.current.slug ||
    excerpt !== initial.current.excerpt ||
    content !== initial.current.content ||
    published !== initial.current.published;

  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      if (savedRef.current) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const checks = {
    title: title.trim().length > 0,
    content: content.trim().length > 0,
    excerpt: excerpt.trim().length > 0,
    thumb: Boolean(shownThumb),
    length: wordCount >= 50,
  };
  const readyCount = Object.values(checks).filter(Boolean).length;

  const draftKey = `draft-artikel-${post?.id ?? "baru"}`;
  const [draft, setDraft] = useState<{ title: string; slug: string; excerpt: string; content: string } | null>(null);
  const minutes = Math.max(1, Math.ceil(content.length / 6 / 200));
  const headings = content
    .split("\n")
    .filter((line) => line.startsWith("## "))
    .map((line) => line.slice(3).trim())
    .filter(Boolean);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(draftKey);
      if (saved) setDraft(JSON.parse(saved));
    } catch {
      localStorage.removeItem(draftKey);
    }
  }, [draftKey]);

  useEffect(() => {
    if (!dirty || draft) return;
    const timer = setTimeout(() => {
      localStorage.setItem(draftKey, JSON.stringify({ title, slug, excerpt, content }));
    }, 1000);
    return () => clearTimeout(timer);
  }, [dirty, draft, draftKey, title, slug, excerpt, content]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!loading) formRef.current?.requestSubmit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [loading]);

  function restoreDraft() {
    if (!draft) return;
    setTitle(draft.title);
    setSlug(draft.slug);
    setSlugTouched(true);
    setExcerpt(draft.excerpt);
    setContent(draft.content);
    setDraft(null);
  }

  function discardDraft() {
    localStorage.removeItem(draftKey);
    setDraft(null);
  }

  function useTemplate() {
    setContent(
      "Tulis pembuka singkat tentang masalah pembaca.\n\n## Pilihan bahan\nJelaskan bahan yang cocok.\n\n## Tips sebelum cetak\nJelaskan ukuran, resolusi, dan warna.\n\n## Kesimpulan\nRangkum dan ajak pembaca bertanya."
    );
  }

  function fillExcerpt() {
    const first =
      content
        .split(/\n{2,}/)
        .map((block) => block.replace(/^## .*$/gm, "").replace(/\s+/g, " ").trim())
        .find(Boolean) ?? "";
    setExcerpt(first.length > 160 ? `${first.slice(0, 160).replace(/\s+\S*$/, "")}…` : first);
  }

  function jumpTo(heading: string) {
    const start = content.indexOf(`## ${heading}`);
    setTab("write");
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el || start < 0) return;
      el.blur();
      el.setSelectionRange(start, start + heading.length + 3);
      el.focus();
    });
  }

  function handleTitle(value: string) {
    setTitle(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  function pickFile(f: File | null) {
    if (!f) return;
    if (!ACCEPTED.includes(f.type)) {
      setError("Format gambar harus JPG, PNG, atau WebP");
      return;
    }
    setError("");
    setRemoveThumb(false);
    setFile(f);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    pickFile(e.dataTransfer.files?.[0] ?? null);
  }

  function clearThumb() {
    setFile(null);
    setRemoveThumb(true);
    if (inputRef.current) inputRef.current.value = "";
  }

  function insertAtCursor(text: string) {
    const el = textareaRef.current;
    if (!el) {
      setContent((c) => c + text);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = content.slice(0, start) + text + content.slice(end);
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + text.length;
      el.setSelectionRange(pos, pos);
    });
  }

  function wrapSelection(mark: string) {
    const el = textareaRef.current;
    if (!el) return;
    const { selectionStart: start, selectionEnd: end } = el;
    const text = content.slice(start, end) || "teks";
    setContent(content.slice(0, start) + mark + text + mark + content.slice(end));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + mark.length, start + mark.length + text.length);
    });
  }

  function insertImage() {
    const url = window.prompt("Tempel link gambar (https://...)")?.trim();
    if (url?.startsWith("https://")) insertAtCursor(`\n\n![gambar](${url})\n\n`);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!checks.title || !checks.content) {
      setError("Judul dan isi artikel wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("title", title);
      fd.append("slug", slug);
      fd.append("excerpt", excerpt);
      fd.append("content", content);
      fd.append("published", String(published));
      if (file) {
        fd.append("file", await compressImage(file));
      } else if (removeThumb) {
        fd.append("removeThumbnail", "true");
      }

      const res = await fetch(isEdit ? `/api/admin/blog/${post!.id}` : "/api/admin/blog", {
        method: isEdit ? "PUT" : "POST",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan artikel");
        return;
      }

      savedRef.current = true;
      localStorage.removeItem(draftKey);
      window.location.assign("/admin/blog");
      return;
    } catch {
      setError("Tidak dapat terhubung ke server");
    } finally {
      setLoading(false);
    }
  }

  const fieldClass =
    "w-full rounded-md border border-[#E2D4C1] bg-white px-3 py-2.5 text-sm outline-none transition placeholder:text-[#A89B8D] focus:border-[#E8820C] focus:ring-2 focus:ring-[#E8820C]/20";

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="mt-10 grid items-start gap-6 xl:grid-cols-[1fr_340px]"
    >
      <div className="reveal-item rounded-xl border border-[#EADFD0] bg-white p-5 sm:p-6">
        {draft && (
          <div className="mb-4 flex flex-wrap items-center gap-3 rounded-md bg-[#FDF0DF] px-3 py-2 text-xs font-medium text-[#B25E03]">
            <span className="mr-auto">Ada tulisan yang belum tersimpan dari sebelumnya.</span>
            <button type="button" onClick={restoreDraft} className="rounded-md bg-[#E8820C] px-3 py-1.5 text-white">Pulihkan</button>
            <button type="button" onClick={discardDraft} className="underline">Buang</button>
          </div>
        )}
        <label htmlFor="title" className="text-xs font-medium text-[#5C5148]">
          Judul artikel
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => handleTitle(e.target.value)}
          required
          maxLength={150}
          placeholder="Contoh: Cara memilih bahan banner yang tahan hujan"
          className={`${fieldClass} mt-1.5 text-base font-medium`}
        />

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg bg-[#F4ECDF] p-1">
            {(["write", "preview"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                  tab === key ? "bg-white text-[#1F1A17] shadow-sm" : "text-[#7A6F65] hover:text-[#1F1A17]"
                }`}
              >
                {key === "write" ? "Tulis" : "Pratinjau"}
              </button>
            ))}
          </div>
          <span className="text-[11px] tabular-nums text-[#A89B8D]">{wordCount} kata, sekitar {minutes} menit baca</span>
        </div>

        {tab === "write" ? (
          <>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => insertAtCursor("\n\n## ")}
                className="rounded-md border border-[#E2D4C1] px-3 py-1.5 text-xs font-medium text-[#5C5148] transition hover:border-[#E8820C]/60 hover:text-[#1F1A17]"
              >
                Judul bagian
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor("\n\n")}
                className="rounded-md border border-[#E2D4C1] px-3 py-1.5 text-xs font-medium text-[#5C5148] transition hover:border-[#E8820C]/60 hover:text-[#1F1A17]"
              >
                Paragraf baru
              </button>
              {[
                { label: "Tebal", run: () => wrapSelection("**") },
                { label: "Miring", run: () => wrapSelection("*") },
                { label: "Daftar", run: () => insertAtCursor("\n\n- ") },
                { label: "Gambar", run: insertImage },
              ].map((tool) => (
                <button key={tool.label} type="button" onClick={tool.run} className="rounded-md border border-[#E2D4C1] px-3 py-1.5 text-xs font-medium text-[#5C5148] transition hover:border-[#E8820C]/60">
                  {tool.label}
                </button>
              ))}
              {!content.trim() && (
                <button type="button" onClick={useTemplate} className="rounded-md border border-[#E8820C] px-3 py-1.5 text-xs font-medium text-[#B25E03]">
                  Pakai kerangka artikel
                </button>
              )}
            </div>
            <textarea
              ref={textareaRef}
              id="content"
              data-lenis-prevent
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={18}
              placeholder="Tulis isi artikel di sini..."
              className={`${fieldClass} mt-3 resize-y leading-relaxed`}
            />
            <p className="mt-2 text-xs leading-relaxed text-[#7A6F65]">
              Pisahkan paragraf dengan satu baris kosong. Gunakan tombol Judul bagian untuk
              membuat subjudul.
            </p>
          </>
        ) : (
          <div
            data-lenis-prevent
            className="mt-3 max-h-[520px] min-h-[300px] overflow-y-auto rounded-lg border border-[#EADFD0] bg-[#FDFAF4] p-6"
          >
            {title.trim() || content.trim() ? (
              <>
                <h1 className="break-words text-2xl font-semibold leading-tight tracking-tight">
                  {title.trim() || "Judul artikel"}
                </h1>
                {excerpt.trim() && (
                  <p className="mt-3 break-words text-sm leading-relaxed text-[#6B6158]">
                    {excerpt}
                  </p>
                )}
                {shownThumb && (
                  <div className="mt-5 aspect-[16/9] overflow-hidden rounded-lg bg-[#EDE6DA]">
                    <img src={shownThumb} alt="" className="h-full w-full object-cover" />
                  </div>
                )}
                <div className="mt-2">{renderPreview(content)}</div>
              </>
            ) : (
              <p className="py-16 text-center text-sm text-[#7A6F65]">
                Pratinjau akan tampil di sini setelah kamu mulai menulis.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="space-y-6 xl:sticky xl:top-8">
        <div className="reveal-item rounded-xl border border-[#EADFD0] bg-white p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">{published ? "Terbit" : "Draf"}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#7A6F65]">
                {published
                  ? "Artikel bisa dibaca semua pengunjung."
                  : "Hanya terlihat oleh admin."}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={published}
              aria-label="Terbitkan artikel"
              onClick={() => setPublished((p) => !p)}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                published ? "bg-[#E8820C]" : "bg-[#D9CDBD]"
              }`}
            >
              <span
                className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                  published ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {dirty && !loading && (
            <p className="mt-4 rounded-md bg-[#FDF0DF] px-3 py-2 text-xs font-medium text-[#B25E03]">
              Ada perubahan yang belum disimpan.
            </p>
          )}

          {error && (
            <p role="alert" className="mt-4 rounded-md bg-[#FCEBE9] px-3 py-2 text-xs font-medium text-[#A32B20]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-[#E8820C] py-2.5 text-sm font-semibold text-white transition hover:bg-[#C96F06] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && (
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
                <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
            )}
            {loading ? "Menyimpan..." : published ? "Simpan & terbitkan" : "Simpan sebagai draf"}
          </button>
          <Link
            href="/admin/blog"
            className="mt-2 block rounded-md py-2 text-center text-sm font-medium text-[#7A6F65] transition hover:bg-[#F1E6D6] hover:text-[#1F1A17]"
          >
            Batal
          </Link>
        </div>

        <div className="reveal-item rounded-xl border border-[#EADFD0] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">Kesiapan artikel</p>
            <span className="text-xs tabular-nums text-[#7A6F65]">{readyCount} dari 5</span>
          </div>
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-[#F4ECDF]">
            <div
              className="h-full bg-[#E8820C] transition-[width] duration-500"
              style={{ width: `${(readyCount / 5) * 100}%` }}
            />
          </div>
          <ul className="mt-4 space-y-2.5">
            <Check ok={checks.title} required>Judul terisi</Check>
            <Check ok={checks.content} required>Isi artikel terisi</Check>
            <Check ok={checks.excerpt}>Ringkasan terisi</Check>
            <Check ok={checks.thumb}>Gambar sampul dipasang</Check>
            <Check ok={checks.length}>Isi minimal 50 kata</Check>
          </ul>
        </div>

        <div className="reveal-item rounded-xl border border-[#EADFD0] bg-white p-5">
          <p className="text-xs font-medium text-[#5C5148]">Gambar sampul</p>

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
          />

          {shownThumb ? (
            <div className="mt-2">
              <div className="aspect-[16/10] overflow-hidden rounded-md bg-[#F3EADC]">
                <img src={shownThumb} alt="Gambar sampul artikel" className="h-full w-full object-cover" />
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="rounded-md border border-[#E2D4C1] px-3 py-1.5 text-xs font-medium text-[#5C5148] hover:border-[#E8820C]/60"
                >
                  Ganti
                </button>
                <button
                  type="button"
                  onClick={clearThumb}
                  className="rounded-md px-3 py-1.5 text-xs font-medium text-[#7A6F65] hover:bg-[#FCEBE9] hover:text-[#A32B20]"
                >
                  Hapus
                </button>
              </div>
            </div>
          ) : (
            <div
              role="button"
              tabIndex={0}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  inputRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`mt-2 cursor-pointer rounded-md border border-dashed px-4 py-8 text-center outline-none transition focus-visible:ring-2 focus-visible:ring-[#E8820C]/30 ${
                dragging
                  ? "border-[#E8820C] bg-[#FDF0DF]"
                  : "border-[#DCCBB4] bg-[#FBF5EC] hover:border-[#E8820C]/60"
              }`}
            >
              <p className="text-sm font-medium">Tarik foto ke sini</p>
              <p className="mt-0.5 text-xs text-[#7A6F65]">atau klik untuk memilih</p>
            </div>
          )}
        </div>

        <div className="reveal-item rounded-xl border border-[#EADFD0] bg-white p-5">
          <div className="flex items-baseline justify-between">
            <label htmlFor="excerpt" className="text-xs font-medium text-[#5C5148]">
              Ringkasan
            </label>
            <span className="text-[11px] tabular-nums text-[#A89B8D]">{excerpt.length}/300</span>
          </div>
          <textarea
            id="excerpt"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            maxLength={300}
            rows={4}
            placeholder="Dua kalimat singkat yang tampil di daftar artikel"
            className={`${fieldClass} mt-1.5 resize-none`}
          />

          <button type="button" onClick={fillExcerpt} disabled={!content.trim()} className="mt-1.5 text-xs font-semibold text-[#B25E03] hover:underline disabled:opacity-40">
            Ambil dari paragraf pertama
          </button>

          <label htmlFor="slug" className="mt-5 block text-xs font-medium text-[#5C5148]">
            Alamat artikel
          </label>
          <div className="mt-1.5 flex items-center rounded-md border border-[#E2D4C1] bg-white focus-within:border-[#E8820C] focus-within:ring-2 focus-within:ring-[#E8820C]/20">
            <span className="select-none pl-3 text-sm text-[#A89B8D]">/blog/</span>
            <input
              id="slug"
              type="text"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              placeholder="otomatis dari judul"
              className="w-full bg-transparent py-2.5 pr-3 text-sm outline-none placeholder:text-[#A89B8D]"
            />
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[#A89B8D]">
            Terisi otomatis dari judul. Mengubahnya setelah terbit membuat tautan lama tidak berlaku.
          </p>
        </div>
        <div className="reveal-item rounded-xl border border-[#EADFD0] bg-white p-5">
          <p className="text-xs font-medium text-[#5C5148]">Tampilan di Google</p>
          <p className="mt-3 truncate text-[11px] text-[#5C5148]">/blog/{slug || "alamat-artikel"}</p>
          <p className="truncate text-base text-[#1A0DAB]">{title || "Judul artikel"}</p>
          <p className="line-clamp-2 text-xs leading-relaxed text-[#5C5148]">{excerpt || "Ringkasan akan tampil di sini."}</p>
          {headings.length > 0 && (
            <>
              <p className="mt-5 text-xs font-medium text-[#5C5148]">Daftar isi</p>
              <ul className="mt-2 space-y-1">
                {headings.map((heading, i) => (
                  <li key={i}>
                    <button type="button" onClick={() => jumpTo(heading)} className="w-full truncate rounded-md px-2 py-1.5 text-left text-xs hover:bg-[#FDF0DF]">
                      {heading}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </form>
  );
}