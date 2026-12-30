"use client";

import { useId, type ReactNode } from "react";
import { useHydratedReducedMotion } from "@/components/motion/use-hydrated-reduced-motion";

const TRUCK_LOOP = "16s";
const ROUTE_PATH =
  "M -70 360 C 160 360 230 304 430 318 C 590 328 680 292 840 312";
const ROUTE_START_X = -70;
const ROUTE_END_X = 840;
const STATIC_TRUCK_X = 352;
const STATIC_TRUCK_Y = 317;
const STATIC_PROGRESS =
  (STATIC_TRUCK_X - ROUTE_START_X) / (ROUTE_END_X - ROUTE_START_X);

type LitterKind = "bottle" | "can" | "paper" | "box";

const LITTER: readonly {
  id: string;
  kind: LitterKind;
  x: number;
  y: number;
  rotate: number;
}[] = [
  { id: "bottle-a", kind: "bottle", x: 108, y: 350, rotate: -10 },
  { id: "can-a", kind: "can", x: 225, y: 326, rotate: 8 },
  { id: "paper-a", kind: "paper", x: 342, y: 316, rotate: 0 },
  { id: "box-a", kind: "box", x: 452, y: 317, rotate: -4 },
  { id: "bottle-b", kind: "bottle", x: 566, y: 314, rotate: 12 },
  { id: "can-b", kind: "can", x: 668, y: 308, rotate: -8 },
  { id: "paper-b", kind: "paper", x: 742, y: 311, rotate: 0 },
];

function pickupFraction(x: number) {
  return Math.min(
    0.9,
    Math.max(0.06, (x - ROUTE_START_X) / (ROUTE_END_X - ROUTE_START_X)),
  );
}

function BuildingWindows({
  x,
  y,
  cols,
  rows,
}: {
  x: number;
  y: number;
  cols: number;
  rows: number;
}) {
  const cells: ReactNode[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const lit = (row * cols + col * 3) % 4 !== 0;
      cells.push(
        <rect
          key={`${row}-${col}`}
          x={x + col * 13}
          y={y + row * 16}
          width="6"
          height="8"
          rx="1.5"
          fill={lit ? "#C9F26B" : "#F6F2E8"}
          opacity={lit ? 0.34 : 0.08}
        />,
      );
    }
  }
  return <>{cells}</>;
}

function BackgroundTree({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-2.5" y="-24" width="5" height="26" rx="2" fill="#0D231B" />
      <circle cx="0" cy="-30" r="15" fill="#143C2C" />
      <circle cx="-9" cy="-24" r="10" fill="#123426" />
      <circle cx="9" cy="-25" r="11" fill="#164232" />
      <path
        d="M-8 -30 C-4 -38 4 -40 9 -35"
        fill="none"
        stroke="#C9F26B"
        strokeOpacity="0.25"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </g>
  );
}

function StreetLamp({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="16" cy="-118" r="18" fill="#C9F26B" opacity="0.13" className="closing-lamp-glow" />
      <path
        d="M0 0 V-106 Q0 -118 12 -118 H18"
        fill="none"
        stroke="#2A5C48"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="18" cy="-118" r="4.5" fill="#E4FF9B" className="closing-lamp-glow" />
    </g>
  );
}

