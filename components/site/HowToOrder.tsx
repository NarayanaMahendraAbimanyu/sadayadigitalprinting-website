"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

const STEPS = [
  {
    title: "Ceritakan Kebutuhanmu",
    text: "Hubungi kami lewat WhatsApp atau isi formulir.",
    dot: "bg-[#00AEEF] text-[#3B2A14]",
    card: "bg-[#DDF4FD]",
    icon: "M4 5h16v11H9l-5 4V5zM8 9h8M8 12h5",
  },
  {
    title: "Kami Bantu Pilihkan",
    text: "Bahan dan ukuran yang pas, lengkap dengan penawaran.",
    dot: "bg-[#EC008C] text-white",
    card: "bg-[#FDE3F1]",
    icon: "M3 16 16 3l5 5L8 21l-5-5zM7 12l2 2M10 9l3 3M13 6l2 2",
  },
  {
    title: "Cetak dan Selesai",
    text: "Pesananmu dicetak rapi dan siap diambil.",
    dot: "bg-[#FFD400] text-[#3B2A14]",
    card: "bg-[#FFF3B0]",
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

      tl.to(
        ".ho-line",
        { clipPath: "inset(0 0% 0 0)", duration: 1.3, ease: "power2.inOut" },
        0
      )
        .from(
          ".ho-dot",
          { scale: 0, duration: 0.55, stagger: 0.5, ease: "back.out(2)" },
          0
        )
        .from(
          ".ho-text",
          { y: 14, opacity: 0, duration: 0.6, stagger: 0.4, ease: "power3.out" },
          0.25
        );

      ScrollTrigger.refresh();
    },
    { scope: root }
  );

  return (
    <section ref={root} className="mx-auto max-w-5xl px-5 py-16 sm:py-20">
      <h2 className="text-center text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
        Cara Pesannya
        <br />
        <span className="text-[#EB8517]">Gampang!</span>
      </h2>

      <div className="relative mt-12">
        <svg
          className="ho-line pointer-events-none absolute left-0 top-0 hidden h-[144px] w-full md:block"
          viewBox="0 0 600 144"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="ho-ink" gradientUnits="userSpaceOnUse" x1="100" y1="0" x2="500" y2="0">
              <stop offset="0" stopColor="#00AEEF" />
              <stop offset="0.5" stopColor="#EC008C" />
              <stop offset="1" stopColor="#FFD400" />
            </linearGradient>
          </defs>
          <path
            d="M100 36 C 190 36, 210 112, 300 112 S 410 36, 500 36"
            stroke="url(#ho-ink)"
            strokeWidth="10"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <ol className="relative grid gap-6 md:grid-cols-3 md:gap-5">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className={`flex items-start gap-4 md:flex-col md:items-center md:text-center ${
                i === 1 ? "md:pt-[76px]" : ""
              }`}
            >
              <span className={`ho-dot relative flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full ring-[6px] ring-[#FFFCF7] ${step.dot}`}>
                <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={step.icon} />
                </svg>
                <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#3B2A14] text-sm font-semibold text-white">
                  {i + 1}
                </span>
              </span>
              <div className={`ho-text flex-1 rounded-2xl p-5 md:mt-5 md:w-full md:flex-none ${step.card}`}>
                <p className="text-lg font-semibold leading-snug text-[#3B2A14]">{step.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#4F4338]">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}