export type ServiceCategory = {
  value: string;
  label: string;
  short: string;
  items: string[];
};

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    value: "banner",
    label: "Banner & Display",
    short: "Banner & Display",
    items: ["Banner / Spanduk", "X Banner", "Roll Up Banner", "Backwall 3x3 & 3x4"],
  },
  {
    value: "stiker",
    label: "Stiker",
    short: "Stiker",
    items: ["Sticker UV", "Sticker Chromo", "Cutting Sticker", "Branding Mobil"],
  },
  {
    value: "cetak-kertas",
    label: "Cetak Kertas",
    short: "Cetak Kertas",
    items: ["Art Paper", "Kartu Nama"],
  },
  {
    value: "media-lain",
    label: "Media Cetak Lain",
    short: "Media Cetak Lain",
    items: ["Canvas", "Backlite", "UV Roll", "Vinyl A3+"],
  },
  {
    value: "signage",
    label: "Signage & Akrilik",
    short: "Signage & Akrilik",
    items: ["Neon Box", "Letter Timbul", "Cutting Acrylic"],
  },
];

import { slugify } from "@/lib/slug";

export function serviceSlug(name: string): string {
  return slugify(name);
}

export function findService(
  categorySlug: string,
  serviceSlugValue: string
): { category: ServiceCategory; item: string } | null {
  const category = SERVICE_CATEGORIES.find((c) => c.value === categorySlug);
  if (!category) return null;

  const item = category.items.find((i) => serviceSlug(i) === serviceSlugValue);
  if (!item) return null;

  return { category, item };
}

export const CATEGORY_INTRO: Record<string, string> = {
  banner: "Cocok untuk promosi toko, acara, dan pemasangan outdoor.",
  stiker: "Cocok untuk branding kendaraan, kemasan, dan identitas usaha.",
  "cetak-kertas": "Cocok untuk kebutuhan dokumen dan identitas usaha sehari-hari.",
  "media-lain": "Cocok untuk kebutuhan pameran, dekorasi, dan media promosi tahan lama.",
  signage: "Cocok untuk papan nama usaha dan penanda ruang yang menonjol.",
};