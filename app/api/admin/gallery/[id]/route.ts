import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { sql } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { findService } from "@/lib/services";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    const body = await request.json().catch(() => null);
    const raw = body?.service ? String(body.service) : "";

    const rows = await sql`SELECT category FROM gallery WHERE id = ${numericId}`;
    if (rows.length === 0) {
      return NextResponse.json({ error: "File tidak ditemukan" }, { status: 404 });
    }

    const service = raw && findService(rows[0].category as string, raw) ? raw : null;
    if (raw && !service) {
      return NextResponse.json({ error: "Layanan tidak valid" }, { status: 400 });
    }

    await sql`UPDATE gallery SET service = ${service} WHERE id = ${numericId}`;
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Update service error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan di server" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Ctx) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    const rows = await sql`
      SELECT public_id, media_type FROM gallery WHERE id = ${numericId}
    `;
    if (rows.length === 0) {
      return NextResponse.json({ error: "File tidak ditemukan" }, { status: 404 });
    }

    const resourceType = rows[0].media_type === "video" ? "video" : "image";
    await cloudinary.uploader.destroy(rows[0].public_id as string, {
      resource_type: resourceType,
    });
    await sql`DELETE FROM gallery WHERE id = ${numericId}`;

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan di server saat menghapus" },
      { status: 500 }
    );
  }
}