"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

function ChatVisual() {
  return (
    <div className="relative flex w-full max-w-[250px] flex-col gap-2.5 text-[13px] leading-snug transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none group-hover:-translate-y-4">
      <div className="self-end transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none delay-0 group-hover:-translate-x-2 group-hover:-rotate-2">
        <p className="ho-pop rounded-2xl rounded-br-md px-4 py-2.5 transition-colors duration-500 bg-[#EB8717] text-white group-hover:bg-[#2B2B2B]">
          Halo, mau cetak brosur A5, 500 lembar.
        </p>
      </div>
      <div className="self-start transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none delay-75 group-hover:translate-x-2 group-hover:rotate-2">
        <p className="ho-pop rounded-2xl rounded-bl-md px-4 py-2.5 transition-colors duration-500 bg-white text-[#2B2B2B] ring-1 ring-[#2B2B2B]/10">
          Siap. Satu sisi atau bolak-balik?
        </p>
      </div>
      <div className="self-end transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none delay-150 group-hover:-translate-x-2 group-hover:-rotate-2">
        <p className="ho-pop rounded-2xl rounded-br-md px-4 py-2.5 transition-colors duration-500 bg-[#EB8717] text-white group-hover:bg-[#2B2B2B]">
          Bolak-balik ya.
        </p>
      </div>
      <div className="absolute left-0 top-full mt-2.5 flex origin-top-left scale-50 gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3 opacity-0 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none delay-200 group-hover:scale-100 group-hover:opacity-100">
        {["[animation-delay:0ms]", "[animation-delay:150ms]", "[animation-delay:300ms]"].map((delay) => (
          <span key={delay} className={`h-1.5 w-1.5 animate-bounce rounded-full bg-[#2B2B2B]/50 motion-reduce:animate-none ${delay}`} />
        ))}
      </div>
    </div>
  );
}

