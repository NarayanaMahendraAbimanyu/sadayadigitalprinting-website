"use client";

import { useState } from "react";

const FAQS = [
  {
    q: "Berapa lama proses cetaknya?",
    a: "Untuk print dan stiker biasanya selesai di hari yang sama. Banner, spanduk, dan signage umumnya 1 sampai 3 hari kerja tergantung antrean dan ukuran. Kabari kami kalau kamu punya tenggat, nanti kami atur.",
  },
  {
    q: "Berapa harga cetak banner atau spanduk?",
    a: "Harga dihitung per meter persegi dan tergantung bahan. Kirim ukuran dan bahan yang kamu mau lewat WhatsApp, kami berikan penawaran yang jelas tanpa biaya tersembunyi.",
  },
  {
    q: "Apakah bisa dibantu desainnya?",
    a: "Bisa. Kalau kamu belum punya desain, ceritakan kebutuhannya dan kami bantu buatkan. Kalau sudah punya, kami cek dulu supaya hasil cetaknya rapi.",
  },
  {
    q: "File desain harus berformat apa?",
    a: "Paling aman PDF, AI, CDR, atau PNG/JPG dengan resolusi tinggi. Kalau ragu, kirim saja file yang ada, kami periksa dulu sebelum dicetak.",
  },
  {
    q: "Apakah ada minimal pemesanan?",
    a: "Tidak ada minimal untuk kebanyakan layanan, satu lembar atau satu banner pun kami layani. Untuk produk tertentu seperti kartu nama, harga lebih hemat kalau jumlahnya lebih banyak.",
  },
  {
    q: "Bisa kirim ke luar kota atau antar ke lokasi?",
    a: "Bisa. Pesanan dapat diantar lewat kurir atau ojek online di sekitar Surabaya, dan dikirim ke luar kota dengan ekspedisi. Ongkir menyesuaikan ukuran dan tujuan.",
  },
  {
    q: "Bagaimana cara pembayarannya?",
    a: "Setelah penawaran disetujui, pembayaran bisa lewat transfer bank atau tunai saat ambil. Untuk pesanan besar, kami biasanya meminta uang muka terlebih dahulu.",
  },
  {
    q: "Apakah bisa melihat contoh hasil cetak dulu?",
    a: "Tentu. Lihat halaman Galeri untuk contoh hasil produksi kami, atau minta contoh bahan lewat WhatsApp sebelum kamu memutuskan.",
  },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl">
      <ul className="divide-y divide-[#EADFD0] overflow-hidden rounded-2xl border border-[#EADFD0] bg-white">
        {FAQS.map((item, i) => {
          const isOpen = open === i;
          return (
            <li key={item.q}>
              <h3>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-${i}`}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#FDF8F0] sm:px-6 sm:py-5"
                >
                  <span
                    className={`text-sm font-normal sm:text-base ${
                      isOpen ? "text-[#B25E03]" : "text-[#212121]"
                    }`}
                  >
                    {item.q}
                  </span>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                      isOpen ? "bg-[#EB8517] text-white" : "bg-[#FDF0DF] text-[#EB8517]"
                    }`}
                  >
                    <svg
                      className={`h-3.5 w-3.5 transition-transform duration-300 ${
                        isOpen ? "rotate-45" : ""
                      }`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </button>
              </h3>
              <div
                id={`faq-${i}`}
                role="region"
                className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="px-5 pb-3 text-sm mt-3 leading-relaxed text-[#6B6158] sm:px-6">
                    {item.a}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}