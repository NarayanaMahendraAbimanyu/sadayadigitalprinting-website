"use client";

import { useRef } from "react";
import type { ReactNode } from "react";
import { gsap, useGSAP, ScrollTrigger, revealBatch, prefersReducedMotion } from "@/lib/gsap";

export default function HomeMotion({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!root.current || prefersReducedMotion()) {
        if (root.current) {
          root.current.querySelectorAll<HTMLElement>(".reveal-item").forEach((el) => {
            el.style.opacity = "1";
            el.style.transform = "none";
          });
          root.current.querySelectorAll<HTMLElement>(".mask-line-inner").forEach((el) => {
            el.style.transform = "none";
          });
        }
        return;
      }

      const items = gsap.utils.toArray<HTMLElement>(".reveal-item", root.current);
      const masks = gsap.utils.toArray<HTMLElement>(".mask-line-inner", root.current);
      const hero = root.current.querySelector<HTMLElement>("[data-hero]");

      revealBatch(items.filter((el) => !el.closest("[data-hero]") && !el.closest("[data-article-motion]")));

      if (hero) {
        const heroMasks = gsap.utils.toArray<HTMLElement>(".mask-line-inner", hero);
        const heroItems = gsap.utils.toArray<HTMLElement>(".reveal-item", hero).filter(
          (el) => !el.classList.contains("mask-line")
        );

        const tl = gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.05 });
        if (heroMasks.length) {
          tl.fromTo(heroMasks, { yPercent: 115 }, { yPercent: 0, duration: 1.05, stagger: 0.12, clearProps: "transform" }, 0);
        }
        if (heroItems.length) {
          tl.fromTo(
            heroItems,
            { opacity: 0, y: 26 },
            { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, clearProps: "transform,opacity" },
            heroMasks.length ? 0.25 : 0
          );
        }
      }

      const sectionMasks = masks.filter((el) => !el.closest("[data-hero]") && !el.closest("[data-article-motion]"));
      sectionMasks.forEach((el) => {
        if (el.dataset.masked === "1") return;
        el.dataset.masked = "1";
        const rect = el.getBoundingClientRect();
        const inView = rect.top < (window.innerHeight || 800) * 0.95 && rect.bottom > 0;
        if (inView) {
          gsap.fromTo(el, { yPercent: 115 }, { yPercent: 0, duration: 1, ease: "power3.out", clearProps: "transform" });
          return;
        }
        gsap.fromTo(
          el,
          { yPercent: 115 },
          {
            yPercent: 0,
            duration: 1,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: el.closest("h1,h2,h3") || el,
              start: "top 92%",
              once: true,
            },
          }
        );
      });

      const safety = window.setTimeout(() => {
        if (!root.current) return;
        root.current.querySelectorAll<HTMLElement>(".reveal-item").forEach((el) => {
          if (window.getComputedStyle(el).opacity === "0") {
            gsap.to(el, { opacity: 1, y: 0, duration: 0.4, clearProps: "transform,opacity,willChange" });
          }
        });
        root.current.querySelectorAll<HTMLElement>(".mask-line-inner").forEach((el) => {
          const t = window.getComputedStyle(el).transform;
          if (t && t !== "none") {
            const m = t.match(/matrix.*\((.+)\)/);
            if (m) {
              const parts = m[1].split(",").map((v) => parseFloat(v.trim()));
              const ty = parts.length === 6 ? parts[5] : parts.length === 16 ? parts[13] : 0;
              if (ty > 2) gsap.to(el, { yPercent: 0, duration: 0.4, clearProps: "transform" });
            }
          }
        });
      }, 1600);

      ScrollTrigger.refresh();

      return () => {
        window.clearTimeout(safety);
      };
    },
    { scope: root }
  );

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
