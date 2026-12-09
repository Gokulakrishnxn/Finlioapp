"use client";

import { useEffect } from "react";
import Lenis from "lenis";

const LOOPING = ".animate-drift, .animate-marquee, .animate-glow";

/**
 * Site-wide motion helpers, mounted once in the root layout:
 * - Lenis inertial smooth scrolling for mouse wheels and trackpads (touch keeps native scrolling).
 * - Pauses looping background animations while they are off screen, so the GPU only works on what you see.
 * Both are skipped when the visitor prefers reduced motion.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false,
      allowNestedScroll: true,
      anchors: { offset: -70 },
      stopInertiaOnNavigate: true,
    });

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          (e.target as HTMLElement).style.animationPlayState = e.isIntersecting ? "" : "paused";
        }
      },
      { rootMargin: "200px 0px" },
    );
    const watched = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll(LOOPING).forEach((el) => {
        if (!watched.has(el)) {
          watched.add(el);
          io.observe(el);
        }
      });
    };
    scan();

    // Pick up animated elements added by client navigation or state changes.
    let queued = false;
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io.disconnect();
      lenis.destroy();
    };
  }, []);

  return null;
}
