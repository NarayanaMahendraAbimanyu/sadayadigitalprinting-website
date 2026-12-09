"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

const STEPS = [
  {
    title: "Ceritakan Kebutuhanmu",
    text: "Hubungi kami lewat WhatsApp atau isi formulir.",
  },
  {
    title: "Kami Bantu Pilihkan",
    text: "Bahan dan ukuran yang pas, lengkap dengan penawaran.",
  },
  {
    title: "Cetak dan Selesai",
    text: "Pesananmu dicetak rapi dan siap diambil.",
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
      <h2 className="text-center text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
        Cara Pesannya
        <br />
        <span className="text-[#EB8517]">Gampang!</span>
      </h2>

      <div className="relative mt-12">
        <svg
          className="ho-line pointer-events-none absolute left-0 top-0 hidden h-[132px] w-full md:block"
          viewBox="0 0 600 132"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M100 28 C 190 28, 210 104, 300 104 S 410 28, 500 28"
            stroke="#EB8517"
            strokeWidth="4"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <ol className="relative grid gap-8 md:grid-cols-3 md:gap-4">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className={`flex items-start gap-4 md:flex-col md:items-center md:text-center ${
                i === 1 ? "md:pt-[76px]" : ""
              }`}
            >
              <span className="ho-dot flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EB8517] text-2xl font-semibold text-white ring-[6px] ring-white">
                {i + 1}
              </span>
              <div className="ho-text md:mt-5">
                <p className="text-base font-semibold">{step.title}</p>
                <p className="mt-1 max-w-[240px] text-[13px] leading-relaxed text-[#7A6F65] md:mx-auto">
                  {step.text}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}