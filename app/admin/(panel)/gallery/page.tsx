import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import PageHeader from "@/app/admin/PageHeader";
import UploadForm from "@/app/admin/UploadForm";
import GalleryGrid from "@/app/admin/GalleryGrid";
import type { GalleryRow } from "@/app/admin/GalleryGrid";
import { Skeleton } from "@/app/admin/Skeleton";

type DbRow = {
  id: number;
  title: string;
  category: string;
  image_url: string;
  media_type: string;
  orientation: string;
  created_at: string | Date;
};

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

async function GalleryContent() {
  if (!(await isAdmin())) redirect("/admin/login");

  const rows = (await sql`
    SELECT id, title, category, image_url, media_type, orientation, created_at
    FROM gallery
    ORDER BY created_at DESC
  `) as unknown as DbRow[];

  const items: GalleryRow[] = rows.map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    image_url: r.image_url,
    media_type: r.media_type === "video" ? "video" : "image",
    orientation: r.orientation === "landscape" ? "landscape" : "portrait",
    date: dateFormat.format(new Date(r.created_at)),
  }));

  return (
    <div className="mt-10 grid items-start gap-8 xl:grid-cols-[380px_1fr]">
      <div className="xl:sticky xl:top-8">
        <UploadForm />
      </div>
      <GalleryGrid items={items} />
    </div>
  );
}

function GallerySkeleton() {
  return (
    <div className="mt-10 grid gap-8 xl:grid-cols-[380px_1fr]">
      <Skeleton className="h-[520px]" />
      <Skeleton className="h-[520px]" />
    </div>
  );
}

export default function GalleryPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-20 pt-8 lg:px-10 lg:pt-12">
      <PageHeader
        eyebrow="Galeri"
        title="Galeri hasil cetak"
        description="Foto yang diupload di sini langsung tampil di halaman Galeri website."
      />
      <Suspense fallback={<GallerySkeleton />}>
        <GalleryContent />
      </Suspense>
    </div>
  );
}