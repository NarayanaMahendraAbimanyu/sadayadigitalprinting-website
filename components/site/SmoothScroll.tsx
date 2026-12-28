"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

export default function SmoothScroll({ children }: { children?: ReactNode }) {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const html = document.documentElement;
    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;
    let bodyObserver: MutationObserver | null = null;
    let raf = 0;

    const syncLock = () => {
      if (!lenis) return;
      if (document.body.style.overflow === "hidden") lenis.stop();
      else lenis.start();
    };

    const teardown = () => {
      if (!lenis) return;
      cancelAnimationFrame(raf);
      if (tick) gsap.ticker.remove(tick);
      bodyObserver?.disconnect();
      lenis.destroy();
      lenis = null;
      tick = null;
      bodyObserver = null;
    };

    const mount = () => {
      if (lenis || html.classList.contains("lenis")) return;

      lenis = new Lenis({
        lerp: 0.1,
        wheelMultiplier: 1,
        smoothWheel: true,
        syncTouch: false,
        autoRaf: false,
      });

      lenis.on("scroll", ScrollTrigger.update);

      tick = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      // Menu dropdown & lightbox mengunci scroll lewat body.style.overflow = "hidden".
      // Sinkronkan dengan Lenis agar latar tidak ikut bergulir.
      bodyObserver = new MutationObserver(syncLock);
      bodyObserver.observe(document.body, { attributes: true, attributeFilter: ["style"] });
      syncLock();

      raf = requestAnimationFrame(() => {
        lenis?.resize();
        ScrollTrigger.refresh();
      });
    };

    // Pastikan selalu ada tepat satu instance Lenis, termasuk saat berpindah
    // antara halaman publik dan halaman admin yang punya provider sendiri.
    const sync = () => {
      if (html.classList.contains("lenis")) return;
      teardown();
      mount();
    };

    const htmlObserver = new MutationObserver(sync);
    htmlObserver.observe(html, { attributes: true, attributeFilter: ["class"] });
    sync();

    return () => {
      htmlObserver.disconnect();
      teardown();
    };
  }, []);

  return <>{children}</>;
}
