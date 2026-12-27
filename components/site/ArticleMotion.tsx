"use client";

import { useRef } from "react";
import type { ReactNode } from "react";
import { gsap, useGSAP, revealBatch } from "@/lib/gsap";

export default function ArticleMotion({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!root.current) return;
      revealBatch(gsap.utils.toArray<HTMLElement>(".reveal-item", root.current));
    },
    { scope: root }
  );

  return (
    <div ref={root} data-article-motion className={className}>
      {children}
    </div>
  );
}