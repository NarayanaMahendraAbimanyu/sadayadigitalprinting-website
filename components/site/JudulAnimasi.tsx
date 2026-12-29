"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

export default function JudulAnimasi({
  lines,
  as: Tag = "h1",
  className = "",
}: {
  lines: ReactNode[];
  as?: "h1" | "h2";
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.4) setShow(true);
        else if (!entry.isIntersecting) setShow(false);
      },
      { threshold: [0, 0.4] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, i) => (
        <span
          key={i}
          className={`block motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
            show
              ? "translate-y-0 opacity-100 transition-[translate,opacity] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]"
              : "translate-y-[0.6em] opacity-0"
          }`}
          style={{ transitionDelay: show ? `${i * 140}ms` : "0ms" }}
        >
          {line}
        </span>
      ))}
    </Tag>
  );
}