function LitterGlyph({ kind }: { kind: LitterKind }) {
  if (kind === "bottle") {
    return (
      <g>
        <rect x="-6" y="-21" width="12" height="21" rx="4" fill="#72C7D9" />
        <rect x="-3.5" y="-28" width="7" height="7" rx="2" fill="#F6F2E8" />
        <rect x="-4.5" y="-30" width="9" height="4" rx="2" fill="#C9F26B" />
        <rect x="-6" y="-13" width="12" height="5" fill="#F6F2E8" opacity="0.85" />
        <rect x="-3" y="-18" width="2.4" height="12" rx="1.2" fill="#F6F2E8" opacity="0.45" />
      </g>
    );
  }
  if (kind === "can") {
    return (
      <g>
        <rect x="-7" y="-17" width="14" height="17" rx="3" fill="#E8B574" />
        <rect x="-7" y="-13" width="14" height="3" fill="#F6F2E8" opacity="0.65" />
        <rect x="-7" y="-7" width="14" height="3" fill="#10231B" opacity="0.25" />
        <ellipse cx="0" cy="-17" rx="6" ry="2.2" fill="#F6F2E8" opacity="0.75" />
      </g>
    );
  }
  if (kind === "paper") {
    return (
      <g>
        <path
          d="M-10 -2 L-12 -10 L-4 -16 L4 -14 L10 -8 L8 -1 L0 2 Z"
          fill="#F6F2E8"
          opacity="0.88"
        />
        <path
          d="M-5 -10 L2 -8 M-2 -13 L5 -6"
          stroke="#10231B"
          strokeOpacity="0.35"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    );
  }
  return (
    <g>
      <rect x="-12" y="-16" width="24" height="16" rx="2.5" fill="#C99A63" />
      <rect x="-12" y="-16" width="24" height="5" rx="2" fill="#E3B77F" />
      <rect x="-2" y="-16" width="4" height="16" fill="#F6F2E8" opacity="0.55" />
      <path d="M-12 -11 H12" stroke="#10231B" strokeOpacity="0.2" strokeWidth="1" />
    </g>
  );
}

function CleanSprout() {
  return (
    <g>
      <circle cx="0" cy="-16" r="22" fill="#C9F26B" opacity="0.13" />
      <path d="M0 0 V-14" stroke="#C9F26B" strokeWidth="2" strokeLinecap="round" />
      <path d="M0 -9 C-9 -9 -12 -15 -12 -19 C-5 -19 -1 -15 0 -9 Z" fill="#C9F26B" />
      <path d="M0 -12 C8 -12 11 -18 11 -22 C4 -22 1 -18 0 -12 Z" fill="#E4FF9B" />
      <circle cx="-15" cy="-25" r="1.6" fill="#E4FF9B" />
      <circle cx="16" cy="-27" r="1.2" fill="#C9F26B" />
    </g>
  );
}

function CollectionTruck() {
  return (
    <g>
      {/* headlight beam */}
      <path
        d="M53 -23 L104 -39 L104 -4 Z"
        fill="#C9F26B"
        opacity="0.15"
        className="closing-headlight"
      />
      {/* ground shadow */}
      <ellipse cx="2" cy="-1" rx="49" ry="7" fill="#06110D" opacity="0.6" />
      {/* cargo box */}
      <rect x="-48" y="-48" width="58" height="38" rx="9" fill="#F6F2E8" />
      <rect
        x="-48"
        y="-48"
        width="58"
        height="38"
        rx="9"
        fill="none"
        stroke="#10231B"
        strokeOpacity="0.16"
      />
      <rect x="-43" y="-22" width="48" height="7" rx="3.5" fill="#C9F26B" />
      {/* recycling leaf emblem */}
      <circle cx="-19" cy="-35" r="9.5" fill="#155E43" />
      <path
        d="M-23 -33 C-24 -38 -19 -40 -15 -36 C-18 -32 -21 -31 -23 -33 Z"
        fill="#C9F26B"
      />
      <path
        d="M-15 -37 C-11 -38 -10 -34 -13 -32 C-15 -33 -16 -35 -15 -37 Z"
        fill="#E4FF9B"
      />
      {/* cab */}
      <path
        d="M10 -40 H29 Q38 -40 42 -31 L48 -18 V-10 H10 Z"
        fill="#F6F2E8"
      />
      <path
        d="M10 -40 H29 Q38 -40 42 -31 L48 -18 V-10 H10 Z"
        fill="none"
        stroke="#10231B"
        strokeOpacity="0.14"
      />
      <path d="M18 -35 H28 Q33 -35 35 -29 L38 -21 H18 Z" fill="#72C7D9" />
      {/* chassis + lights */}
      <rect x="-48" y="-14" width="98" height="7" rx="3" fill="#0B1B15" />
      <rect x="-48" y="-26" width="4" height="6" rx="1.5" fill="#E07A5F" />
      <circle cx="50" cy="-23" r="3.2" fill="#E4FF9B" />
      {/* wheels */}
      <g className="closing-truck-wheel">
        <circle cx="-27" cy="-8" r="8.5" fill="#0B1B15" stroke="#F6F2E8" strokeWidth="3" />
        <path
          d="M-27 -14 V-8 L-22 -5"
          stroke="#C9F26B"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />
      </g>
      <g className="closing-truck-wheel">
        <circle cx="29" cy="-8" r="8.5" fill="#0B1B15" stroke="#F6F2E8" strokeWidth="3" />
        <path
          d="M29 -14 V-8 L34 -5"
          stroke="#C9F26B"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </g>
  );
}

