import ArticleMotion from "@/components/site/ArticleMotion";
import SectionMotion from "@/components/site/SectionMotion";
import ServiceCatalog from "@/components/site/ServiceCatalog";
import HowToOrder from "@/components/site/HowToOrder";
import PillButton from "@/components/site/PillButton";
import { hasWhatsApp, waHref } from "@/lib/whatsapp";
import { Fragment } from "react";

export const metadata = {
  title: "Layanan Kami | Sadaya Digital Printing",
  description:
    "Banner, stiker, cetak kertas, media cetak lain, hingga signage dan akrilik. Semua kebutuhan digital printing dan advertising ada di Sadaya.",
};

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

export default function LayananPage() {
  return (
    <main>
      <section data-motion-skip className="bg-[#EB8717]/10 text-[#2b2b2b]">
        <style>{MASK_CSS}</style>
        <div className="mx-auto grid max-w-6xl items-end gap-6 px-5 py-14 sm:py-20 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <h1 className="text-5xl font-semibold leading-[1.02] tracking-[-0.03em] sm:text-7xl">
            <MaskText text="Layanan" start={0.1} step={0.12} />
            <MaskText text="Kami" start={0.22} step={0.12} className="text-[#EB8717]" />
          </h1>
          <p className="max-w-md text-base leading-relaxed sm:text-lg">
            <MaskText
              text="Kami melayani berbagai kebutuhan digital printing dan advertising untuk usaha, acara, maupun keperluan pribadi."
              start={0.45}
              step={0.025}
            />
          </p>
        </div>
      </section>

      <ServiceCatalog />

      <div className="bg-[#EB8717]/5">
        <HowToOrder />
      </div>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
        <ArticleMotion className="reveal-item-wrap">
          <div className="reveal-item flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#EB8717]/10 p-8 sm:p-10 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-[#3c3c3c] sm:text-2xl">
                Tidak menemukan yang kamu cari?
              </h2>
              <p className="mt-2 text-sm text-[#3c3c3c] sm:text-base">
                Ceritakan kebutuhan cetakmu, kami bantu pilihkan bahan dan ukuran yang pas.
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
      <SectionMotion />
    </main>
  );
}