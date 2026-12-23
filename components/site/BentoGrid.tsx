"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { categoryLabel } from "@/lib/categories";
import { cloudFit } from "@/lib/media";
import { SLOT_CLASS } from "@/lib/bento";
import type { Placed, Slot } from "@/lib/bento";

const SHOW_CATEGORY: Slot[] = ["big", "tall", "wide", "full"];

function Media({
  url,
  alt,
  video,
  big,
  autoplay,
}: {
  url: string;
  alt: string;
  video: boolean;
  big: boolean;
  autoplay: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const playing = video && autoplay;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.play().catch(() => {});
          } else {
            el.pause();
            el.currentTime = 0;
          }
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const px = big ? 1000 : 640;
  const poster = cloudFit(url, px, px);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#F3EADC]">
      <img
        src={cloudFit(url, 96, 96)}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full scale-125 object-cover opacity-60 blur-xl"
      />
      <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none">
        {playing ? (
          <video
            ref={ref}
            src={url}
            poster={poster}
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={alt}
            className="h-full w-full object-contain"
          />
        ) : (
          <img src={poster} alt={alt} loading="lazy" className="h-full w-full object-contain" />
        )}
      </div>
    </div>
  );
}

export default function BentoGrid({
  placed,
  href,
  onOpen,
  autoplay = false,
}: {
  placed: Placed[];
  href?: string;
  onOpen?: (index: number) => void;
  autoplay?: boolean;
}) {
  return (
    <div className="grid auto-rows-[8.5rem] grid-cols-2 gap-3 sm:auto-rows-[10rem] md:auto-rows-[10.5rem] md:grid-cols-4 md:gap-4 lg:auto-rows-[13.5rem]">
      {placed.map(({ item, slot }, index) => {
        const cls = `reveal-item group relative block overflow-hidden rounded-2xl border border-[#EADFD0] bg-[#F3EADC] text-left outline-none transition-colors hover:border-[#EB8517] focus-visible:ring-2 focus-visible:ring-[#EB8517] md:rounded-3xl ${SLOT_CLASS[slot]}`;

        const body = (
          <>
            <Media
              url={item.url}
              alt={item.title}
              video={item.video}
              big={slot === "big"}
              autoplay={autoplay}
            />

            <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-[#B25E03] shadow-sm">
              {String(index + 1).padStart(2, "0")}
            </span>

            {item.video && (
              <span className="pointer-events-none absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#EB8517] text-white shadow-sm">
                <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            )}

            <span className="pointer-events-none absolute inset-x-2 bottom-2 flex items-center justify-between gap-2 rounded-xl bg-white/95 px-3 py-2 shadow-sm md:inset-x-2.5 md:bottom-2.5">
              <span className="min-w-0">
                <span className="block truncate text-[11px] font-semibold text-[#2B2B2B] sm:text-sm">
                  {item.title}
                </span>
                {SHOW_CATEGORY.includes(slot) && (
                  <span className="block truncate text-[10px] text-[#EB8717] sm:text-[13px]">
                    {categoryLabel(item.category)}
                  </span>
                )}
              </span>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FDF0DF] text-[#EB8517] transition-colors duration-300 group-hover:bg-[#EB8517] group-hover:text-white">
                <svg
                  className="h-3 w-3 transition-transform duration-300 group-hover:-rotate-45"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </span>
          </>
        );

        return href ? (
          <Link key={item.id} href={href} aria-label={`Lihat ${item.title} di galeri`} className={cls}>
            {body}
          </Link>
        ) : (
          <button
            key={item.id}
            type="button"
            onClick={() => onOpen?.(index)}
            aria-label={`Lihat ${item.title}`}
            className={cls}
          >
            {body}
          </button>
        );
      })}
    </div>
  );
}