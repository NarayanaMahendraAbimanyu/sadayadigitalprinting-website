"use client";

import { useEffect, useRef, useState } from "react";
import type { DragEvent, KeyboardEvent, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";
import { SERVICE_CATEGORIES, serviceSlug } from "@/lib/services";
import { compressImage } from "@/lib/compress";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"];
const ACCEPT = [...IMAGE_TYPES, ...VIDEO_TYPES].join(",");
const MAX_FILES = 10;
const MAX_VIDEO_MB = 100;

type Status = "idle" | "uploading" | "done" | "error";
type Orientation = "portrait" | "landscape";

type Item = {
  id: string;
  file: File;
  kind: "image" | "video";
  preview: string;
  title: string;
  orientation: Orientation;
  status: Status;
  progress: number;
  error?: string;
};

type SignResponse = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
};

function titleFromName(name: string): string {
  return name
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .trim()
    .slice(0, 120);
}

function detectOrientation(url: string, kind: "image" | "video"): Promise<Orientation | null> {
  return new Promise((resolve) => {
    if (kind === "image") {
      const img = new Image();
      img.onload = () =>
        resolve(img.naturalWidth > img.naturalHeight ? "landscape" : "portrait");
      img.onerror = () => resolve(null);
      img.src = url;
      return;
    }
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.onloadedmetadata = () =>
      resolve(video.videoWidth > video.videoHeight ? "landscape" : "portrait");
    video.onerror = () => resolve(null);
    video.src = url;
  });
}

function sendToCloudinary(
  file: File,
  kind: "image" | "video",
  sign: SignResponse,
  onProgress: (percent: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${sign.cloudName}/${kind}/upload`);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && data.public_id) {
          resolve(data.public_id as string);
          return;
        }
        reject(new Error(data?.error?.message ?? "Upload ke Cloudinary gagal"));
      } catch {
        reject(new Error("Upload ke Cloudinary gagal"));
      }
    };
    xhr.onerror = () => reject(new Error("Koneksi terputus saat upload"));

    const form = new FormData();
    form.append("file", file);
    form.append("api_key", sign.apiKey);
    form.append("timestamp", String(sign.timestamp));
    form.append("signature", sign.signature);
    form.append("folder", sign.folder);
    xhr.send(form);
  });
}

function Step({ n, children }: { n: number; children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-xs font-semibold text-[#3B2A14]">
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#EB8517] text-[11px] text-white">
        {n}
      </span>
      {children}
    </p>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
        active
          ? "border-[#EB8517] bg-[#FDF0DF] text-[#B25E03]"
          : "border-[#E2D4C1] bg-white text-[#5C5148] hover:border-[#EB8517]/60"
      }`}
    >
      {children}
    </button>
  );
}

