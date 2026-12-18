import { Suspense } from "react";
import type { ReactNode } from "react";
import { Poppins } from "next/font/google";
import Navbar from "@/components/site/Navbar";
import ScrollRefresh from "@/components/site/ScrollRefresh";
import Footer from "@/components/site/Footer";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export default function LayananLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${poppins.className} min-h-screen bg-white text-[#1F1A17] antialiased`}
    >
      <Suspense fallback={<div className="h-[72px] border-b border-[#EADFD0] bg-white" />}>
        <Navbar />
      </Suspense>
      <ScrollRefresh />
      {children}
      <Footer />
    </div>
  );
}