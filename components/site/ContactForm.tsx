"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { SERVICE_CATEGORIES } from "@/lib/services";

const NUMBER = process.env.NEXT_PUBLIC_WA_NUMBER;

type Errors = { name?: string; service?: string; message?: string };

export default function ContactForm() {
  const [name, setName] = useState("");
  const [service, setService] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const next: Errors = {};
    if (!name.trim()) next.name = "Nama wajib diisi";
    if (!service) next.service = "Pilih salah satu layanan";
    if (!message.trim()) next.message = "Ceritakan kebutuhan cetakmu";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const text = [
      "Halo Sadaya, saya ingin konsultasi kebutuhan cetak.",
      "",
      `Nama: ${name.trim()}`,
      `Layanan: ${service}`,
      "",
      "Kebutuhan:",
      message.trim(),
    ].join("\n");

    if (!NUMBER) {
      setErrors({ message: "Nomor WhatsApp belum diatur. Hubungi kami lewat telepon." });
      return;
    }

    window.open(
      `https://wa.me/${NUMBER}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  const field =
    "w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[#A89B8D] focus:border-[#EB8517] focus:ring-2 focus:ring-[#EB8517]/20";

  return (
    <form onSubmit={handleSubmit} noValidate className="flex h-full flex-col">
      <h2 className="text-xl font-semibold tracking-tight text-[#3B2A14] sm:text-2xl">
        Ceritakan <span className="text-[#EB8517]">Kebutuhan Cetakmu</span>
      </h2>
      <p className="mt-1.5 text-sm text-[#6B6158]">
        Isi singkat, pesan akan tersusun otomatis di WhatsApp.
      </p>

      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="c-name" className="text-xs font-medium text-[#5C5148]">
            Nama Anda <span className="text-[#EB8517]">*</span>
          </label>
          <input
            id="c-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            autoComplete="name"
            placeholder="Nama Anda"
            aria-invalid={Boolean(errors.name)}
            className={`${field} mt-1.5 ${errors.name ? "border-[#E26A5C]" : "border-[#E5D8C4]"}`}
          />
          {errors.name && <p className="mt-1 text-xs text-[#C73A2E]">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="c-service" className="text-xs font-medium text-[#5C5148]">
            Layanan <span className="text-[#EB8517]">*</span>
          </label>
          <div className="relative mt-1.5">
            <select
              id="c-service"
              value={service}
              onChange={(e) => setService(e.target.value)}
              aria-invalid={Boolean(errors.service)}
              className={`${field} appearance-none pr-10 ${service ? "text-[#1F1A17]" : "text-[#A89B8D]"} ${
                errors.service ? "border-[#E26A5C]" : "border-[#E5D8C4]"
              }`}
            >
              <option value="">Pilih layanan</option>
              {SERVICE_CATEGORIES.map((c) => (
                <optgroup key={c.value} label={c.label}>
                  {c.items.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </optgroup>
              ))}
              <option value="Lainnya / belum tahu">Lainnya / belum tahu</option>
            </select>
            <svg
              className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A89B8D]"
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
          </div>
          {errors.service && <p className="mt-1 text-xs text-[#C73A2E]">{errors.service}</p>}
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="c-message" className="text-xs font-medium text-[#5C5148]">
              Pesan <span className="text-[#EB8517]">*</span>
            </label>
            <span className="text-[11px] tabular-nums text-[#A89B8D]">{message.length}/500</span>
          </div>
          <textarea
            id="c-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={500}
            rows={5}
            placeholder="Contoh: Butuh spanduk 3x1 meter untuk acara akhir pekan."
            aria-invalid={Boolean(errors.message)}
            className={`${field} mt-1.5 resize-none ${errors.message ? "border-[#E26A5C]" : "border-[#E5D8C4]"}`}
          />
          {errors.message && <p className="mt-1 text-xs text-[#C73A2E]">{errors.message}</p>}
        </div>
      </div>

            <button
        type="submit"
        className="group relative mt-6 inline-flex items-center gap-4 self-start overflow-hidden rounded-full bg-[#EB8517] py-1.5 pl-6 pr-1.5 text-sm font-semibold text-white outline-none transition-transform duration-200 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-[#EB8517] focus-visible:ring-offset-2 max-sm:w-full max-sm:justify-between motion-reduce:transition-none"
      >
        <span
          aria-hidden="true"
          className="absolute right-4 top-1/2 -mt-2 h-4 w-4 scale-0 rounded-full bg-[#ff8800] transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[48] group-focus-visible:scale-[48] motion-reduce:transition-none"
        />
        <span className="relative z-10 block h-5 overflow-hidden">
          <span className="block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1/2 group-focus-visible:-translate-y-1/2 motion-reduce:transition-none">
            <span className="block h-5 whitespace-nowrap leading-5">Kirim melalui WhatsApp</span>
            <span className="block h-5 whitespace-nowrap leading-5" aria-hidden="true">
              Kirim melalui WhatsApp
            </span>
          </span>
        </span>
        <span className="relative z-10 block h-9 w-9 shrink-0">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-white/70 motion-safe:animate-ping group-hover:hidden group-focus-visible:hidden"
            style={{ animationDuration: "2.4s" }}
          />
          <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-white text-[#EB8517]">
            <svg
              className="absolute h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-8 group-focus-visible:translate-x-8 motion-reduce:transition-none"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" />
            </svg>
            <svg
              className="absolute h-4 w-4 -translate-x-8 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-focus-visible:translate-x-0 motion-reduce:transition-none"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" />
            </svg>
          </span>
        </span>
      </button>
    </form>
  );
}