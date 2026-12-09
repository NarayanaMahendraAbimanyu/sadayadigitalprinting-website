"use client";

import { useEffect, useRef, useState } from "react";
import type { DragEvent, KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";
import { compressImage } from "@/lib/compress";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILES = 10;

type Status = "idle" | "uploading" | "done" | "error";

type Item = {
  id: string;
  file: File;
  preview: string;
  title: string;
  status: Status;
  error?: string;
};

function titleFromName(name: string): string {
  return name
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .trim()
    .slice(0, 120);
}

export default function UploadForm() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const itemsRef = useRef<Item[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [category, setCategory] = useState<string>(CATEGORIES[0].value);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => URL.revokeObjectURL(item.preview));
    };
  }, []);

  function addFiles(list: FileList | File[] | null) {
    if (!list) return;
    const incoming = Array.from(list);
    const valid = incoming.filter((f) => ACCEPTED.includes(f.type));
    const skipped = incoming.length - valid.length;
    const room = MAX_FILES - items.length;
    const accepted = valid.slice(0, Math.max(0, room));

    const created: Item[] = accepted.map((file) => ({
      id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
      file,
      preview: URL.createObjectURL(file),
      title: titleFromName(file.name),
      status: "idle",
    }));

    setItems((prev) => [...prev, ...created]);

    if (skipped > 0) {
      setMessage({ type: "error", text: `${skipped} file dilewati karena formatnya bukan JPG, PNG, atau WebP.` });
    } else if (valid.length > accepted.length) {
      setMessage({ type: "error", text: `Maksimal ${MAX_FILES} foto sekali upload.` });
    } else {
      setMessage(null);
    }

    if (inputRef.current) inputRef.current.value = "";
  }

  function removeItem(id: string) {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((i) => i.id !== id);
    });
  }

  function updateItem(id: string, patch: Partial<Item>) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  }

  function handleZoneKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      inputRef.current?.click();
    }
  }

  async function uploadOne(item: Item): Promise<boolean> {
    updateItem(item.id, { status: "uploading", error: undefined });
    try {
      const prepared = await compressImage(item.file);
      const fd = new FormData();
      fd.append("title", item.title.trim());
      fd.append("category", category);
      fd.append("file", prepared);

      const res = await fetch("/api/admin/gallery", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        updateItem(item.id, { status: "error", error: data.error ?? "Upload gagal" });
        return false;
      }
      updateItem(item.id, { status: "done" });
      return true;
    } catch {
      updateItem(item.id, { status: "error", error: "Tidak dapat terhubung ke server" });
      return false;
    }
  }

  async function handleUpload() {
    setMessage(null);

    const queue = items.filter((i) => i.status !== "done");
    if (queue.length === 0) {
      setMessage({ type: "error", text: "Pilih foto terlebih dahulu." });
      return;
    }
    if (queue.some((i) => i.title.trim() === "")) {
      setMessage({ type: "error", text: "Semua foto harus punya judul." });
      return;
    }

    setLoading(true);
    let success = 0;
    for (const item of queue) {
      const ok = await uploadOne(item);
      if (ok) success += 1;
    }
    setLoading(false);

    const failed = queue.length - success;
    setItems((prev) => {
      prev.filter((i) => i.status === "done").forEach((i) => URL.revokeObjectURL(i.preview));
      return prev.filter((i) => i.status !== "done");
    });

    if (failed === 0) {
      setMessage({ type: "ok", text: `${success} foto berhasil ditambahkan ke galeri.` });
    } else {
      setMessage({
        type: "error",
        text: `${success} foto berhasil, ${failed} gagal. Foto yang gagal masih ada di daftar, coba upload lagi.`,
      });
    }
    router.refresh();
  }

  const pending = items.filter((i) => i.status !== "done").length;

  return (
    <div className="rounded-xl border border-[#EADFD0] bg-white p-5">
      <h2 className="text-base font-semibold">Tambah foto</h2>
      <p className="mt-0.5 text-xs leading-relaxed text-[#7A6F65]">
        Bisa banyak foto sekaligus (maksimal {MAX_FILES}). Foto otomatis dikecilkan sebelum dikirim.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => addFiles(e.target.files)}
      />

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={handleZoneKey}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-4 py-8 text-center outline-none transition focus-visible:ring-2 focus-visible:ring-[#E8820C]/30 ${
          dragging
            ? "border-[#E8820C] bg-[#FDF0DF]"
            : "border-[#DCCBB4] bg-[#FBF5EC] hover:border-[#E8820C]/60"
        }`}
      >
        <svg
          className="h-7 w-7 text-[#E8820C]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" />
          <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
        </svg>
        <p className="mt-3 text-sm font-medium">Tarik foto ke sini</p>
        <p className="mt-0.5 text-xs text-[#7A6F65]">atau klik untuk memilih. JPG, PNG, WebP.</p>
      </div>

      {items.length > 0 && (
        <ul data-lenis-prevent className="mt-4 max-h-[340px] space-y-2 overflow-y-auto pr-1">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-3 rounded-lg border border-[#F1E6D6] bg-[#FDFAF4] p-2"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-[#F3EADC]">
                <img src={item.preview} alt="" className="h-full w-full object-cover" />
                {item.status === "uploading" && (
                  <span className="absolute inset-0 flex items-center justify-center bg-white/70">
                    <svg className="h-5 w-5 animate-spin text-[#E8820C]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
                      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <input
                  type="text"
                  value={item.title}
                  maxLength={120}
                  disabled={loading}
                  onChange={(e) => updateItem(item.id, { title: e.target.value })}
                  aria-label="Judul foto"
                  placeholder="Judul foto"
                  className="w-full rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-medium outline-none transition hover:border-[#E2D4C1] focus:border-[#E8820C] focus:bg-white disabled:opacity-60"
                />
                <p
                  className={`px-2 text-[11px] ${
                    item.status === "error" ? "text-[#A32B20]" : "text-[#A89B8D]"
                  }`}
                >
                  {item.status === "error"
                    ? item.error
                    : item.status === "uploading"
                    ? "Mengupload..."
                    : `${(item.file.size / 1024 / 1024).toFixed(2)} MB`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                disabled={loading}
                aria-label={`Buang ${item.title}`}
                className="rounded-md p-1.5 text-[#A89B8D] transition hover:bg-[#FCEBE9] hover:text-[#A32B20] disabled:opacity-40"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}

      <fieldset className="mt-5">
        <legend className="text-xs font-medium text-[#5C5148]">Kategori untuk semua foto di atas</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const active = category === c.value;
            return (
              <label
                key={c.value}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border-[#E8820C] bg-[#FDF0DF] text-[#B25E03]"
                    : "border-[#E2D4C1] text-[#5C5148] hover:border-[#E8820C]/60"
                }`}
              >
                <input
                  type="radio"
                  name="category"
                  value={c.value}
                  checked={active}
                  onChange={() => setCategory(c.value)}
                  className="sr-only"
                />
                {c.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      {message && (
        <p
          role="status"
          className={`mt-4 rounded-md px-3 py-2 text-xs font-medium leading-relaxed ${
            message.type === "ok" ? "bg-[#EAF5EC] text-[#1E6B34]" : "bg-[#FCEBE9] text-[#A32B20]"
          }`}
        >
          {message.text}
        </p>
      )}

      <button
        type="button"
        onClick={handleUpload}
        disabled={loading || pending === 0}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-[#E8820C] py-2.5 text-sm font-semibold text-white transition hover:bg-[#C96F06] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading && (
          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        )}
        {loading ? "Mengupload..." : pending > 0 ? `Upload ${pending} foto` : "Upload foto"}
      </button>
    </div>
  );
}