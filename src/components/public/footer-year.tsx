"use client";

/**
 * Copyright year is read on the client so the public shell stays prerenderable
 * under Next's Cache Components (a server `new Date()` blocks the prerender).
 */
export function FooterYear() {
  return <>{new Date().getFullYear()}</>;
}
