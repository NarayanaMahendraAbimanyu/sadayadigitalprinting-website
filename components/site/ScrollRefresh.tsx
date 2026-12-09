"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "@/lib/gsap";

export default function ScrollRefresh() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let last = document.body.scrollHeight;

    const observer = new ResizeObserver(() => {
      const height = document.body.scrollHeight;
      if (height === last) return;
      last = height;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => ScrollTrigger.refresh(), 150);
    });

    observer.observe(document.body);

    return () => {
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, []);

  return null;
}