export const CATEGORIES = [
  { value: "banner", label: "Banner & Display" },
  { value: "stiker", label: "Stiker" },
  { value: "cetak-kertas", label: "Cetak Kertas" },
  { value: "media-lain", label: "Media Cetak Lain" },
  { value: "signage", label: "Signage & Akrilik" },
] as const;

export const CATEGORY_VALUES: string[] = CATEGORIES.map((c) => c.value);

export function categoryLabel(value: string): string {
  return CATEGORIES.find((c) => c.value === value)?.label ?? value;
}