import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { sql } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { parsePostForm, isUniqueViolation } from "@/lib/blog";
import { uploadImage, validateImage } from "@/lib/upload";

type Ctx = { params: Promise<{ id: string }> };

async function readId(params: Ctx["params"]): Promise<number | null> {
  const { id } = await params;
  const n = Number(id);
  return Number.isInteger(n) ? n : null;
}

const unauthorized = () =>
  NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });

// Simpan perubahan artikel
export async function PUT(request: Request, { params }: Ctx) {
  if (!(await isAdmin())) return unauthorized();

  try {
    const id = await readId(params);
    if (id === null) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    const form = await request.formData();
    const parsed = parsePostForm(form);
    if (!parsed.data) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    const { title, slug, excerpt, content, published } = parsed.data;

    const existing = await sql`
      SELECT thumbnail_url, thumbnail_public_id FROM blog_posts WHERE id = ${id}
    `;
    if (existing.length === 0) {
      return NextResponse.json({ error: "Artikel tidak ditemukan" }, { status: 404 });
    }

    const oldThumbId = (existing[0].thumbnail_public_id as string | null) ?? null;
    let thumbUrl = (existing[0].thumbnail_url as string | null) ?? null;
    let thumbId = oldThumbId;
    let newUploadId: string | null = null;

    const file = form.get("file");
    if (file instanceof File && file.size > 0) {
      const problem = validateImage(file);
      if (problem) return NextResponse.json({ error: problem }, { status: 400 });
      const uploaded = await uploadImage(file, "sadaya/blog");
      thumbUrl = uploaded.secure_url;
      thumbId = uploaded.public_id;
      newUploadId = uploaded.public_id;
    } else if (form.get("removeThumbnail") === "true") {
      thumbUrl = null;
      thumbId = null;
    }

    try {
      await sql`
        UPDATE blog_posts
        SET title = ${title},
            slug = ${slug},
            excerpt = ${excerpt},
            content = ${content},
            published = ${published},
            thumbnail_url = ${thumbUrl},
            thumbnail_public_id = ${thumbId}
        WHERE id = ${id}
      `;
    } catch (dbError) {
      if (newUploadId) await cloudinary.uploader.destroy(newUploadId).catch(() => {});
      if (isUniqueViolation(dbError)) {
        return NextResponse.json(
          { error: "Slug sudah dipakai artikel lain. Ubah slug-nya." },
          { status: 409 }
        );
      }
      throw dbError;
    }

    if (oldThumbId && oldThumbId !== thumbId) {
      await cloudinary.uploader.destroy(oldThumbId).catch(() => {});
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Update post error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan di server" }, { status: 500 });
  }
}

// Terbitkan atau jadikan draf
export async function PATCH(request: Request, { params }: Ctx) {
  if (!(await isAdmin())) return unauthorized();

  try {
    const id = await readId(params);
    if (id === null) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body.published !== "boolean") {
      return NextResponse.json({ error: "Permintaan tidak valid" }, { status: 400 });
    }

    const rows = await sql`
      UPDATE blog_posts SET published = ${body.published} WHERE id = ${id} RETURNING id
    `;
    if (rows.length === 0) {
      return NextResponse.json({ error: "Artikel tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Toggle post error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan di server" }, { status: 500 });
  }
}

// Hapus artikel (thumbnail di Cloudinary ikut terhapus)
export async function DELETE(_request: Request, { params }: Ctx) {
  if (!(await isAdmin())) return unauthorized();

  try {
    const id = await readId(params);
    if (id === null) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    const rows = await sql`SELECT thumbnail_public_id FROM blog_posts WHERE id = ${id}`;
    if (rows.length === 0) {
      return NextResponse.json({ error: "Artikel tidak ditemukan" }, { status: 404 });
    }

    const thumbId = rows[0].thumbnail_public_id as string | null;
    if (thumbId) await cloudinary.uploader.destroy(thumbId).catch(() => {});
    await sql`DELETE FROM blog_posts WHERE id = ${id}`;

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete post error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan di server" }, { status: 500 });
  }
}