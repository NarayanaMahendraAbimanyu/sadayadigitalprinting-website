"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteButton({ id, title }: { id: number; title: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Gagal menghapus");
        return;
      }
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setConfirming(true);
        }}
        aria-label={`Hapus foto ${title}`}
        className="flex h-9 w-9 items-center justify-center rounded-md text-[#A89B8D] transition hover:bg-[#FCEBE9] hover:text-[#A32B20]"
      >
        <svg
          className="h-[18px] w-[18px]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14" />
        </svg>
      </button>

      {confirming && (
        <div
          role="alertdialog"
          aria-label={`Konfirmasi hapus ${title}`}
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[#1F1A17]/92 p-4 text-center text-white"
        >
          <div>
            <p className="line-clamp-2 text-sm font-semibold">Hapus &ldquo;{title}&rdquo;?</p>
            <p className={`mt-1 text-xs ${error ? "text-[#FFB4AB]" : "text-white/70"}`}>
              {error || "Foto yang dihapus tidak bisa dikembalikan."}
            </p>
          </div>
          <div className="flex w-full max-w-[220px] gap-2">
            <button
              type="button"
              onClick={() => {
                setConfirming(false);
                setError("");
              }}
              disabled={loading}
              className="flex-1 rounded-md border border-white/25 py-2 text-xs font-semibold transition hover:bg-white/10 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="flex-1 rounded-md bg-[#C73A2E] py-2 text-xs font-semibold transition hover:bg-[#A32B20] disabled:opacity-60"
            >
              {loading ? "Menghapus..." : "Ya, hapus"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}