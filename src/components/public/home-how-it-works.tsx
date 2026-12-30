"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  CheckIcon,
  MapPinIcon,
  TruckIcon,
} from "lucide-react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { cn } from "cn";
import { useHydratedReducedMotion } from "@/components/motion/use-hydrated-reduced-motion";
import { PickupCtaButton } from "@/components/public/pickup-cta-button";
import { buttonVariants } from "@/components/ui/button";

const INK = "#10231B";
const PAPER = "#F6F2E8";
const CARD = "#FFFDF7";
const LIME = "#C9F26B";
const FOREST = "#155E43";
const CLAY = "#E56B4A";
const SKY = "#72C7D9";

function ArtFrame({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[1.35rem] border border-[#10231B]/10 bg-[#F6F2E8] p-2.5",
        className,
      )}
    >
      <svg
        viewBox="0 0 120 84"
        role="img"
        aria-label={label}
        className="h-auto w-full"
      >
        {children}
      </svg>
    </div>
  );
}

const STEPS = [
  {
    number: "01",
    eyebrow: "Request pickup",
    title: "Tell us what needs to go",
    description:
      "Choose your materials, select your pickup area and pick a preferred time window from your dashboard.",
    art: (
      <ArtFrame label="A phone form for a pickup request with a plus sign">
        <circle cx="24" cy="24" r="10" fill={SKY} stroke={INK} strokeWidth="3" />
        <path d="M20 24h8M24 20v8" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        <rect x="36" y="9" width="48" height="64" rx="9" fill={CARD} stroke={INK} strokeWidth="3.4" />
        <rect x="48" y="19" width="24" height="6" rx="3" fill={LIME} stroke={INK} strokeWidth="2.2" />
        <path d="M47 35h26M47 45h19M47 55h23" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" opacity="0.65" />
        <circle cx="84" cy="62" r="13" fill={CLAY} stroke={INK} strokeWidth="3.2" />
        <path d="M84 56v12M78 62h12" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <path d="M100 24c4 2 5 6 3 10" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" opacity="0.4" />
      </ArtFrame>
    ),
  },
  {
    number: "02",
    eyebrow: "We confirm",
    title: "We check the route",
    description:
      "Our team reviews your request against active pickup areas and capacity, then confirms the schedule.",
    art: (
      <ArtFrame label="A clipboard with an approval check mark">
        <rect x="31" y="13" width="56" height="62" rx="9" fill={CARD} stroke={INK} strokeWidth="3.4" />
        <rect x="46" y="7" width="26" height="12" rx="5" fill={SKY} stroke={INK} strokeWidth="3" />
        <path d="M43 31h32M43 41h24M43 51h14" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" opacity="0.65" />
        <circle cx="78" cy="61" r="15" fill={LIME} stroke={INK} strokeWidth="3.2" />
        <path d="m71 61 5 5 9-11" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M24 23v30M96 34v26" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeDasharray="2 8" opacity="0.45" />
      </ArtFrame>
    ),
  },
  {
    number: "03",
    eyebrow: "We collect",
    title: "Pickup at your door",
    description:
      "Your assigned operator arrives in the confirmed window, checks the materials and records the verified weight.",
    art: (
      <ArtFrame label="A collection truck carrying a lime waste bin">
        <path d="M10 33h-5M10 43h-7M10 53h-4" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" opacity="0.45" />
        <rect x="18" y="28" width="50" height="36" rx="7" fill={FOREST} stroke={INK} strokeWidth="3.4" />
        <rect x="26" y="16" width="20" height="18" rx="4" fill={LIME} stroke={INK} strokeWidth="2.8" />
        <path d="M31 18v13M36 18v13M41 18v13" fill="none" stroke={INK} strokeWidth="1.7" opacity="0.45" />
        <path d="M68 39h17l12 13v12H68Z" fill={CARD} stroke={INK} strokeWidth="3.4" strokeLinejoin="round" />
        <path d="M73 44h11l8 8H73Z" fill={SKY} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <circle cx="36" cy="67" r="8.5" fill={INK} stroke={PAPER} strokeWidth="3" />
        <circle cx="36" cy="67" r="2.6" fill={LIME} />
        <circle cx="82" cy="67" r="8.5" fill={INK} stroke={PAPER} strokeWidth="3" />
        <circle cx="82" cy="67" r="2.6" fill={LIME} />
        <path d="M93 24h10M96 31h12" fill="none" stroke={CLAY} strokeWidth="3" strokeLinecap="round" />
      </ArtFrame>
    ),
  },
  {
    number: "04",
    eyebrow: "You pay",
    title: "A clear, final amount",
    description:
      "The amount is calculated from the verified weight at each material\'s live rate. Review it and pay securely from your dashboard.",
    art: (
      <ArtFrame label="A receipt beside a taka coin">
        <rect x="24" y="13" width="44" height="63" rx="9" fill={CARD} stroke={INK} strokeWidth="3.4" />
        <path d="M34 28h24M34 38h17M34 48h21" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" opacity="0.65" />
        <path d="M34 61h12" fill="none" stroke={FOREST} strokeWidth="3" strokeLinecap="round" />
        <circle cx="80" cy="55" r="19" fill={LIME} stroke={INK} strokeWidth="3.4" />
        <path d="M80 45v20M74 50h9.5a4.2 4.2 0 0 1 0 8.4H74" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="99" cy="28" r="8" fill={CLAY} stroke={INK} strokeWidth="2.8" />
        <path d="M99 24v8" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      </ArtFrame>
    ),
  },
  {
    number: "05",
    eyebrow: "Recycled",
    title: "Back into circulation",
    description:
      "Collected material moves to sorting and recycling, and the outcome is recorded on your request.",
    art: (
      <ArtFrame label="A circular recycling loop around a leaf">
        <circle cx="60" cy="43" r="31" fill={LIME} stroke={INK} strokeWidth="3.4" />
        <circle cx="60" cy="43" r="23.5" fill="none" stroke={INK} strokeWidth="2.3" strokeDasharray="4 7" strokeLinecap="round" opacity="0.35" />
        <path d="M60 28c9 6 9.4 17.5 0 30-9.4-12.5-9-24 0-30Z" fill={FOREST} stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M60 36v20M60 44l-6-5M60 50l7-6" fill="none" stroke={LIME} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M30 26c7-2 12 0 16 4 2 6 0 12-4 16-7 1-12-1-16-5-1-6 1-11 4-15Z" fill={CARD} stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
        <path d="m34 34 8 8M43 33l-9 9" fill="none" stroke={CLAY} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="92" cy="24" r="8" fill={SKY} stroke={INK} strokeWidth="2.8" />
        <path d="M92 28v-8" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        <rect x="88" y="58" width="13" height="15" rx="3" fill={CLAY} stroke={INK} strokeWidth="2.6" />
      </ArtFrame>
    ),
  },
] as const;

