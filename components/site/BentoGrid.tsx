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
        const cls = "reveal-item group block min-w-0 text-left outline-none";

        const body = (
          <>
            <span
              className="relative block overflow-hidden rounded-2xl bg-[#EB8717]/10 group-focus-visible:ring-4 group-focus-visible:ring-[#EB8717]"
              style={{ aspectRatio: ratios[index] }}
            >
              <Media
                url={item.url}
                alt={item.title}
                video={item.video}
                autoplay={autoplay}
                onRatio={(ratio) => save(item.url, ratio)}
              />

              {item.video && (
                <span className="pointer-events-none absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#EB8717] shadow-md">
                  <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              )}

              <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1.5 origin-left scale-x-0 bg-[#EB8717] transition-transform duration-500 group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none" />
            </span>

            <span className="mt-2.5 block truncate text-xs font-medium text-[#2b2b2b] transition-colors group-hover:text-[#EB8717] sm:text-sm">
              {item.title}
            </span>
            <span className="block truncate text-[11px] text-[#2b2b2b]/70 sm:text-xs">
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