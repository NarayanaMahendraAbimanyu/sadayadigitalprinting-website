import { Suspense } from "react";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { CATEGORIES, categoryLabel } from "@/lib/categories";
import Reveal from "@/app/admin/Reveal";
import CountUp from "@/app/admin/CountUp";
import StatusPill from "@/app/admin/StatusPill";
import MediaTile from "@/app/admin/MediaTile";
import ActivityChart from "@/app/admin/ActivityChart";
import type { ActivityDay } from "@/app/admin/ActivityChart";
import { Skeleton } from "@/app/admin/Skeleton";

type MediaRow = {
  id: number;
  title: string;
  category: string;
  image_url: string;
  media_type: string;
};
type PostRow = { id: number; title: string; published: boolean; created_at: string | Date };
type CatRow = { category: string; n: number };
type StampRow = { created_at: string | Date };
type Check = { ok: boolean; title: string; text: string; href: string; cta: string };

const CSS = `
@keyframes ov-ring{from{stroke-dashoffset:var(--c)}}
@keyframes ov-grow{from{transform:scaleX(0)}}
.ov-ring{animation:ov-ring 1.2s cubic-bezier(.22,1,.36,1) both}
.ov-bar{transform-origin:left;animation:ov-grow .9s cubic-bezier(.22,1,.36,1) both}
@media (prefers-reduced-motion:reduce){.ov-ring,.ov-bar{animation:none}}
`;

const DOTS = {
  backgroundImage: "radial-gradient(#EB8517 1.4px, transparent 1.6px)",
  backgroundSize: "14px 14px",
  WebkitMaskImage: "radial-gradient(circle at top right, #000, transparent 70%)",
  maskImage: "radial-gradient(circle at top right, #000, transparent 70%)",
} as const;

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});
const todayFormat = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});
const hourFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "numeric",
  hourCycle: "h23",
  timeZone: "Asia/Jakarta",
});
const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" });
const dayLabel = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "short",
  timeZone: "Asia/Jakarta",
});
const dayShort = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Jakarta",
});

