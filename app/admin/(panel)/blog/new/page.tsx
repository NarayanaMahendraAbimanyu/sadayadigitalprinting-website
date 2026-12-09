import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import PageHeader from "@/app/admin/PageHeader";
import PostForm from "@/app/admin/PostForm";
import { Skeleton } from "@/app/admin/Skeleton";

async function NewPostContent() {
  if (!(await isAdmin())) redirect("/admin/login");
  return <PostForm />;
}

export default function NewPostPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-20 pt-8 lg:px-10 lg:pt-12">
      <PageHeader
        eyebrow="Blog"
        title="Tulis artikel"
        description="Artikel tersimpan sebagai draf sampai kamu menyalakan tombol terbit."
      />
      <Suspense fallback={<Skeleton className="mt-10 h-[520px]" />}>
        <NewPostContent />
      </Suspense>
    </div>
  );
}