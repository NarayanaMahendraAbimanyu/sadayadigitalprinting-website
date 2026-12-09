import type { ReactNode } from "react";
import { Poppins } from "next/font/google";
import LenisProvider from "./LenisProvider";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${poppins.className} min-h-screen bg-[#FBF5EC] text-[#1F1A17] antialiased`}
    >
      <LenisProvider>{children}</LenisProvider>
    </div>
  );
}