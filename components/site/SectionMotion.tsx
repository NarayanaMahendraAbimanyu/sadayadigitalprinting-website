"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

const FADE_SELECTOR = [
  ".reveal-item",
  "p",
  "ul",
  "ol",
  "figure",
  "article",
  "blockquote",
  "form",
  "img",
  "video",
  "[data-fade]",
].join(", ");

const SKIP_SELECTOR = [
  "header",
  "nav",
  "[data-motion-skip]",
  "[data-lenis-prevent]",
  "[role='dialog']",
  "[aria-modal='true']",
  ".ho-line",
  ".ho-dot",
  ".ho-text",
].join(", ");

function getGroupContainer(el: HTMLElement, root: HTMLElement): HTMLElement {
  const section = el.closest("section");
  if (section && root.contains(section)) return section;

  const footer = el.closest("footer");
  if (footer && root.contains(footer)) return footer;

  return root;
}

function isAnimatedByExisting(el: HTMLElement): boolean {
  return el.dataset.revealed === "1" || el.dataset.revealed === "done";
}

function hasAnimatedAncestor(el: HTMLElement, root: HTMLElement): boolean {
  let parent = el.parentElement;
  while (parent && parent !== root) {
    if (parent.matches(FADE_SELECTOR)) return true;
    parent = parent.parentElement;
  }
  return false;
}

export default function SectionMotion() {
  // Penanda ini membatasi animasi pada boundary hydrasi induknya saja,
  // sehingga tidak pernah menyentuh DOM Suspense yang belum ter-hydrate.
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = marker.current?.parentElement;
    if (!root) return;
    if (window.location.pathname.startsWith("/admin") || prefersReducedMotion()) return;

    // Beranda sudah memiliki HomeMotion (hero, mask-line, fade up) sendiri.
    if (window.location.pathname === "/") return;

    const query = <T extends HTMLElement>(selector: string): T[] =>
      gsap.utils.toArray<T>(selector, root);

    // WeakSet menggantikan atribut data-* agar tidak menyentuh atribut DOM React.
    const faded = new WeakSet<HTMLElement>();
    const masked = new WeakSet<HTMLElement>();
    let disposed = false;
    let debounce: ReturnType<typeof setTimeout> | undefined;
    const ctx = gsap.context(() => {});

    const apply = () => {
      if (disposed || document.body.style.overflow === "hidden") return;

      ctx.add(() => {
        // 1) Masking Text untuk judul yang sudah memakai .mask-line di JSX.
        query<HTMLElement>(".mask-line-inner").forEach((inner) => {
          if (masked.has(inner) || inner.closest(SKIP_SELECTOR)) return;
          if (inner.closest("[hidden], template")) return;
          masked.add(inner);

          const trigger = inner.closest("h1,h2,h3,h4") ?? inner;
          gsap.fromTo(
            inner,
            { yPercent: 115 },
            {
              yPercent: 0,
              duration: 1.05,
              ease: "power4.out",
              clearProps: "transform,willChange",
              scrollTrigger: { trigger, start: "top 92%", once: true },
            }
          );
        });

        // 2) Masking Text untuk judul / teks besar lain tanpa mengubah DOM React.
        const headings = query<HTMLElement>("h1, h2, h3, h4, [data-mask-text]").filter((el) => {
          if (masked.has(el) || el.querySelector(".mask-line-inner")) return false;
          if (el.closest(SKIP_SELECTOR) || el.closest("[hidden], template")) return false;
          if (el.parentElement?.closest("h1,h2,h3,h4")) return false;
          if (!el.textContent?.trim()) return false;

          const size = parseFloat(getComputedStyle(el).fontSize);
          const isBig =
            el.tagName === "H1" ||
            el.tagName === "H2" ||
            size >= 26 ||
            el.hasAttribute("data-mask-text");
          if (!isBig) return false;

          const rect = el.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0;
        });

        headings.forEach((heading) => {
          masked.add(heading);
          gsap.fromTo(
            heading,
            {
              clipPath: "inset(100% 0% 0% 0%)",
              willChange: "clip-path",
            },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.05,
              ease: "power4.out",
              clearProps: "clipPath,willChange",
              scrollTrigger: { trigger: heading, start: "top 92%", once: true },
            }
          );
        });

        // 3) Fade Up sekali per section saat section memasuki viewport.
        const targets = query<HTMLElement>(FADE_SELECTOR).filter((el) => {
          if (faded.has(el) || isAnimatedByExisting(el)) return false;
          if (el.closest(SKIP_SELECTOR) || el.closest("[data-hero]")) return false;
          if (el.closest("[hidden], template")) return false;
          if (el.closest("h1,h2,h3,h4,h5,h6,.mask-line")) return false;
          if (el.closest("label, select, option, button, summary")) return false;
          if (hasAnimatedAncestor(el, root)) return false;

          const cs = getComputedStyle(el);
          if (cs.display === "none" || cs.visibility === "hidden") return false;
          if (cs.position === "sticky" || cs.position === "fixed") return false;

          const rect = el.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0;
        });

        const groups = new Map<HTMLElement, HTMLElement[]>();
        targets.forEach((el) => {
          faded.add(el);
          const container = getGroupContainer(el, root);
          const list = groups.get(container) ?? [];
          list.push(el);
          groups.set(container, list);
        });

        groups.forEach((elements, container) => {
          gsap.fromTo(
            elements,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.85,
              stagger: { amount: Math.min(0.55, elements.length * 0.06) },
              ease: "power3.out",
              overwrite: true,
              clearProps: "transform,opacity,willChange",
              scrollTrigger: { trigger: container, start: "top 88%", once: true },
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

    const start = () => {
      if (!disposed) apply();
    };

    requestAnimationFrame(() => requestAnimationFrame(start));
    if (document.fonts?.ready) document.fonts.ready.then(start);
    window.addEventListener("load", start, { once: true });

    return () => {
      disposed = true;
      if (debounce) clearTimeout(debounce);
      window.removeEventListener("load", start);
      observer.disconnect();
      ctx.revert();
    };
  }, []);

  return <span ref={marker} aria-hidden="true" hidden />;
}