function OrientationToggle({
  value,
  disabled,
  onChange,
}: {
  value: Orientation;
  disabled: boolean;
  onChange: (next: Orientation) => void;
}) {
  const options: { key: Orientation; label: string }[] = [
    { key: "portrait", label: "Potret" },
    { key: "landscape", label: "Lanskap" },
  ];

  return (
    <div className="mt-1 flex gap-1 px-2" role="group" aria-label="Orientasi">
      {options.map((opt) => {
        const active = value === opt.key;
        return (
          <button
            key={opt.key}
            type="button"
            disabled={disabled}
            onClick={() => onChange(opt.key)}
            aria-pressed={active}
            className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors disabled:opacity-50 ${
              active
                ? "border-[#EB8517] bg-[#FDF0DF] text-[#B25E03]"
                : "border-[#E2D4C1] bg-white text-[#7A6F65] hover:border-[#EB8517]/60"
            }`}
          >
            <span
              className={`block rounded-[2px] border-[1.5px] border-current ${
                opt.key === "portrait" ? "h-3.5 w-2.5" : "h-2.5 w-3.5"
              }`}
            />
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export default function UploadForm() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const itemsRef = useRef<Item[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [category, setCategory] = useState("");
  const [service, setService] = useState("");
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const serviceItems = SERVICE_CATEGORIES.find((c) => c.value === category)?.items ?? [];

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
    const problems: string[] = [];

    const valid = incoming.filter((f) => {
      const isImage = IMAGE_TYPES.includes(f.type);
      const isVideo = VIDEO_TYPES.includes(f.type);
      if (!isImage && !isVideo) {
        problems.push(`${f.name}: format tidak didukung`);
        return false;
      }
      if (isVideo && f.size > MAX_VIDEO_MB * 1024 * 1024) {
        problems.push(`${f.name}: video lebih dari ${MAX_VIDEO_MB} MB`);
        return false;
      }
      return true;
    });

    const room = MAX_FILES - items.length;
    const accepted = valid.slice(0, Math.max(0, room));
    if (valid.length > accepted.length) {
      problems.push(`Maksimal ${MAX_FILES} file sekali upload`);
    }

    const created: Item[] = accepted.map((file) => ({
      id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
      file,
      kind: VIDEO_TYPES.includes(file.type) ? "video" : "image",
      preview: URL.createObjectURL(file),
      title: titleFromName(file.name),
      orientation: "portrait",
      status: "idle",
      progress: 0,
    }));

    setItems((prev) => [...prev, ...created]);
    setMessage(problems.length > 0 ? { type: "error", text: problems.join(". ") + "." } : null);

    created.forEach(async (item) => {
      const detected = await detectOrientation(item.preview, item.kind);
      if (detected) updateItem(item.id, { orientation: detected });
    });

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

  function setAllOrientation(next: Orientation) {
    setItems((prev) =>
      prev.map((i) => (i.status === "uploading" ? i : { ...i, orientation: next }))
    );
  }

  function pickCategory(value: string) {
    setCategory(value);
    setService("");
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
    updateItem(item.id, { status: "uploading", progress: 0, error: undefined });
    try {
      const signRes = await fetch("/api/admin/gallery/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resourceType: item.kind }),
      });
      if (!signRes.ok) throw new Error("Tidak diizinkan. Coba masuk ulang.");
      const sign = (await signRes.json()) as SignResponse;

      const file = item.kind === "image" ? await compressImage(item.file) : item.file;
      const publicId = await sendToCloudinary(file, item.kind, sign, (percent) =>
        updateItem(item.id, { progress: percent })
      );

      const saveRes = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: item.title.trim(),
          category,
          service: service === "umum" ? null : service,
          publicId,
          resourceType: item.kind,
          orientation: item.orientation,
        }),
      });
      const data = await saveRes.json().catch(() => ({}));
      if (!saveRes.ok) throw new Error(data.error ?? "Gagal menyimpan data");

      updateItem(item.id, { status: "done", progress: 100 });
      return true;
    } catch (err) {
      updateItem(item.id, {
        status: "error",
        error: err instanceof Error ? err.message : "Upload gagal",
      });
      return false;
    }
  }

  async function handleUpload() {
    setMessage(null);

    const queue = items.filter((i) => i.status !== "done");
    if (queue.length === 0) {
      setMessage({ type: "error", text: "Pilih foto atau video terlebih dahulu." });
      return;
    }
    if (queue.some((i) => i.title.trim() === "")) {
      setMessage({ type: "error", text: "Semua file harus punya judul." });
      return;
    }
    if (!category) {
      setMessage({ type: "error", text: "Pilih kategori dulu." });
      return;
    }
    if (!service) {
      setMessage({ type: "error", text: "Pilih layanan, atau pilih Umum kalau tidak khusus." });
      return;
    }

    setLoading(true);
    let success = 0;
    for (const item of queue) {
      if (await uploadOne(item)) success += 1;
    }
    setLoading(false);

    const failed = queue.length - success;
    setItems((prev) => {
      prev.filter((i) => i.status === "done").forEach((i) => URL.revokeObjectURL(i.preview));
      return prev.filter((i) => i.status !== "done");
    });

    if (failed === 0) {
      setMessage({ type: "ok", text: `${success} file berhasil ditambahkan.` });
    } else {
      setMessage({
        type: "error",
        text: `${success} berhasil, ${failed} gagal. File yang gagal masih ada di daftar, coba upload lagi.`,
      });
    }
    router.refresh();
  }

  const pending = items.filter((i) => i.status !== "done").length;

  return (
    <div className="rounded-2xl border border-[#EADFD0] bg-white p-4 sm:p-6">
      <h2 className="text-base font-semibold">Tambah foto atau video</h2>
      <p className="mt-0.5 text-xs leading-relaxed text-[#7A6F65]">
        Maksimal {MAX_FILES} file sekali upload. Foto otomatis dikecilkan. Video maksimal{" "}
        {MAX_VIDEO_MB} MB per file.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple
        className="hidden"
        onChange={(e) => addFiles(e.target.files)}
      />

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-8">
        <div className="min-w-0 space-y-6">
          <div>
            <Step n={1}>Pilih file</Step>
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
              className={`mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-8 text-center outline-none transition focus-visible:ring-2 focus-visible:ring-[#E8820C]/30 sm:py-10 ${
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
              <p className="mt-3 text-sm font-medium">Tarik file ke sini</p>
              <p className="mt-0.5 text-xs text-[#7A6F65]">
                atau klik untuk memilih. JPG, PNG, WebP, MP4, MOV, WebM.
              </p>
            </div>
          </div>

          <div>
            <Step n={2}>Pilih kategori</Step>
            <div className="mt-3 flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <Chip key={c.value} active={category === c.value} onClick={() => pickCategory(c.value)}>
                  {c.label}
                </Chip>
              ))}
            </div>
          </div>

          <div>
            <Step n={3}>Pilih layanan</Step>
            {category ? (
              <>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Chip active={service === "umum"} onClick={() => setService("umum")}>
                    Umum
                  </Chip>
                  {serviceItems.map((name) => (
                    <Chip
                      key={name}
                      active={service === serviceSlug(name)}
                      onClick={() => setService(serviceSlug(name))}
                    >
                      {name}
                    </Chip>
                  ))}
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-[#A89B8D]">
                  Foto tampil di Galeri dan di halaman detail layanan yang dipilih. Pilih Umum kalau
                  tidak khusus untuk satu layanan.
                </p>
              </>
            ) : (
              <p className="mt-3 rounded-lg bg-[#FBF5EC] px-3 py-2.5 text-xs text-[#A89B8D]">
                Pilih kategori dulu, lalu pilihan layanannya muncul di sini.
              </p>
            )}
          </div>
        </div>

        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Step n={4}>Periksa dan upload ({items.length})</Step>
            {items.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setAllOrientation("portrait")}
                  className="rounded-full border border-[#E2D4C1] bg-white px-3 py-1 font-semibold text-[#5C5148] hover:border-[#EB8517]/60 disabled:opacity-50"
                >
                  Semua potret
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setAllOrientation("landscape")}
                  className="rounded-full border border-[#E2D4C1] bg-white px-3 py-1 font-semibold text-[#5C5148] hover:border-[#EB8517]/60 disabled:opacity-50"
                >
                  Semua lanskap
                </button>
              </div>
            )}
          </div>

          {items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E2D4C1] bg-[#FDFAF4] px-4 py-10 text-center text-xs text-[#A89B8D]">
              Belum ada file yang dipilih.
            </div>
          ) : (
            <ul data-lenis-prevent className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start gap-3 rounded-xl border border-[#F1E6D6] bg-[#FDFAF4] p-2"
                >
                  <div
                    className={`relative shrink-0 overflow-hidden rounded-md bg-[#F3EADC] ${
                      item.orientation === "portrait" ? "h-[72px] w-[54px]" : "h-[54px] w-[72px]"
                    }`}
                  >
                    {item.kind === "video" ? (
                      <video
                        src={item.preview}
                        muted
                        playsInline
                        preload="metadata"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <img src={item.preview} alt="" className="h-full w-full object-cover" />
                    )}
                    {item.kind === "video" && (
                      <span className="absolute bottom-1 left-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#EB8517] text-white">
                        <svg className="h-2.5 w-2.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M8 5v14l11-7z" />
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
                      aria-label="Judul"
                      placeholder="Judul"
                      className="w-full rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-medium outline-none transition hover:border-[#E2D4C1] focus:border-[#E8820C] focus:bg-white disabled:opacity-60"
                    />

                    <OrientationToggle
                      value={item.orientation}
                      disabled={loading}
                      onChange={(next) => updateItem(item.id, { orientation: next })}
                    />

                    {item.status === "uploading" ? (
                      <div className="px-2 pt-2">
                        <div className="h-1.5 overflow-hidden rounded-full bg-[#F4ECDF]">
                          <div
                            className="h-full rounded-full bg-[#EB8517] transition-[width] duration-200"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                        <p className="mt-1 text-[11px] tabular-nums text-[#7A6F65]">
                          Mengupload {item.progress}%
                        </p>
                      </div>
                    ) : (
                      <p
                        className={`px-2 pt-1.5 text-[11px] ${
                          item.status === "error" ? "text-[#A32B20]" : "text-[#A89B8D]"
                        }`}
                      >
                        {item.status === "error"
                          ? item.error
                          : `${item.kind === "video" ? "Video" : "Foto"} · ${(
                              item.file.size /
                              1024 /
                              1024
                            ).toFixed(2)} MB`}
                      </p>
                    )}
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

          {message && (
            <p
              role="status"
              className={`rounded-md px-3 py-2 text-xs font-medium leading-relaxed ${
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
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#E8820C] py-3 text-sm font-semibold text-white transition hover:bg-[#C96F06] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading && (
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
                <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
            )}
            {loading ? "Mengupload..." : pending > 0 ? `Upload ${pending} file` : "Upload"}
          </button>
        </div>
      </div>
    </div>
  );
}