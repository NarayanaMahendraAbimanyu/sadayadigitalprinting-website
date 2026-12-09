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

function showBatch(batch: Element[]) {
  gsap.to(batch, {
    opacity: 1,
    y: 0,
    duration: 0.5,
    ease: "power3.out",
    stagger: 0.07,
    overwrite: true,
  });
}

export function revealBatch(elements: HTMLElement[]) {
  if (prefersReducedMotion() || elements.length === 0) return;
  gsap.set(elements, { opacity: 0, y: 24 });
  ScrollTrigger.batch(elements, {
    start: "top 94%",
    onEnter: showBatch,
    onEnterBack: showBatch,
  });
}

export { gsap, ScrollTrigger, useGSAP };