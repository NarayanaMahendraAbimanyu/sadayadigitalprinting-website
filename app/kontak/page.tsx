import Link from "next/link";
import type { ReactNode } from "react";
import ArticleMotion from "@/components/site/ArticleMotion";
import SectionMotion from "@/components/site/SectionMotion";
import ContactForm from "@/components/site/ContactForm";
import Faq from "@/components/site/Faq";
import PillButton from "@/components/site/PillButton";
import { InstagramIcon, TikTokIcon, WhatsAppIcon } from "@/components/site/Icons";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";
import { Fragment } from "react";

export const metadata = {
  title: "Hubungi Kami | Sadaya Digital Printing",
  description:
    "Ceritakan kebutuhan cetakmu, kami bantu pilihkan bahan dan ukuran yang pas, lengkap dengan penawaran yang cepat dan jelas.",
};

const ADDRESS = "Jl. Kutisari No.24, Kutisari, Kec. Tenggilis Mejoyo, Surabaya, Jawa Timur 60291";
const MAPS_QUERY = encodeURIComponent(`Sadaya Digital Printing, ${ADDRESS}`);
const MAPS_EMBED = `https://www.google.com/maps?q=${MAPS_QUERY}&output=embed`;
const MAPS_OPEN = `https://www.google.com/maps/search/?api=1&query=${MAPS_QUERY}`;
const MAPS_ROUTE = `https://www.google.com/maps/dir/?api=1&destination=${MAPS_QUERY}`;
const PHONE_LABEL = "+62 821-3132-2286";
const INSTAGRAM = "https://www.instagram.com/sadayaprinting";
const TIKTOK = "https://www.tiktok.com/@sadayaprinting";

const MASK_CSS = `
.mt-mask { display: inline-block; overflow: hidden; vertical-align: top; padding: 0 0.04em 0.18em; margin: 0 -0.04em -0.18em; }
.mt-word { display: inline-block; animation: mt-naik 1s cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes mt-naik { from { transform: translateY(125%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .mt-word { animation: none; } }
`;

function MaskText({ text, start, step, className = "" }: { text: string; start: number; step: number; className?: string }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      <span className="mt-mask">
        <span className={`mt-word ${className}`} style={{ animationDelay: `${(start + i * step).toFixed(3)}s` }}>
          {word}
        </span>
      </span>{" "}
    </Fragment>
  ));
}

function CropMark({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute hidden h-5 w-5 border-[#E8C79A] sm:block ${className}`}
    />
  );
}

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg
      className="h-[18px] w-[18px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function InfoCard({
  title,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="reveal-item rounded-2xl p-5">
      <div className="flex items-center gap-3">
        <h3 className="text-xl font-semibold text-[#222222]">{title}</h3>
      </div>
      <div className="mt-2 text-sm leading-relaxed text-[#454545]">{children}</div>
    </div>
  );
}