/**
 * Closing CTA illustration: a collection truck rolls along the street while
 * litter pops away behind it and a glowing clean trail + tiny sprouts take its
 * place. SMIL drives the truck/trash sync so every piece stays on the exact
 * same loop; reduced-motion users get a calm, half-cleared still frame.
 */
export function ClosingRouteScene() {
  const reduceMotion = useHydratedReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const glowId = `closing-glow-${uid}`;
  const groundId = `closing-ground-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 760 480"
      preserveAspectRatio="xMidYMid meet"
      className="pointer-events-none block h-full w-full"
    >
      <defs>
        <radialGradient id={glowId} cx="56%" cy="46%" r="52%">
          <stop offset="0%" stopColor="#C9F26B" stopOpacity="0.2" />
          <stop offset="48%" stopColor="#72C7D9" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#10231B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={groundId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0E241B" />
          <stop offset="100%" stopColor="#0A1A14" />
        </linearGradient>
      </defs>

      <ellipse cx="440" cy="252" rx="330" ry="220" fill={`url(#${glowId})`} />

      {/* Distant skyline */}
      <g>
        <rect x="214" y="234" width="52" height="146" rx="6" fill="#133426" />
        <BuildingWindows x={226} y={250} cols={3} rows={5} />
        <rect x="280" y="206" width="44" height="174" rx="6" fill="#163B2C" />
        <rect x="297" y="192" width="4" height="16" rx="2" fill="#163B2C" />
        <BuildingWindows x={290} y={222} cols={2} rows={5} />
        <rect x="338" y="246" width="58" height="134" rx="6" fill="#123023" />
        <BuildingWindows x={350} y={262} cols={3} rows={4} />
        <rect x="428" y="226" width="46" height="154" rx="6" fill="#163B2C" />
        <BuildingWindows x={440} y={242} cols={2} rows={5} />
        <rect x="486" y="194" width="60" height="186" rx="6" fill="#133426" />
        <BuildingWindows x={498} y={212} cols={3} rows={6} />
        <rect x="560" y="240" width="50" height="140" rx="6" fill="#163B2C" />
        <BuildingWindows x={571} y={256} cols={3} rows={4} />
        <rect x="626" y="216" width="52" height="164" rx="6" fill="#123023" />
        <BuildingWindows x={638} y={232} cols={3} rows={5} />
        <rect x="692" y="248" width="46" height="132" rx="6" fill="#163B2C" />
        <BuildingWindows x={702} y={264} cols={2} rows={4} />
      </g>

      {/* Soft floating dust motes */}
      <g fill="#C9F26B" opacity="0.5">
        <circle cx="240" cy="188" r="1.6" className="closing-mote" />
        <circle cx="470" cy="164" r="1.3" className="closing-mote closing-mote-delayed" />
        <circle cx="660" cy="184" r="1.8" className="closing-mote closing-mote-late" />
      </g>

      <BackgroundTree x={196} y={372} scale={1.05} />
      <BackgroundTree x={532} y={368} scale={0.9} />
      <BackgroundTree x={706} y={366} scale={1.1} />
      <StreetLamp x={300} y={370} />
      <StreetLamp x={606} y={364} />

      {/* Ground */}
      <path
        d="M-20 380 C 170 362 340 392 510 376 C 640 364 720 380 790 372 L790 480 L-20 480 Z"
        fill={`url(#${groundId})`}
      />
      <path
        d="M120 394 C 122 384 130 384 132 394 M128 394 C 130 386 137 386 139 394 M548 390 C 550 381 558 381 560 390 M664 398 C 666 389 674 389 676 398"
        fill="none"
        stroke="#2A5C48"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Road */}
      <path
        d={ROUTE_PATH}
        fill="none"
        stroke="#081712"
        strokeWidth="32"
        strokeLinecap="round"
        opacity="0.95"
      />
      <path
        d={ROUTE_PATH}
        fill="none"
        stroke="#1D4334"
        strokeWidth="27"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d={ROUTE_PATH}
        fill="none"
        stroke="#F6F2E8"
        strokeWidth="2.4"
        strokeDasharray="5 15"
        strokeLinecap="round"
        opacity="0.3"
        className="closing-road-dash"
      />

      {/* Cleaned trail drawn behind the truck */}
      <path
        d={ROUTE_PATH}
        fill="none"
        stroke="#C9F26B"
        strokeWidth="5"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={reduceMotion ? 1 - STATIC_PROGRESS : 1}
        opacity="0.82"
        style={{ filter: "drop-shadow(0 0 6px rgba(201, 242, 107, 0.65))" }}
      >
        {reduceMotion ? null : (
          <animate
            attributeName="stroke-dashoffset"
            values="1;0"
            dur={TRUCK_LOOP}
            calcMode="linear"
            repeatCount="indefinite"
          />
        )}
      </path>

      {/* Litter to clear + sprouts where the road is already clean */}
      {LITTER.map((item) => {
        const f = pickupFraction(item.x);
        const fClear = Math.min(0.96, f + 0.006);
        const fSprout = Math.min(0.955, f + 0.022);
        const pickedStatically = reduceMotion && item.x < STATIC_TRUCK_X;

        if (reduceMotion) {
          if (pickedStatically) {
            return (
              <g key={item.id} transform={`translate(${item.x} ${item.y})`}>
                <CleanSprout />
              </g>
            );
          }
          return (
            <g key={item.id} transform={`translate(${item.x} ${item.y}) rotate(${item.rotate})`}>
              <ellipse cx="0" cy="2" rx="11" ry="3.4" fill="#06110D" opacity="0.55" />
              <LitterGlyph kind={item.kind} />
            </g>
          );
        }

        return (
          <g key={item.id}>
            {/* Litter: visible until the truck reaches it, then swept away */}
            <g transform={`translate(${item.x} ${item.y}) rotate(${item.rotate})`}>
              <g>
                <animate
                  attributeName="opacity"
                  values="0;0;1;1;0;0"
                  keyTimes={`0;0.012;0.05;${f};${fClear};1`}
                  dur={TRUCK_LOOP}
                  repeatCount="indefinite"
                />
                <animateTransform
                  attributeName="transform"
                  type="scale"
                  values="0.6;0.6;1;1;0.18;0.18"
                  keyTimes={`0;0.012;0.05;${f};${fClear};1`}
                  dur={TRUCK_LOOP}
                  repeatCount="indefinite"
                />
                <ellipse cx="0" cy="2" rx="11" ry="3.4" fill="#06110D" opacity="0.55" />
                <LitterGlyph kind={item.kind} />
              </g>
            </g>

            {/* Clean growth pops up after the truck passes */}
            <g transform={`translate(${item.x} ${item.y})`}>
              <g>
                <animate
                  attributeName="opacity"
                  values="0;0;1;1;0;0"
                  keyTimes={`0;${f};${fSprout};0.92;0.975;1`}
                  dur={TRUCK_LOOP}
                  repeatCount="indefinite"
                />
                <animateTransform
                  attributeName="transform"
                  type="scale"
                  values="0.4;0.4;1.1;1;0.8;0.8"
                  keyTimes={`0;${f};${fSprout};0.92;0.975;1`}
                  dur={TRUCK_LOOP}
                  repeatCount="indefinite"
                />
                <CleanSprout />
              </g>
            </g>
          </g>
        );
      })}

      {/* Truck */}
      {reduceMotion ? (
        <g transform={`translate(${STATIC_TRUCK_X} ${STATIC_TRUCK_Y}) rotate(-2)`}>
          <CollectionTruck />
        </g>
      ) : (
        <g>
          <animateMotion
            path={ROUTE_PATH}
            dur={TRUCK_LOOP}
            repeatCount="indefinite"
            rotate="auto"
            calcMode="linear"
          />
          <g className="closing-truck-bob">
            <CollectionTruck />
          </g>
        </g>
      )}
    </svg>
  );
}
