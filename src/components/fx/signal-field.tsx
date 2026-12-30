"use client";

import { useEffect, useRef } from "react";
import { cn } from "cn";
import { subscribeAuthSignal } from "@/components/auth/auth-signal";

const LIME = "201, 242, 107";
const DEEP = "21, 94, 67";
const CLAY = "240, 138, 104";

interface Ripple {
  x: number;
  y: number;
  radius: number;
  life: number;
  speed: number;
  strength: number;
  tone: "lime" | "clay";
}

interface SignalFieldProps {
  className?: string;
  /** Grid pitch in CSS pixels. */
  cellSize?: number;
  /** `ink` is the fixed dark auth field; `theme` reads live theme tokens. `surface` infers the nearest opaque background. */
  appearance?: "ink" | "theme" | "surface";
  /** Draw the resting grid here (disable when a CSS grid already exists below). */
  baseGrid?: boolean;
  /** Slow ambient green pools; disable for airy paper surfaces. */
  ambient?: boolean;
  /** `center` looks best on a panel; `start` aligns with CSS backgrounds. */
  gridOrigin?: "center" | "start";
  /** Listen on the closest section instead of the canvas parent (for sticky backdrops). */
  listenOn?: "parent" | "section";
}

function parseRgb(value: string): [number, number, number] | null {
  const input = value.trim();
  const hex = input.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const raw =
      hex[1].length === 3
        ? hex[1]
            .split("")
            .map((char) => char + char)
            .join("")
        : hex[1];
    return [
      parseInt(raw.slice(0, 2), 16),
      parseInt(raw.slice(2, 4), 16),
      parseInt(raw.slice(4, 6), 16),
    ];
  }
  const rgb = input.match(/^rgba?\(([^)]+)\)$/i);
  if (rgb) {
    const parts = rgb[1]
      .split(/[\s,/]+/)
      .map((part) => Number.parseFloat(part));
    if (parts.length >= 3 && parts.slice(0, 3).every(Number.isFinite)) {
      return [parts[0], parts[1], parts[2]];
    }
  }
  return null;
}

/**
 * A technical grid that wakes up under the pointer like water, carries
 * ripples between cells, and echoes auth events as soft light pulses.
 * Used on the auth field and the public home hero.
 */