function MapButton({
  href,
  children,
  primary = false,
}: {
  href: string;
  children: ReactNode;
  primary?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors max-sm:flex-1 ${
        primary
          ? "bg-[#EB8517] text-white hover:bg-[#D9780F]"
          : "border border-[#EBDCC6] bg-white text-[#B25E03] hover:border-[#EB8517]"
      }`}
    >
      {children}
    </a>
  );
}

export default function KontakPage() {
  const chatHref = waHref("Halo Sadaya, saya ingin bertanya.");

  return (
    <main>
      <section data-motion-skip className="bg-[#EB8717]/10 text-[#2b2b2b]">
        <style>{MASK_CSS}</style>
        <div className="mx-auto grid max-w-6xl items-end gap-6 px-5 py-14 sm:py-20 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <h1 className="text-5xl font-semibold leading-[1.02] tracking-[-0.03em] sm:text-7xl">
            <MaskText text="Hubungi" start={0.1} step={0.12} />
            <MaskText text="Kami" start={0.22} step={0.12} className="text-[#EB8717]" />
          </h1>
          <p className="max-w-md text-base leading-relaxed sm:text-lg">
            <MaskText
              text="Ceritakan kebutuhan cetakmu, kami bantu pilihkan bahan dan ukuran yang pas, lengkap dengan penawaran yang cepat dan jelas."
              start={0.45}
              step={0.025}
            />
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-5 sm:pt-16">
        <ArticleMotion>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] lg:gap-12">
            <div className="reveal-item">
              <h2 className="text-2xl font-semibold leading-snug tracking-tight text-[#3B2A14] sm:text-[32px]">
                <span className="text-[#EB8517]">Kami</span> selalu siap bantu kamu dan menjawab
                pertanyaanmu seputar kebutuhan cetakmu.
              </h2>
              <div className="mt-6">
                <PillButton href={chatHref} external={hasWhatsApp} size="sm">
                  Chat WhatsApp
                </PillButton>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <InfoCard
                title="Waktu"
                icon={
                  <Svg>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </Svg>
                }
              >
                <p>Buka Senin - Sabtu</p>
                <p className="font-medium text-[#3B2A14]">Jam 09.00 - 02.00 WIB</p>
              </InfoCard>

              <InfoCard
                title="Lokasi Kami"
                icon={
                  <Svg>
                    <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </Svg>
                }
              >
                <p>{ADDRESS}</p>
              </InfoCard>

              <InfoCard title="Penghubung" icon={<WhatsAppIcon />}>
                <a
                  href={chatHref}
                  target={hasWhatsApp ? "_blank" : undefined}
                  rel={hasWhatsApp ? "noopener noreferrer" : undefined}
                  className="inline-flex items-center gap-2 font-medium text-[#3B2A14] transition-colors hover:text-[#EB8517]"
                >
                  {PHONE_LABEL}
                </a>
                <p className="mt-1 text-xs text-[#8C7B66]">Klik untuk chat via WhatsApp</p>
              </InfoCard>

              <InfoCard
                title="Media Sosial Kami"
                icon={
                  <Svg>
                    <circle cx="12" cy="12" r="3.5" />
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                  </Svg>
                }
              >
                <div className="flex flex-col gap-2">
                  <a
                    href={INSTAGRAM}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-medium text-[#3B2A14] transition-colors hover:text-[#EB8517]"
                  >
                    <InstagramIcon />
                    @sadayaprinting
                  </a>
                  <a
                    href={TIKTOK}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-medium text-[#3B2A14] transition-colors hover:text-[#EB8517]"
                  >
                    <TikTokIcon />
                    @sadayaprinting
                  </a>
                </div>
              </InfoCard>
            </div>
          </div>
        </ArticleMotion>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-5 sm:pt-14">
        <ArticleMotion>
          <div className="reveal-item overflow-hidden rounded-3xl border border-[#EADFD0] bg-[#F3EADC]">
            <div className="aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9]">
              <iframe
                title="Lokasi Sadaya Digital Printing di Google Maps"
                src={MAPS_EMBED}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
                allowFullScreen
              />
            </div>
          </div>

          <div className="reveal-item mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <MapButton href={MAPS_OPEN} primary>
              <Svg>
                <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
              </Svg>
              Buka di Maps
            </MapButton>
            <MapButton href={MAPS_ROUTE}>
              <Svg>
                <path d="M3 11 21 3l-8 18-2-8z" />
              </Svg>
              Lihat Rute
            </MapButton>
          </div>
        </ArticleMotion>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-5 sm:pt-14">
        <ArticleMotion>
          <div className="reveal-item grid rounded-3xl border border-[#FCE0BC] bg-white lg:grid-cols-2">
            <div className="rounded-t-3xl border-b border-[#FCE0BC] bg-[#FDF0DF] p-4 sm:p-6 lg:rounded-l-3xl lg:rounded-tr-none lg:border-b-0 lg:border-r">
              <div className="flex min-h-[360px] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_30px_60px_-36px_rgba(201,111,6,0.55)] lg:sticky lg:top-28 lg:h-[34rem]">
                <div className="flex items-center gap-3 bg-[#EB8717] px-4 py-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-sm font-semibold text-[#EB8717]">
                    S
                  </span>
                  <div className="leading-tight">
                    <p className="text-sm font-semibold text-white">Sadaya AI</p>
                    <p className="flex items-center gap-1.5 text-[11px] text-white">
                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      Segera hadir
                    </p>
                  </div>
                </div>
                <div className="flex h-1" aria-hidden="true">
                  {["#FFE4C4", "#FFC27A", "#F59E3B", "#D97706"].map((color) => (
                    <span key={color} className="flex-1" style={{ backgroundColor: color }} />
                  ))}
                </div>

                <div className="flex-1 space-y-3 bg-[#FFFCF7] bg-[radial-gradient(#FCE0BC_1.5px,transparent_1.5px)] p-4 [background-size:18px_18px]">
                  <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-[#EB8717] px-4 py-2.5 text-sm text-white shadow-md">
                    Halo, aku Sadaya AI. Ada yang ingin ditanyakan?
                  </div>
                  <div className="flex w-fit gap-1.5 rounded-full bg-white px-4 py-3 shadow-sm" aria-hidden="true">
                    {["#FFC27A", "#F59E3B", "#D97706"].map((color, i) => (
                      <span key={color} className="h-2 w-2 rounded-full motion-safe:animate-bounce" style={{ backgroundColor: color, animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-[#FCE0BC] p-3">
                  <input
                    type="text"
                    disabled
                    placeholder="Fitur ini segera hadir"
                    aria-label="Ketik pesan (segera hadir)"
                    className="min-w-0 flex-1 rounded-full border border-[#FCE0BC] bg-[#FFF8EF] px-4 py-2.5 text-sm placeholder:text-[#D9A263] disabled:cursor-not-allowed"
                  />
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FCE0BC] text-white">
                    <Svg>
                      <path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" />
                    </Svg>
                  </span>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-8">
              <ContactForm />
            </div>
          </div>
        </ArticleMotion>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-5 sm:pt-20">
        <ArticleMotion>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-14">
            <div className="reveal-item lg:sticky lg:top-28 lg:self-start">
              <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-[#3B2A14] sm:text-[38px]">
                Pertanyaan yang <span className="text-[#EB8517]">sering ditanyakan</span>
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#6B6158]">
                Belum menemukan jawabannya? Tanyakan langsung, kami balas secepatnya.
              </p>
              <div className="mt-6">
                <PillButton href={chatHref} external={hasWhatsApp} size="sm">
                  Tanya via WhatsApp
                </PillButton>
              </div>
            </div>

            <div className="reveal-item">
              <Faq />
            </div>
          </div>
        </ArticleMotion>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-20 pt-14 sm:px-5 sm:pt-20">
        <ArticleMotion>
          <div className="reveal-item flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#FDF0DF] p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-md">
              <h2 className="text-xl font-semibold tracking-tight text-[#3B2A14] sm:text-2xl">
                Ingin bertanya <span className="text-[#EB8517]">lebih lanjut?</span>
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#6B6158]">
                Silakan konsultasi secara gratis melalui WhatsApp atau toko kami.
              </p>
            </div>
            <div className="flex w-full flex-col gap-2.5 sm:w-auto">
              <PillButton
                href={waHref("Halo Sadaya, saya ingin bertanya lebih lanjut.")}
                external={hasWhatsApp}
                full
              >
                Yuk Bertanya!
              </PillButton>
              <Link
                href="/layanan"
                className="group flex items-center justify-between gap-4 rounded-full border border-[#EBDCC6] bg-white py-1.5 pl-6 pr-1.5 text-sm font-semibold text-[#B25E03] outline-none transition-colors hover:border-[#EB8517] focus-visible:ring-2 focus-visible:ring-[#EB8517] focus-visible:ring-offset-2"
              >
                Lihat Layanan
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FDF0DF] text-[#EB8517] transition-transform duration-300 group-hover:translate-x-0.5">
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            </div>
          </div>
        </ArticleMotion>
      </section>
      <SectionMotion />
    </main>
  );
}