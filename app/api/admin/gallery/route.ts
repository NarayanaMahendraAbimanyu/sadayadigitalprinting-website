import { NextResponse } from "next/server";
import type { UploadApiResponse } from "cloudinary";
import cloudinary from "@/lib/cloudinary";
import { sql } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { CATEGORY_VALUES } from "@/lib/categories";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 4 * 1024 * 1024; // 4 MB (batas request di Vercel sekitar 4,5 MB)

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const title = String(form.get("title") ?? "").trim();
    const category = String(form.get("category") ?? "");
    const file = form.get("file");

    if (!title || title.length > 120) {
      return NextResponse.json(
        { error: "Judul wajib diisi (maksimal 120 karakter)" },
        { status: 400 }
      );
    }
    if (!CATEGORY_VALUES.includes(category)) {
      return NextResponse.json({ error: "Kategori tidak valid" }, { status: 400 });
    }
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "File foto wajib dipilih" }, { status: 400 });
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Format harus JPG, PNG, atau WebP" },
        { status: 400 }
      );
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "Ukuran foto maksimal 4 MB" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const uploaded = await new Promise<UploadApiResponse>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          { folder: "sadaya/gallery", resource_type: "image" },
          (error, result) => {
            if (error || !result) {
              reject(error ?? new Error("Upload ke Cloudinary gagal"));
              return;
            }
            resolve(result);
          }
        )
        .end(buffer);
    });

    try {
      await sql`
        INSERT INTO gallery (title, category, image_url, public_id)
        VALUES (${title}, ${category}, ${uploaded.secure_url}, ${uploaded.public_id})
      `;
    } catch (dbError) {
      // kalau simpan ke database gagal, hapus lagi fotonya dari Cloudinary
      await cloudinary.uploader.destroy(uploaded.public_id).catch(() => {});
      throw dbError;
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan di server saat mengupload" },
      { status: 500 }
    );
  }
}