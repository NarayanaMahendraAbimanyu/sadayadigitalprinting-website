const NUMBER = process.env.NEXT_PUBLIC_WA_NUMBER;

export const hasWhatsApp = Boolean(NUMBER);

export function waHref(message: string): string {
  if (!NUMBER) return "/kontak";
  return `https://wa.me/${NUMBER}?text=${encodeURIComponent(message)}`;
}