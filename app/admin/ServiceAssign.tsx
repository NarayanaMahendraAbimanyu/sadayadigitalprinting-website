"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SERVICE_CATEGORIES, serviceSlug } from "@/lib/services";

export default function ServiceAssign({
  id,
  category,
  service,
}: {
  id: number;
  category: string;
  service: string | null;
}) {
  const router = useRouter();
  const [value, setValue] = useState(service ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const items = SERVICE_CATEGORIES.find((c) => c.value === category)?.items ?? [];

  async function change(next: string) {
    const previous = value;
    setValue(next);
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/gallery/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service: next || null }),
      });
      if (!res.ok) throw new Error();
      router.refresh();
    } catch {
      setValue(previous);
      setError("Gagal menyimpan");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="border-t border-[#F1E6D6] p-2.5 sm:p-3">
      <label className="block text-[10px] font-medium uppercase tracking-wide text-[#A89B8D]">
        Tampil di layanan
      </label>
      <select
        value={value}
        disabled={busy}
        onChange={(e) => change(e.target.value)}
        className="mt-1 w-full rounded-md border border-[#E2D4C1] bg-white px-2 py-1.5 text-xs text-[#3B2A14] outline-none focus:border-[#EB8517] disabled:opacity-60"
      >
        <option value="">Umum (tanpa layanan)</option>
        {items.map((name) => (
          <option key={name} value={serviceSlug(name)}>
            {name}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-[11px] text-[#A32B20]">{error}</p>}
    </div>
  );
}