function Ico({ children, className = "h-[18px] w-[18px]" }: { children: ReactNode; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function Arrow({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <Ico className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Ico>
  );
}

function greetingFor(hour: number): string {
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

function Ring({ percent }: { percent: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-24 w-24 shrink-0">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#F4ECDF" strokeWidth="10" />
        <circle
          className="ov-ring"
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="#EB8517"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - percent / 100)}
          style={{ "--c": c } as CSSProperties}
        />
      </svg>
      <p className="absolute inset-0 flex items-center justify-center text-xl font-semibold tabular-nums text-[#3B2A14]">
        <CountUp value={percent} />%
      </p>
    </div>
  );
}

function SectionHead({ title, hint, href, link }: { title: string; hint?: string; href: string; link: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2 className="text-base font-semibold text-[#3B2A14]">{title}</h2>
        {hint && <p className="mt-0.5 text-xs text-[#7A6F65]">{hint}</p>}
      </div>
      <Link href={href} className="shrink-0 text-xs font-semibold text-[#B25E03] hover:underline">
        {link}
      </Link>
    </div>
  );
}

function Stat({
  href,
  label,
  value,
  hint,
  icon,
  accent = false,
}: {
  href: string;
  label: string;
  value: number;
  hint: string;
  icon: ReactNode;
  accent?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`reveal-item group flex flex-col rounded-3xl border p-4 transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-[#EB8517] sm:p-5 ${
        accent ? "border-[#F3DFC2] bg-[#FDF0DF]" : "border-[#EADFD0] bg-white"
      }`}
    >
      <div className="flex items-center justify-between">
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-xl text-[#EB8517] transition-colors duration-300 group-hover:bg-[#EB8517] group-hover:text-white ${
            accent ? "bg-white" : "bg-[#FDF0DF]"
          }`}
        >
          {icon}
        </span>
        <span className="text-[#C9B79F] transition-all duration-300 group-hover:-rotate-45 group-hover:text-[#EB8517]">
          <Arrow />
        </span>
      </div>
      <p className="mt-5 text-3xl font-semibold leading-none tabular-nums text-[#3B2A14]">
        <CountUp value={value} />
      </p>
      <p className="mt-2 text-sm font-medium text-[#3B2A14]">{label}</p>
      <p className="text-xs text-[#A89B8D]">{hint}</p>
    </Link>
  );
}

const CARD = "reveal-item rounded-3xl border border-[#EADFD0] bg-white p-5 sm:p-6";

async function OverviewContent() {
  if (!(await isAdmin())) redirect("/admin/login");

  const [catRows, mediaCount, postCount, recentMedia, recentPosts, galleryStamps, postStamps] =
    await Promise.all([
      sql`SELECT category, COUNT(*)::int AS n FROM gallery GROUP BY category`,
      sql`SELECT COUNT(*) FILTER (WHERE media_type <> 'video')::int AS photos,
                 COUNT(*) FILTER (WHERE media_type = 'video')::int AS videos
          FROM gallery`,
      sql`SELECT COUNT(*)::int AS total,
                 COUNT(*) FILTER (WHERE published)::int AS live,
                 COUNT(*) FILTER (WHERE COALESCE(excerpt, '') = '')::int AS no_excerpt
          FROM blog_posts`,
      sql`SELECT id, title, category, image_url, media_type FROM gallery ORDER BY created_at DESC LIMIT 6`,
      sql`SELECT id, title, published, created_at FROM blog_posts ORDER BY created_at DESC LIMIT 5`,
      sql`SELECT created_at FROM gallery WHERE created_at > now() - interval '16 days'`,
      sql`SELECT created_at FROM blog_posts WHERE created_at > now() - interval '16 days'`,
    ]);

  const now = new Date();
  const counts = new Map((catRows as unknown as CatRow[]).map((c) => [c.category, c.n]));
  const maxCat = Math.max(1, ...Array.from(counts.values()));
  const emptyCats = CATEGORIES.filter((c) => !counts.get(c.value));

  const photos = Number(mediaCount[0].photos);
  const videos = Number(mediaCount[0].videos);
  const totalPosts = Number(postCount[0].total);
  const livePosts = Number(postCount[0].live);
  const draftPosts = totalPosts - livePosts;
  const noExcerpt = Number(postCount[0].no_excerpt);
  const media = photos + videos;

  const mediaRows = recentMedia as unknown as MediaRow[];
  const postRows = recentPosts as unknown as PostRow[];

  const perDay = new Map<string, number>();
  for (const row of [...(galleryStamps as unknown as StampRow[]), ...(postStamps as unknown as StampRow[])]) {
    const key = dayKey.format(new Date(row.created_at));
    perDay.set(key, (perDay.get(key) ?? 0) + 1);
  }
  const days: ActivityDay[] = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(now.getTime() - (13 - i) * 86400000);
    const key = dayKey.format(d);
    return { key, label: dayLabel.format(d), short: dayShort.format(d), n: perDay.get(key) ?? 0 };
  });

  const checks: Check[] = [
    {
      ok: media > 0,
      title: media > 0 ? "Galeri sudah terisi" : "Galeri masih kosong",
      text: media > 0 ? `${media} file tampil di website` : "Pengunjung belum melihat hasil cetak",
      href: "/admin/gallery",
      cta: "Upload sekarang",
    },
    {
      ok: emptyCats.length === 0,
      title: emptyCats.length === 0 ? "Semua kategori terisi" : `${emptyCats.length} kategori kosong`,
      text: emptyCats.length === 0 ? "Setiap kategori punya foto" : emptyCats.map((c) => c.label).join(", "),
      href: "/admin/gallery",
      cta: "Tambah foto",
    },
    {
      ok: totalPosts > 0 && draftPosts === 0,
      title:
        totalPosts === 0
          ? "Belum ada artikel"
          : draftPosts === 0
          ? "Semua artikel terbit"
          : `${draftPosts} artikel masih draf`,
      text: totalPosts === 0 ? "Tulis artikel pertama" : draftPosts === 0 ? "Bisa dibaca pengunjung" : "Belum terlihat pengunjung",
      href: totalPosts === 0 ? "/admin/blog/new" : "/admin/blog",
      cta: totalPosts === 0 ? "Tulis artikel" : "Buka artikel",
    },
    {
      ok: totalPosts > 0 && noExcerpt === 0,
      title: noExcerpt === 0 && totalPosts > 0 ? "Ringkasan artikel lengkap" : "Ringkasan artikel belum lengkap",
      text:
        totalPosts === 0
          ? "Muncul setelah ada artikel"
          : noExcerpt === 0
          ? "Membantu pengunjung memilih bacaan"
          : `${noExcerpt} artikel belum punya ringkasan`,
      href: "/admin/blog",
      cta: "Lengkapi",
    },
  ];
  const okCount = checks.filter((c) => c.ok).length;
  const todo = checks.length - okCount;
  const percent = Math.round((okCount / checks.length) * 100);
  const greeting = greetingFor(Number(hourFormat.format(now)));
  const summary = `${media} foto & video dan ${livePosts} artikel sudah tampil di website. ${
    todo > 0 ? `Ada ${todo} hal yang bisa dirapikan.` : "Semuanya sudah rapi."
  }`;

  return (
    <Reveal className="space-y-4 sm:space-y-5">
      <style>{CSS}</style>

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3">
        <section className="reveal-item relative overflow-hidden rounded-3xl border border-[#F3DFC2] bg-[#FDF0DF] p-6 sm:p-8 lg:col-span-2 lg:p-10">
          <span aria-hidden="true" className="pointer-events-none absolute -right-8 -top-8 h-64 w-64 opacity-50" style={DOTS} />
          <div className="relative">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B25E03]">
              {todayFormat.format(now)}
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-[#3B2A14] sm:text-4xl">
              {greeting}, <span className="text-[#EB8517]">Admin</span>
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#6B6158] sm:text-base">{summary}</p>

            <div className="mt-7 flex flex-wrap gap-2.5">
              <Link
                href="/admin/gallery"
                className="inline-flex items-center gap-2 rounded-full bg-[#EB8517] px-5 py-2.5 text-sm font-semibold text-white transition active:scale-[0.97] hover:bg-[#C96F06]"
              >
                <Ico className="h-4 w-4">
                  <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
                </Ico>
                Upload foto atau video
              </Link>
              <Link
                href="/admin/blog/new"
                className="inline-flex items-center gap-2 rounded-full border border-[#EBDCC6] bg-white px-5 py-2.5 text-sm font-semibold text-[#B25E03] transition active:scale-[0.97] hover:border-[#EB8517]"
              >
                <Ico className="h-4 w-4">
                  <path d="M12 5v14M5 12h14" />
                </Ico>
                Tulis artikel
              </Link>
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1.5 px-2 py-2.5 text-sm font-semibold text-[#B25E03] hover:underline"
              >
                Lihat website
                <Ico className="h-4 w-4">
                  <path d="M7 17 17 7M8 7h9v9" />
                </Ico>
              </Link>
            </div>
          </div>
        </section>

        <section className={CARD}>
          <div className="flex items-center gap-4">
            <Ring percent={percent} />
            <div>
              <h2 className="text-base font-semibold text-[#3B2A14]">Kondisi website</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#7A6F65]">
                {okCount} dari {checks.length} hal sudah beres
              </p>
            </div>
          </div>
          <ul className="mt-5 space-y-1.5">
            {checks.map((c) => {
              const body = (
                <>
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      c.ok ? "border-[#EB8517] bg-[#EB8517] text-white" : "border-[#E2D4C1] bg-white"
                    }`}
                  >
                    {c.ok && (
                      <Ico className="h-3 w-3">
                        <path d="m5 12 5 5 9-10" />
                      </Ico>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[13px] font-semibold leading-snug ${c.ok ? "text-[#7A6F65]" : "text-[#3B2A14]"}`}>
                      {c.title}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-relaxed text-[#A89B8D]">{c.text}</span>
                    {!c.ok && (
                      <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#B25E03]">
                        {c.cta}
                        <Arrow className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>
                    )}
                  </span>
                </>
              );
              return (
                <li key={c.title}>
                  {c.ok ? (
                    <div className="flex items-start gap-3 rounded-xl px-3 py-2.5">{body}</div>
                  ) : (
                    <Link
                      href={c.href}
                      className="group flex items-start gap-3 rounded-xl bg-[#FDF0DF]/60 px-3 py-2.5 transition-colors hover:bg-[#FDF0DF]"
                    >
                      {body}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        <Stat
          href="/admin/gallery"
          label="Foto"
          value={photos}
          hint="Tampil di galeri"
          icon={
            <Ico>
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <circle cx="9" cy="10" r="1.5" />
              <path d="m21 16-5-5-8 8" />
            </Ico>
          }
        />
        <Stat
          href="/admin/gallery"
          label="Video"
          value={videos}
          hint="Tampil di galeri"
          icon={
            <Ico>
              <rect x="3" y="5" width="18" height="14" rx="3" />
              <path d="m10 9 5 3-5 3z" />
            </Ico>
          }
        />
        <Stat
          href="/admin/blog"
          label="Artikel terbit"
          value={livePosts}
          hint="Bisa dibaca pengunjung"
          icon={
            <Ico>
              <path d="M5 4h10l4 4v12H5z" />
              <path d="m9 14 2 2 4-4" />
            </Ico>
          }
        />
        <Stat
          href="/admin/blog"
          label="Draf"
          value={draftPosts}
          hint="Belum diterbitkan"
          accent={draftPosts > 0}
          icon={
            <Ico>
              <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
            </Ico>
          }
        />
      </div>

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3">
        <section className={`${CARD} lg:col-span-2`}>
          <div>
            <h2 className="text-base font-semibold text-[#3B2A14]">Aktivitas 14 hari</h2>
            <p className="mt-0.5 text-xs text-[#7A6F65]">Foto, video, dan artikel yang ditambahkan</p>
          </div>
          <div className="mt-5">
            <ActivityChart days={days} />
          </div>
        </section>

        <section className={CARD}>
          <SectionHead title="Sebaran galeri" hint="File per kategori" href="/admin/gallery" link="Kelola" />
          <ul className="mt-5 space-y-3.5">
            {CATEGORIES.map((c, i) => {
              const n = counts.get(c.value) ?? 0;
              return (
                <li key={c.value}>
                  <Link href="/admin/gallery" className="group block">
                    <span className="flex items-baseline justify-between gap-3 text-xs">
                      <span className={n ? "font-medium text-[#3B2A14]" : "text-[#A89B8D]"}>{c.label}</span>
                      <span className="tabular-nums text-[#7A6F65]">{n || "Kosong"}</span>
                    </span>
                    <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-[#F4ECDF]">
                      <span
                        className="ov-bar block h-full rounded-full bg-[#EB8517] transition-[filter] duration-300 group-hover:brightness-90"
                        style={{ width: `${n ? Math.max(8, (n / maxCat) * 100) : 0}%`, animationDelay: `${i * 80}ms` }}
                      />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3">
        <section className={`${CARD} lg:col-span-2`}>
          <SectionHead title="Foto & video terbaru" href="/admin/gallery" link="Kelola galeri" />
          {mediaRows.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-[#DCCBB4] bg-[#FDF8F0] px-5 py-10 text-center text-sm text-[#7A6F65]">
              Belum ada foto atau video.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {mediaRows.map((m) => (
                <Link key={m.id} href="/admin/gallery" className="group block min-w-0">
                  <div className="aspect-square overflow-hidden rounded-2xl border border-[#EADFD0] transition-colors duration-300 group-hover:border-[#EB8517]">
                    <div className="h-full w-full transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none">
                      <MediaTile url={m.image_url} alt={m.title} video={m.media_type === "video"} />
                    </div>
                  </div>
                  <p className="mt-2 truncate text-[11px] font-semibold text-[#3B2A14]">{m.title}</p>
                  <p className="truncate text-[10px] text-[#A89B8D]">{categoryLabel(m.category)}</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className={CARD}>
          <SectionHead title="Artikel terbaru" href="/admin/blog" link="Kelola blog" />
          {postRows.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-[#DCCBB4] bg-[#FDF8F0] px-5 py-10 text-center text-sm text-[#7A6F65]">
              Belum ada artikel.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[#F4ECDF]">
              {postRows.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/admin/blog/${p.id}`}
                    className="group -mx-2 flex items-center justify-between gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-[#FDF0DF]/60"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-[#3B2A14] transition-colors group-hover:text-[#B25E03]">
                        {p.title}
                      </span>
                      <span className="mt-0.5 block text-[11px] tabular-nums text-[#A89B8D]">
                        {dateFormat.format(new Date(p.created_at))}
                      </span>
                    </span>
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
    <div className="space-y-4 sm:space-y-5">
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3">
        <Skeleton className="h-[260px] lg:col-span-2" />
        <Skeleton className="h-[260px]" />
      </div>
      <Skeleton className="h-[150px]" />
      <Skeleton className="h-[300px]" />
    </div>
  );
}

export default function OverviewPage() {
  return (
    <div className="mx-auto max-w-6xl overflow-x-clip px-5 pb-20 pt-8 lg:px-10 lg:pt-12">
      <Suspense fallback={<OverviewSkeleton />}>
        <OverviewContent />
      </Suspense>
    </div>
  );
}