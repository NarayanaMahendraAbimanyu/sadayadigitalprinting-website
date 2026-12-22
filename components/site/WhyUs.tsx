"use client";

import type { MouseEvent, ReactNode } from "react";
import ArticleMotion from "@/components/site/ArticleMotion";

const CMYK = ["#00AEEF", "#EC008C", "#FFD400", "#EB8517"];

const CSS = `
@keyframes wu-spin{to{transform:rotate(360deg)}}
@keyframes wu-streak{0%{transform:translateX(10px);opacity:0}40%{opacity:.8}100%{transform:translateX(-14px);opacity:0}}
@keyframes wu-orb-a{0%,100%{transform:translate(0,0)}50%{transform:translate(12px,6px)}}
@keyframes wu-orb-b{0%,100%{transform:translate(0,0)}50%{transform:translate(-12px,6px)}}
@keyframes wu-orb-c{0%,100%{transform:translate(0,0)}50%{transform:translate(0,-14px)}}
@keyframes wu-bubble{0%,6%{opacity:0;transform:translateY(10px) scale(.92)}14%,86%{opacity:1;transform:none}94%,100%{opacity:0;transform:translateY(-4px)}}
@keyframes wu-dot{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-4px);opacity:1}}
.wu-hand{transform-origin:100px 56px;animation:wu-spin 4s linear infinite}
.wu-streak{animation:wu-streak 1.8s ease-out infinite}
.wu-orb-a{animation:wu-orb-a 6s ease-in-out infinite}
.wu-orb-b{animation:wu-orb-b 6s ease-in-out infinite}
.wu-orb-c{animation:wu-orb-c 6s ease-in-out infinite}
.wu-bubble{animation:wu-bubble 6s ease-in-out infinite both}
.wu-dot{animation:wu-dot 1.1s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.wu-hand,.wu-streak,.wu-orb-a,.wu-orb-b,.wu-orb-c,.wu-bubble,.wu-dot{animation:none}}
`;

function track(e: MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
}

function SpeedClock() {
  return (
    <svg viewBox="0 0 160 110" className="h-full w-full" fill="none" stroke="currentColor" aria-hidden="true">
      <path className="wu-streak" d="M6 40h28" strokeWidth="3" strokeLinecap="round" />
      <path className="wu-streak" d="M16 56h24" strokeWidth="3" strokeLinecap="round" style={{ animationDelay: "0.6s" }} />
      <path className="wu-streak" d="M6 72h20" strokeWidth="3" strokeLinecap="round" style={{ animationDelay: "1.2s" }} />
      <circle cx="100" cy="56" r="34" strokeWidth="4" />
      <path d="M92 14h16M100 14v8" strokeWidth="4" strokeLinecap="round" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="100" y1="26" x2="100" y2="30" strokeWidth="2.5" strokeLinecap="round" transform={`rotate(${i * 30} 100 56)`} />
      ))}
      <g className="wu-hand">
        <path d="M100 56V34" strokeWidth="4" strokeLinecap="round" />
      </g>
      <circle cx="100" cy="56" r="4" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ColorMix() {
  return (
    <div className="relative mx-auto h-full w-44">
      <span className="wu-orb-a absolute left-3 top-3 h-20 w-20 rounded-full bg-[#00AEEF] mix-blend-multiply" />
      <span className="wu-orb-b absolute left-[3.75rem] top-3 h-20 w-20 rounded-full bg-[#EC008C] mix-blend-multiply" />
      <span className="wu-orb-c absolute left-9 top-[3.25rem] h-20 w-20 rounded-full bg-[#FFD400] mix-blend-multiply" />
    </div>
  );
}

function ChatDemo() {
  return (
    <div className="mx-auto flex h-full w-full max-w-[13rem] flex-col justify-center gap-2.5">
      <div className="wu-bubble flex w-fit items-center gap-1 rounded-2xl rounded-bl-sm bg-white px-4 py-3 shadow-sm">
        {[0, 1, 2].map((i) => (
          <span key={i} className="wu-dot h-1.5 w-1.5 rounded-full bg-[#EB8517]" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
      <div className="wu-bubble ml-auto w-fit rounded-2xl rounded-br-sm bg-white/25 px-4 py-2.5" style={{ animationDelay: "1.2s" }}>
        <span className="block h-1.5 w-24 rounded-full bg-white/85" />
        <span className="mt-1.5 block h-1.5 w-14 rounded-full bg-white/60" />
      </div>
    </div>
  );
}

type Reason = {
  no: string;
  title: string;
  text: string;
  tone: "solid" | "soft";
  art: ReactNode;
  offset: string;
};

const REASONS: Reason[] = [
  {
    no: "01",
    title: "Pengerjaan Cepat",
    text: "Proses rapi dan satu-set, biar kebutuhanmu tidak ketunda.",
    tone: "solid",
    art: <SpeedClock />,
    offset: "",
  },
  {
    no: "02",
    title: "Bahan & Warna Presisi",
    text: "Pakai bahan oke dan warna yang pas sesuai ekspektasi.",
    tone: "soft",
    art: <ColorMix />,
    offset: "md:mt-10",
  },
  {
    no: "03",
    title: "Konsultasi Ramah & Gratis",
    text: "Masih bingung ukuran atau bahan? Tanya aja dulu, gratis kok.",
    tone: "solid",
    art: <ChatDemo />,
    offset: "",
  },
];

export default function WhyUs() {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-5 sm:pt-24">
      <style>{CSS}</style>
      <ArticleMotion>
        <div className="reveal-item text-center">
          <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B25E03]">
            <span className="flex items-center gap-1" aria-hidden="true">
              {CMYK.map((c) => (
                <span key={c} className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: c }} />
              ))}
            </span>
            Keunggulan
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#3B2A14] sm:text-4xl">
            Kenapa milih <span className="text-[#EB8517]">Sadaya?</span>
          </h2>
        </div>

        <div className="mt-10 grid items-start gap-4 md:grid-cols-3 md:gap-5">
          {REASONS.map((r) => {
            const solid = r.tone === "solid";
            return (
              <div key={r.no} className={`reveal-item ${r.offset}`}>
                <article
                  onMouseMove={track}
                  className={`group relative overflow-hidden rounded-3xl p-6 transition-transform duration-300 ease-out hover:-translate-y-1.5 sm:p-7 ${
                    solid
                      ? "bg-[#EB8517] text-white"
                      : "border border-[#F3DFC2] bg-[#FDF0DF] text-[#3B2A14]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background: `radial-gradient(280px circle at var(--mx,50%) var(--my,50%), ${
                        solid ? "rgba(255,255,255,.22)" : "rgba(235,133,23,.14)"
                      }, transparent 70%)`,
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-5 top-3 select-none text-6xl font-semibold leading-none"
                    style={{
                      color: "transparent",
                      WebkitTextStroke: solid ? "1.5px rgba(255,255,255,.45)" : "1.5px rgba(235,133,23,.4)",
                    }}
                  >
                    {r.no}
                  </span>

                  <div className="relative h-36">{r.art}</div>

                  <h3 className="relative mt-5 text-lg font-semibold leading-snug">{r.title}</h3>
                  <p
                    className={`relative mt-2 text-sm leading-relaxed ${
                      solid ? "text-white/90" : "text-[#6B6158]"
                    }`}
                  >
                    {r.text}
                  </p>
                </article>
              </div>
            );
          })}
        </div>
      </ArticleMotion>
    </section>
  );
}