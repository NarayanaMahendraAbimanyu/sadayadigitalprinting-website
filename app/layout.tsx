import { Suspense } from "react";
import type { ReactNode } from "react";
import { Poppins } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/site/SmoothScroll";
import ScrollReset from "@/components/site/ScrollReset";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={poppins.variable}>
      <body>
        <SmoothScroll />
        <Suspense fallback={null}>
          <ScrollReset />
        </Suspense>
        {children}
      </body>
    </html>
  );
}