const GROUND_Y = 516;
const STOP_X = [112, 254, 396, 538, 680] as const;
const ROAD_PATH =
  "M 94 518 C 200 502, 304 532, 426 516 S 616 502, 702 516";

const FAR_BUILDINGS = [
  { x: 4, w: 34, top: 292 },
  { x: 44, w: 26, top: 226 },
  { x: 76, w: 42, top: 262 },
  { x: 124, w: 32, top: 196 },
  { x: 162, w: 46, top: 244 },
  { x: 214, w: 30, top: 172 },
  { x: 250, w: 42, top: 232 },
  { x: 298, w: 52, top: 268 },
  { x: 356, w: 30, top: 204 },
  { x: 392, w: 40, top: 248 },
  { x: 438, w: 32, top: 180 },
  { x: 476, w: 46, top: 236 },
  { x: 528, w: 30, top: 194 },
  { x: 564, w: 42, top: 260 },
  { x: 612, w: 32, top: 214 },
  { x: 650, w: 46, top: 250 },
  { x: 702, w: 26, top: 198 },
  { x: 734, w: 30, top: 232 },
  { x: 770, w: 26, top: 276 },
] as const;

const MID_BUILDINGS = [
  { x: 22, w: 44, top: 334, fill: "#1D4738" },
  { x: 72, w: 34, top: 298, fill: "#234F3E", tank: true },
  { x: 112, w: 46, top: 352, fill: "#1B4435", shop: true },
  { x: 238, w: 38, top: 312, fill: "#214D3C" },
  { x: 282, w: 56, top: 344, fill: "#1C4737", roofGarden: true },
  { x: 348, w: 34, top: 286, fill: "#255443", antenna: true },
  { x: 548, w: 42, top: 322, fill: "#1F4B3A" },
  { x: 598, w: 48, top: 350, fill: "#234F3F", tank: true },
  { x: 654, w: 34, top: 302, fill: "#1D4738", antenna: true },
] as const;

const TREES = [
  { x: 154, scale: 1 },
  { x: 222, scale: 0.82 },
  { x: 512, scale: 0.9 },
  { x: 548, scale: 0.72 },
  { x: 786, scale: 0.86 },
] as const;

