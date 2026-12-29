"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

// Hanya gambar dan video yang dianimasikan. Teks dibiarkan langsung tampil.
const FADE_SELECTOR = "img, video";

const SKIP_SELECTOR = [
  "header",
  "nav",
  "[data-hero]",
  "[data-motion-skip]",
  "[data-lenis-prevent]",
  "[role='dialog']",
  "[aria-modal='true']",
  "[hidden]",
  "template",
  // sudah ditangani oleh revealBatch
  ".reveal-item",
].join(", ");

export default function SectionMotion() {
  // Penanda ini membatasi animasi pada boundary hydrasi induknya saja,
  // sehingga tidak pernah menyentuh DOM Suspense yang belum ter-hydrate.
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = marker.current?.parentElement;
    if (!root) return;
    if (window.location.pathname.startsWith("/admin") || prefersReducedMotion()) return;

    // Beranda sudah memiliki HomeMotion sendiri.
    if (window.location.pathname === "/") return;

    const faded = new WeakSet<HTMLElement>();
    let disposed = false;
    let debounce: ReturnType<typeof setTimeout> | undefined;
    const ctx = gsap.context(() => {});

    const apply = () => {
      if (disposed || document.body.style.overflow === "hidden") return;

      ctx.add(() => {
        gsap.utils.toArray<HTMLElement>(FADE_SELECTOR, root).forEach((el) => {
          if (faded.has(el) || el.dataset.revealed || el.closest(SKIP_SELECTOR)) return;

          const cs = getComputedStyle(el);
          if (cs.display === "none" || cs.visibility === "hidden") return;
          if (cs.position === "sticky" || cs.position === "fixed") return;

          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;

          faded.add(el);
          gsap.fromTo(
            el,
            { opacity: 0 },
            {
              opacity: 1,
              duration: 0.85,
              ease: "power3.out",
              clearProps: "opacity",
              scrollTrigger: { trigger: el, start: "top 92%", once: true },
            }
          );
        });
      });

      ScrollTrigger.refresh();
    };

    // Konten yang muncul belakangan (Suspense/DB) tetap teranimasi sekali.
    const schedule = () => {
      if (disposed) return;
      if (debounce) clearTimeout(debounce);
      debounce = setTimeout(apply, 160);
    };

    const observer = new MutationObserver(schedule);
    observer.observe(root, { childList: true, subtree: true });

    requestAnimationFrame(() => requestAnimationFrame(apply));
    window.addEventListener("load", apply, { once: true });

    return () => {
      disposed = true;
      if (debounce) clearTimeout(debounce);
      window.removeEventListener("load", apply);
      observer.disconnect();
      ctx.revert();
    };
  }, []);

  return <span ref={marker} aria-hidden="true" hidden />;
}