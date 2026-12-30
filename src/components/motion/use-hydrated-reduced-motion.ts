"use client";

import { useEffect, useState } from "react";

/**
 * Hydration-safe reduced-motion flag. Starts as `false` on the server and
 * during hydration so conditional layouts keep matching the server markup,
 * then follows the live media query after mount.
 */
export function useHydratedReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return reduced;
}
