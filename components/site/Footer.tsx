"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock, MapPin } from "lucide-react";
import whiteLogoSadaya from "@/public/img/whitelogosadaya.png";

const navLinks = [
  { label: "Tentang Kami", href: "/tentang-kami" },
  { label: "Layanan", href: "/layanan" },
  { label: "Galeri", href: "/galeri" },
  { label: "Kontak", href: "/kontak" },
  { label: "Blog", href: "/blog" },
];

function formatWaHref(rawNumber?: string) {
  const digits = (rawNumber || "6282131322286").replace(/\D/g, "");
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  const text = encodeURIComponent(
    "Halo Sadaya Digital Printing & Advertising, saya ingin konsultasi kebutuhan cetak."
  );
  return `https://wa.me/${normalized}?text=${text}`;
}

function formatWaDisplay(rawNumber?: string) {
  const digits = (rawNumber || "6282131322286").replace(/\D/g, "");
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  if (normalized.length >= 11) {
    const country = normalized.slice(0, 2);
    const part1 = normalized.slice(2, 5);
    const part2 = normalized.slice(5, 9);
    const part3 = normalized.slice(9);
    return `+${country} ${part1}-${part2}-${part3}`.trim();
  }
  return `+${normalized}`;
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.359 5l-1.422 5.203 5.328-1.391c1.453.797 3.078 1.219 4.703 1.219 5.516 0 9.969-4.453 9.969-9.969s-4.453-10.031-9.969-10.031zm5.828 14.172c-.25.703-1.438 1.344-1.984 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.734-.641-3.047-1.313-5.031-4.375-5.188-4.578-.156-.203-1.234-1.641-1.234-3.125s.781-2.219 1.063-2.516c.281-.297.609-.375.813-.375.203 0 .406 0 .578.016.188.016.438-.063.688.516.25.594.859 2.094.938 2.25.078.156.125.344.031.531-.094.203-.141.328-.281.484-.141.172-.297.375-.422.5-.141.141-.281.297-.125.578.156.281.703 1.156 1.5 1.875 1.031.922 1.906 1.203 2.188 1.344.281.141.438.109.609-.063.172-.188.703-.813.891-1.094.188-.281.375-.234.625-.141.25.094 1.609.766 1.891.891.281.141.469.203.531.313.078.125.078.688-.172 1.391z" />
    </svg>
  );
}

export default function Footer() {
  const rawWaNumber = process.env.NEXT_PUBLIC_WA_NUMBER;
  const waHref = formatWaHref(rawWaNumber);
  const waDisplay = formatWaDisplay(rawWaNumber);

  return (
    <footer className="relative w-full overflow-hidden bg-gradient-to-br from-[#EE8911] via-[#E47D08] to-[#CF6803] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/[0.08] blur-3xl sm:h-96 sm:w-96"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-24 h-80 w-80 rounded-full bg-[#FFE3B5]/[0.12] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
      />

      <div className="relative mx-auto max-w-7xl px-5 pb-8 pt-12 sm:px-8 sm:pt-16 lg:px-12 lg:pb-10 lg:pt-20">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-12 lg:grid-cols-12 lg:gap-8">
          <div className="sm:col-span-2 lg:col-span-5 lg:pr-10">
            <Link
              href="/"
              className="group inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-lg"
            >
              <div className="relative h-14 w-44 sm:h-16 sm:w-52">
                <Image
                  src={whiteLogoSadaya}
                  alt="Sadaya Digital Printing & Advertising"
                  fill
                  className="object-contain object-left transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  priority
                />
              </div>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/90 sm:mt-6 sm:text-[15px]">
              Cetak cepat, hasil rapi. Dari banner sampai branding mobil, beres
              di satu tempat.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-7">
              <span className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-medium tracking-wide text-white/95 backdrop-blur-sm">
                Digital Printing
              </span>
              <span className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-medium tracking-wide text-white/95 backdrop-blur-sm">
                Advertising &amp; Branding
              </span>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="flex items-center gap-2.5">
              <h3 className="text-xs font-semibold uppercase text-white sm:text-xl">
                Jelajahi
              </h3>
            </div>

            <ul className="mt-5 flex flex-col gap-2 sm:mt-6 sm:gap-2.5">
              {navLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group inline-flex w-fit items-center gap-2 py-1 text-sm font-medium text-white/90 transition-colors duration-200 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded sm:text-[15px]"
                  >
                    <span className="transition-transform duration-200 ease-out group-hover:translate-x-1">
                      {item.label}
                    </span>
                    <ArrowRight
                      className="h-4 w-4 -translate-x-1.5 opacity-0 transition-all duration-200 ease-out group-hover:translate-x-0.5 group-hover:opacity-100"
                      strokeWidth={2.2}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <h3 className="text-xs font-semibold uppercase text-white sm:text-xl">
                Hubungi Kami
              </h3>
            </div>

            <ul className="mt-5 flex flex-col gap-4 sm:mt-6 sm:gap-5">
              <li>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3.5 rounded-xl p-1 -m-1 text-sm text-white/95 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:text-[15px]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 backdrop-blur-sm transition-all duration-300 group-hover:scale-105 group-hover:border-white/45 group-hover:bg-white/25">
                    <WhatsAppIcon className="h-4 w-4 text-white" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium tracking-[0.01em] group-hover:underline group-hover:underline-offset-4">
                    <span>{waDisplay}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-75 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </span>
                </a>
              </li>

              <li className="flex items-start gap-3.5 text-sm text-white/95 sm:text-[15px]">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 backdrop-blur-sm">
                  <Clock className="h-4 w-4 text-white" strokeWidth={2} />
                </span>
                <div className="flex flex-col pt-0.5 leading-snug">
                  <span className="font-medium">Senin – Sabtu,</span>
                  <span className="text-white/90">09.00 – 02.00 WIB</span>
                </div>
              </li>

              <li className="flex items-start gap-3.5 text-sm text-white/95 sm:text-[15px]">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 backdrop-blur-sm">
                  <MapPin className="h-4 w-4 text-white" strokeWidth={2} />
                </span>
                <div className="flex flex-col leading-relaxed">
                  <span>
                    Jl. Kutisari No.24, Kutisari, Kec. Tenggilis Mejoyo,
                    Surabaya, Jawa Timur 60291
                  </span>
                  <a
                    href="https://maps.google.com/?q=Jl.+Kutisari+No.24,+Kutisari,+Kec.+Tenggilis+Mejoyo,+Surabaya,+Jawa+Timur+60291"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group mt-2 inline-flex w-fit items-center gap-1 border-b border-white/70 pb-0.5 text-xs font-semibold tracking-wide text-white transition-all hover:border-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:text-[13px]"
                  >
                    <span>Lihat di Google Maps</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2.5 border-t border-white/25 pt-6 text-xs text-white/90 sm:mt-14 sm:flex-row sm:items-center sm:justify-between sm:text-[13px]">
          <p>&copy;2026 Sadaya Digital Printing &amp; Advertising.</p>
          <p className="font-medium text-white">
            Semua kebutuhan cetakmu ada di sini.
          </p>
        </div>
      </div>
    </footer>
  );
}