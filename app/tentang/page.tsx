import Link from "next/link";
import Image from "next/image";
import ArticleMotion from "@/components/site/ArticleMotion";
import SectionMotion from "@/components/site/SectionMotion";
import HowToOrder from "@/components/site/HowToOrder";
import PillButton from "@/components/site/PillButton";
import ServiceShowcase from "@/components/site/ServiceShowcase";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";
import { SERVICE_CATEGORIES } from "@/lib/services";
import orangeLogoSadaya from "@/public/img/orangeLogoSadaya.png";
import WhyUs from "@/components/site/WhyUs";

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

const INKS = ["#00AEEF", "#EC008C", "#FFD400", "#EB8717"];

const FACTS = [
  { value: `${SERVICE_CATEGORIES.length} kategori`, label: "Layanan cetak dan advertising" },
  { value: `${SERVICE_CATEGORIES.reduce((sum, c) => sum + c.items.length, 0)} pilihan`, label: "Produk yang bisa kamu pesan" },
  { value: "Sampai 02.00", label: "Buka Senin sampai Sabtu, mulai 09.00 WIB" },
];

function AboutVisual() {
  const corners = [
    "left-0 top-0 border-l border-t",
    "right-0 top-0 border-r border-t",
    "bottom-0 left-0 border-b border-l",
    "bottom-0 right-0 border-b border-r",
  ];

  return (
    <div className="group relative p-5">
      {corners.map((corner) => (
        <span key={corner} aria-hidden="true" className={`absolute h-8 w-8 border-[#3c3c3c]/50 ${corner}`} />
      ))}
      <div className="overflow-hidden bg-white shadow-[0_30px_60px_-30px_rgba(60,60,60,0.45)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:-rotate-2 lg:group-hover:rotate-0 motion-reduce:transition-none">
        <div className="relative aspect-[4/3] lg:aspect-[4/5]">
          {ABOUT_IMAGE ? (
            <img src={ABOUT_IMAGE} alt="Sadaya Digital Printing" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#EB8717]/10 px-10">
              <Image
                src={orangeLogoSadaya}
                alt="Sadaya Digital Printing & Advertising"
                className="h-auto w-full max-w-[300px]"
                priority
              />
            </div>
          )}
        </div>
        <div className="flex h-3" aria-hidden="true">
          {INKS.map((color) => (
            <span key={color} className="flex-1" style={{ backgroundColor: color }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function TentangPage() {
  return (
    <main className="text-[#3c3c3c]">
      <section className="bg-[#EB8717]/10 text-[#2b2b2b]">
        <ArticleMotion className="mx-auto grid max-w-6xl items-end gap-6 px-5 py-14 sm:py-20 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <h1 className="reveal-item text-5xl font-semibold leading-[1.02] tracking-[-0.03em] sm:text-7xl">
            Tentang <span className="text-[#EB8717]">Kami</span>
          </h1>
          <p className="reveal-item max-w-md text-base leading-relaxed sm:text-lg">
            Sadaya Digital Printing & Advertising melayani kebutuhan cetak untuk usaha, acara, maupun keperluan pribadi di Surabaya.
          </p>
        </ArticleMotion>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
        <ArticleMotion>
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:gap-20">
            <div className="reveal-item">
              <AboutVisual />
            </div>

            <div className="reveal-item">
              <h2 className="text-4xl font-semibold leading-[1.1] tracking-tight text-[#2b2b2b] sm:text-5xl">
                Semua Kebutuhan Cetak,
                <br />
                <span className="text-[#EB8717]">Beres Tanpa Ribet!</span>
              </h2>
              <p className="mt-8 text-xl leading-relaxed sm:text-2xl">
                <span className="font-semibold text-[#EB8717]">Sadaya</span> hadir untuk membantu
                usaha, acara, dan keperluan pribadi mendapatkan hasil cetak yang rapi tanpa proses
                yang rumit.
              </p>
              <p className="mt-5 max-w-md border-l-4 border-[#EB8717] pl-4 text-base leading-relaxed">
                Kami membantu memilihkan bahan dan ukuran yang pas, supaya kamu tidak perlu bingung.
              </p>
            </div>
          </div>
        </ArticleMotion>
      </section>

      <WhyUs />

      <ServiceShowcase />

      <div className="mt-8 bg-[#EB8717]/5 sm:mt-12">
        <HowToOrder />
      </div>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
        <ArticleMotion>
          <div className="reveal-item grid overflow-hidden rounded-3xl lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="bg-[#EB8717] p-7 text-white sm:p-10">
              <h2 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                Mau cetak?
                <br />
                Datang langsung ke Sadaya
              </h2>

              <dl className="mt-8 text-sm leading-relaxed">
                <div className="border-t border-white/40 py-4">
                  <dt className="font-semibold">Alamat</dt>
                  <dd>{ADDRESS}</dd>
                </div>
                <div className="border-y border-white/40 py-4">
                  <dt className="font-semibold">Jam buka</dt>
                  <dd>Senin - Sabtu, Jam 09.00 - 02.00 WIB</dd>
                </div>
              </dl>

              <a
                href={MAPS_OPEN}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-block rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#3c3c3c] outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-white/60"
              >
                Lihat Google Maps
              </a>
            </div>

            <div className="min-h-[320px] bg-[#EB8717]/10">
              <iframe
                title="Lokasi Sadaya Digital Printing di Google Maps"
                src={MAPS_EMBED}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full min-h-[320px] w-full border-0"
                allowFullScreen
              />
            </div>
          </div>
        </ArticleMotion>
      </section>
      <SectionMotion />
    </main>
  );
}