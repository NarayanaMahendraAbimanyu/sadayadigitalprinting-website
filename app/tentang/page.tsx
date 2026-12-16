import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import ArticleMotion from "@/components/site/ArticleMotion";
import HowToOrder from "@/components/site/HowToOrder";
import PillButton from "@/components/site/PillButton";
import { SERVICE_CATEGORIES } from "@/lib/services";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";
import orangeLogoSadaya from "@/public/img/orangeLogoSadaya.png";

export const metadata = {
  title: "Tentang Kami | Sadaya Digital Printing",
  description:
    "Sadaya Digital Printing & Advertising melayani kebutuhan cetak untuk usaha, acara, maupun keperluan pribadi di Surabaya.",
};

const ABOUT_IMAGE: string | null = null;

const ADDRESS = "Jl. Kutisari No.24, Kutisari, Kec. Tenggilis Mejoyo, Surabaya, Jawa Timur 60291";
const MAPS_QUERY = encodeURIComponent(`Sadaya Digital Printing, ${ADDRESS}`);
const MAPS_EMBED = `https://www.google.com/maps?q=${MAPS_QUERY}&output=embed`;
const MAPS_OPEN = `https://www.google.com/maps/search/?api=1&query=${MAPS_QUERY}`;

const CMYK = ["#00AEEF", "#EC008C", "#FFD400", "#EB8517"];

const REASONS: { title: string; text: string; icon: ReactNode; tone: "solid" | "soft" }[] = [
  {
    title: "Pengerjaan Cepat",
    text: "Proses rapi dan satu-set, biar kebutuhanmu tidak ketunda.",
    tone: "solid",
    icon: (
      <>
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 2M9 2h6" />
      </>
    ),
  },
  {
    title: "Bahan & Warna Presisi",
    text: "Pakai bahan oke dan warna yang pas sesuai ekspektasi.",
    tone: "soft",
    icon: (
      <>
        <path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.8 0-1.4-1.2-1.5-1.2-2.7 0-1 .8-1.5 1.8-1.5H17a4 4 0 0 0 4-4c0-4.1-4-8-9-8z" />
        <circle cx="7.5" cy="11" r="1" />
        <circle cx="10.5" cy="7" r="1" />
        <circle cx="15" cy="7.5" r="1" />
      </>
    ),
  },
  {
    title: "Konsultasi Ramah & Gratis",
    text: "Masih bingung ukuran atau bahan? Tanya aja dulu, gratis kok.",
    tone: "solid",
    icon: (
      <>
        <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
        <path d="M8.5 11h7M8.5 14h4" />
      </>
    ),
  },
];

function CropMark({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute hidden h-5 w-5 border-[#E8C79A] sm:block ${className}`}
    />
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B25E03]">
      <span className="flex items-center gap-1" aria-hidden="true">
        {CMYK.map((color) => (
          <span key={color} className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
        ))}
      </span>
      {children}
    </p>
  );
}

function RegistrationMark({ className }: { className: string }) {
  return (
    <span aria-hidden="true" className={`absolute h-6 w-6 ${className}`}>
      <span className="absolute inset-0 rounded-full border border-[#E8C79A]" />
      <span className="absolute left-1/2 top-[-4px] h-[calc(100%+8px)] w-px -translate-x-1/2 bg-[#E8C79A]" />
      <span className="absolute left-[-4px] top-1/2 h-px w-[calc(100%+8px)] -translate-y-1/2 bg-[#E8C79A]" />
    </span>
  );
}