function BuildingWindows({
  x,
  top,
  width,
  height,
  columns = 2,
  padX = 8,
  padTop = 12,
  rowGap = 18,
  cellW = 5,
  cellH = 7,
  fill = LIME,
  opacity = 0.55,
  seed = 0,
}: {
  x: number;
  top: number;
  width: number;
  height: number;
  columns?: number;
  padX?: number;
  padTop?: number;
  rowGap?: number;
  cellW?: number;
  cellH?: number;
  fill?: string;
  opacity?: number;
  seed?: number;
}) {
  const rows = Math.max(
    1,
    Math.min(7, Math.floor((height - padTop - 12) / rowGap)),
  );
  const windows: ReactNode[] = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const wx =
        columns === 1
          ? x + (width - cellW) / 2
          : x + padX + col * ((width - padX * 2 - cellW) / (columns - 1));
      const wy = top + padTop + row * rowGap;
      const lit = (row * 3 + col * 5 + seed) % 7 === 0;

      windows.push(
        <rect
          key={`${row}-${col}`}
          x={wx}
          y={wy}
          width={cellW}
          height={cellH}
          rx="1"
          fill={fill}
          opacity={lit ? opacity : opacity * 0.55}
          className={lit ? "track-window-blink" : undefined}
          style={
            lit
              ? { animationDelay: `${((row + col + seed) % 5) * 0.65}s` }
              : undefined
          }
        />,
      );
    }
  }

  return <>{windows}</>;
}

