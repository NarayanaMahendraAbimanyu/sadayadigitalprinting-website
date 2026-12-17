import ArticleMotion from "@/components/site/ArticleMotion";
import ServiceCatalog from "@/components/site/ServiceCatalog";
import HowToOrder from "@/components/site/HowToOrder";
import PillButton from "@/components/site/PillButton";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";
import Footer from "@/components/site/Footer";

export const metadata = {
  title: "Layanan Kami | Sadaya Digital Printing",
  description:
    "Banner, stiker, cetak kertas, media cetak lain, hingga signage dan akrilik. Semua kebutuhan digital printing dan advertising ada di Sadaya.",
};

const CMYK = ["#00AEEF", "#EC008C", "#FFD400", "#EB8517"];

function CropMark({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute hidden h-5 w-5 border-[#E8C79A] sm:block ${className}`}
    />
  );
}

export default function LayananPage() {
  return (
    <main>
      <section className="relative overflow-hidden border-b border-[#F3E3CB] bg-[#FDF0DF]">
        <CropMark className="left-8 top-8 border-l border-t" />
        <CropMark className="right-8 top-8 border-r border-t" />
        <CropMark className="bottom-8 left-8 border-b border-l" />
        <CropMark className="bottom-8 right-8 border-b border-r" />

        <ArticleMotion className="mx-auto max-w-6xl px-5 pb-16 pt-14 text-center sm:pb-20 sm:pt-20">
          <p className="reveal-item inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B25E03]">
            <span className="flex items-center gap-1" aria-hidden="true">
              {CMYK.map((color) => (
                <span
                  key={color}
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: color }}
                />
              ))}
            </span>
            Layanan
          </p>
          <h1 className="reveal-item mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Layanan <span className="text-[#EB8517]">Kami</span>
          </h1>
          <p className="reveal-item mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#6B6158] sm:text-base">
            Kami melayani berbagai kebutuhan digital printing dan advertising
            untuk usaha, acara, maupun keperluan pribadi.
          </p>
        </ArticleMotion>
      </section>

      <ServiceCatalog />

      <div className="bg-[#FFFCF7]">
        <HowToOrder />
      </div>

      <section className="mx-auto max-w-5xl px-5 pb-20">
        <ArticleMotion className="reveal-item-wrap">
          <div className="reveal-item flex flex-col items-start justify-between gap-5 rounded-2xl bg-[#FDF0DF] p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                Tidak menemukan{" "}
                <span className="text-[#EB8517]">yang kamu cari?</span>
              </h2>
              <p className="mt-1.5 text-sm text-[#6B6158]">
                Ceritakan kebutuhan cetakmu, kami bantu pilihkan bahan dan ukuran
                yang pas.
              </p>
            </div>
            <PillButton
              href={waHref("Halo Sadaya, saya mencari layanan cetak yang belum ada di daftar.")}
              external={hasWhatsApp}
              className="shrink-0"
            >
              Yuk Bertanya!
            </PillButton>
          </div>
        </ArticleMotion>
      </section>
      <Footer />
    </main>
  );
}