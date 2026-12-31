"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { categoryLabel } from "@/lib/categories";
import { cloudFit } from "@/lib/media";
import type { Placed } from "@/lib/bento";

const GAP = 12;

function Media({
  url,
  alt,
  video,
  autoplay,
  onRatio,
}: {
  url: string;
  alt: string;
  video: boolean;
  autoplay: boolean;
  onRatio: (ratio: number) => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);  
  const playing = video && autoplay;
  const poster = cloudFit(url, 1000, 1000);

  const measure = (width: number, height: number) => {
    if (width && height) onRatio(width / height);
  };

  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) measure(img.naturalWidth, img.naturalHeight);

    const el = ref.current;
    if (!el) return;
    if (el.readyState >= 1) measure(el.videoWidth, el.videoHeight);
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
  }, [url, playing]);

  const media = "h-full w-full object-cover";

  return playing ? (
    <video
      ref={ref}
      src={url}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={alt}
      onLoadedMetadata={(e) => measure(e.currentTarget.videoWidth, e.currentTarget.videoHeight)}
      className={media}
    />
  ) : (
    <img
      ref={imgRef}
      src={poster}
      alt={alt}
      loading="lazy"
      onLoad={(e) => measure(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
      className={media}
    />
  );
}

function buildRows(ratios: number[], width: number, compact: boolean) {
  const height = width < 640 ? (compact ? 150 : 210) : compact ? 230 : 330;
  const target = width / height;
  const rows: number[][] = [];
  let row: number[] = [];
  let sum = 0;

  ratios.forEach((ratio, index) => {
    row.push(index);
    sum += ratio;
    if (sum >= target) {
      rows.push(row);
      row = [];
      sum = 0;
    }
  });

  if (row.length) {
    if (rows.length && sum < target * 0.6) rows[rows.length - 1].push(...row);
    else rows.push(row);
  }

  return { rows, target };
}

export default function BentoGrid({
  placed,
  href,
  onOpen,
  autoplay = false,
  compact = false,
}: {
  placed: Placed[];
  href?: string;
  onOpen?: (index: number) => void;
  autoplay?: boolean;
  compact?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1150);
  const [known, setKnown] = useState<Record<string, number>>({});

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const save = useCallback((url: string, ratio: number) => {
    setKnown((prev) => (prev[url] === ratio ? prev : { ...prev, [url]: ratio }));
  }, []);

  const ratios = placed.map(({ item }) => {
    const ratio = known[item.url] ?? (item.landscape ? 1.5 : 0.75);
    return ratio;
  });
  const { rows, target } = buildRows(ratios, width, compact);
  const widths: string[] = [];

  rows.forEach((row) => {
    const sum = row.reduce((total, i) => total + ratios[i], 0);
    const share = Math.max(sum, target);
    row.forEach((i) => {
      widths[i] = `calc((100% - ${GAP * (row.length - 1)}px) * ${ratios[i] / share} - 0.5px)`;
    });
  });

  return (
    <div ref={box} className={`flex flex-wrap items-start justify-start ${compact ? "[&_img]:object-contain [&_video]:object-contain" : ""}`} style={{ columnGap: GAP, rowGap: GAP * 2 }}>
      {placed.map(({ item }, index) => {
        const cls = "reveal-item group block min-w-0 cursor-pointer text-left outline-none";

        const body = (
          <>
            <span
              className="relative block overflow-hidden rounded-xl bg-[#f5f4f2] transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_12px_28px_-12px_rgba(43,43,43,0.35)] group-focus-visible:ring-2 group-focus-visible:ring-[#EB8717] group-focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
              style={{ aspectRatio: ratios[index] }}
            >
              <Media
                url={item.url}
                alt={item.title}
                video={item.video}
                autoplay={autoplay}
                onRatio={(ratio) => save(item.url, ratio)}
              />

              <span className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-[#2b2b2b]/10 transition-colors group-hover:ring-[#EB8717]" />

              {item.video && (
                <span className="pointer-events-none absolute bottom-2 left-2 flex items-center gap-1.5 rounded-full bg-[#EB8717]/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                  <svg className="h-2.5 w-2.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Video
                </span>
              )}
            </span>

            <span className="mt-3 block truncate text-[13px] font-semibold leading-snug text-[#2b2b2b] transition-colors group-hover:text-[#B25E03] sm:text-[15px]">
              {item.title}
            </span>
            <span className="mt-0.5 block truncate text-xs text-[#2b2b2b]/60 sm:text-[13px]">
              {categoryLabel(item.category)}
            </span>
          </>
        );

        return href ? (
          <Link key={item.id} href={href} aria-label={`Lihat ${item.title} di galeri`} className={cls} style={{ width: widths[index] }}>
            {body}
          </Link>
        ) : (
          <button
            key={item.id}
            type="button"
            onClick={() => onOpen?.(index)}
            aria-label={`Lihat ${item.title}`}
            className={cls}
            style={{ width: widths[index] }}
          >
            {body}
          </button>
        );
      })}
    </div>
  );
}