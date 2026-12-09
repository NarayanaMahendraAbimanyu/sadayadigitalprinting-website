import type { UploadApiResponse } from "cloudinary";
import cloudinary from "@/lib/cloudinary";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 4 * 1024 * 1024; // 4 MB

export function validateImage(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Format harus JPG, PNG, atau WebP";
  }
  if (file.size > MAX_IMAGE_SIZE) return "Ukuran foto maksimal 4 MB";
  return null;
}

export async function uploadImage(file: File, folder: string): Promise<UploadApiResponse> {
  const buffer = Buffer.from(await file.arrayBuffer());
  return new Promise<UploadApiResponse>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder, resource_type: "image" }, (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Upload ke Cloudinary gagal"));
          return;
        }
        resolve(result);
      })
      .end(buffer);
  });
}