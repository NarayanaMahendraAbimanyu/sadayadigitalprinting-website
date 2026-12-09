"use client";

import { useRef, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import whiteLogoSadaya from "../../public/img/whitelogosadaya.png";
import orangeLogoSadaya from "../../public/img/orangeLogoSadaya.png"

type IconName = "home" | "gallery" | "blog";

const GROUPS: {
  label: string;
  items: { href: string; label: string; hint: string; icon: IconName }[];
}[] = [
  {
    label: "Utama",
    items: [
      { href: "/admin", label: "Ringkasan", hint: "Gambaran isi website", icon: "home" },
    ],
  },
  {
    label: "Konten",
    items: [
      { href: "/admin/gallery", label: "Galeri", hint: "Foto hasil cetak", icon: "gallery" },
      { href: "/admin/blog", label: "Blog", hint: "Artikel tips & panduan", icon: "blog" },
    ],
  },
];

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg
      className="h-[18px] w-[18px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function NavIcon({ name }: { name: IconName }) {
  if (name === "home") {
    return (
      <Svg>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </Svg>
    );
  }
  if (name === "gallery") {
    return (
      <Svg>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <circle cx="9" cy="10" r="1.5" />
        <path d="m21 16-5-5-8 8" />
      </Svg>
    );
  }
  return (
    <Svg>
      <path d="M5 4h10l4 4v12H5z" />
      <path d="M14 4v5h5M8 13h8M8 17h5" />
    </Svg>
  );
}

function isActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(href + "/");
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="px-6 pb-8 pt-7" data-nav>
        <Image
          src={whiteLogoSadaya}
          alt="Logo Sadaya"
          className="h-auto w-36 object-contain"
          priority
        />
        <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#FFFFFF]">
          Panel Admin
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3" aria-label="Menu admin">
        {GROUPS.map((group) => (
          <div key={group.label} className="mb-5">
            <p
              className="px-3 pb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[#FFFFFF]/80"
              data-nav
            >
              {group.label}
            </p>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href} data-nav>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={`group relative flex items-center gap-3 rounded-md px-3 py-2.5 transition-colors ${
                        active
                          ? "bg-white/[0.15] text-white"
                          : "text-[#FFFFFF] hover:bg-white/[0.1] hover:text-white"
                      }`}
                    >
                      {active && (
                        <span className="absolute inset-y-2 left-0 w-[3px] rounded-r bg-[#FFFFFF]" />
                      )}
                      <span
                        className={
                          active
                            ? "text-[#FFFFFF]"
                            : "text-[#FFFFFF]/80 transition-colors group-hover:text-[#FFFFFF]"
                        }
                      >
                        <NavIcon name={item.icon} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium leading-tight">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] leading-tight text-white/75">
                          {item.hint}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-1 border-t border-white/10 p-3" data-nav>
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-white/[0.1] hover:text-white"
        >
          <Svg>
            <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
          </Svg>
          Lihat Website
        </Link>
        <button
          type="button"
          onClick={logout}
          disabled={loading}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-white/[0.1] hover:text-white disabled:opacity-60"
        >
          <Svg>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          </Svg>
          Keluar
        </button>
      </div>
    </div>
  );
}

export default function Sidebar() {
  const [open, setOpen] = useState(false);
  const desktop = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from("[data-nav]", {
        x: -18,
        opacity: 0,
        duration: 0.7,
        stagger: 0.07,
        ease: "power3.out",
        delay: 0.1,
      });
    },
    { scope: desktop }
  );

  return (
    <>
      <aside
        ref={desktop}
        className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-[#EB8717] lg:block"
      >
        <SidebarBody />
      </aside>
      
      <div className="fixed inset-x-0 top-0 z-30 flex h-18 items-center justify-between border-b border-[#EADFD0] bg-[#FBF5EC]/90 px-4 backdrop-blur sm:px-6 lg:hidden">
        <Image
          src={orangeLogoSadaya}
          alt="Logo Sadaya"
          className="h-auto w-32 object-contain"
          priority
        />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Buka menu"
          className="rounded-md border border-[#E2D4C1] bg-white p-2 text-[#5C5148]"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </div>

      <div className={`fixed inset-0 z-40 lg:hidden ${open ? "" : "pointer-events-none"}`}>
        <div
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-[#1F1A17]/50 transition-opacity duration-300 ${
            open ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          data-lenis-prevent
          aria-hidden={!open}
          className={`absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-[#EB8717] transition-transform duration-300 ease-out sm:w-80 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <SidebarBody onNavigate={() => setOpen(false)} />
        </aside>
      </div>
    </>
  );
}