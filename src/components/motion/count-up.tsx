"use client";

import { useEffect, useRef } from "react";
import { animate, useInView } from "motion/react";
import { useHydratedReducedMotion } from "./use-hydrated-reduced-motion";

const defaultFormat = (value: number) => new Intl.NumberFormat("en-US").format(value);

interface CountUpProps {
  value: number;
  formatValue?: (value: number) => string;
  durationMs?: number;
  /** Number of decimal places to keep while counting (default 0). */
  decimals?: number;
  className?: string;
}

/**
 * Counts up once when scrolled into view. The server/final value is always
 * rendered first, so content is readable without JS and for reduced motion.
 */
export function CountUp({
  value,
  formatValue = defaultFormat,
  durationMs = 320,
  decimals = 0,
  className,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduceMotion = useHydratedReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || !inView || reduceMotion) return;

    const factor = 10 ** decimals;
    const controls = animate(0, value, {
      duration: durationMs / 1000,
      ease: "easeOut",
      onUpdate: (latest) => {
        node.textContent = formatValue(Math.round(latest * factor) / factor);
      },
      onComplete: () => {
        node.textContent = formatValue(value);
      },
    });

    return () => {
      controls.stop();
      node.textContent = formatValue(value);
    };
  }, [decimals, inView, reduceMotion, value, durationMs, formatValue]);

  const finalLabel = formatValue(value);

  return (
    <span ref={ref} className={className} aria-label={finalLabel}>
      {finalLabel}
    </span>
  );
}
