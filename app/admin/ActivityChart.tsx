"use client";

import { useState } from "react";

export type ActivityDay = { key: string; label: string; short: string; n: number };

const CSS = `
@keyframes ac-grow{from{transform:scaleY(0)}}
.ac-bar{transform-origin:bottom;animation:ac-grow .7s cubic-bezier(.22,1,.36,1) both}
@media (prefers-reduced-motion:reduce){.ac-bar{animation:none}}
`;

export default function ActivityChart({ days }: { days: ActivityDay[] }) {
  const [active, setActive] = useState(() => days.reduce((last, d, i) => (d.n > 0 ? i : last), days.length - 1));
  const max = Math.max(1, ...days.map((d) => d.n));
  const total = days.reduce((sum, d) => sum + d.n, 0);
  const current = days[active];

  return (
    <div>
      <style>{CSS}</style>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-4xl font-semibold leading-none tabular-nums text-[#3B2A14]">{current.n}</p>
          <p className="mt-2 text-xs text-[#7A6F65]">
            {current.n === 0 ? "Tidak ada konten baru" : "Konten baru"} · {current.label}
          </p>
        </div>
        <p className="shrink-0 text-xs text-[#7A6F65]">
          14 hari: <span className="font-semibold tabular-nums text-[#B25E03]">{total}</span>
        </p>
      </div>

      <div className="mt-6 flex h-36 items-end gap-1.5 sm:gap-2">
        {days.map((d, i) => {
          const height = d.n === 0 ? 4 : 14 + (d.n / max) * 86;
          const on = i === active;
          return (
            <button
              key={d.key}
              type="button"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              aria-label={`${d.label}: ${d.n} konten baru`}
              aria-pressed={on}
              className="group flex h-full min-w-0 flex-1 items-end rounded-t-lg outline-none focus-visible:ring-2 focus-visible:ring-[#EB8517]"
            >
              <span
                className={`ac-bar block w-full rounded-t-lg transition-colors duration-300 ${
                  on
                    ? "bg-[#EB8517]"
                    : d.n > 0
                    ? "bg-[#F3C58A] group-hover:bg-[#EB8517]/70"
                    : "bg-[#F1E6D6]"
                }`}
                style={{ height: `${height}%`, animationDelay: `${i * 35}ms` }}
              />
            </button>
          );
        })}
      </div>

      <div className="mt-2.5 flex justify-between text-[10px] text-[#A89B8D]">
        <span>{days[0].short}</span>
        <span>Hari ini</span>
      </div>
    </div>
  );
}