function PaperVisual() {
  const papers = [
    { name: "HVS", tone: "bg-[#FDFCF9]", pose: "-translate-x-[58px] -rotate-[14deg] group-hover:-translate-x-[80px] group-hover:-rotate-[22deg]" },
    { name: "Art Carton", tone: "bg-[#F6E4CC]", pose: "translate-x-[58px] rotate-[14deg] group-hover:translate-x-[80px] group-hover:rotate-[22deg]" },
    { name: "Art Paper", tone: "bg-white", pose: "-translate-y-2 group-hover:-translate-y-5 group-hover:scale-110" },
  ];

  return (
    <div className="relative h-[156px] w-[240px]">
      {papers.map((paper, i) => (
        <div key={paper.name} className={`absolute left-1/2 top-3 -ml-[52px] transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${paper.pose}`}>
          <div
            className={`ho-pop flex h-[136px] w-[104px] flex-col justify-end rounded-md p-3 shadow-[0_10px_24px_-14px_rgba(43,43,43,0.55)] ring-1 ${paper.tone} ${
              i === 2 ? "ring-2 ring-[#EB8717] group-hover:ring-[#2B2B2B]" : "ring-[#2B2B2B]/10"
            }`}
          >
            <span className="text-xs font-semibold text-[#2B2B2B]">{paper.name}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function PrintVisual() {
  return (
    <div className="relative h-[156px] w-[210px]">
      <div className="absolute left-8 top-4 h-[132px] w-[104px] rotate-[9deg] rounded-md bg-white ring-1 ring-[#2B2B2B]/10 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none group-hover:translate-x-9 group-hover:rotate-[20deg]" />
      <div className="absolute left-8 top-4 h-[132px] w-[104px] rotate-[4deg] rounded-md bg-white ring-1 ring-[#2B2B2B]/10 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none delay-75 group-hover:translate-x-4 group-hover:rotate-[10deg]" />
      <div className="absolute left-8 top-4 flex h-[132px] w-[104px] flex-col overflow-hidden rounded-md bg-white shadow-[0_14px_28px_-16px_rgba(43,43,43,0.6)] ring-1 ring-[#2B2B2B]/10 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none group-hover:-translate-x-3 group-hover:-translate-y-2 group-hover:-rotate-6">
        <div className="h-16 bg-[#EB8717]" />
        <div className="space-y-2 p-3">
          <div className="h-2 w-4/5 rounded-full bg-[#2B2B2B]" />
          <div className="h-1.5 w-full rounded-full bg-[#2B2B2B]/15" />
          <div className="h-1.5 w-2/3 rounded-full bg-[#2B2B2B]/15" />
        </div>
      </div>
      <div className="absolute bottom-0 right-1 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none delay-100 group-hover:-translate-y-2 group-hover:rotate-[24deg] group-hover:scale-110">
        <div className="ho-stamp flex h-[86px] w-[86px] -rotate-12 items-center justify-center rounded-full border-[3px] border-[#2B2B2B] bg-[#FFF8F1] p-1">
          <span className="flex h-full w-full items-center justify-center rounded-full border border-dashed border-[#2B2B2B] text-center text-[13px] font-bold leading-tight text-[#2B2B2B]">
            Siap
            <br />
            diambil
          </span>
        </div>
      </div>
    </div>
  );
}

const STEPS = [
  {
    title: "Ceritakan kebutuhanmu",
    text: "Chat WhatsApp atau isi formulir. Sebutkan jenis cetak, ukuran, dan jumlahnya.",
    Visual: ChatVisual,
  },
  {
    title: "Kami bantu pilihkan",
    text: "Kami rekomendasikan bahan yang pas, kasih penawaran jelas, dan konfirmasi sebelum cetak.",
    Visual: PaperVisual,
  },
  {
    title: "Cetak rapi, dan siap diambil",
    text: "Pesanan diproduksi dengan rapi. Kamu tinggal ambil atau atur pengiriman.",
    Visual: PrintVisual,
  },
];

const CROP_MARKS = [
  "-top-5 left-0 h-3.5 border-l",
  "top-0 -left-5 w-3.5 border-t",
  "-top-5 right-0 h-3.5 border-r",
  "top-0 -right-5 w-3.5 border-t",
  "-bottom-5 left-0 h-3.5 border-l",
  "bottom-0 -left-5 w-3.5 border-b",
  "-bottom-5 right-0 h-3.5 border-r",
  "bottom-0 -right-5 w-3.5 border-b",
];

export default function HowToOrder() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!root.current || prefersReducedMotion()) return;

      gsap
        .timeline({
          scrollTrigger: { trigger: ".ho-sheet", start: "top 75%", once: true },
        })
        .from(".ho-pop", { y: 14, opacity: 0, duration: 0.5, stagger: 0.14, ease: "power3.out" })
        .from(".ho-stamp", { scale: 1.8, opacity: 0, duration: 0.35, ease: "power4.in" }, "+=0.1");
    },
    { scope: root }
  );

  return (
    <section ref={root} className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold leading-[1.08] tracking-tight text-[#2B2B2B] sm:text-5xl">
          <span className="mask-line"><span className="mask-line-inner">Pesan dan Cetak</span></span>
          <span className="mask-line"><span className="mask-line-inner text-[#EB8717]">Tanpa Ribet.</span></span>
        </h2>
        <p className="reveal-item mx-auto mt-5 max-w-md text-sm leading-relaxed text-[#5C5751] sm:text-base">
          Tiga langkah sederhana. Kamu fokus pada kebutuhanmu, kami urus detail cetaknya.
        </p>
      </div>

      <div className="ho-sheet relative mx-auto mt-16 max-w-md md:max-w-none">
        {CROP_MARKS.map((mark) => (
          <span key={mark} aria-hidden="true" className={`absolute border-[#2B2B2B]/35 ${mark}`} />
        ))}

        <ol className="grid divide-y divide-dashed divide-[#2B2B2B]/15 bg-white shadow-[0_30px_60px_-45px_rgba(43,43,43,0.45)] md:grid-cols-3 md:divide-x md:divide-y-0">
          {STEPS.map(({ title, text, Visual }, i) => (
            <li key={title} className="group relative flex flex-col rounded-2xl bg-white p-3 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none hover:z-10 hover:-translate-y-3 hover:shadow-[0_30px_50px_-24px_rgba(235,135,23,0.55)]">
              <div aria-hidden="true" className="relative isolate flex h-[220px] items-center justify-center overflow-hidden rounded-xl bg-[#FFF3E4] px-4">
                <span className="absolute inset-0 -z-10 bg-[#EB8717] transition-[clip-path] duration-700 ease-out [clip-path:circle(0%_at_50%_100%)] group-hover:[clip-path:circle(150%_at_50%_100%)] motion-reduce:transition-none" />
                <Visual />
              </div>
              <div className="flex gap-4 px-3 pb-5 pt-6">
                <span className="inline-block self-start text-5xl font-semibold leading-[0.9] text-[#EB8717] transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none group-hover:-rotate-12 group-hover:scale-125">{i + 1}</span>
                <div>
                  <h3 className="text-lg font-semibold leading-snug text-[#2B2B2B]">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5C5751]">{text}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}