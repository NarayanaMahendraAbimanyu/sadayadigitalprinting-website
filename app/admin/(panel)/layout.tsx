import { Suspense } from "react";
import type { ReactNode } from "react";
import Sidebar from "@/app/admin/Sidebar";

export const metadata = {
  title: "Admin Sadaya",
  robots: { index: false, follow: false },
};

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="lg:pl-64">
      <Suspense
        fallback={
          <div className="fixed inset-y-0 left-0 hidden w-64 bg-[#1F1A17] lg:block" />
        }
      >
        <Sidebar />
      </Suspense>
      <main className="min-h-screen pt-14 lg:pt-0">{children}</main>
    </div>
  );
}