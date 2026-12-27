"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

const STEPS = [
  {
    title: "Ceritakan Kebutuhanmu",
    text: "Chat WhatsApp atau isi formulir. Sebutkan jenis cetak, ukuran, dan jumlahnya.",
    dot: "bg-[#EB8717] text-white",
    icon: "M4 5h16v11H9l-5 4V5zM8 9h8M8 12h5",
  },
  {
    title: "Kami Bantu Pilihkan",
    text: "Kami rekomendasikan bahan yang pas, kasih penawaran jelas, dan konfirmasi sebelum cetak.",
    dot: "bg-[#EB8717] text-white",
    icon: "M3 16 16 3l5 5L8 21l-5-5zM7 12l2 2M10 9l3 3M13 6l2 2",
  },
  {
    title: "Cetak, Rapi, Siap Diambil",
    text: "Pesanan diproduksi dengan rapi. Kamu tinggal ambil atau atur pengiriman.",
    dot: "bg-[#EB8717] text-white",
    icon: "M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7v-7z",
  },
];

export default function HowToOrder() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!root.current || prefersReducedMotion()) return;

      gsap.set(".ho-line", { clipPath: "inset(0 100% 0 0)" });

      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top 75%", once: true },
      });

      tl.to(".ho-line", { clipPath: "inset(0 0% 0 0)", duration: 1.4, ease: "power2.inOut" }, 0)
        .from(".ho-dot", { scale: 0, y: 10, duration: 0.7, stagger: 0.35, ease: "back.out(2)" }, 0.1)
        .from(".ho-text", { y: 22, opacity: 0, duration: 0.8, stagger: 0.25, ease: "power3.out" }, 0.35);

      ScrollTrigger.refresh();
    },
    { scope: root }
  );

  return (
    <section ref={root} className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="mt-4 text-3xl font-semibold leading-[1.08] tracking-tight text-[#2B2B2B] sm:text-5xl">
          <span className="mask-line"><span className="mask-line-inner">Pesan dan Cetak</span></span>
          <span className="mask-line"><span className="mask-line-inner text-[#EB8717]">Tanpa Ribet.</span></span>
        </h2>
        <p className="reveal-item mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#3c3c3c]/72 sm:text-base">
          Tiga langkah sederhana. Kamu fokus pada kebutuhanmu, kami urus detail cetaknya.
        </p>
      </div>

      <div className="relative mt-14">
        <svg
          className="ho-line pointer-events-none absolute left-0 top-0 hidden h-[144px] w-full md:block"
          viewBox="0 0 600 144"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M100 36 C 190 36, 210 112, 300 112 S 410 36, 500 36"
            stroke="#EB8717"
            strokeWidth="8"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <ol className="relative grid gap-8 md:grid-cols-3 md:gap-6">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className={`flex items-start gap-4 md:flex-col md:items-center md:text-center ${
                i === 1 ? "md:pt-[76px]" : ""
              }`}
            >
              <span className={`ho-dot relative flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full shadow-[0_14px_30px_-16px_rgba(235,135,23,0.85)] ring-[6px] ring-[#FFF8F1] ${step.dot}`}>
                <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={step.icon} />
                </svg>
                <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white text-sm font-semibold text-[#3c3c3c] shadow-md ring-1 ring-[#EB8717]/10">
                  {i + 1}
                </span>
              </span>
              <div className="ho-text flex-1 pt-1 md:mt-5 md:max-w-[280px] md:flex-none md:pt-0">
                <p className="text-lg font-semibold leading-snug text-[#2B2B2B]">{step.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#3c3c3c]/72">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}