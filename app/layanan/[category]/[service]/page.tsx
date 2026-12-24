import { Suspense } from "react";
import { existsSync } from "node:fs";
import path from "node:path";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ArticleMotion from "@/components/site/ArticleMotion";
import HowToOrder from "@/components/site/HowToOrder";
import { CATEGORY_INTRO, SERVICE_CATEGORIES, findService, serviceSlug } from "@/lib/services";
import { waHref } from "@/lib/whatsapp";
import { connection } from "next/server";
import { sql } from "@/lib/db";

type Params = { category: string; service: string };

export function generateStaticParams() {
  return SERVICE_CATEGORIES.flatMap((c) => c.items.map((item) => ({ category: c.value, service: serviceSlug(item) })));
}

async function ServiceResults({ category, service, item }: { category: string; service: string; item: string }) {
  await connection();
  const rows = (await sql`
    SELECT id, title, image_url, media_type
    FROM gallery
    WHERE category = ${category} AND service = ${service}
    ORDER BY created_at DESC
    LIMIT 24
  `) as unknown as { id: number; title: string; image_url: string; media_type: string }[];

  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 pt-6">
      <h2 className="border-t border-[#2b2b2b]/10 pt-10 text-2xl font-medium tracking-tight sm:text-3xl">
        Hasil cetak <span className="text-[#EB8717]">{item}</span>
      </h2>
      {rows.length ? (
        <div className="mt-6 columns-2 gap-3 md:columns-3">
          {rows.map((r) =>
            r.media_type === "video" ? (
              <video key={r.id} src={r.image_url} controls playsInline preload="metadata" aria-label={r.title} className="mb-3 w-full break-inside-avoid rounded-2xl" />
            ) : (
              <img key={r.id} src={r.image_url} alt={r.title} loading="lazy" className="mb-3 w-full break-inside-avoid rounded-2xl bg-[#EB8717]/10" />
            )
          )}
        </div>
      ) : (
        <p className="mt-6 rounded-2xl bg-[#EB8717]/10 px-6 py-14 text-center text-sm">Hasil cetak {item} segera hadir</p>
      )}
    </section>
  );
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { category, service } = await params;
  const found = findService(category, service);
  if (!found) return { title: "Layanan tidak ditemukan | Sadaya Digital Printing" };
  return {
    title: `${found.item} | Sadaya Digital Printing`,
    description: `${found.item} dari Sadaya Digital Printing & Advertising. Konsultasikan kebutuhan bahan dan ukuranmu lewat WhatsApp.`,
  };
}

function findPhoto(base: string): string | null {
  for (const ext of ["jpg", "jpeg", "png", "webp"]) {
    if (existsSync(path.join(process.cwd(), "public", `${base}.${ext}`))) return `${base}.${ext}`;
  }
  return null;
}

export default function ServiceDetailPage({ params }: { params: Promise<Params> }) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <ServiceDetail params={params} />
    </Suspense>
  );
}