export function SignalField({
  className,
  cellSize = 46,
  appearance = "ink",
  baseGrid = true,
  ambient = true,
  gridOrigin = "center",
  listenOn = "parent",
}: SignalFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const panel = canvas?.parentElement;
    const context = canvas?.getContext("2d");
    if (!canvas || !panel || !context) return;

    const canvasEl: HTMLCanvasElement = canvas;
    const panelEl: HTMLElement = panel;
    const ctx = context;
    const cell = Math.max(24, cellSize);
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let reduced = motionQuery.matches;
    let width = 0;
    let height = 0;
    let frame = 0;
    let previous = performance.now();
    let pulseCount = 0;

    let darkSurface = appearance === "ink";
    let lineRgb = LIME;
    let glowRgb = LIME;
    let deepRgb = DEEP;
    let clearRgb = "7, 19, 15";

    const pointer = {
      x: -999,
      y: -999,
      targetX: -999,
      targetY: -999,
      active: false,
      cellX: -99,
      cellY: -99,
    };

    const ripples: Ripple[] = [];

    function detectDarkSurface(start: HTMLElement) {
      let node: HTMLElement | null = start;
      while (node && node !== document.documentElement) {
        const color = getComputedStyle(node).backgroundColor;
        const match = color.match(/^rgba?\(([^)]+)\)$/);
        if (match) {
          const [r, g, b, alpha = 1] = match[1]
            .split(/[\s,/]+/)
            .map(Number);
          if (alpha > 0.55) {
            return 0.2126 * r + 0.7152 * g + 0.0722 * b < 110;
          }
        }
        node = node.parentElement;
      }
      return document.documentElement.classList.contains("dark");
    }

    function refreshPalette() {
      if (appearance === "ink") {
        darkSurface = true;
        lineRgb = LIME;
        glowRgb = LIME;
        deepRgb = DEEP;
        clearRgb = "7, 19, 15";
        return;
      }

      darkSurface =
        appearance === "surface"
          ? detectDarkSurface(panelEl)
          : document.documentElement.classList.contains("dark");

      const styles = window.getComputedStyle(panelEl);
      if (darkSurface) {
        // Explicit dark sections (coverage, recycling, closing) always get
        // lime water-light for contrast, even while the page theme is light.
        lineRgb = LIME;
        glowRgb = LIME;
        deepRgb = DEEP;
        clearRgb = "7, 19, 15";
        if (appearance === "theme") {
          const primary = parseRgb(styles.getPropertyValue("--primary"));
          if (primary) glowRgb = primary.join(", ");
        }
        return;
      }

      const primary =
        parseRgb(styles.getPropertyValue("--primary")) ?? parseRgb("#155e43");
      const foreground =
        parseRgb(styles.getPropertyValue("--foreground")) ?? parseRgb("#10231b");
      if (primary) {
        glowRgb = primary.join(", ");
        deepRgb = glowRgb;
      }
      if (foreground) lineRgb = foreground.join(", ");
      clearRgb = "246, 242, 232";
    }

    function addRipple(
      x: number,
      y: number,
      strength = 0.55,
      tone: Ripple["tone"] = "lime",
      speed = 150,
    ) {
      if (ripples.length > 9) ripples.shift();
      ripples.push({
        x,
        y,
        radius: 4,
        life: 1,
        speed: speed + strength * 80,
        strength,
        tone,
      });
    }

    function gridOffset() {
      if (gridOrigin === "start") return 0;
      return ((width % cell) / 2 + cell) % cell;
    }

    function drawBackdrop(now: number) {
      ctx.clearRect(0, 0, width, height);
      if (!ambient) return;

      // Ambient green pools keep the field alive even before the pointer lands.
      const drift = reduced ? 0 : now * 0.00011;
      const ambientX = width * 0.72 + Math.sin(drift) * width * 0.08;
      const ambientY = height * 0.4 + Math.cos(drift * 0.8) * height * 0.07;
      const pool = ctx.createRadialGradient(
        ambientX,
        ambientY,
        0,
        ambientX,
        ambientY,
        Math.max(width, height) * 0.62,
      );
      const lift = darkSurface ? 1 : 0.16;
      pool.addColorStop(0, `rgba(${deepRgb}, ${0.5 * lift})`);
      pool.addColorStop(0.45, `rgba(${deepRgb}, ${0.2 * lift})`);
      pool.addColorStop(1, `rgba(${clearRgb}, 0)`);
      ctx.fillStyle = pool;
      ctx.fillRect(0, 0, width, height);

      const lower = ctx.createRadialGradient(
        width * 0.12,
        height * 0.94,
        0,
        width * 0.12,
        height * 0.94,
        Math.max(width, height) * 0.5,
      );
      lower.addColorStop(0, `rgba(${deepRgb}, ${0.28 * lift})`);
      lower.addColorStop(1, `rgba(${clearRgb}, 0)`);
      ctx.fillStyle = lower;
      ctx.fillRect(0, 0, width, height);
    }

    function drawBaseGrid() {
      if (!baseGrid) return;
      const offset = gridOffset();
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${lineRgb}, ${darkSurface ? 0.065 : 0.055})`;
      ctx.beginPath();
      for (let x = offset; x <= width; x += cell) {
        const snapped = Math.round(x) + 0.5;
        ctx.moveTo(snapped, 0);
        ctx.lineTo(snapped, height);
      }
      for (let y = offset; y <= height; y += cell) {
        const snapped = Math.round(y) + 0.5;
        ctx.moveTo(0, snapped);
        ctx.lineTo(width, snapped);
      }
      ctx.stroke();
    }

    function drawWaterLight() {
      if (!pointer.active) return;

      const px = pointer.x;
      const py = pointer.y;
      const radius = Math.max(260, Math.min(width, height) * 0.55);

      // Soft bloom beneath the pointer — the "water" the grid sits in.
      const bloom = ctx.createRadialGradient(px, py, 0, px, py, radius);
      if (darkSurface) {
        bloom.addColorStop(0, `rgba(${glowRgb}, 0.2)`);
        bloom.addColorStop(0.22, `rgba(${glowRgb}, 0.09)`);
        bloom.addColorStop(0.46, "rgba(64, 150, 104, 0.12)");
      } else {
        bloom.addColorStop(0, `rgba(${glowRgb}, 0.16)`);
        bloom.addColorStop(0.22, `rgba(${glowRgb}, 0.075)`);
        bloom.addColorStop(0.46, `rgba(${glowRgb}, 0.035)`);
      }
      bloom.addColorStop(1, `rgba(${clearRgb}, 0)`);
      ctx.fillStyle = bloom;
      ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2);

      // Grid lines wake up as the light approaches them.
      const reach = Math.min(230, Math.max(130, Math.min(width, height) * 0.28));
      const sigma = 94;
      const offset = gridOffset();
      const peak = darkSurface ? 0.62 : 0.44;

      ctx.lineWidth = 1.4;
      for (let x = offset; x <= width; x += cell) {
        const dx = x - px;
        const influence = Math.exp(-(dx * dx) / (2 * sigma * sigma));
        if (influence < 0.045) continue;
        const snapped = Math.round(x) + 0.5;
        const gradient = ctx.createLinearGradient(0, py - reach, 0, py + reach);
        gradient.addColorStop(0, `rgba(${glowRgb}, 0)`);
        gradient.addColorStop(
          0.5,
          `rgba(${glowRgb}, ${(peak * influence).toFixed(3)})`,
        );
        gradient.addColorStop(1, `rgba(${glowRgb}, 0)`);
        ctx.strokeStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(snapped, Math.max(0, py - reach));
        ctx.lineTo(snapped, Math.min(height, py + reach));
        ctx.stroke();
      }

      for (let y = offset; y <= height; y += cell) {
        const dy = y - py;
        const influence = Math.exp(-(dy * dy) / (2 * sigma * sigma));
        if (influence < 0.045) continue;
        const snapped = Math.round(y) + 0.5;
        const gradient = ctx.createLinearGradient(px - reach, 0, px + reach, 0);
        gradient.addColorStop(0, `rgba(${glowRgb}, 0)`);
        gradient.addColorStop(
          0.5,
          `rgba(${glowRgb}, ${(peak * influence).toFixed(3)})`,
        );
        gradient.addColorStop(1, `rgba(${glowRgb}, 0)`);
        ctx.strokeStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(Math.max(0, px - reach), snapped);
        ctx.lineTo(Math.min(width, px + reach), snapped);
        ctx.stroke();
      }
    }

    function drawRipples() {
      ctx.save();
      ctx.globalCompositeOperation = darkSurface ? "lighter" : "source-over";
      for (const ripple of ripples) {
        const rgb = ripple.tone === "clay" ? CLAY : glowRgb;
        const fade = ripple.life * ripple.life * ripple.strength;
        const ink = darkSurface ? 0.78 : 0.5;
        ctx.lineWidth = 1.1 + ripple.life * 1.1;
        ctx.strokeStyle = `rgba(${rgb}, ${(fade * ink).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
        ctx.stroke();

        if (ripple.radius > 18) {
          ctx.lineWidth = 1;
          ctx.strokeStyle = `rgba(${rgb}, ${(fade * ink * 0.38).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(ripple.x, ripple.y, ripple.radius * 0.72, 0, Math.PI * 2);
          ctx.stroke();
        }

        const glow = ctx.createRadialGradient(
          ripple.x,
          ripple.y,
          0,
          ripple.x,
          ripple.y,
          ripple.radius + 2,
        );
        glow.addColorStop(0, "rgba(0,0,0,0)");
        glow.addColorStop(0.76, `rgba(${rgb}, 0)`);
        glow.addColorStop(1, `rgba(${rgb}, ${(fade * 0.12).toFixed(3)})`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, ripple.radius + 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawStatic() {
      drawBackdrop(0);
      drawBaseGrid();
      const glowX = width * 0.72;
      const glowY = height * 0.42;
      const glow = ctx.createRadialGradient(
        glowX,
        glowY,
        0,
        glowX,
        glowY,
        Math.max(width, height) * 0.5,
      );
      const lift = darkSurface ? 1 : 0.14;
      glow.addColorStop(0, `rgba(${glowRgb}, ${0.14 * lift})`);
      glow.addColorStop(0.5, `rgba(${deepRgb}, ${0.1 * lift})`);
      glow.addColorStop(1, `rgba(${clearRgb}, 0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
    }

    function draw(now: number) {
      drawBackdrop(now);
      drawWaterLight();
      drawBaseGrid();
      drawWaterLightIntersections(now);
      drawRipples();
    }

    // Points of light sit on top of the crisp grid lines; separated from the
    // water-light pass to keep each layer readable.
    function drawWaterLightIntersections(now: number) {
      if (!pointer.active) return;
      const px = pointer.x;
      const py = pointer.y;
      const offset = gridOffset();
      const cellRadius = 3;
      const startCol = Math.floor((px - offset) / cell) - cellRadius;
      const startRow = Math.floor((py - offset) / cell) - cellRadius;
      for (let col = startCol; col <= startCol + cellRadius * 2; col += 1) {
        for (let row = startRow; row <= startRow + cellRadius * 2; row += 1) {
          const gx = offset + col * cell;
          const gy = offset + row * cell;
          if (gx < 0 || gy < 0 || gx > width || gy > height) continue;
          const distance = Math.hypot(gx - px, gy - py);
          const alpha = Math.max(0, 1 - distance / 150) ** 2 * (darkSurface ? 0.9 : 0.6);
          if (alpha < 0.03) continue;
          const breathe = reduced ? 1 : 0.82 + Math.sin(now * 0.0022 + col + row) * 0.18;
          ctx.fillStyle = `rgba(${glowRgb}, ${(alpha * breathe).toFixed(3)})`;
          ctx.shadowColor = `rgba(${glowRgb}, 0.7)`;
          ctx.shadowBlur = 10 * alpha;
          ctx.beginPath();
          ctx.arc(gx, gy, 1.3 + alpha * 0.95, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.shadowBlur = 0;

      ctx.fillStyle = `rgba(${glowRgb}, 0.9)`;
      ctx.shadowColor = `rgba(${glowRgb}, 0.85)`;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(px, py, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    function resize() {
      const rect = canvasEl.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const area = width * height;
      const dpr = Math.min(window.devicePixelRatio || 1, area > 1_200_000 ? 1.5 : 2);
      canvasEl.width = Math.round(width * dpr);
      canvasEl.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced) {
        drawStatic();
      } else if (inView) {
        draw(performance.now());
      }
    }

    function pointFromEvent(event: PointerEvent) {
      const rect = canvasEl.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      const point = pointFromEvent(event);
      pointer.targetX = point.x;
      pointer.targetY = point.y;
      if (!pointer.active) {
        pointer.x = point.x;
        pointer.y = point.y;
      }
      pointer.active = true;

      const offset = gridOffset();
      const cellX = Math.floor((point.x - offset) / cell);
      const cellY = Math.floor((point.y - offset) / cell);
      if (cellX !== pointer.cellX || cellY !== pointer.cellY) {
        pointer.cellX = cellX;
        pointer.cellY = cellY;
        if (!reduced) addRipple(point.x, point.y, 0.34, "lime", 110);
      }
    }

    function onPointerEnter(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      const point = pointFromEvent(event);
      pointer.x = point.x;
      pointer.y = point.y;
      pointer.targetX = point.x;
      pointer.targetY = point.y;
      pointer.active = true;
    }

    function onPointerLeave(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      pointer.active = false;
      pointer.cellX = -99;
      pointer.cellY = -99;
    }

    function onPointerDown(event: PointerEvent) {
      if (event.pointerType === "touch") {
        const point = pointFromEvent(event);
        if (!reduced) addRipple(point.x, point.y, 0.75, "lime", 150);
        return;
      }
      const point = pointFromEvent(event);
      if (!reduced) addRipple(point.x, point.y, 0.8, "lime", 160);
    }

    function onSignal(kind: string) {
      if (reduced) return;
      if (kind === "blur" || kind === "mask") return;
      const phase = (pulseCount += 1) % 3;
      const y = height * (0.36 + (phase % 2) * 0.14) + (phase === 2 ? height * 0.06 : 0);
      const x = width * 0.84;
      if (kind === "error") {
        addRipple(x, y, 0.85, "clay", 130);
        return;
      }
      if (kind === "submit") {
        addRipple(x, y, 1, "lime", 210);
        addRipple(x, y, 0.55, "lime", 140);
        return;
      }
      if (kind === "reveal") {
        addRipple(x, y, 0.95, "lime", 180);
        addRipple(x, y + 16, 0.5, "lime", 120);
        return;
      }
      if (kind === "success") {
        addRipple(width * 0.66, height * 0.42, 0.8, "lime", 190);
        addRipple(x, y, 0.7, "lime", 160);
        return;
      }
      addRipple(x, y, 0.55, "lime", 140);
    }

    function resetPointer() {
      pointer.active = false;
      pointer.cellX = -99;
      pointer.cellY = -99;
      ripples.length = 0;
    }

    function loop(now: number) {
      const delta = Math.min(0.05, Math.max(0.001, (now - previous) / 1000));
      previous = now;

      const ease = Math.min(1, delta * 11);
      pointer.x += (pointer.targetX - pointer.x) * ease;
      pointer.y += (pointer.targetY - pointer.y) * ease;

      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const ripple = ripples[i];
        ripple.radius += ripple.speed * delta;
        ripple.life -= delta * 0.72;
        if (ripple.life <= 0) ripples.splice(i, 1);
      }

      draw(now);
      frame = requestAnimationFrame(loop);
    }

    function start() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (reduced) {
        resetPointer();
        drawStatic();
        return;
      }
      if (!inView) return;
      previous = performance.now();
      frame = requestAnimationFrame(loop);
    }

    function onMotionChange(event: MediaQueryListEvent) {
      reduced = event.matches;
      start();
    }

    let inView = true;

    const observer = new ResizeObserver(resize);
    observer.observe(canvasEl);

    let themeObserver: MutationObserver | null = null;
    if (appearance !== "ink") {
      themeObserver = new MutationObserver(() => {
        refreshPalette();
        resize();
      });
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class", "style"],
      });
    }

    // Only animate fields that are close to the viewport; landing pages can
    // hold several reactive backdrops at once.
    const visibility = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        inView = entry?.isIntersecting ?? true;
        if (inView) {
          if (reduced) {
            drawStatic();
          } else if (!frame) {
            previous = performance.now();
            frame = requestAnimationFrame(loop);
          }
        } else {
          cancelAnimationFrame(frame);
          frame = 0;
          resetPointer();
        }
      },
      { rootMargin: "160px 0px" },
    );
    visibility.observe(canvasEl);

    const eventTarget =
      listenOn === "section" ? (canvasEl.closest("section") ?? panelEl) : panelEl;

    refreshPalette();
    resize();

    eventTarget.addEventListener("pointerenter", onPointerEnter);
    eventTarget.addEventListener("pointermove", onPointerMove);
    eventTarget.addEventListener("pointerleave", onPointerLeave);
    eventTarget.addEventListener("pointerdown", onPointerDown);
    motionQuery.addEventListener("change", onMotionChange);
    const unsubscribe = subscribeAuthSignal(onSignal);

    start();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      themeObserver?.disconnect();
      unsubscribe();
      eventTarget.removeEventListener("pointerenter", onPointerEnter);
      eventTarget.removeEventListener("pointermove", onPointerMove);
      eventTarget.removeEventListener("pointerleave", onPointerLeave);
      eventTarget.removeEventListener("pointerdown", onPointerDown);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, [ambient, appearance, baseGrid, cellSize, gridOrigin, listenOn]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 size-full", className)}
    />
  );
}
