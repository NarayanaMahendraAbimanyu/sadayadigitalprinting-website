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