function AboutVisual() {
  if (ABOUT_IMAGE) {
    return (
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[#EADFD0] bg-[#F3EADC] lg:aspect-[4/5]">
        <img src={ABOUT_IMAGE} alt="Sadaya Digital Printing" className="h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[#F3DFC2] bg-[#FDF0DF] lg:aspect-[4/5]">
      <RegistrationMark className="left-5 top-5" />
      <RegistrationMark className="right-5 top-5" />
      <RegistrationMark className="bottom-5 left-5" />
      <RegistrationMark className="bottom-5 right-5" />

      <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 sm:inset-x-10">
        <div className="rounded-2xl border border-[#EADFD0] bg-white px-6 py-8 shadow-[0_24px_50px_-28px_rgba(201,111,6,0.45)] sm:px-10 sm:py-12">
          <Image
            src={orangeLogoSadaya}
            alt="Sadaya Digital Printing & Advertising"
            className="mx-auto h-auto w-full max-w-[260px]"
            priority
          />
        </div>
        <div className="mt-5 flex overflow-hidden rounded-full border border-[#EADFD0]">
          {CMYK.map((color) => (
            <span key={color} className="h-3 flex-1" style={{ backgroundColor: color }} />
          ))}
        </div>
        <p className="mt-3 text-center text-[11px] font-medium uppercase tracking-[0.2em] text-[#B25E03]">
          Digital Printing &amp; Advertising
        </p>
      </div>
    </div>
  );
}

export default function TentangPage() {
  return (
    <main>
      <section className="relative overflow-hidden border-b border-[#F3E3CB] bg-[#FDF0DF]">
        <CropMark className="left-8 top-8 border-l border-t" />
        <CropMark className="right-8 top-8 border-r border-t" />
        <CropMark className="bottom-8 left-8 border-b border-l" />
        <CropMark className="bottom-8 right-8 border-b border-r" />

        <ArticleMotion className="mx-auto max-w-6xl px-5 pb-16 pt-14 text-center sm:pb-20 sm:pt-20">
          <div className="reveal-item">
            <Eyebrow>Tentang</Eyebrow>
          </div>
          <h1 className="reveal-item mt-4 text-4xl font-semibold leading-tight tracking-tight text-[#3B2A14] sm:text-5xl">
            Mengenal <span className="text-[#EB8517]">Sadaya</span>
          </h1>
          <p className="reveal-item mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#6B6158] sm:text-base">
            Sadaya Digital Printing &amp; Advertising melayani kebutuhan cetak untuk usaha, acara,
            maupun keperluan pribadi di Surabaya.
          </p>
        </ArticleMotion>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-5 sm:pt-20">
        <ArticleMotion>
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-16">
            <div className="reveal-item">
              <AboutVisual />
            </div>

            <div className="reveal-item">
              <h2 className="text-3xl font-semibold leading-tight tracking-tight text-[#3B2A14] sm:text-4xl">
                Semua Kebutuhan Cetak,
                <br />
                <span className="text-[#EB8517]">Beres Tanpa Ribet!</span>
              </h2>
              <p className="mt-5 text-base leading-[1.85] text-[#4A3F36]">
                <span className="font-semibold text-[#EB8517]">Sadaya</span> hadir untuk membantu
                usaha, acara, dan keperluan pribadi mendapatkan hasil cetak yang rapi tanpa proses
                yang rumit.
              </p>
              <p className="mt-4 text-base leading-[1.85] text-[#4A3F36]">
                Kami membantu memilihkan bahan dan ukuran yang pas, supaya kamu tidak perlu bingung.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <PillButton
                  href={waHref("Halo Sadaya, saya ingin konsultasi kebutuhan cetak.")}
                  external={hasWhatsApp}
                  size="sm"
                >
                  Konsultasi
                </PillButton>
                <Link
                  href="/galeri"
                  className="group inline-flex items-center gap-2 rounded-full border border-[#EBDCC6] bg-white px-5 py-2.5 text-sm font-semibold text-[#B25E03] transition-colors hover:border-[#EB8517]"
                >
                  Lihat Galeri
                  <svg
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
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
                </Link>
              </div>
            </div>
          </div>
        </ArticleMotion>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-5 sm:pt-24">
        <ArticleMotion>
          <div className="reveal-item text-center">
            <Eyebrow>Keunggulan</Eyebrow>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#3B2A14] sm:text-4xl">
              Kenapa <span className="text-[#EB8517]">Sadaya?</span>
            </h2>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3 md:gap-5">
            {REASONS.map((r, i) => {
              const solid = r.tone === "solid";
              return (
                <div
                  key={r.title}
                  className={`reveal-item group relative overflow-hidden rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-1 sm:p-7 ${
                    solid
                      ? "bg-[#EB8517] text-white"
                      : "border border-[#F3DFC2] bg-[#FDF0DF] text-[#3B2A14]"
                  }`}
                >
                  <span
                    className={`absolute right-5 top-4 text-5xl font-semibold tabular-nums ${
                      solid ? "text-white/15" : "text-[#EB8517]/15"
                    }`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`relative flex h-12 w-12 items-center justify-center rounded-2xl ${
                      solid ? "bg-white/20 text-white" : "bg-white text-[#EB8517]"
                    }`}
                  >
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
                      {r.icon}
                    </svg>
                  </span>
                  <h3 className="relative mt-5 text-lg font-semibold leading-snug">{r.title}</h3>
                  <p
                    className={`relative mt-2 text-sm leading-relaxed ${
                      solid ? "text-white/90" : "text-[#6B6158]"
                    }`}
                  >
                    {r.text}
                  </p>
                </div>
              );
            })}
          </div>
        </ArticleMotion>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-5 sm:pt-24">
        <ArticleMotion>
          <div className="reveal-item text-center">
            <Eyebrow>Layanan</Eyebrow>
            <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-[#3B2A14] sm:text-4xl">
              Kami Melayani Berbagai
              <br />
              <span className="text-[#EB8517]">Kebutuhan Cetak Anda</span>
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
            {SERVICE_CATEGORIES.map((c) => (
              <Link
                key={c.value}
                href={`/layanan#${c.value}`}
                className="reveal-item group flex flex-col justify-between rounded-2xl border border-[#F3DFC2] bg-[#FDF0DF] p-5 outline-none transition-colors hover:border-[#EB8517] focus-visible:ring-2 focus-visible:ring-[#EB8517] sm:min-h-[132px]"
              >
                <span className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold tabular-nums text-[#B25E03]">
                    {c.items.length} layanan
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#EB8517] transition-transform duration-300 group-hover:translate-x-1">
                    <svg
                      className="h-3.5 w-3.5"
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
                </span>
                <span className="mt-6 block text-lg font-semibold leading-snug text-[#3B2A14]">
                  {c.label}
                </span>
              </Link>
            ))}

            <div className="reveal-item flex flex-col justify-between gap-5 rounded-2xl bg-[#EB8517] p-5 text-white sm:min-h-[132px]">
              <p className="text-lg font-semibold leading-snug">Tidak menemukan yang kamu cari?</p>
              <a
                href={waHref("Halo Sadaya, saya mencari layanan cetak yang belum ada di daftar.")}
                target={hasWhatsApp ? "_blank" : undefined}
                rel={hasWhatsApp ? "noopener noreferrer" : undefined}
                className="group inline-flex w-fit items-center gap-2 rounded-full bg-white py-1.5 pl-5 pr-1.5 text-sm font-semibold text-[#B25E03] transition-colors hover:bg-[#FDF0DF]"
              >
                Konsultasi
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EB8517] text-white transition-transform duration-300 group-hover:translate-x-0.5">
                  <svg
                    className="h-3.5 w-3.5"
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
              </a>
            </div>
          </div>
        </ArticleMotion>
      </section>

      <div className="mt-8 bg-[#FFFCF7] sm:mt-12">
        <HowToOrder />
      </div>

      <section className="mx-auto max-w-6xl px-4 pb-20 pt-4 sm:px-5 sm:pt-8">
        <ArticleMotion>
          <div className="reveal-item grid overflow-hidden rounded-3xl border border-[#F3DFC2] bg-[#FDF0DF] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="p-6 sm:p-8 lg:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B25E03]">
                Mau cetak?
              </p>
              <h2 className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-[#3B2A14] sm:text-3xl">
                Datang langsung ke <span className="text-[#EB8517]">Sadaya</span>
              </h2>

              <ul className="mt-6 space-y-4 text-sm leading-relaxed text-[#6B6158]">
                <li className="flex gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#EB8517]">
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
                      <circle cx="12" cy="10" r="2.5" />
                    </svg>
                  </span>
                  <span>{ADDRESS}</span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#EB8517]">
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </svg>
                  </span>
                  <span>
                    Senin - Sabtu
                    <br />
                    <span className="font-medium text-[#3B2A14]">Jam 09.00 - 02.00 WIB</span>
                  </span>
                </li>
              </ul>

              <div className="mt-7">
                <PillButton href={MAPS_OPEN} external size="sm">
                  Lihat Google Maps
                </PillButton>
              </div>
            </div>

            <div className="min-h-[260px] border-t border-[#F3DFC2] bg-[#F3EADC] lg:border-l lg:border-t-0">
              <iframe
                title="Lokasi Sadaya Digital Printing di Google Maps"
                src={MAPS_EMBED}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full min-h-[260px] w-full border-0"
                allowFullScreen
              />
            </div>
          </div>
        </ArticleMotion>
      </section>
    </main>
  );
}