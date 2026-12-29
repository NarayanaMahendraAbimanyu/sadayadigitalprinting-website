import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

// Elemen yang berisi teks tidak dianimasikan, hanya gambar/video di dalamnya.
function withoutText(elements: HTMLElement[]): HTMLElement[] {
  return elements.flatMap((el) => {
    if (!el.textContent?.trim()) return [el];
    return Array.from(el.querySelectorAll<HTMLElement>("img, video, iframe")).map((media) => {
      const wrapper = media.parentElement;
      return wrapper && !wrapper.textContent?.trim() ? wrapper : media;
    });
  });
}

function showBatch(batch: Element[]) {
  gsap.fromTo(
    batch,
    { opacity: 0, y: 24 },
    {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: "power3.out",
      stagger: 0.08,
      overwrite: true,
      clearProps: "transform,opacity,willChange",
    }
  );
}

export function revealBatch(elements: HTMLElement[]) {
  if (prefersReducedMotion() || elements.length === 0) return;

  // Beranda dibiarkan seperti semula.
  const targets = window.location.pathname === "/" ? elements : withoutText(elements);

  const fresh = targets.filter((el) => el.dataset.revealed !== "1");
  if (fresh.length === 0) return;
  fresh.forEach((el) => {
    el.dataset.revealed = "1";
  });

  const inView: HTMLElement[] = [];
  const pending: HTMLElement[] = [];
  const vh = window.innerHeight || 800;

  fresh.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < vh * 1.02 && rect.bottom > -20) inView.push(el);
    else pending.push(el);
  });

  if (inView.length) {
    gsap.fromTo(
      inView,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.07,
        overwrite: true,
        clearProps: "transform,opacity,willChange",
      }
    );
  }

  if (pending.length) {
    ScrollTrigger.batch(pending, {
      start: "top 98%",
      once: true,
      onEnter: (batch) => {
        batch.forEach((el) => ((el as HTMLElement).dataset.revealed = "done"));
        showBatch(batch);
      },
    });
  }

  requestAnimationFrame(() => ScrollTrigger.refresh());
}

export { gsap, ScrollTrigger, useGSAP };