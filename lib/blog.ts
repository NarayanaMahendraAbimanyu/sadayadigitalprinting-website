import { slugify } from "@/lib/slug";

export type PostInput = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  published: boolean;
};

export function parsePostForm(
  form: FormData
): { data: PostInput; error?: undefined } | { data?: undefined; error: string } {
  const title = String(form.get("title") ?? "").trim();
  const content = String(form.get("content") ?? "").trim();
  const excerpt = String(form.get("excerpt") ?? "").trim();
  const rawSlug = String(form.get("slug") ?? "").trim();
  const published = String(form.get("published") ?? "false") === "true";

  if (!title || title.length > 150) {
    return { error: "Judul wajib diisi (maksimal 150 karakter)" };
  }
  if (!content) return { error: "Isi artikel wajib diisi" };
  if (content.length > 50000) return { error: "Isi artikel terlalu panjang" };
  if (excerpt.length > 300) return { error: "Ringkasan maksimal 300 karakter" };

  const slug = slugify(rawSlug || title);
  if (!slug) return { error: "Slug tidak valid" };

  return { data: { title, slug, excerpt, content, published } };
}

// Kode error PostgreSQL untuk data duplikat (slug sudah dipakai)
export function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "23505"
  );
}