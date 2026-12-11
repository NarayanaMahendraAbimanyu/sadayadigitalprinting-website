import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { CATEGORIES, categoryLabel } from "@/lib/categories";
import PageHeader from "@/app/admin/PageHeader";
import Reveal from "@/app/admin/Reveal";
import CountUp from "@/app/admin/CountUp";
import StatusPill from "@/app/admin/StatusPill";
import MediaTile from "@/app/admin/MediaTile";
import { Skeleton } from "@/app/admin/Skeleton";

type MediaRow = {
  id: number;
  title: string;
  category: string;
  image_url: string;
  media_type: string;
};
type PostRow = {
  id: number;
  title: string;
  slug: string;
  published: boolean;
  created_at: string | Date;
};
type CatRow = { category: string; n: number };
type Task = { title: string; text: string; href: string; cta: string };

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

function Arrow() {
  return (
    <svg
      className="h-4 w-4 shrink-0"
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
  );
}

function Stat({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <div className="reveal-item bg-white px-4 py-4 sm:px-5 sm:py-5">
      <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#7A6F65]">{label}</p>
      <p className="mt-2 text-3xl font-semibold leading-none">
        <CountUp value={value} />
      </p>
      <p className="mt-2 text-xs text-[#A89B8D]">{hint}</p>
    </div>
  );
}

function SectionHead({ title, href, link }: { title: string; href: string; link: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2 className="text-base font-semibold">{title}</h2>
      <Link href={href} className="text-xs font-semibold text-[#B25E03] hover:underline">
        {link}
      </Link>
    </div>
  );
}

async function OverviewContent() {
  if (!(await isAdmin())) redirect("/admin/login");

  const [catRows, mediaCount, postCount, recentMedia, recentPosts] = await Promise.all([
    sql`SELECT category, COUNT(*)::int AS n FROM gallery GROUP BY category`,
    sql`SELECT COUNT(*) FILTER (WHERE media_type <> 'video')::int AS photos,
               COUNT(*) FILTER (WHERE media_type = 'video')::int AS videos
        FROM gallery`,
    sql`SELECT COUNT(*)::int AS total,
               COUNT(*) FILTER (WHERE published)::int AS live,
               COUNT(*) FILTER (WHERE COALESCE(excerpt, '') = '')::int AS no_excerpt
        FROM blog_posts`,
    sql`SELECT id, title, category, image_url, media_type FROM gallery ORDER BY created_at DESC LIMIT 6`,
    sql`SELECT id, title, slug, published, created_at FROM blog_posts ORDER BY created_at DESC LIMIT 5`,
  ]);

  const cats = catRows as unknown as CatRow[];
  const filled = new Set(cats.map((c) => c.category));
  const emptyCats = CATEGORIES.filter((c) => !filled.has(c.value));

  const photos = Number(mediaCount[0].photos);
  const videos = Number(mediaCount[0].videos);
  const totalPosts = Number(postCount[0].total);
  const livePosts = Number(postCount[0].live);
  const draftPosts = totalPosts - livePosts;
  const noExcerpt = Number(postCount[0].no_excerpt);

  const mediaRows = recentMedia as unknown as MediaRow[];
  const postRows = recentPosts as unknown as PostRow[];

  const tasks: Task[] = [];
  if (photos + videos === 0) {
    tasks.push({
      title: "Galeri masih kosong",
      text: "Pengunjung belum melihat hasil cetak apa pun.",
      href: "/admin/gallery",
      cta: "Upload sekarang",
    });
  } else if (emptyCats.length > 0) {
    tasks.push({
      title: `${emptyCats.length} kategori belum punya foto`,
      text: emptyCats.map((c) => c.label).join(", "),
      href: "/admin/gallery",
      cta: "Tambah foto",
    });
  }
  if (draftPosts > 0) {
    tasks.push({
      title: `${draftPosts} artikel masih draf`,
      text: "Belum terlihat oleh pengunjung.",
      href: "/admin/blog",
      cta: "Buka daftar artikel",
    });
  }
  if (noExcerpt > 0) {
    tasks.push({
      title: `${noExcerpt} artikel belum punya ringkasan`,
      text: "Ringkasan membantu pengunjung memilih bacaan.",
      href: "/admin/blog",
      cta: "Lengkapi",
    });
  }

  return (
    <Reveal className="mt-8 space-y-8 sm:mt-10 sm:space-y-10">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[#EADFD0] bg-[#EADFD0] lg:grid-cols-4">
        <Stat label="Foto" value={photos} hint="Tampil di galeri" />
        <Stat label="Video" value={videos} hint="Tampil di galeri" />
        <Stat label="Artikel terbit" value={livePosts} hint="Bisa dibaca pengunjung" />
        <Stat label="Draf" value={draftPosts} hint="Belum diterbitkan" />
      </div>
      <section>
        <SectionHead title="Foto & video terbaru" href="/admin/gallery" link="Kelola galeri" />
        {mediaRows.length === 0 ? (
          <p className="reveal-item mt-4 rounded-xl border border-dashed border-[#DCCBB4] bg-white/60 px-5 py-10 text-center text-sm text-[#7A6F65]">
            Belum ada foto atau video.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {mediaRows.map((m) => (
              <Link
                key={m.id}
                href="/admin/gallery"
                className="reveal-item overflow-hidden rounded-xl border border-[#EADFD0] bg-white"
              >
                <div className="aspect-[3/4]">
                  <MediaTile url={m.image_url} alt={m.title} video={m.media_type === "video"} />
                </div>
                <div className="px-3 py-2.5">
                  <p className="truncate text-xs font-semibold">{m.title}</p>
                  <p className="mt-0.5 truncate text-[11px] text-[#7A6F65]">
                    {categoryLabel(m.category)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <SectionHead title="Artikel terbaru" href="/admin/blog" link="Kelola blog" />
        {postRows.length === 0 ? (
          <p className="reveal-item mt-4 rounded-xl border border-dashed border-[#DCCBB4] bg-white/60 px-5 py-10 text-center text-sm text-white">
            Belum ada artikel.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-[#F1E6D6] overflow-hidden rounded-xl border border-[#EADFD0] bg-[#E8820C]">
            {postRows.map((p) => (
              <li key={p.id} className="reveal-item">
                <Link
                  href={`/blog/${p.slug}`}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-[#c7781e]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{p.title}</p>
                    <p className="mt-0.5 text-[11px] tabular-nums text-white">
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
    </Reveal>
  );
}

function OverviewSkeleton() {
  return (
    <div className="mt-10 space-y-6">
      <Skeleton className="h-[110px]" />
      <Skeleton className="h-[200px]" />
      <Skeleton className="h-[260px]" />
    </div>
  );
}

export default function OverviewPage() {
  return (
    <div className="mx-auto max-w-6xl overflow-x-clip px-5 pb-20 pt-8 lg:px-10 lg:pt-12">
      <PageHeader
        eyebrow="Ringkasan"
        title="Ringkasan website"
        description="Lihat kondisi website dan apa yang perlu dikerjakan hari ini."
      />
      <Suspense fallback={<OverviewSkeleton />}>
        <OverviewContent />
      </Suspense>
    </div>
  );
}