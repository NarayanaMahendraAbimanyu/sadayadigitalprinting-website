import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import PageHeader from "@/app/admin/PageHeader";
import BlogManager from "@/app/admin/BlogManager";
import type { PostListRow } from "@/app/admin/BlogManager";
import { Skeleton } from "@/app/admin/Skeleton";

type DbRow = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  thumbnail_url: string | null;
  published: boolean;
  created_at: string | Date;
};

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

async function BlogContent() {
  if (!(await isAdmin())) redirect("/admin/login");

  const rows = (await sql`
    SELECT id, title, slug, excerpt, thumbnail_url, published, created_at
    FROM blog_posts
    ORDER BY created_at DESC
  `) as unknown as DbRow[];

  const posts: PostListRow[] = rows.map((r) => ({
    id: r.id,
    title: r.title,
    slug: r.slug,
    excerpt: r.excerpt ?? "",
    thumbnail_url: r.thumbnail_url,
    published: r.published,
    date: dateFormat.format(new Date(r.created_at)),
  }));

  return (
    <div className="mt-8 sm:mt-10">
      <BlogManager posts={posts} />
    </div>
  );
}

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-6xl overflow-x-clip px-5 pb-20 pt-8 lg:px-10 lg:pt-12">
      <PageHeader
        eyebrow="Blog"
        title="Tips & panduan cetak"
        description="Tulis, terbitkan, dan rapikan artikel yang tampil di halaman Blog."
        action={
          <Link
            href="/admin/blog/new"
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#E8820C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C96F06] sm:w-auto"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            Tulis artikel
          </Link>
        }
      />
      <Suspense fallback={<Skeleton className="mt-10 h-[360px]" />}>
        <BlogContent />
      </Suspense>
    </div>
  );
}