"use client";

import { useEffect, useRef } from "react";

/**
 * Site-wide signature cursor for fine-pointer devices: a classic green
 * pointer with a soft orbital ring that becomes a pointing hand over links,
 * buttons and clickable controls, and a caret beam inside text fields.
 * Touch and reduced-motion users keep their native cursors.
 */
export function GreenCursor() {
  const layerRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const glyphRef = useRef<HTMLSpanElement>(null);
  const rippleRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const ring = ringRef.current;
    const glyph = glyphRef.current;
    const ripple = rippleRef.current;
    if (!layer || !ring || !glyph || !ripple) return;

    const layerEl: HTMLDivElement = layer;
    const ringEl: HTMLSpanElement = ring;
    const glyphEl: HTMLSpanElement = glyph;
    const rippleEl: HTMLSpanElement = ripple;

    const fineQuery = window.matchMedia("(pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let enabled = false;
    let visible = false;
    let lastTarget: EventTarget | null = null;

    function setNativeHidden(next: boolean) {
      if (next) {
        document.documentElement.dataset.greenCursor = "true";
      } else {
        delete document.documentElement.dataset.greenCursor;
      }
    }

    // The pointer glyph always sits exactly on the real pointer hotspot so
    // clicks land where the visible cursor is pointing — no trailing lag.
    function paint(x: number, y: number) {
      ringEl.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      glyphEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }

    function setVisible(next: boolean) {
      if (visible === next) return;
      visible = next;
      layerEl.dataset.visible = next ? "true" : "false";
    }

    function setMode(next: string) {
      if (layerEl.dataset.mode !== next) layerEl.dataset.mode = next;
    }

    function setSurface(next: string) {
      if (layerEl.dataset.surface !== next) layerEl.dataset.surface = next;
    }

    function resolveMode(target: EventTarget | null): string {
      if (!(target instanceof Element)) return "default";
      if (target.closest("[data-cursor='eye']")) return "eye";
      const control = target.closest(
        "input, textarea, select, button, a[href], [role='button'], label[for], summary",
      );
      if (!control) return "default";
      if (
        control instanceof HTMLInputElement ||
        control instanceof HTMLTextAreaElement
      ) {
        if (
          control instanceof HTMLInputElement &&
          (control.type === "checkbox" ||
            control.type === "radio" ||
            control.type === "range" ||
            control.type === "file")
        ) {
          return "interactive";
        }
        return "text";
      }
      return "interactive";
    }

    function resolveSurface(target: EventTarget | null): string {
      if (!(target instanceof Element)) return "theme";
      const explicit = target.closest("[data-cursor-surface]");
      if (explicit) {
        return explicit.getAttribute("data-cursor-surface") === "dark"
          ? "dark"
          : "theme";
      }
      if (target.closest(".auth-field")) return "dark";

      // Walk up to the nearest opaque background so the cursor keeps strong
      // contrast on dark cards inside the light theme and vice versa.
      let node: Element | null = target;
      while (node && node !== document.documentElement) {
        const color = getComputedStyle(node).backgroundColor;
        const match = color.match(/^rgba?\(([^)]+)\)$/);
        if (match) {
          const [r, g, b, alpha = 1] = match[1]
            .split(/[\s,/]+/)
            .map(Number);
          if (alpha > 0.55) {
            const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            return luminance < 110 ? "dark" : "theme";
          }
        }
        node = node.parentElement;
      }
      return document.documentElement.classList.contains("dark")
        ? "dark"
        : "theme";
    }

    function syncTarget(event: PointerEvent) {
      if (event.target !== lastTarget) {
        lastTarget = event.target;
        setMode(resolveMode(event.target));
        setSurface(resolveSurface(event.target));
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (!enabled || event.pointerType === "touch") return;
      setNativeHidden(true);
      paint(event.clientX, event.clientY);
      if (!visible) setVisible(true);
      syncTarget(event);
    }

    function onPointerOver(event: PointerEvent) {
      if (!enabled || event.pointerType === "touch" || !visible) return;
      syncTarget(event);
    }

    function onPointerDown(event: PointerEvent) {
      if (!enabled || event.pointerType === "touch") return;
      // Snap to the pressed point immediately, then resolve the control now
      // so a click never borrows a stale mode from the previous hover.
      paint(event.clientX, event.clientY);
      setNativeHidden(true);
      lastTarget = event.target;
      const mode = resolveMode(event.target);
      setMode(mode);
      setSurface(resolveSurface(event.target));
      // Text fields already have the caret beam and the browser's own caret
      // feedback — spawning a ripple here would flash a second cursor.
      if (mode === "text") return;
      layerEl.dataset.pressed = "true";
      rippleEl.style.left = `${event.clientX}px`;
      rippleEl.style.top = `${event.clientY}px`;
      rippleEl.classList.remove("is-active");
      // Restart the CSS animation even on rapid clicks.
      void rippleEl.offsetWidth;
      rippleEl.classList.add("is-active");
    }

    function onPointerUp() {
      delete layerEl.dataset.pressed;
    }

    function onPointerLeave() {
      setVisible(false);
      delete layerEl.dataset.pressed;
    }

    function stop() {
      setVisible(false);
      setNativeHidden(false);
      delete layerEl.dataset.pressed;
    }

    function syncEnabled() {
      enabled = fineQuery.matches && !motionQuery.matches;
      if (!enabled) stop();
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerover", onPointerOver, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);
    fineQuery.addEventListener("change", syncEnabled);
    motionQuery.addEventListener("change", syncEnabled);

    syncEnabled();

    return () => {
      setNativeHidden(false);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerover", onPointerOver);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      fineQuery.removeEventListener("change", syncEnabled);
      motionQuery.removeEventListener("change", syncEnabled);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="green-cursor"
      data-visible="false"
      data-mode="default"
      data-surface="theme"
    >
      <span ref={rippleRef} className="green-cursor__ripple" />
      <span ref={ringRef} className="green-cursor__ring" />
      <span ref={glyphRef} className="green-cursor__glyph">
        <svg className="green-cursor__arrow" viewBox="0 0 26 30">
          <path d="M0.5 0.5V22.5l5.7-5.3 4.2 9.3 4.2-1.8-4.3-9.2h8.2L0.5 0.5Z" />
        </svg>
        <svg className="green-cursor__hand" viewBox="0 0 28 34">
          <path d="M8.2 17.5V4a2.2 2.2 0 0 1 4.4 0v7.5h2V7a2.2 2.2 0 0 1 4.4 0v6.5h2V9.2a2.2 2.2 0 0 1 4.4 0v9.2c0 5.8-2.1 10.4-4.7 12.3-1 .8-2.2 1.2-3.5 1.2H9.8c-1.7 0-3.3-.8-4.3-2.2l-4.7-7a2.3 2.3 0 0 1 3.6-2.9l3.8 3.7V17.5Z" />
        </svg>
      </span>
    </div>
  );
}
