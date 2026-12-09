import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { sql } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { parsePostForm, isUniqueViolation } from "@/lib/blog";
import { uploadImage, validateImage } from "@/lib/upload";

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const parsed = parsePostForm(form);
    if (!parsed.data) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    const { title, slug, excerpt, content, published } = parsed.data;

    let thumbUrl: string | null = null;
    let thumbId: string | null = null;

    const file = form.get("file");
    if (file instanceof File && file.size > 0) {
      const problem = validateImage(file);
      if (problem) return NextResponse.json({ error: problem }, { status: 400 });
      const uploaded = await uploadImage(file, "sadaya/blog");
      thumbUrl = uploaded.secure_url;
      thumbId = uploaded.public_id;
    }

    try {
      const rows = await sql`
        INSERT INTO blog_posts (title, slug, excerpt, content, published, thumbnail_url, thumbnail_public_id)
        VALUES (${title}, ${slug}, ${excerpt}, ${content}, ${published}, ${thumbUrl}, ${thumbId})
        RETURNING id
      `;
      return NextResponse.json({ ok: true, id: rows[0].id });
    } catch (dbError) {
      if (thumbId) await cloudinary.uploader.destroy(thumbId).catch(() => {});
      if (isUniqueViolation(dbError)) {
        return NextResponse.json(
          { error: "Slug sudah dipakai artikel lain. Ubah slug-nya." },
          { status: 409 }
        );
      }
      throw dbError;
    }
  } catch (error) {
    console.error("Create post error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan di server" }, { status: 500 });
  }
}