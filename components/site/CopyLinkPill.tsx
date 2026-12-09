"use client";

import { useEffect, useRef, useState } from "react";

type State = "idle" | "ok" | "fail";

const LABELS: Record<State, string> = {
  idle: "Salin tautan",
  ok: "Tautan disalin",
  fail: "Gagal, salin manual",
};

const LONGEST = LABELS.fail;

export default function CopyLinkPill() {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    let next: State = "ok";
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      next = "fail";
    }

    setState(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2200);
  }

  const done = state === "ok";
  const label = LABELS[state];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4">
      <div className="pointer-events-auto flex items-center gap-3 rounded-full bg-[#E8820C] py-1.5 pl-5 pr-1.5 shadow-[0_14px_34px_-12px_rgba(180,94,3,0.7)]">
        <p className="hidden text-sm font-medium text-white sm:block">
          Bermanfaat? Bagikan artikel ini.
        </p>
        <p className="text-sm font-medium text-white sm:hidden">Bagikan artikel</p>

        <button
          type="button"
          onClick={copy}
          aria-live="polite"
          className="group relative flex cursor-pointer items-center gap-1 overflow-hidden rounded-full bg-white px-2 py-2 text-sm font-semibold text-[#EB8517]"
        >
          <span
            aria-hidden="true"
            className={`absolute inset-0 origin-bottom bg-[#FDF0DF] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              done ? "scale-y-100" : "scale-y-0"
            }`}
          />

          <span className="relative z-10 block h-4 w-4 shrink-0">
            <svg
              className={`absolute inset-0 h-4 w-4 transition-all duration-300 group-hover:-rotate-12 motion-reduce:transition-none ${
                done ? "scale-50 opacity-0" : "scale-100 opacity-100"
              }`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" />
              <path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />
            </svg>
            <svg
              className="absolute inset-0 h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path
                d="m5 12 5 5 9-10"
                style={{
                  strokeDasharray: 24,
                  strokeDashoffset: done ? 0 : 24,
                  transition: done
                    ? "stroke-dashoffset 400ms ease-out 150ms"
                    : "stroke-dashoffset 150ms ease-in",
                }}
              />
            </svg>
          </span>

          <span className="relative z-10 block h-5 overflow-hidden">
            <span
              className="invisible block h-5 whitespace-nowrap leading-5"
              aria-hidden="true"
            >
              {LONGEST}
            </span>
            <span className="absolute inset-x-0 top-0 block h-5 whitespace-nowrap leading-5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full motion-reduce:transition-none">
              {label}
            </span>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-full block h-5 whitespace-nowrap leading-5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full motion-reduce:transition-none"
            >
              {label}
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}