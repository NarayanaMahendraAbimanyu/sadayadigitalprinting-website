import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { isAdmin } from "@/lib/auth";

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const resourceType = body?.resourceType === "video" ? "video" : "image";
  const timestamp = Math.round(Date.now() / 1000);
  const folder = "sadaya/gallery";

  const signature = cloudinary.utils.api_sign_request(
    { folder, timestamp },
    process.env.CLOUDINARY_API_SECRET as string
  );

  return NextResponse.json({
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    timestamp,
    signature,
    folder,
    resourceType,
  });
}