function Tree({ x, scale }: { x: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${GROUND_Y}) scale(${scale})`}>
      <g className="track-tree-sway">
        <rect x="-2.5" y="-22" width="5" height="24" rx="2.5" fill="#2B5B47" />
        <circle cx="0" cy="-30" r="15" fill="#1E5A41" />
        <circle cx="-11" cy="-21" r="10" fill="#1B4D39" />
        <circle cx="11" cy="-20" r="10" fill="#236349" />
        <circle cx="-4" cy="-33" r="5" fill="#C9F26B" opacity="0.28" />
      </g>
    </g>
  );
}

function TruckScene({
  progress,
  activeStep,
}: {
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  activeStep: number;
}) {
  const truckX = useTransform(
    progress,
    [0, 0.25, 0.5, 0.75, 1],
    [57, 199, 341, 483, 625],
  );
  const truckY = useTransform(
    progress,
    [0, 0.25, 0.5, 0.75, 1],
    [0, -2.4, 1.2, -2, 0],
  );

  return (
    <svg
      viewBox="0 0 800 660"
      role="img"
      aria-label="A Bin Smart collection truck travelling along a route through a busy neighbourhood from a household through approval and collection to a recycling centre."
      className="h-full w-full"
    >
      <defs>
        <radialGradient id="truck-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={LIME} stopOpacity="0.4" />
          <stop offset="100%" stopColor={LIME} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="track-horizon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1C4938" stopOpacity="0" />
          <stop offset="100%" stopColor="#1C4938" stopOpacity="0.55" />
        </linearGradient>
        <filter id="truck-shadow" x="-25%" y="-25%" width="160%" height="170%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#07130F" floodOpacity="0.6" />
        </filter>
      </defs>

      {/* horizon wash */}
      <rect x="0" y="290" width="800" height="226" fill="url(#track-horizon)" />
      <ellipse cx="420" cy="474" rx="430" ry="170" fill={LIME} opacity="0.045" />

      {/* drifting clouds */}
      <g fill={PAPER}>
        <g transform="translate(96 110)" opacity="0.1">
          <g className="track-cloud-drift track-cloud-slow">
            <rect x="0" y="8" width="82" height="12" rx="6" />
            <circle cx="22" cy="6" r="13" />
            <circle cx="46" cy="0" r="18" />
            <circle cx="68" cy="7" r="11" />
          </g>
        </g>
        <g transform="translate(348 92)" opacity="0.08">
          <g className="track-cloud-drift track-cloud-mid">
            <rect x="0" y="6" width="66" height="10" rx="5" />
            <circle cx="18" cy="5" r="11" />
            <circle cx="38" cy="0" r="15" />
            <circle cx="54" cy="5" r="9" />
          </g>
        </g>
        <g transform="translate(592 128)" opacity="0.09">
          <g className="track-cloud-drift track-cloud-fast">
            <rect x="0" y="7" width="74" height="11" rx="5.5" />
            <circle cx="19" cy="5" r="12" />
            <circle cx="42" cy="0" r="16" />
            <circle cx="61" cy="6" r="10" />
          </g>
        </g>
      </g>

      {/* birds */}
      <g fill="none" stroke={PAPER} strokeWidth="1.6" strokeLinecap="round" opacity="0.45">
        <g transform="translate(268 126)">
          <g className="track-bird">
            <path d="M0 0q4-5 8 0q4-5 8 0" />
          </g>
        </g>
        <g transform="translate(486 152)">
          <g className="track-bird track-bird-delayed">
            <path d="M0 0q3.5-4 7 0q3.5-4 7 0" />
          </g>
        </g>
        <g transform="translate(548 118)">
          <g className="track-bird track-bird-late">
            <path d="M0 0q3-3.4 6 0q3-3.4 6 0" />
          </g>
        </g>
      </g>

      {/* distant skyline */}
      <g>
        {FAR_BUILDINGS.map((building, index) => {
          const height = GROUND_Y - building.top;
          const columns = building.w >= 40 ? 3 : 2;
          const fill =
            index % 3 === 0
              ? "#1B4235"
              : index % 3 === 1
                ? "#193D31"
                : "#1D4537";
          return (
            <g key={building.x}>
              <rect
                x={building.x}
                y={building.top}
                width={building.w}
                height={height}
                rx="3"
                fill={fill}
              />
              {index % 4 === 1 ? (
                <path
                  d={`M ${building.x + building.w / 2} ${building.top} v -16`}
                  stroke="#2A5945"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ) : null}
              <BuildingWindows
                x={building.x}
                top={building.top}
                width={building.w}
                height={height}
                columns={columns}
                padX={7}
                padTop={10}
                rowGap={17}
                cellW={4}
                cellH={6}
                opacity={0.36}
                seed={index}
              />
            </g>
          );
        })}
      </g>

      {/* middle row of neighbourhood buildings */}
      <g>
        {MID_BUILDINGS.map((building, index) => {
          const height = GROUND_Y + 2 - building.top;
          return (
            <g key={building.x}>
              <rect
                x={building.x}
                y={building.top}
                width={building.w}
                height={height}
                rx="3"
                fill={building.fill}
                stroke={PAPER}
                strokeOpacity="0.1"
                strokeWidth="1"
              />
              {"tank" in building && building.tank ? (
                <g>
                  <rect
                    x={building.x + 9}
                    y={building.top - 15}
                    width="16"
                    height="11"
                    rx="3"
                    fill={FOREST}
                    stroke={PAPER}
                    strokeOpacity="0.35"
                    strokeWidth="1.2"
                  />
                  <path
                    d={`M ${building.x + 12} ${building.top - 4} v 4 M ${building.x + 22} ${building.top - 4} v 4`}
                    stroke={PAPER}
                    strokeOpacity="0.35"
                    strokeWidth="1.2"
                  />
                </g>
              ) : null}
              {"shop" in building && building.shop ? (
                <g>
                  <rect
                    x={building.x - 3}
                    y={building.top + 28}
                    width={building.w + 6}
                    height="7"
                    rx="2"
                    fill={LIME}
                    opacity="0.72"
                  />
                  <path
                    d={`M ${building.x + 3} ${building.top + 28} l 5 7 M ${building.x + 13} ${building.top + 28} l 5 7 M ${building.x + 23} ${building.top + 28} l 5 7`}
                    stroke={INK}
                    strokeOpacity="0.35"
                    strokeWidth="1.4"
                  />
                </g>
              ) : null}
              {"roofGarden" in building && building.roofGarden ? (
                <g>
                  <rect
                    x={building.x + 6}
                    y={building.top - 5}
                    width={building.w - 12}
                    height="6"
                    rx="3"
                    fill="#2A6A4F"
                  />
                  <circle cx={building.x + 16} cy={building.top - 8} r="6" fill="#2F7555" />
                  <circle cx={building.x + 30} cy={building.top - 10} r="7" fill="#28684D" />
                  <circle cx={building.x + 44} cy={building.top - 7} r="5" fill="#2F7555" />
                </g>
              ) : null}
              {"antenna" in building && building.antenna ? (
                <g>
                  <path
                    d={`M ${building.x + building.w / 2} ${building.top} v -20`}
                    stroke={PAPER}
                    strokeOpacity="0.35"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={building.x + building.w / 2}
                    cy={building.top - 21}
                    r="2.6"
                    fill={CLAY}
                    className="track-beacon"
                  />
                </g>
              ) : null}
              <BuildingWindows
                x={building.x}
                top={building.top + (("shop" in building && building.shop) ? 8 : 0)}
                width={building.w}
                height={height}
                columns={building.w >= 44 ? 3 : 2}
                padX={7}
                padTop={12}
                rowGap={18}
                cellW={5}
                cellH={7}
                opacity={0.72}
                seed={index + 3}
              />
            </g>
          );
        })}
      </g>

      {/* trees and street lamps */}
      {TREES.map((tree) => (
        <Tree key={tree.x} x={tree.x} scale={tree.scale} />
      ))}
      {[196, 452, 598].map((x) => (
        <g key={x} transform={`translate(${x} ${GROUND_Y})`}>
          <path d="M0 0v-56q0-10 10-10h6" fill="none" stroke="#2A5945" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="13" y="-69" width="10" height="5" rx="2.5" fill={LIME} opacity="0.85" />
          <circle cx="18" cy="-66" r="12" fill={LIME} opacity="0.09" />
        </g>
      ))}

      {/* origin house */}
      <g transform="translate(8 438)">
        <ellipse cx="25" cy="77" rx="30" ry="4" fill="#07130F" opacity="0.45" />
        <path
          d="M0 44 L24 14 L48 44 Z"
          fill="#2E7D93"
          stroke={PAPER}
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect
          x="6"
          y="44"
          width="36"
          height="32"
          rx="3"
          fill={PAPER}
          stroke={PAPER}
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <rect x="21" y="56" width="9" height="20" rx="2" fill={INK} />
        <rect x="10" y="51" width="7" height="7" rx="1" fill={LIME} />
        <rect x="32" y="51" width="7" height="7" rx="1" fill={LIME} opacity="0.7" />
        <rect x="1" y="10" width="7" height="16" rx="2" fill={FOREST} stroke={PAPER} strokeOpacity="0.35" strokeWidth="1.2" />
      </g>

      {/* destination recycling centre */}
      <g transform="translate(716 436)">
        <circle cx="29" cy="38" r="48" fill="url(#truck-glow)" />
        <ellipse cx="29" cy="79" rx="38" ry="5" fill="#07130F" opacity="0.45" />
        <path
          d="M2 52 L29 14 L56 52 Z"
          fill="#1E5A41"
          stroke={PAPER}
          strokeOpacity="0.42"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect
          x="10"
          y="52"
          width="38"
          height="26"
          rx="3"
          fill={PAPER}
          stroke={PAPER}
          strokeOpacity="0.3"
          strokeWidth="1.5"
        />
        <rect x="24" y="61" width="10" height="17" rx="2" fill={INK} />
        <rect x="14" y="57" width="7" height="7" rx="1" fill={LIME} />
        <g transform="translate(44 13)">
          <circle cx="0" cy="0" r="11" fill={LIME} stroke={INK} strokeWidth="2.2" />
          <g className="track-spin-slow">
            <path d="M-6 0a6 6 0 0 1 10-4.2" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
            <path d="M6 0a6 6 0 0 1-10 4.2" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>
      </g>

      {/* road base, moving dashes and lime progress */}
      <path
        d={ROAD_PATH}
        fill="none"
        stroke={PAPER}
        strokeOpacity="0.16"
        strokeWidth="26"
        strokeLinecap="round"
      />
      <path
        d={ROAD_PATH}
        fill="none"
        stroke={PAPER}
        strokeOpacity="0.4"
        strokeWidth="2"
        strokeDasharray="4 12"
        strokeLinecap="round"
        className="track-route-dash"
      />
      <motion.path
        d={ROAD_PATH}
        fill="none"
        stroke={LIME}
        strokeWidth="4"
        strokeLinecap="round"
        style={{ pathLength: progress }}
      />

      {/* waypoint labels sit below the road and never collide with the truck */}
      <g
        fontFamily="var(--font-geist-mono), monospace"
        fontSize="20"
        fontWeight="700"
        letterSpacing="0.05em"
        fill={PAPER}
        opacity="0.95"
        textAnchor="middle"
      >
        {["HOME", "APPROVE", "COLLECT", "PAY", "RECYCLE"].map((label, index) => (
          <text key={label} x={STOP_X[index]} y="592">
            {label}
          </text>
        ))}
      </g>

      {/* stop markers */}
      {STOP_X.map((x, index) => {
        const active = index === activeStep;
        const passed = index <= activeStep;
        return (
          <g key={x}>
            {active ? (
              <circle
                className="track-stop-pulse"
                cx={x}
                cy={GROUND_Y}
                r="16"
                fill={LIME}
                opacity="0.26"
              />
            ) : null}
            <circle
              cx={x}
              cy={GROUND_Y}
              r={active ? 10 : 7}
              fill={passed ? LIME : INK}
              stroke={active ? PAPER : passed ? INK : PAPER}
              strokeOpacity={active ? 0.75 : 0.35}
              strokeWidth="2"
            />
            {passed ? (
              <path
                d={`M ${x - 3} ${GROUND_Y} l 2.4 2.6 l 4 -5.2`}
                fill="none"
                stroke={INK}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
          </g>
        );
      })}

      {/* collection truck */}
      <motion.g style={{ x: truckX, y: truckY }}>
        <g transform="translate(0 448)">
          <ellipse cx="55" cy="79" rx="58" ry="7" fill={INK} opacity="0.5" />
          <g filter="url(#truck-shadow)">
            {/* exhaust puffs */}
            <circle cx="-4" cy="46" r="4" fill={PAPER} opacity="0.35" className="track-puff" />
            <circle cx="-10" cy="34" r="3" fill={LIME} opacity="0.4" className="track-puff track-puff-delayed" />
            {/* cargo bin */}
            <rect
              x="2"
              y="18"
              width="70"
              height="46"
              rx="8"
              fill={FOREST}
              stroke={PAPER}
              strokeOpacity="0.55"
              strokeWidth="2.2"
            />
            <rect x="16" y="6" width="26" height="20" rx="5" fill={LIME} stroke={INK} strokeWidth="2.2" />
            <path d="M22 9v14M29 9v14M36 9v14" fill="none" stroke={INK} strokeWidth="1.5" opacity="0.45" />
            <path d="M12 44h48" stroke={PAPER} strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
            {/* cab */}
            <path
              d="M74 34h19l15 16v14H74Z"
              fill={PAPER}
              stroke={INK}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M80 39h12l9 9H80Z"
              fill={SKY}
              stroke={INK}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="108" cy="64" r="4" fill={LIME} stroke={INK} strokeWidth="1.8" />
            {/* rolling wheels */}
            <g className="track-wheel">
              <circle cx="24" cy="68" r="10" fill={INK} stroke={PAPER} strokeWidth="2.6" />
              <path d="M24 60v16M16 68h16" stroke={LIME} strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
              <circle cx="24" cy="68" r="2.6" fill={LIME} />
            </g>
            <g className="track-wheel">
              <circle cx="92" cy="68" r="10" fill={INK} stroke={PAPER} strokeWidth="2.6" />
              <path d="M92 60v16M84 68h16" stroke={LIME} strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
              <circle cx="92" cy="68" r="2.6" fill={LIME} />
            </g>
            {/* motion lines */}
            <g className="track-speed-lines" opacity="0.7">
              <path d="M-6 34h-8M-4 44h-11M-2 54h-6" fill="none" stroke={LIME} strokeWidth="2.4" strokeLinecap="round" />
            </g>
          </g>
        </g>
      </motion.g>
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Mobile route                                                               */
/* -------------------------------------------------------------------------- */

function MobileRoute() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start center", "end center"],
  });
  const [activeStep, setActiveStep] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const next = Math.min(
      STEPS.length - 1,
      Math.max(0, Math.floor(latest * STEPS.length)),
    );
    setActiveStep((current) => (current === next ? current : next));
  });

  return (
    <div className="mt-8 px-5 sm:px-8 lg:hidden" data-mobile-route>
      <div ref={trackRef} className="relative mx-auto w-full max-w-2xl">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-8 bottom-8 left-[1.375rem] w-[2px] rounded-full bg-primary/12"
        />
        <motion.span
          aria-hidden="true"
          style={{ scaleY: scrollYProgress }}
          className="pointer-events-none absolute top-8 bottom-8 left-[1.375rem] w-[2px] origin-top rounded-full bg-gradient-to-b from-primary via-primary to-primary/40 shadow-[0_0_14px_rgba(21,94,67,0.35)]"
        />
        <ol className="relative space-y-4">
        {STEPS.map((step, index) => {
          const active = index === activeStep;
          const passed = index < activeStep;
          return (
            <motion.li
              key={step.number}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              data-how-step={step.number}
              data-active={active ? "true" : "false"}
              data-reveal
              className="relative flex gap-3 sm:gap-4"
            >
              <motion.span
                aria-hidden="true"
                animate={{
                  scale: active ? 1.08 : 1,
                  backgroundColor: active || passed ? LIME : INK,
                  color: active || passed ? INK : LIME,
                }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  "metric relative z-10 mt-4 flex size-11 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ring-4 ring-background",
                  active && "shadow-[0_0_0_6px_rgba(201,242,107,0.18)]",
                )}
              >
                {passed ? <CheckIcon className="size-4" /> : step.number}
              </motion.span>
              <div
                className={cn(
                  "relative min-w-0 flex-1",
                  active && "how-card-float",
                )}
              >
                {active ? (
                  <span
                    aria-hidden="true"
                    className="how-card-glow pointer-events-none absolute -inset-x-3 -inset-y-2 rounded-[2.2rem]"
                  />
                ) : null}
                <motion.article
                  animate={{
                    y: active ? -1 : 0,
                  }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  data-active={active ? "true" : "false"}
                  className={cn(
                    "premium-card relative z-10 min-w-0 overflow-hidden rounded-[1.75rem] bg-card text-card-foreground ring-1 transition-[box-shadow,ring-color] duration-500",
                    active ? "ring-primary/45" : "ring-foreground/10",
                  )}
                >
                  <div className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_8rem] sm:gap-x-4 sm:p-5">
                    <div className="min-w-0 sm:col-start-1 sm:row-start-1">
                      <p className="metric text-[10px] font-semibold tracking-[0.16em] text-primary uppercase">
                        {step.eyebrow}
                      </p>
                      <h3 className="mt-1.5 font-display text-xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed font-medium text-muted-foreground sm:col-start-1 sm:row-start-2">
                      {step.description}
                    </p>
                    <motion.div
                      animate={{
                        scale: active ? 1.05 : 1,
                        rotate: active ? -1.5 : 0,
                      }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="w-28 max-w-full sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:w-full sm:self-center"
                    >
                      {step.art}
                    </motion.div>
                  </div>
                </motion.article>
              </div>
            </motion.li>
          );
        })}
        <li className="pl-14 sm:pl-[3.75rem]">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-card/60 px-4 py-3.5 text-sm font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <ArrowRightIcon aria-hidden="true" className="size-4 shrink-0 text-primary" />
              Every step updates your request timeline automatically.
            </span>
            <a
              href="#coverage"
              className="rounded-full text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
            >
              Explore coverage
            </a>
          </div>
        </li>
        </ol>
      </div>
    </div>
  );
}

/**
 * Home section: five verified pickup steps told as a scroll-scrubbed truck
 * journey on desktop. Mobile uses a single vertical route with one unique
 * illustration per step, a scroll-driven progress spine, active step markers
 * and card reveals — no sticky positioning, so nothing overlaps the next
 * section. Reduced-motion users get the full vertical timeline.
 */
export function HomeHowItWorks() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useHydratedReducedMotion();
  const [activeStep, setActiveStep] = useState(0);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const next = Math.min(4, Math.max(0, Math.round(latest * 4)));
    setActiveStep((current) => (current === next ? current : next));
  });

  const current = STEPS[activeStep] ?? STEPS[0];

  return (
    <section
      id="how-it-works"
      aria-labelledby="home-how-title"
      className="scroll-mt-24 border-t border-border/70 bg-muted/25 py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="metric text-xs font-medium tracking-[0.2em] text-primary uppercase">
              06 · How it works
            </p>
            <h2
              id="home-how-title"
              className="mt-3 font-display text-3xl leading-[1.12] font-semibold tracking-[-0.035em] text-balance sm:text-4xl lg:text-5xl"
            >
              Five clear steps.{" "}
              <span className="marker-highlight">One tracked pickup.</span>
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              See exactly what happens after you request a pickup, who handles
              it and how every step is recorded.
            </p>
          </div>
          <p className="metric inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-card px-3.5 py-2 text-[11px] tracking-[0.12em] text-muted-foreground uppercase ring-1 ring-foreground/10 lg:self-end">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            Follow the route
          </p>
        </div>
      </div>

      {reduceMotion ? (
        <TimelineSteps className="mx-auto mt-10 w-full max-w-7xl px-5 sm:px-8" />
      ) : (
        <>
          <div
            ref={sectionRef}
            className="relative mt-8 hidden h-[320vh] lg:block"
          >
            <div className="sticky top-24 mx-auto h-[calc(100dvh-7.5rem)] max-h-[760px] min-h-[560px] w-full max-w-7xl px-8">
              <div className="grid h-full grid-cols-12 gap-6">
                <div className="relative col-span-7 overflow-hidden rounded-[2.5rem] bg-[#10231B] text-[#F6F2E8] ring-1 ring-[#10231B]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -left-16 size-72 rounded-full bg-[#C9F26B]/10 blur-3xl"
                  />
                  <div className="relative flex items-start justify-between gap-4 p-7">
                    <div>
                      <p className="metric text-[11px] tracking-[0.18em] text-[#C9F26B] uppercase">
                        Your pickup route
                      </p>
                      <p className="mt-2 font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-3xl">
                        {current.eyebrow}
                      </p>
                    </div>
                    <span className="metric shrink-0 rounded-full border border-[#F6F2E8]/20 bg-[#F6F2E8]/8 px-3.5 py-1.5 text-[11px] tracking-[0.16em] text-[#F6F2E8] uppercase">
                      {current.number} / 05
                    </span>
                  </div>

                  <div className="absolute inset-x-0 top-[6rem] bottom-[4.5rem]">
                    <TruckScene
                      progress={scrollYProgress}
                      activeStep={activeStep}
                    />
                  </div>

                  <div
                    aria-hidden="true"
                    className="absolute top-[5.75rem] right-6 hidden w-24 rotate-2 sm:block xl:w-28"
                  >
                    {current.art}
                  </div>

                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 border-t border-[#F6F2E8]/10 bg-[#10231B]/80 px-7 py-4 backdrop-blur-xs">
                    <p className="metric text-[11px] font-semibold tracking-[0.14em] text-[#F6F2E8]/80 uppercase">
                      Scroll to follow the route
                    </p>
                    <div className="flex items-center gap-1.5">
                      {STEPS.map((step, index) => (
                        <span
                          key={step.number}
                          aria-hidden="true"
                          className={cn(
                            "h-1.5 rounded-full transition-all duration-300",
                            index === activeStep
                              ? "w-7 bg-[#C9F26B]"
                              : index < activeStep
                                ? "w-3 bg-[#C9F26B]/50"
                                : "w-3 bg-[#F6F2E8]/20",
                          )}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <ol className="col-span-5 flex flex-col justify-center gap-3">
                  {STEPS.map((step, index) => {
                    const active = index === activeStep;
                    return (
                      <li
                        key={step.number}
                        className={cn("relative", active && "z-20")}
                      >
                        {active ? (
                          <span
                            aria-hidden="true"
                            className="how-card-glow pointer-events-none absolute -inset-x-4 -inset-y-3 rounded-[2.2rem]"
                          />
                        ) : null}
                        <article
                          data-how-step={step.number}
                          data-active={active ? "true" : "false"}
                          className={cn(
                            "premium-card relative z-10 flex items-center gap-4 rounded-[1.5rem] px-5 py-4 ring-1 transition-[background-color,color,box-shadow,transform,opacity] duration-300",
                            active
                              ? "how-card-float bg-card text-card-foreground ring-primary/50"
                              : "bg-card/55 text-foreground opacity-70 ring-foreground/10",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "metric flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                              active
                                ? "bg-[#10231B] text-[#C9F26B]"
                                : "bg-muted text-muted-foreground",
                            )}
                          >
                            {active ? (
                              <CheckIcon className="size-4" />
                            ) : (
                              step.number
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="metric text-[10px] font-medium tracking-[0.16em] text-primary uppercase">
                              {step.eyebrow}
                            </p>
                            <h3 className="mt-0.5 font-display text-lg leading-[1.1] font-semibold tracking-[-0.025em]">
                              {step.title}
                            </h3>
                            <p
                              className={cn(
                                "mt-1 text-xs leading-relaxed font-medium",
                                active
                                  ? "text-muted-foreground"
                                  : "text-muted-foreground/80",
                              )}
                            >
                              {step.description}
                            </p>
                          </div>
                        </article>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </div>

          <MobileRoute />
        </>
      )}

      <div className="mx-auto mt-8 w-full max-w-7xl px-5 sm:px-8">
        <div className="premium-card premium-card--scroll flex flex-col gap-4 rounded-[2rem] bg-card p-5 ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <p className="flex max-w-2xl items-start gap-2 text-xs leading-relaxed font-medium text-muted-foreground">
            <span
              aria-hidden="true"
              className="mt-1.5 size-1.5 shrink-0 rounded-full bg-clay"
            />
            Every amount is calculated from verified weights and live category
            rates — never estimated in your browser.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <PickupCtaButton size="default" className="w-full sm:w-auto" />
            <Link
              href="#coverage"
              className={cn(
                buttonVariants({ variant: "outline", size: "default" }),
                "w-full sm:w-auto",
              )}
            >
              <MapPinIcon aria-hidden="true" />
              Explore coverage
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function TimelineSteps({ className }: { className?: string }) {
  return (
    <ol className={cn("grid gap-4 md:grid-cols-2", className)}>
      {STEPS.map((step) => (
        <li key={step.number} className="h-full">
          <article
            data-how-step={step.number}
            className="premium-card premium-card--scroll relative flex h-full flex-col overflow-hidden rounded-[2rem] bg-card p-4 text-card-foreground ring-1 ring-foreground/10 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2 px-1 pt-1 pb-3">
              <span className="metric text-[11px] font-medium tracking-[0.18em] text-primary uppercase">
                Step {step.number}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                <TruckIcon aria-hidden="true" className="size-3.5 text-primary" />
                {step.eyebrow}
              </span>
            </div>

            {step.art}

            <div className="mt-4 flex flex-1 flex-col px-1 pb-1">
              <h3 className="font-display text-xl leading-[1.1] font-semibold tracking-[-0.03em] text-balance">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed font-medium text-muted-foreground">
                {step.description}
              </p>
            </div>
          </article>
        </li>
      ))}
      <li className="md:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-card/60 px-5 py-4 text-sm font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <ArrowRightIcon aria-hidden="true" className="size-4 text-primary" />
            Every step updates your request timeline automatically.
          </span>
          <a
            href="#coverage"
            className="rounded-full text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            Explore coverage
          </a>
        </div>
      </li>
    </ol>
  );
}