async function ServiceDetail({ params }: { params: Promise<Params> }) {
  const { category, service } = await params;
  const found = findService(category, service);
  if (!found) notFound();

  const { category: cat, item } = found;
  const intro = CATEGORY_INTRO[category] ?? "Konsultasikan kebutuhan cetakmu bersama kami.";
  const base = `/img/layanan/${category}/${serviceSlug(item)}`;
  const slots = ["", "-2", "-3", "-4"].map((suffix) => ({ file: `${base}${suffix}`, src: findPhoto(`${base}${suffix}`) }));
  const filled = slots.filter((slot) => slot.src);
  const photos = filled.length ? filled : slots;
  const dev = process.env.NODE_ENV !== "production";

  async function send(formData: FormData) {
    "use server";
    const name = String(formData.get("name") ?? "").trim().slice(0, 80);
    const note = String(formData.get("note") ?? "").trim().slice(0, 500);
    redirect(waHref(`Halo Sadaya, saya ${name}. Saya ingin konsultasi untuk layanan ${item}.${note ? `\n\nKebutuhan: ${note}` : ""}`));
  }

  const field =
    "mt-1.5 w-full rounded-xl border border-[#2b2b2b]/15 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[#2b2b2b]/40 focus:border-[#EB8717] focus:ring-2 focus:ring-[#EB8717]/20";

  const uid = `sp-${category}-${serviceSlug(item)}`;
  const css = `
.${uid} .sp-main { display: none; }
.${uid} .sp-main-0 { display: flex; }
.${uid}:not(:has(input:checked)) label:first-of-type > span { border-color: #EB8717; opacity: 1; }
${photos.slice(1).map((_, i) => `.${uid}:has(input[data-i="${i + 1}"]:checked) .sp-main-0 { display: none; } .${uid}:has(input[data-i="${i + 1}"]:checked) .sp-main-${i + 1} { display: flex; }`).join(" ")}
`;

  return (
    <main className="text-[#2b2b2b]">
      <div className="mx-auto max-w-6xl px-5 pt-6">
        <nav aria-label="Jejak halaman" className="flex flex-wrap items-center gap-2 text-sm">
          <Link href="/layanan" className="hover:text-[#EB8717]">Layanan</Link>
          <span aria-hidden="true" className="text-[#2b2b2b]/30">/</span>
          <Link href={`/layanan#${category}`} className="hover:text-[#EB8717]">{cat.label}</Link>
          <span aria-hidden="true" className="text-[#2b2b2b]/30">/</span>
          <span className="text-[#EB8717]">{item}</span>
        </nav>

        <div className="mt-5 flex gap-2 overflow-x-auto border-b border-[#2b2b2b]/10 pb-4">
          {cat.items.map((name) => (
            <Link
              key={name}
              href={`/layanan/${category}/${serviceSlug(name)}`}
              aria-current={name === item ? "page" : undefined}
              className={`shrink-0 rounded-lg px-4 py-2 text-sm transition-colors ${name === item ? "bg-[#EB8717] text-white" : "bg-[#EB8717]/10 hover:bg-[#EB8717]/20"}`}
            >
              {name}
            </Link>
          ))}
        </div>
      </div>

      <ArticleMotion key={item} className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className={`reveal-item ${uid} min-w-0 lg:sticky lg:top-24`}>
          <style dangerouslySetInnerHTML={{ __html: css }} />
          {photos.map((photo, i) => (
            <div key={photo.file} className={`sp-main sp-main-${i} aspect-[4/3] items-center justify-center overflow-hidden rounded-3xl bg-[#EB8717]/10`}>
              {photo.src ? (
                <img src={photo.src} alt={`${item} ${i + 1}`} className="h-full w-full object-contain" />
              ) : (
                <p className="px-6 text-center text-sm text-[#2b2b2b]/60">
                  Foto {item} segera hadir
                  {dev && <span className="mt-2 block break-all text-xs">public{photo.file}.jpg</span>}
                </p>
              )}
            </div>
          ))}

          <div className="mt-3 grid grid-cols-4 gap-3">
            {photos.map((photo, i) => (
              <label key={photo.file} className="cursor-pointer">
                <input type="radio" name={uid} data-i={i} defaultChecked={i === 0} className="peer sr-only" />
                <span className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border-2 border-transparent bg-[#EB8717]/10 text-sm text-[#2b2b2b]/50 opacity-60 transition hover:opacity-100 peer-checked:border-[#EB8717] peer-checked:opacity-100 peer-focus-visible:ring-2 peer-focus-visible:ring-[#EB8717]">
                  {photo.src ? <img src={photo.src} alt={`Lihat foto ${i + 1}`} className="h-full w-full object-cover" /> : i + 1}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="reveal-item min-w-0">
          <h1 className="text-4xl font-medium leading-[1.08] tracking-tight sm:text-5xl">{item}</h1>
          <span aria-hidden="true" className="mt-5 flex h-1.5 w-24 overflow-hidden rounded-full">
            {["#00AEEF", "#EC008C", "#FFD400", "#EB8717"].map((color) => (
              <span key={color} className="flex-1" style={{ backgroundColor: color }} />
            ))}
          </span>
          <p className="mt-5 max-w-md text-base leading-relaxed text-[#2b2b2b]/75">
            {intro} Kami bantu pilihkan bahan dan ukuran yang pas.
          </p>

          <form action={send} className="mt-8 rounded-3xl border border-[#2b2b2b]/10 p-5 shadow-[0_24px_48px_-32px_rgba(235,135,23,0.6)] sm:p-7">
            <p className="text-lg font-medium">Tanya harga {item}</p>
            <label className="mt-5 block text-sm">
              Nama kamu
              <input name="name" type="text" required maxLength={80} autoComplete="name" placeholder="Nama kamu" className={field} />
            </label>
            <label className="mt-4 block text-sm">
              Ukuran, jumlah, atau bahan yang kamu mau
              <textarea name="note" rows={3} maxLength={500} placeholder="Contoh: ukuran 3x3 meter, 1 buah, dipakai hari Sabtu" className={`${field} resize-none`} />
            </label>
            <button
              type="submit"
              className="group relative mt-5 flex w-full items-center justify-between overflow-hidden rounded-full bg-[#EB8717] py-1.5 pl-6 pr-1.5 text-sm font-medium text-white outline-none transition-transform active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-[#EB8717]/30"
            >
              <span aria-hidden="true" className="absolute right-4 top-1/2 -mt-2 h-4 w-4 scale-0 rounded-full bg-[#D97706] transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[60] group-focus-visible:scale-[60] motion-reduce:transition-none" />
              <span className="relative block h-5 overflow-hidden">
                <span className="block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1/2 motion-reduce:transition-none">
                  <span className="block h-5 leading-5">Kirim melalui WhatsApp</span>
                  <span className="block h-5 leading-5" aria-hidden="true">Kirim melalui WhatsApp</span>
                </span>
              </span>
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-[#EB8717]">
                {["group-hover:translate-x-8", "-translate-x-8 group-hover:translate-x-0"].map((move) => (
                  <svg key={move} className={`absolute h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${move}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                ))}
              </span>
            </button>
            <p className="mt-3 text-center text-xs text-[#2b2b2b]/60">Buka Senin - Sabtu, 09.00 - 02.00 WIB</p>
          </form>

        </div>
      </ArticleMotion>

      <Suspense fallback={null}>
        <ServiceResults category={category} service={serviceSlug(item)} item={item} />
      </Suspense>

      <div className="bg-[#EB8717]/5">
        <HowToOrder />
      </div>
    </main>
  );
}