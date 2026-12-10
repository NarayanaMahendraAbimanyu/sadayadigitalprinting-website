"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import whiteLogoSadaya from "../../public/img/whitelogosadaya.png";
import orangeLogoSadaya from "../../public/img/orangeLogoSadaya.png";
import LogoutDialog from "./LogoutDialog";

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

function Svg({ children, size = "h-[18px] w-[18px]" }: { children: ReactNode; size?: string }) {
  return (
    <svg
      className={size}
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

function NavIcon({ name, size }: { name: IconName; size?: string }) {
  if (name === "home") {
    return (
      <Svg size={size}>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </Svg>
    );
  }
  if (name === "gallery") {
    return (
      <Svg size={size}>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <circle cx="9" cy="10" r="1.5" />
        <path d="m21 16-5-5-8 8" />
      </Svg>
    );
  }
  return (
    <Svg size={size}>
      <path d="M5 4h10l4 4v12H5z" />
      <path d="M14 4v5h5M8 13h8M8 17h5" />
    </Svg>
  );
}

function isActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(href + "/");
}

function DesktopBody({ onLogout }: { onLogout: () => void }) {
  const pathname = usePathname();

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
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-white/[0.1] hover:text-white"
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

function MobileSheet({
  onNavigate,
  onLogout,
}: {
  onNavigate: () => void;
  onLogout: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="px-5 pb-6 pt-3">
      <div className="mx-auto h-1.5 w-10 rounded-full bg-[#E2D4C1]" />

      <div className="mt-5 flex items-center justify-between">
        <p className="text-xl font-semibold text-[#1F1A17]">Menu admin</p>
        <button
          type="button"
          onClick={onNavigate}
          aria-label="Tutup menu"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FDF0DF] text-[#EB8517]"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <nav className="mt-4 space-y-4" aria-label="Menu admin">
        {GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-1 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A89B8D]">
              {group.label}
            </p>
            <ul className="space-y-2">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3.5 rounded-2xl border p-3.5 transition-colors ${
                        active
                          ? "border-[#EB8517] bg-[#FDF0DF]"
                          : "border-[#EFE6D8] bg-white active:bg-[#FDF0DF]"
                      }`}
                    >
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                          active ? "bg-[#EB8517] text-white" : "bg-[#FDF0DF] text-[#EB8517]"
                        }`}
                      >
                        <NavIcon name={item.icon} size="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-[15px] font-semibold leading-tight ${
                            active ? "text-[#B25E03]" : "text-[#1F1A17]"
                          }`}
                        >
                          {item.label}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-[#7A6F65]">
                          {item.hint}
                        </span>
                      </span>
                      {active ? (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[#EB8517]" />
                      ) : (
                        <svg
                          className="h-4 w-4 shrink-0 text-[#C9B79F]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m9 6 6 6-6 6" />
                        </svg>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#F1E6D6] pt-5">
        <Link
          href="/"
          target="_blank"
          onClick={onNavigate}
          className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[#E2D4C1] bg-white text-sm font-semibold text-[#5C5148] transition-colors active:bg-[#FDF0DF]"
        >
          <Svg>
            <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
          </Svg>
          Lihat Website
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#EB8517] text-sm font-semibold text-white transition-colors active:bg-[#C96F06]"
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
  const pathname = usePathname();
  const [openFor, setOpenFor] = useState<string | null>(null);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const open = openFor === pathname;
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

  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenFor(null);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function askLogout() {
    setOpenFor(null);
    setLogoutOpen(true);
  }

  return (
    <>
      <aside
        ref={desktop}
        className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-[#EB8717] lg:block"
      >
        <DesktopBody onLogout={askLogout} />
      </aside>

      <div className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between border-b border-[#EADFD0] bg-[#FBF5EC]/95 px-4 shadow-[0_6px_18px_-14px_rgba(31,26,23,0.35)] backdrop-blur sm:px-6 lg:hidden">
        <Link href="/admin" aria-label="Ke Ringkasan">
          <Image
            src={orangeLogoSadaya}
            alt="Logo Sadaya"
            className="h-auto w-28 object-contain"
            priority
          />
        </Link>
        <button
          type="button"
          onClick={() => setOpenFor(pathname)}
          aria-label="Buka menu"
          aria-expanded={open}
          className="flex h-10 items-center gap-2 rounded-full bg-[#EB8517] pl-4 pr-3.5 text-sm font-semibold text-white transition-colors active:bg-[#C96F06]"
        >
          Menu
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 8h16M4 16h10" />
          </svg>
        </button>
      </div>

      <div className={`fixed inset-0 z-40 lg:hidden ${open ? "" : "pointer-events-none"}`}>
        <div
          onClick={() => setOpenFor(null)}
          className={`absolute inset-0 bg-[#3B2A14]/45 backdrop-blur-[2px] transition-opacity duration-300 ${
            open ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label="Menu admin"
          aria-hidden={!open}
          className={`absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-[28px] bg-[#FBF5EC] shadow-[0_-24px_50px_-24px_rgba(31,26,23,0.5)] transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            open ? "translate-y-0" : "translate-y-full"
          }`}
        >
          <MobileSheet onNavigate={() => setOpenFor(null)} onLogout={askLogout} />
        </div>
      </div>

      <LogoutDialog open={logoutOpen} onClose={() => setLogoutOpen(false)} />
    </>
  );
}