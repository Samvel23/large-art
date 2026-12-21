"use client";

import { useEffect, useRef, type PointerEvent } from "react";

// Shared scroll and pointer motion. Every hook leaves the element in its final,
// fully visible state when JS has not run yet or the visitor prefers reduced
// motion, so CSS must treat "no data attribute / no CSS variable" as "done".

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface IRevealOptions {
  /** Share of the element that must be visible before it reveals. */
  threshold?: number;
  onReveal?: () => void;
}

/**
 * Marks an element `data-reveal="pending"` while it waits below the fold and
 * `data-reveal="shown"` once it scrolls in. Elements already on screen at load
 * are never hidden, so nothing flashes.
 */
export const useReveal = <T extends HTMLElement>({
  threshold = 0.2,
  onReveal,
}: IRevealOptions = {}) => {
  const ref = useRef<T>(null);
  const onRevealRef = useRef(onReveal);

  useEffect(() => {
    onRevealRef.current = onReveal;
  });

  useEffect(() => {
    const element = ref.current;

    if (!element || prefersReducedMotion()) {
      return;
    }

    let isFirstCheck = true;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const wasFirstCheck = isFirstCheck;
        isFirstCheck = false;

        if (!entry.isIntersecting) {
          element.dataset.reveal = "pending";
          return;
        }

        if (wasFirstCheck) {
          observer.disconnect();
          return;
        }

        if (entry.intersectionRatio < threshold) {
          return;
        }

        element.dataset.reveal = "shown";
        observer.disconnect();
        onRevealRef.current?.();
      },
      { threshold: [0, threshold] },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [threshold]);

  return ref;
};

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);

/**
 * Writes `--progress` (0 to 1) on the element while it is on screen.
 * - "cross": 0 when its top meets the bottom of the viewport, 1 when its bottom leaves the top.
 * - "exit": 0 while its top is at or below the top of the viewport, 1 once it has scrolled fully out.
 */
export const useScrollProgress = <T extends HTMLElement>(mode: "cross" | "exit" = "cross") => {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;

    if (!element || prefersReducedMotion()) {
      return;
    }

    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      const viewport = window.innerHeight;
      const progress =
        mode === "exit"
          ? -rect.top / rect.height
          : (viewport - rect.top) / (viewport + rect.height);

      element.style.setProperty("--progress", clamp01(progress).toFixed(4));
    };

    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    };

    // Listen to scroll only while the element is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        schedule();
      } else {
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
      }
    });

    observer.observe(element);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [mode]);

  return ref;
};

/**
 * Pointer handlers that tilt an element toward the cursor by writing
 * `--tilt-x` / `--tilt-y` (-1 to 1). Mouse and pen only, so touch scrolling never tilts.
 */
export const pointerTilt = {
  onPointerMove: (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch" || prefersReducedMotion()) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;

    event.currentTarget.style.setProperty("--tilt-x", x.toFixed(3));
    event.currentTarget.style.setProperty("--tilt-y", y.toFixed(3));
  },
  onPointerLeave: (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.removeProperty("--tilt-x");
    event.currentTarget.style.removeProperty("--tilt-y");
  },
};
