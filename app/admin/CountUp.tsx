"use client";

import { useEffect, useRef, useState } from "react";

function useCount<T extends Element>(value: number) {
  const ref = useRef<T>(null);
  const [n, setN] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(value);
      return;
    }
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        let start = 0;
        const tick = (now: number) => {
          start ||= now;
          const t = Math.min(1, (now - start) / 1600);
          setN(value * (1 - Math.pow(1 - t, 4)));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return { ref, n };
}

export default function CountUp({ value }: { value: number }) {
  const { ref, n } = useCount<HTMLSpanElement>(value);
  return (
    <span ref={ref} className="tabular-nums">
      {Math.round(n)}
    </span>
  );
}

export function Ring({ percent }: { percent: number }) {
  const { ref, n } = useCount<HTMLDivElement>(percent);
  const c = 2 * Math.PI * 52;
  return (
    <div ref={ref} className="relative h-28 w-28 shrink-0">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r="52" fill="none" stroke="#F4ECDF" strokeWidth="10" />
        <circle cx="60" cy="60" r="52" fill="none" stroke="#EB8517" strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - n / 100)} />
      </svg>
      <p className="absolute inset-0 flex items-center justify-center text-2xl font-bold tabular-nums text-[#3B2A14]">{Math.round(n)}%</p>
    </div>
  );
}