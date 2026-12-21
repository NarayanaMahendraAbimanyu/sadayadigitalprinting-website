"use client";

import { useEffect, useRef, useState } from "react";
import type { FocusEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";
import PillButton from "@/components/site/PillButton";
import { serviceSlug } from "@/lib/services";

const WA = process.env.NEXT_PUBLIC_WA_NUMBER;
const CONSULT_HREF = WA
  ? `https://wa.me/${WA}?text=${encodeURIComponent(
      "Halo Sadaya, saya ingin konsultasi kebutuhan cetak."
    )}`
  : "/kontak";

const LOGO_ORANGE = "/img/orangeLogoSadaya.png";
const LOGO_WHITE = "/img/whitelogosadaya.png";

const NAV_LINKS = [
  { href: "/tentang", label: "Tentang" },
  { href: "/layanan", label: "Layanan", hasMenu: true },
  { href: "/galeri", label: "Galeri" },
  { href: "/kontak", label: "Kontak" },
  { href: "/blog", label: "Blog" },
] as const;

const SERVICES: Record<string, string[]> = {
  banner: ["Banner / Spanduk", "X Banner", "Roll Up Banner", "Backwall 3x3 & 3x4"],
  stiker: ["Sticker UV", "Sticker Chromo", "Cutting Sticker", "Branding Mobil"],
  "cetak-kertas": ["Art Paper", "Kartu Nama"],
  "media-lain": ["Canvas", "Backlite", "UV Roll", "Vinyl A3+"],
  signage: ["Neon Box", "Letter Timbul", "Cutting Acrylic"],
};

const S = "group-data-[scrolled=true]/header";

function Chevron({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`h-3.5 w-3.5 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function isCurrent(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(href + "/");
}

export default function Navbar() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const [openFor, setOpenFor] = useState<string | null>(null);
  const [mobileServices, setMobileServices] = useState(false);
  const [mobileCat, setMobileCat] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeCat, setActiveCat] = useState<string>(CATEGORIES[0].value);
  const open = openFor === pathname;

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      const isScrolled = el.dataset.scrolled === "true";
      if (!isScrolled && y > 24) el.dataset.scrolled = "true";
      else if (isScrolled && y < 8) el.dataset.scrolled = "false";
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

  useEffect(() => {
    if (!menuOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  function handleMenuBlur(e: FocusEvent<HTMLDivElement>) {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setMenuOpen(false);
    }
  }

  function closeMobile() {
    setOpenFor(null);
  }

  const desktopLink = (href: string) => {
    const current = isCurrent(pathname, href);
    return `relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300 after:absolute after:inset-x-4 after:bottom-0.5 after:h-[2px] after:origin-left after:rounded-full after:bg-[#E8820C] after:transition-transform after:duration-300 ${S}:after:hidden ${
      current
        ? `text-[#E8820C] after:scale-x-100 ${S}:bg-white/10 ${S}:text-white`
        : `text-[#3B332D] after:scale-x-0 hover:text-[#E8820C] hover:after:scale-x-100 ${S}:text-[#B9ADA0] ${S}:hover:bg-white/5 ${S}:hover:text-white`
    }`;
  };

  const stagger = (i: number) => ({
    transitionDelay: open ? `${90 + i * 55}ms` : "0ms",
  });

  const revealClass = `transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
    open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
  }`;

  const activeLabel =
    CATEGORIES.find((c) => c.value === activeCat)?.label ?? CATEGORIES[0].label;
  const activeServices = SERVICES[activeCat] ?? [];

  return (
    <div className="h-[72px]">
      <header
        ref={headerRef}
        data-scrolled="false"
        className="group/header pointer-events-none fixed inset-x-0 top-0 z-30"
      >
        <div
          onClick={closeMobile}
          aria-hidden="true"
          className={`fixed inset-0 -z-10 bg-[#1F1A17]/45 backdrop-blur-[3px] transition-opacity duration-500 lg:hidden ${
            open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
          }`}
        />

        <div
          className={`mx-auto w-full transition-[margin] delay-[450ms] duration-300 ease-out ${S}:mt-3 ${S}:delay-0`}
        >
          <div
            className={`pointer-events-auto mx-auto w-full rounded-none border-x-0 border-b border-t-0 border-[#EADFD0] bg-white shadow-[0_6px_18px_-12px_rgba(31,26,23,0.25)] backdrop-blur-md transition-[width,border-radius,background-color,border-color,box-shadow] duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-[width] ${S}:w-[min(860px,calc(100%_-_24px))] ${S}:rounded-full ${S}:border ${S}:border-white/10 ${S}:bg-[#1F1A17]/95 ${S}:shadow-[0_18px_44px_-14px_rgba(31,26,23,0.55)] ${S}:delay-[250ms]`}
          >
            <div
              className={`mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-3 px-4 transition-[height,padding] duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] sm:gap-4 sm:px-5 ${S}:h-[60px] ${S}:pl-5 ${S}:pr-2.5 ${S}:delay-[250ms]`}
            >
              <Link
                href="/"
                aria-label="Sadaya Digital Printing, ke beranda"
                className="relative shrink-0"
              >
                <img
                  src={LOGO_ORANGE}
                  alt="Sadaya Digital Printing & Advertising"
                  className={`h-11 w-auto transition-[height,opacity] duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] sm:h-11 ${S}:h-8 ${S}:opacity-0 ${S}:delay-[250ms]`}
                />
                <img
                  src={LOGO_WHITE}
                  alt=""
                  aria-hidden="true"
                  className={`absolute left-0 top-1/2 h-10 w-auto -translate-y-1/2 opacity-0 transition-[height,opacity] duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${S}:h-8 ${S}:opacity-100 ${S}:delay-[250ms]`}
                />
              </Link>

              <nav className="hidden items-center gap-1 lg:flex" aria-label="Menu utama">
                {NAV_LINKS.map((item) =>
                  "hasMenu" in item ? (
                    <div
                      key={item.href}
                      className="relative"
                      onMouseEnter={() => setMenuOpen(true)}
                      onMouseLeave={() => setMenuOpen(false)}
                      onFocus={() => setMenuOpen(true)}
                      onBlur={handleMenuBlur}
                    >
                      <Link
                        href={item.href}
                        aria-haspopup="true"
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen(false)}
                        className={`flex items-center gap-1 ${desktopLink(item.href)}`}
                      >
                        {item.label}
                        <Chevron
                          className={`transition-transform duration-300 ${
                            menuOpen ? "rotate-180" : ""
                          }`}
                        />
                      </Link>

                      <div
                        className={`absolute left-1/2 top-full -translate-x-1/2 pt-4 transition-all duration-200 ${
                          menuOpen
                            ? "visible translate-y-0 opacity-100"
                            : "invisible translate-y-1 opacity-0"
                        }`}
                      >
                        <div className="grid w-[600px] grid-cols-[220px_1fr] gap-1.5 overflow-hidden rounded-2xl border border-[#EFE6D8] bg-white p-1.5 shadow-[0_18px_40px_-16px_rgba(31,26,23,0.35)]">
                          <ul>
                            {CATEGORIES.map((c, i) => {
                              const active = activeCat === c.value;
                              return (
                                <li key={c.value}>
                                  <Link
                                    href={`/layanan#${c.value}`}
                                    onMouseEnter={() => setActiveCat(c.value)}
                                    onFocus={() => setActiveCat(c.value)}
                                    onClick={() => setMenuOpen(false)}
                                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${
                                      active
                                        ? "bg-[#FDF0DF] font-semibold text-[#EB8517]"
                                        : "text-[#3B332D] hover:bg-[#FDF0DF]/60"
                                    }`}
                                  >
                                    <span
                                      className={`w-5 text-[11px] font-semibold tabular-nums ${
                                        active ? "text-[#EB8517]" : "text-[#C9B79F]"
                                      }`}
                                    >
                                      {String(i + 1).padStart(2, "0")}
                                    </span>
                                    <span className="flex-1">{c.label}</span>
                                    <svg
                                      className={`h-3.5 w-3.5 transition-opacity ${
                                        active ? "opacity-100" : "opacity-0"
                                      }`}
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2.4"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      aria-hidden="true"
                                    >
                                      <path d="m9 6 6 6-6 6" />
                                    </svg>
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>

                          <div className="flex flex-col rounded-xl bg-[#FDF0DF]/70 p-5">
                            <p className="text-base font-semibold text-[#1F1A17]">
                              {activeLabel}
                            </p>
                            <div className="mt-4 flex flex-wrap gap-2">
                              {activeServices.map((s) => (
                                <Link
                                  key={s}
                                  href={`/layanan/${activeCat}/${serviceSlug(s)}`}
                                  onClick={() => setMenuOpen(false)}
                                  className="rounded-full border border-[#EBDCC6] bg-white px-3.5 py-1.5 text-xs font-medium text-[#3B332D] transition-colors hover:border-[#EB8517] hover:text-[#EB8517]"
                                >
                                  {s}
                                </Link>
                              ))}
                            </div>
                            <Link
                              href={`/layanan#${activeCat}`}
                              onClick={() => setMenuOpen(false)}
                              className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-medium text-[#EB8517] hover:underline"
                            >
                              Lihat semua {activeLabel}
                              <svg
                                className="h-3.5 w-3.5"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <path d="M5 12h14M13 6l6 6-6 6" />
                              </svg>
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <Link key={item.href} href={item.href} className={desktopLink(item.href)}>
                      {item.label}
                    </Link>
                  )
                )}
              </nav>

              <div className="flex items-center gap-2">
                <div className="hidden sm:block">
                  <PillButton href={CONSULT_HREF} external={Boolean(WA)} size="sm">
                    Konsultasi
                  </PillButton>
                </div>

                <button
                  type="button"
                  onClick={() => setOpenFor(open ? null : pathname)}
                  aria-label={open ? "Tutup menu" : "Buka menu"}
                  aria-expanded={open}
                  aria-controls="menu-seluler"
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#EFE6D8] text-[#3B332D] transition-colors hover:border-[#E8820C]/60 lg:hidden ${S}:border-white/15 ${S}:text-white`}
                >
                  <span className="relative block h-3.5 w-5" aria-hidden="true">
                    <span
                      className={`absolute left-0 block h-[2px] w-5 rounded-full bg-current transition-all duration-300 ${
                        open ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"
                      }`}
                    />
                    <span
                      className={`absolute left-0 top-1/2 block h-[2px] w-5 -translate-y-1/2 rounded-full bg-current transition-opacity duration-200 ${
                        open ? "opacity-0" : "opacity-100"
                      }`}
                    />
                    <span
                      className={`absolute left-0 block h-[2px] w-5 rounded-full bg-current transition-all duration-300 ${
                        open ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0"
                      }`}
                    />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div
          id="menu-seluler"
          inert={!open}
          className={`pointer-events-auto mx-auto grid w-full transition-[grid-template-rows,width,margin] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] lg:hidden ${S}:mt-2 ${S}:w-[min(860px,calc(100%_-_24px))] ${
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden">
            <nav
              data-lenis-prevent
              className={`max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain rounded-b-[28px] border-b border-[#EADFD0] bg-white px-5 pb-5 pt-1 shadow-[0_28px_50px_-24px_rgba(31,26,23,0.45)] ${S}:rounded-[28px] ${S}:border ${S}:border-[#EFE6D8]`}
              aria-label="Menu seluler"
            >
              <ul>
                {NAV_LINKS.map((item, index) => {
                  const current = isCurrent(pathname, item.href);
                  const number = String(index + 1).padStart(2, "0");

                  if ("hasMenu" in item) {
                    return (
                      <li
                        key={item.href}
                        style={stagger(index)}
                        className={`border-b border-[#F4ECDF] ${revealClass}`}
                      >
                        <div className="flex items-center">
                          <Link
                            href={item.href}
                            onClick={closeMobile}
                            className="group/row relative flex flex-1 items-center gap-4 py-4"
                          >
                            {current && (
                              <span className="absolute -left-5 inset-y-3.5 w-[3px] rounded-r bg-[#EB8517]" />
                            )}
                            <span className="w-6 text-[11px] font-semibold tabular-nums text-[#C9B79F]">
                              {number}
                            </span>
                            <span
                              className={`text-[22px] font-medium leading-none tracking-tight ${
                                current ? "text-[#EB8517]" : "text-[#252525]"
                              }`}
                            >
                              {item.label}
                            </span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => setMobileServices((s) => !s)}
                            aria-expanded={mobileServices}
                            aria-label="Tampilkan kategori layanan"
                            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                              mobileServices
                                ? "bg-[#FDF0DF] text-[#EB8517]"
                                : "text-[#7A6F65] hover:bg-[#FDF0DF]"
                            }`}
                          >
                            <Chevron
                              className={`h-4 w-4 transition-transform duration-300 ${
                                mobileServices ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        </div>

                        <div
                          className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                            mobileServices ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                          }`}
                        >
                          <ul className="overflow-hidden">
                            {CATEGORIES.map((c, i) => {
                              const catOpen = mobileCat === c.value;
                              return (
                                <li key={c.value}>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setMobileCat(catOpen ? null : c.value)
                                    }
                                    aria-expanded={catOpen}
                                    className="flex w-full items-center gap-3 rounded-lg py-2.5 pl-10 text-left text-[15px] text-[#5C5148] hover:text-[#EB8517]"
                                  >
                                    <span className="w-5 text-[10px] font-semibold tabular-nums text-[#C9B79F]">
                                      {String(i + 1).padStart(2, "0")}
                                    </span>
                                    <span
                                      className={`flex-1 ${
                                        catOpen ? "font-semibold text-[#EB8517]" : ""
                                      }`}
                                    >
                                      {c.label}
                                    </span>
                                    <Chevron
                                      className={`mr-3 h-3.5 w-3.5 transition-transform duration-300 ${
                                        catOpen ? "rotate-180" : ""
                                      }`}
                                    />
                                  </button>

                                  <div
                                    className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                                      catOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                                    }`}
                                  >
                                    <div className="overflow-hidden">
                                      <div className="mb-2 ml-10 flex flex-wrap gap-2 rounded-xl bg-[#FDF0DF]/70 p-3">
                                        {(SERVICES[c.value] ?? []).map((s) => (
                                          <Link
                                            key={s}
                                            href={`/layanan/${c.value}/${serviceSlug(s)}`}
                                            onClick={closeMobile}
                                            className="rounded-full border border-[#EBDCC6] bg-white px-3 py-1.5 text-sm font-medium text-[#3B332D] hover:border-[#EB8517] hover:text-[#EB8517]"
                                          >
                                            {s}
                                          </Link>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                </li>
                              );
                            })}
                            <li className="pb-2" />
                          </ul>
                        </div>
                      </li>
                    );
                  }

                  return (
                    <li
                      key={item.href}
                      style={stagger(index)}
                      className={`border-b border-[#F4ECDF] ${revealClass}`}
                    >
                      <Link
                        href={item.href}
                        onClick={closeMobile}
                        className="relative flex items-center gap-4 py-4"
                      >
                        {current && (
                          <span className="absolute -left-5 inset-y-3.5 w-[3px] rounded-r bg-[#EB8517]" />
                        )}
                        <span className="w-6 text-[11px] font-semibold tabular-nums text-[#C9B79F]">
                          {number}
                        </span>
                        <span
                          className={`flex-1 text-[22px] font-medium leading-none tracking-tight ${
                            current ? "text-[#EB8517]" : "text-[#1F1A17]"
                          }`}
                        >
                          {item.label}
                        </span>
                        {current && (
                          <span className="mr-3 h-2 w-2 rounded-full bg-[#EB8517]" />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div
                style={stagger(NAV_LINKS.length)}
                className={`pt-5 ${revealClass}`}
              >
                <PillButton
                  href={CONSULT_HREF}
                  external={Boolean(WA)}
                  full
                  onClick={closeMobile}
                >
                  Konsultasi via WhatsApp
                </PillButton>

                <p className="mt-4 flex items-center justify-center gap-2 text-sm font-medium text-[#393939]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2E9A4F]" />
                  Senin - Sabtu, 09.00 - 02.00 WIB
                </p>
              </div>
            </nav>
          </div>
        </div>
      </header>
    </div>
  );
}