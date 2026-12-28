import Image from "next/image";
import Link from "next/link";
import { InstagramIcon, TikTokIcon, WhatsAppIcon } from "@/components/site/Icons";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";
import whiteLogoSadaya from "@/public/img/whitelogosadaya.png";
import { ArrowUpRight } from "lucide-react";
import SectionMotion from "@/components/site/SectionMotion";

const NAV = [
  { label: "Tentang Kami", href: "/tentang" },
  { label: "Layanan", href: "/layanan" },
  { label: "Galeri", href: "/galeri" },
  { label: "Kontak", href: "/kontak" },
  { label: "Blog", href: "/blog" },
];

const ADDRESS = "Jl. Kutisari No.24, Kutisari, Kec. Tenggilis Mejoyo, Surabaya, Jawa Timur 60291";
const MAPS = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `Sadaya Digital Printing, ${ADDRESS}`
)}`;
const CMYK = ["#00AEEF", "#EC008C", "#FFD400", "#EB8517"];

function Arrow() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

function Head({ children }: { children: string }) {
  return (
    <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">{children}</h3>
  );
}

export default function Footer() {
  return (
    <footer className="relative mt-10 overflow-hidden bg-[#EB8517] text-white">
      <div className="flex h-1.5 w-full" aria-hidden="true">
        {CMYK.map((c) => (
          <span key={c} className="flex-1" style={{ backgroundColor: c }} />
        ))}
      </div>

      <div className="mx-auto max-w-6xl px-5 pb-8 pt-12 sm:px-6 sm:pt-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.3fr] lg:gap-14">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" aria-label="Sadaya, ke beranda" className="inline-block">
              <Image src={whiteLogoSadaya} alt="Sadaya Digital Printing & Advertising" className="h-auto w-44 sm:w-52" />
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/90">
              Cetak cepat, hasil rapi. Dari banner sampai branding mobil, beres di satu tempat.
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              <a
                href="https://www.instagram.com/sadayaprinting"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Sadaya"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-white hover:text-[#EB8517]"
              >
                <InstagramIcon />
              </a>
              <a
                href="https://www.tiktok.com/@sadayaprinting"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok Sadaya"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-white hover:text-[#EB8517]"
              >
                <TikTokIcon />
              </a>
              <a
                href={waHref("Halo Sadaya, saya ingin konsultasi kebutuhan cetak.")}
                target={hasWhatsApp ? "_blank" : undefined}
                rel={hasWhatsApp ? "noopener noreferrer" : undefined}
                aria-label="WhatsApp Sadaya"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-white hover:text-[#EB8517]"
              >
                <WhatsAppIcon />
              </a>
            </div>
          </div>

          <div>
            <Head>Jelajahi</Head>
            <ul className="mt-4 space-y-1">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center gap-2 py-1.5 text-[15px] font-medium text-white/95 transition-colors hover:text-white"
                  >
                    <span className="transition-transform duration-200 group-hover:translate-x-1">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <Head>Hubungi Kami</Head>
            <ul className="mt-4 space-y-4 text-[15px]">
              <li>
                <p className="font-medium">Senin - Sabtu</p>
                <p className="text-white/90">09.00 - 02.00 WIB</p>
              </li>
              <li className="leading-relaxed text-white/95">{ADDRESS}</li>
              <li>
                <a
                    href="https://maps.google.com/?q=Jl.+Kutisari+No.24,+Kutisari,+Kec.+Tenggilis+Mejoyo,+Surabaya,+Jawa+Timur+60291"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex w-fit items-center gap-1 border-b border-white/40 pb-1 text-xs font-semibold tracking-wide text-white transition-all hover:border-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:text-[13px]"
                  >
                    <span>Lihat di Google Maps</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/30 pt-6 text-xs text-white/90 sm:flex-row sm:items-center sm:justify-between sm:text-[13px]">
          <p>&copy; 2026 Sadaya Digital Printing &amp; Advertising.</p>
          <p className="font-medium">Semua kebutuhan cetakmu ada di sini.</p>
        </div>
      </div>
      <SectionMotion />
    </footer>
  );
}