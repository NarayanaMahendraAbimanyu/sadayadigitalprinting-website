import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { categoryLabel } from "@/lib/categories";
import { cloudThumb } from "@/lib/media";
import PageHeader from "@/app/admin/PageHeader";
import Reveal from "@/app/admin/Reveal";
import CountUp from "@/app/admin/CountUp";
import StatusPill from "@/app/admin/StatusPill";
import { Skeleton } from "@/app/admin/Skeleton";

type PhotoRow = { id: number; title: string; category: string; image_url: string };
type PostRow = { id: number; title: string; slug: string; published: boolean; created_at: string | Date };

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

function Stat({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <div className="reveal-item bg-white px-5 py-5">
      <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#7A6F65]">
        {label}
      </p>
      <p className="mt-2 text-3xl font-semibold leading-none">
        <CountUp value={value} />
      </p>
      <p className="mt-2 text-xs text-[#A89B8D]">{hint}</p>
    </div>
  );
}

function ActionCard({
  href,
  title,
  text,
}: {
  href: string;
  title: string;
  text: string;
}) {
  return (
    <Link
      href={href}
      className="reveal-item group flex items-center justify-between gap-4 rounded-lg border border-[#EADFD0] bg-white px-5 py-4 transition-colors hover:border-[#E8820C]/60"
    >
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-0.5 text-xs text-[#7A6F65]">{text}</p>
      </div>
      <svg
        className="h-5 w-5 shrink-0 text-[#E8820C] transition-transform duration-300 group-hover:translate-x-1"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </Link>
  );
}

async function OverviewContent() {
  if (!(await isAdmin())) redirect("/admin/login");

  const [photoCount, postCount, recentPhotos, recentPosts] = await Promise.all([
    sql`SELECT COUNT(*)::int AS n FROM gallery`,
    sql`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE published)::int AS live FROM blog_posts`,
    sql`SELECT id, title, category, image_url FROM gallery ORDER BY created_at DESC LIMIT 4`,
    sql`SELECT id, title, slug, published, created_at FROM blog_posts ORDER BY created_at DESC LIMIT 5`,
  ]);

  const photos = Number(photoCount[0].n);
  const totalPosts = Number(postCount[0].total);
  const livePosts = Number(postCount[0].live);
  const photoRows = recentPhotos as unknown as PhotoRow[];
  const postRows = recentPosts as unknown as PostRow[];

  return (
    <Reveal className="mt-10">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[#EADFD0] bg-[#EADFD0] lg:grid-cols-4">
        <Stat label="Foto galeri" value={photos} hint="Tampil di website" />
        <Stat label="Artikel" value={totalPosts} hint="Semua artikel" />
        <Stat label="Terbit" value={livePosts} hint="Bisa dibaca pengunjung" />
        <Stat label="Draf" value={totalPosts - livePosts} hint="Belum diterbitkan" />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <ActionCard
          href="/admin/gallery"
          title="Upload foto baru"
          text="Tambah hasil cetak ke galeri"
        />
        <ActionCard
          href="/admin/blog/new"
          title="Tulis artikel"
          text="Buat tips dan panduan cetak"
        />
      </div>

      <div className="mt-12 grid gap-10 xl:grid-cols-[1.35fr_1fr]">
        <section>
          <div className="flex items-baseline justify-between">
            <h2 className="text-base font-semibold">Foto terbaru</h2>
            <Link
              href="/admin/gallery"
              className="text-xs font-medium text-[#B25E03] hover:underline"
            >
              Kelola galeri
            </Link>
          </div>
          {photoRows.length === 0 ? (
            <p className="reveal-item mt-4 rounded-lg border border-dashed border-[#DCCBB4] bg-white/60 px-5 py-10 text-center text-sm text-[#7A6F65]">
              Belum ada foto.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3">
              {photoRows.map((p) => (
                <Link
                  key={p.id}
                  href="/admin/gallery"
                  className="reveal-item group overflow-hidden rounded-lg border border-[#EADFD0] bg-white"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#F3EADC]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cloudThumb(p.image_url, 480, 360)}
                      alt={p.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="px-3 py-2.5">
                    <p className="truncate text-xs font-semibold">{p.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#7A6F65]">
                      {categoryLabel(p.category)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="flex items-baseline justify-between">
            <h2 className="text-base font-semibold">Artikel terbaru</h2>
            <Link
              href="/admin/blog"
              className="text-xs font-medium text-[#B25E03] hover:underline"
            >
              Kelola blog
            </Link>
          </div>
          {postRows.length === 0 ? (
            <p className="reveal-item mt-4 rounded-lg border border-dashed border-[#DCCBB4] bg-white/60 px-5 py-10 text-center text-sm text-[#7A6F65]">
              Belum ada artikel.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[#F1E6D6] overflow-hidden rounded-lg border border-[#EADFD0] bg-white">
              {postRows.map((p) => (
                <li key={p.id} className="reveal-item">
                  <Link
                    href={`/blog/${p.slug}`}
                    className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[#FBF5EC]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{p.title}</p>
                      <p className="mt-0.5 text-[11px] tabular-nums text-[#A89B8D]">
                        {dateFormat.format(new Date(p.created_at))}
                      </p>
                    </div>
                    <StatusPill published={p.published} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Reveal>
  );
}

function OverviewSkeleton() {
  return (
    <div className="mt-10 space-y-4">
      <Skeleton className="h-[110px]" />
      <Skeleton className="h-[74px]" />
      <Skeleton className="h-[320px]" />
    </div>
  );
}

export default function OverviewPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-20 pt-8 lg:px-10 lg:pt-12">
      <PageHeader
        eyebrow="Ringkasan"
        title="Ringkasan website"
        description="Gambaran singkat isi galeri dan blog Sadaya."
      />
      <Suspense fallback={<OverviewSkeleton />}>
        <OverviewContent />
      </Suspense>
    </div>
  );
}