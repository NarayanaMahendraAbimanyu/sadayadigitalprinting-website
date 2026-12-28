"use client";

import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { SERVICE_CATEGORIES } from "@/lib/services";

const NUMBER = process.env.NEXT_PUBLIC_WA_NUMBER;
const OTHER = "Lainnya / belum tahu";

type Errors = { name?: string; service?: string; message?: string };

function Step({ number, done, title, htmlFor, children }: { number: number; done: boolean; title: string; htmlFor?: string; children: ReactNode }) {
  const Title = htmlFor ? "label" : "p";
  return (
    <div className="relative pl-11">
      <span
        aria-hidden="true"
        className={`absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors duration-300 ${done ? "bg-[#EB8717] text-white" : "bg-[#eb8717]/10 text-[#2b2b2b]/90"}`}
      >
        {done ? "✓" : number}
      </span>
      <Title htmlFor={htmlFor} className="mb-2.5 block pt-1 text-sm font-semibold text-[#2b2b2b]/90">
        {title}
      </Title>
      {children}
    </div>
  );
}

export default function ContactForm() {
  const [name, setName] = useState("");
  const [service, setService] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [category, setCategory] = useState(0);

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
    "w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#2b2b2b] outline-none transition placeholder:text-black/35 focus:border-[#EB8717] focus:ring-4 focus:ring-[#EB8717]/10";

  const chip = (item: string) => (
    <label key={item} className="cursor-pointer">
      <input
        type="radio"
        name="c-service"
        value={item}
        checked={service === item}
        onChange={() => setService(item)}
        className="peer sr-only"
      />
      <span className="block rounded-lg border border-black/15 bg-white px-3 py-2 text-xs font-medium text-[#2b2b2b] transition hover:-translate-y-0.5 hover:border-[#EB8717]/60 hover:bg-[#FFF8F1] peer-checked:border-[#EB8717] peer-checked:bg-[#EB8717] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#EB8717] motion-reduce:transition-none">
        {item}
      </span>
    </label>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="flex h-full min-w-0 flex-col">
      <div>
        <h3 className="mt-1 text-xl font-semibold tracking-tight text-[#2b2b2b] sm:text-2xl">
          Ceritakan Kebutuhan Cetakmu
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#2b2b2b]/68">
          Cukup 3 langkah, pesan akan tersusun otomatis ke WhatsApp Sadaya.
        </p>
      </div>

      <div className="mt-6 space-y-6">
        <Step number={1} done={Boolean(name.trim())} title="Siapa namamu?" htmlFor="c-name">
          <input
            id="c-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            autoComplete="name"
            placeholder="Nama Anda"
            aria-invalid={Boolean(errors.name)}
            className={`${field} ${errors.name ? "border-[#E26A5C]" : "border-black/20"}`}
          />
          {errors.name && <p className="mt-1 text-xs text-[#C73A2E]">{errors.name}</p>}
        </Step>

        <Step number={2} done={Boolean(service)} title="Mau cetak apa? Pilih satu">
          <div className={`rounded-xl border bg-white p-3 ${errors.service ? "border-[#E26A5C]" : "border-black/20"}`}>
            <div className="flex flex-wrap gap-x-4 gap-y-1 border-b border-[#E3E8E7]">
              {SERVICE_CATEGORIES.map((c, i) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setCategory(i)}
                  aria-pressed={category === i}
                  className={`-mb-px border-b-[3px] pb-2 pt-1 text-xs font-normal outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#EB8717] ${
                    category === i ? "border-[#EB8717] text-[#2b2b2b] font-semibold" : "border-transparent text-[#2b2b2b]/60 hover:text-[#2b2b2b]"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <div role="radiogroup" aria-label="Layanan" className="mt-3 flex flex-wrap gap-2">
              {SERVICE_CATEGORIES[category]?.items.map((item) => chip(item))}
              {chip(OTHER)}
            </div>
          </div>
          {service && (
            <p className="mt-1.5 text-xs text-[#2b2b2b]">
              Dipilih: <strong className="text-[#2b2b2b]">{service}</strong>
            </p>
          )}
          {errors.service && <p className="mt-1 text-xs text-[#C73A2E]">{errors.service}</p>}
        </Step>

        <Step number={3} done={Boolean(message.trim())} title="Ceritakan ukuran, jumlah, dan kapan dipakai" htmlFor="c-message">
          <textarea
            id="c-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={500}
            rows={4}
            placeholder="Contoh: Butuh spanduk 3x1 meter untuk acara akhir pekan."
            aria-invalid={Boolean(errors.message)}
            className={`${field} resize-none ${errors.message ? "border-[#E26A5C]" : "border-black/20"}`}
          />
          <div className="flex justify-between gap-3">
            <p className="mt-1 text-xs text-[#C73A2E]">{errors.message}</p>
            <span className="text-[11px] tabular-nums text-[#8C9594]">{message.length}/500</span>
          </div>
        </Step>
      </div>

      <div className="mt-5 rounded-3xl bg-[#EB8717]/10 p-3">
        <p className="mb-2 mt-1  text-xs font-semibold text-[#2b2b2b]">Pesan yang akan terkirim :</p>
        <div className="ml-auto w-fit max-w-[90%] [overflow-wrap:anywhere] rounded-2xl rounded-tr-sm bg-[#EB8717] px-4 py-3 text-sm leading-relaxed text-white">
          <p>Halo Sadaya, saya ingin konsultasi kebutuhan cetak.</p>
          <p className="mt-2">Nama: {name.trim() || "…"}</p>
          <p>Layanan: {service || "…"}</p>
          <p className="mt-2">Kebutuhan:</p>
          <p className="whitespace-pre-wrap">{message.trim() || "…"}</p>
        </div>
      </div>

      <button
        type="submit"
        className="group relative mt-6 inline-flex items-center gap-4 self-start overflow-hidden rounded-full bg-[#EB8717] py-1.5 pl-6 pr-1.5 text-sm font-semibold text-white outline-none transition-transform duration-200 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-[#EB8717] focus-visible:ring-offset-2 max-sm:w-full max-sm:justify-between motion-reduce:transition-none"
      >
        <span
          aria-hidden="true"
          className="absolute right-4 top-1/2 -mt-2 h-4 w-4 scale-0 rounded-full bg-[#f78b0f] transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[48] group-focus-visible:scale-[48] motion-reduce:transition-none"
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
          <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-white text-[#EB8717]">
            {["group-hover:translate-x-8 group-focus-visible:translate-x-8", "-translate-x-8 group-hover:translate-x-0 group-focus-visible:translate-x-0"].map((move) => (
              <svg
                key={move}
                className={`absolute h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${move}`}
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
            ))}
          </span>
        </span>
      </button>
    </form>
  );
}