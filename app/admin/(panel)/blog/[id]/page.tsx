import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import PageHeader from "@/app/admin/PageHeader";
import PostForm from "@/app/admin/PostForm";
import { Skeleton } from "@/app/admin/Skeleton";

async function EditPostContent({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");

  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) notFound();

  const rows = await sql`
    SELECT id, title, slug, excerpt, content, thumbnail_url, published
    FROM blog_posts
    WHERE id = ${numericId}
  `;
  if (rows.length === 0) notFound();

  const row = rows[0];
  return (
    <PostForm
      post={{
        id: Number(row.id),
        title: String(row.title),
        slug: String(row.slug),
        excerpt: String(row.excerpt ?? ""),
        content: String(row.content),
        thumbnail_url: (row.thumbnail_url as string | null) ?? null,
        published: Boolean(row.published),
      }}
    />
  );
}

export default function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-20 pt-8 lg:px-10 lg:pt-12">
      <PageHeader
        eyebrow="Blog"
        title="Edit artikel"
        description="Perubahan langsung tampil di website setelah disimpan."
      />
      <Suspense fallback={<Skeleton className="mt-10 h-[520px]" />}>
        <EditPostContent params={params} />
      </Suspense>
    </div>
  );
}