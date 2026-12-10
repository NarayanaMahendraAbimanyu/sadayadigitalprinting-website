"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function LogoutDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancelRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onClose();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, loading, onClose]);

  async function handleLogout() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/logout", { method: "POST" });
      if (!res.ok) {
        setError("Gagal keluar. Coba lagi.");
        setLoading(false);
        return;
      }
      router.push("/admin/login");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setLoading(false);
    }
  }

  function close() {
    if (loading) return;
    setError("");
    onClose();
  }

  return (
    <div
      className={`fixed inset-0 z-[60] flex items-center justify-center p-5 transition-opacity duration-200 ${
        open ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      aria-hidden={!open}
    >
      <div
        onClick={close}
        className="absolute inset-0 bg-[#3B2A14]/50 backdrop-blur-[2px]"
      />

      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="logout-title"
        aria-describedby="logout-desc"
        className={`relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-[0_28px_60px_-20px_rgba(201,111,6,0.45)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "translate-y-0 scale-100" : "translate-y-3 scale-95"
        }`}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FDF0DF] text-[#EB8517]">
          <svg
            className="h-6 w-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          </svg>
        </span>

        <h2 id="logout-title" className="mt-4 text-lg font-semibold text-[#1F1A17]">
          Keluar dari panel admin?
        </h2>
        <p id="logout-desc" className="mt-1.5 text-sm leading-relaxed text-[#7A6F65]">
          Kamu perlu memasukkan password lagi untuk masuk. Foto dan artikel yang sudah
          disimpan tidak akan hilang.
        </p>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-md bg-[#FCEBE9] px-3 py-2 text-xs font-medium text-[#A32B20]"
          >
            {error}
          </p>
        )}

        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <button
            ref={cancelRef}
            type="button"
            onClick={close}
            disabled={loading}
            className="h-11 rounded-xl border border-[#E2D4C1] bg-white text-sm font-semibold text-[#5C5148] transition-colors hover:border-[#EB8517]/60 hover:text-[#B25E03] disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loading}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#EB8517] text-sm font-semibold text-white transition-colors hover:bg-[#C96F06] disabled:opacity-70"
          >
            {loading && (
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
                <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
            )}
            {loading ? "Keluar..." : "Ya, keluar"}
          </button>
        </div>
      </div>
    </div>
  );
}