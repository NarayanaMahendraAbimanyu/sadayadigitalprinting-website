"use client";

import { useRef } from "react";
import type { ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

export default function PageHeader({
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !root.current) return;
      const has = (selector: string) => Boolean(root.current?.querySelector(selector));

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".ph-eyebrow", { y: 12, opacity: 0, duration: 0.5 })
        .from(".ph-title", { yPercent: 110, duration: 0.85 }, "-=0.3");
      if (has(".ph-desc")) {
        tl.from(".ph-desc", { y: 12, opacity: 0, duration: 0.6 }, "-=0.5");
      }
      if (has(".ph-action")) {
        tl.from(".ph-action", { y: 12, opacity: 0, duration: 0.6 }, "<");
      }
      tl.from(
        ".ph-ruler",
        { scaleX: 0, transformOrigin: "left center", duration: 1.1, ease: "power2.inOut" },
        "-=0.7"
      );
    },
    { scope: root }
  );

  return (
    <header ref={root}>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <div className="mt-3 overflow-hidden pb-1">
            <h1 className="ph-title text-3xl font-semibold leading-tight tracking-tight lg:text-[34px]">
              {title}
            </h1>
          </div>
          {description && (
            <p className="ph-desc mt-2 max-w-xl text-sm leading-relaxed text-[#7A6F65]">
              {description}
            </p>
          )}
        </div>
        {action && <div className="ph-action">{action}</div>}
      </div>
    </header>
  );
}