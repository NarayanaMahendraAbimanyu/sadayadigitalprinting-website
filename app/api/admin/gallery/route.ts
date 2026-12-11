import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { sql } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { CATEGORY_VALUES } from "@/lib/categories";

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => null);
    const title = String(body?.title ?? "").trim();
    const category = String(body?.category ?? "");
    const publicId = String(body?.publicId ?? "");
    const resourceType = body?.resourceType === "video" ? "video" : "image";
    const orientation = body?.orientation === "landscape" ? "landscape" : "portrait";

    if (!title || title.length > 120) {
      return NextResponse.json(
        { error: "Judul wajib diisi (maksimal 120 karakter)" },
        { status: 400 }
      );
    }
    if (!CATEGORY_VALUES.includes(category)) {
      return NextResponse.json({ error: "Kategori tidak valid" }, { status: 400 });
    }
    if (!publicId.startsWith("sadaya/gallery/")) {
      return NextResponse.json({ error: "File tidak valid" }, { status: 400 });
    }

    let secureUrl: string;
    try {
      const resource = await cloudinary.api.resource(publicId, {
        resource_type: resourceType,
      });
      secureUrl = resource.secure_url as string;
    } catch {
      return NextResponse.json(
        { error: "File tidak ditemukan di Cloudinary" },
        { status: 400 }
      );
    }

    try {
      await sql`
        INSERT INTO gallery (title, category, image_url, public_id, media_type, orientation)
        VALUES (${title}, ${category}, ${secureUrl}, ${publicId}, ${resourceType}, ${orientation})
      `;
    } catch (dbError) {
      await cloudinary.uploader
        .destroy(publicId, { resource_type: resourceType })
        .catch(() => {});
      throw dbError;
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Register media error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan di server" }, { status: 500 });
  }
}