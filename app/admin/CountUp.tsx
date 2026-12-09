"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

export default function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || value === 0 || prefersReducedMotion()) return;
      const counter = { n: 0 };
      el.textContent = "0";
      gsap.to(counter, {
        n: value,
        duration: 1.2,
        delay: 0.25,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = String(Math.round(counter.n));
        },
      });
    },
    { dependencies: [value] }
  );

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}