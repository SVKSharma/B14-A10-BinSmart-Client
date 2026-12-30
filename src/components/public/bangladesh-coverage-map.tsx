"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowDownIcon,
  ArrowUpRightIcon,
  Building2Icon,
  CheckCircle2Icon,
  ChevronDownIcon,
  CircleDotIcon,
  Clock3Icon,
  MapPinnedIcon,
  NetworkIcon,
  SearchIcon,
  SparklesIcon,
  XIcon,
} from "lucide-react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { cn } from "cn";
import { BANGLADESH_DISTRICT_SHAPES } from "@/data/bangladesh-geo";
import {
  BANGLADESH_DISTRICTS,
  BANGLADESH_DIVISIONS,
  BANGLADESH_TOTAL_UPAZILAS,
  resolveDistrictId,
} from "@/lib/bangladesh-locations";
import type { PublicArea } from "@/lib/public-types";

/* -------------------------------------------------------------------------- */
/* Geometry & projection                                                       */
/* -------------------------------------------------------------------------- */

const LON_MIN = 88.0;
const LAT_MAX = 26.65;
const MAP_SCALE = 106;

/** Project [lon, lat] into the isometric-leaning SVG viewBox (700 × 720). */
function project([lon, lat]: [number, number]): [number, number] {
  const x = 56 + (lon - LON_MIN) * MAP_SCALE + (LAT_MAX - lat) * 15;
  const y = 40 + (LAT_MAX - lat) * MAP_SCALE - (lon - LON_MIN) * 9;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}

function ringsToPath(rings: [number, number][][]): string {
  return rings
    .map((ring) => {
      const points = ring.map((point) => project(point));
      return `M${points.map(([x, y]) => `${x} ${y}`).join("L")}Z`;
    })
    .join(" ");
}

interface ProjectedDistrict {
  id: string;
  name: string;
  division: string;
  d: string;
  center: { x: number; y: number };
}

const PROJECTED_DISTRICTS: ProjectedDistrict[] =
  BANGLADESH_DISTRICT_SHAPES.map((shape) => {
    const [cx, cy] = project(shape.center);
    return {
      id: shape.id,
      name: shape.name,
      division: shape.division,
      d: ringsToPath(shape.rings),
      center: { x: cx, y: cy },
    };
  });

const PROJECTED_BY_ID = new Map(
  PROJECTED_DISTRICTS.map((district) => [district.id, district]),
);

const HUB_IDS = new Map(
  BANGLADESH_DIVISIONS.map((division) => {
    const hub =
      division.districts.find(
        (district) => district.name === division.name,
      ) ?? division.districts[0];
    return [division.name, hub.id] as const;
  }),
);

const CAPITAL_ID = HUB_IDS.get("Dhaka") ?? "dhaka";
const HUB_DISTRICT_IDS = new Set(HUB_IDS.values());

interface NetworkEdge {
  id: string;
  from: string;
  to: string;
  d: string;
  kind: "hub" | "spoke" | "link";
  packet: boolean;
  order: number;
}

function arcPath(
  a: { x: number; y: number },
  b: { x: number; y: number },
  bend: number,
): string {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy) || 1;
  let nx = -dy / length;
  let ny = dx / length;
  // Bias arcs upward (towards the top of the map) for a cleaner web.
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  const cx = (a.x + b.x) / 2 + nx * bend;
  const cy = (a.y + b.y) / 2 + ny * bend;
  return `M${a.x} ${a.y} Q${Math.round(cx * 10) / 10} ${Math.round(cy * 10) / 10} ${b.x} ${b.y}`;
}

const NETWORK_EDGES: NetworkEdge[] = (() => {
  const edges: Omit<NetworkEdge, "order">[] = [];
  const seen = new Set<string>();
  const add = (
    from: string,
    to: string,
    kind: NetworkEdge["kind"],
    packet = false,
  ) => {
    if (from === to) return;
    const key = [from, to].sort().join("::");
    if (seen.has(key)) return;
    const a = PROJECTED_BY_ID.get(from);
    const b = PROJECTED_BY_ID.get(to);
    if (!a || !b) return;
    seen.add(key);
    const distance = Math.hypot(b.center.x - a.center.x, b.center.y - a.center.y);
    const bend =
      kind === "hub"
        ? Math.min(90, distance * 0.2 + 26)
        : kind === "link"
          ? Math.min(60, distance * 0.15 + 14)
          : Math.min(52, distance * 0.12 + 12);
    edges.push({
      id: key,
      from,
      to,
      kind,
      packet,
      d: arcPath(a.center, b.center, bend),
    });
  };

  // 1. Capital → every divisional hub.
  for (const division of BANGLADESH_DIVISIONS) {
    const hubId = HUB_IDS.get(division.name);
    if (hubId && hubId !== CAPITAL_ID) {
      add(CAPITAL_ID, hubId, "hub", true);
    }
  }
  // 2. Each divisional hub → every district in its division.
  let spokeIndex = 0;
  for (const division of BANGLADESH_DIVISIONS) {
    const hubId = HUB_IDS.get(division.name);
    if (!hubId) continue;
    for (const district of division.districts) {
      if (district.id === hubId) continue;
      add(hubId, district.id, "spoke", spokeIndex % 9 === 0);
      spokeIndex += 1;
    }
  }
  // 3. A handful of cross-region links so the web reads as a network.
  add("chattogram", "sylhet", "link", true);
  add("chattogram", "barishal", "link", false);
  add("khulna", "rajshahi", "link", true);
  add("khulna", "barishal", "link", false);
  add("dhaka", "gazipur", "link", true);
  add("dhaka", "narayanganj", "link", false);

  return edges.map((edge, order) => ({ ...edge, order }));
})();

const HUB_LABEL_OFFSETS: Record<string, [number, number]> = {
  dhaka: [10, -10],
  chattogram: [12, 14],
  khulna: [-6, 18],
  rajshahi: [-62, -10],
  rangpur: [-58, 4],
  sylhet: [10, -8],
  barishal: [-10, 22],
};

function buildLiveAreas(areas: PublicArea[]) {
  const byDistrict = new Map<string, PublicArea[]>();
  for (const area of areas) {
    const districtId =
      resolveDistrictId(area.city) ?? resolveDistrictId(area.name);
    if (!districtId) continue;
    const current = byDistrict.get(districtId) ?? [];
    current.push(area);
    byDistrict.set(districtId, current);
  }
  return byDistrict;
}

/* -------------------------------------------------------------------------- */
/* SVG map canvas                                                              */
/* -------------------------------------------------------------------------- */

function MapCanvas({
  animate,
  breathing,
  selectedId,
  hoveredId,
  focusDivision,
  liveByDistrict,
  onHover,
  onSelect,
}: {
  animate: boolean;
  /** Pause continuous halo/packet animations when the section is offscreen. */
  breathing: boolean;
  selectedId: string | null;
  hoveredId: string | null;
  focusDivision: string;
  liveByDistrict: Map<string, PublicArea[]>;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const activeId = hoveredId ?? selectedId;
  // The network web, breathing edges, node halos and travelling request
  // packets stay alive whenever the map is visible on both desktop and mobile;
  // the scroll phase only drives copy and camera emphasis.
  const webDrawn = true;
  const packetsOn = animate;
  const glowId = `coverage-glow-${uid}`;
  const capitalCenter = PROJECTED_BY_ID.get(CAPITAL_ID)?.center ?? {
    x: 360,
    y: 320,
  };

  const packetEdges = useMemo(
    () => NETWORK_EDGES.filter((edge) => edge.packet),
    [],
  );

  return (
    <svg
      viewBox="0 0 700 720"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Stylised 3D map of Bangladesh showing all 64 districts, the live network web radiating from Dhaka and highlighted active pickup districts."
      className="h-full w-full overflow-visible"
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor="#C9F26B" stopOpacity="0.24" />
          <stop offset="50%" stopColor="#72C7D9" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#0B1B15" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${glowId}-live`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E4FF9B" />
          <stop offset="100%" stopColor="#C9F26B" />
        </linearGradient>
        <linearGradient id={`${glowId}-land`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#275C46" />
          <stop offset="48%" stopColor="#184230" />
          <stop offset="100%" stopColor="#0F3328" />
        </linearGradient>
        <filter
          id={`${glowId}-hub-glow`}
          x="-60%"
          y="-60%"
          width="220%"
          height="220%"
        >
          <feDropShadow
            dx="0"
            dy="0"
            stdDeviation="5.5"
            floodColor="#C9F26B"
            floodOpacity="0.62"
          />
        </filter>
      </defs>

      <ellipse cx="360" cy="380" rx="335" ry="340" fill={`url(#${glowId})`} />
      <ellipse
        cx="360"
        cy="430"
        rx="250"
        ry="180"
        fill="#72C7D9"
        opacity="0.07"
        style={{ filter: "blur(34px)" }}
      />

      {/* Orbit rings anchored on the capital for a live-network feel */}
      <g aria-hidden="true" pointerEvents="none">
        {[130, 225, 320].map((radius, index) => (
          <circle
            key={radius}
            cx={capitalCenter.x}
            cy={capitalCenter.y}
            r={radius}
            fill="none"
            stroke="#C9F26B"
            strokeOpacity={index === 0 ? 0.16 : index === 1 ? 0.1 : 0.055}
            strokeWidth="0.9"
            strokeDasharray={index === 1 ? "2 11" : undefined}
            className={index === 1 ? "coverage-orbit" : undefined}
          />
        ))}
      </g>

      {/* Soft bloom beneath the extruded slab — makes the map float in light */}
      <g
        aria-hidden="true"
        pointerEvents="none"
        transform="translate(0 28)"
      >
        <g className="coverage-map-bloom">
          {PROJECTED_DISTRICTS.map((district) => (
            <path
              key={`bloom-${district.id}`}
              d={district.d}
              fill="#C9F26B"
            />
          ))}
        </g>
      </g>

      {/* Extruded slab: dark base, glowing edge, mid layer, then top surfaces */}
      <g transform="translate(0 24)" fill="#06110D" opacity="0.96">
        {PROJECTED_DISTRICTS.map((district) => (
          <path key={`base-${district.id}`} d={district.d} />
        ))}
      </g>
      <g
        transform="translate(0 22)"
        fill="none"
        stroke="#72C7D9"
        strokeOpacity="0.16"
        strokeWidth="1"
        aria-hidden="true"
      >
        {PROJECTED_DISTRICTS.map((district) => (
          <path key={`edge-${district.id}`} d={district.d} />
        ))}
      </g>
      <g transform="translate(0 12)" fill="#0D241B">
        {PROJECTED_DISTRICTS.map((district) => (
          <path key={`mid-${district.id}`} d={district.d} />
        ))}
      </g>
      <g
        transform="translate(0 11)"
        fill="none"
        stroke="#C9F26B"
        strokeOpacity="0.22"
        strokeWidth="0.9"
        aria-hidden="true"
      >
        {PROJECTED_DISTRICTS.map((district) => (
          <path key={`rim-${district.id}`} d={district.d} />
        ))}
      </g>

      {/* Top surfaces — lime rim glow + deep cast shadow for a 3D lift */}
      <g style={{ filter: "drop-shadow(0 0 12px rgba(201, 242, 107, 0.4)) drop-shadow(0 18px 24px rgba(0, 0, 0, 0.62))" }}>
        {PROJECTED_DISTRICTS.map((district) => {
          const isLive = liveByDistrict.has(district.id);
          const isHub = HUB_DISTRICT_IDS.has(district.id);
          const isActive = activeId === district.id;
          const isSelected = selectedId === district.id;
          const inFocus =
            focusDivision === "all" || district.division === focusDivision;
          // Every district can be live at once, so live areas stay a deep
          // forest tone with lime outlines and nodes; division hubs and the
          // hovered/selected district carry the full lime fill. That keeps the
          // dark-map contrast and leaves the travelling packets readable.
          const fill = isActive
            ? "#E4FF9B"
            : isLive
              ? isHub
                ? `url(#${glowId}-live)`
                : `url(#${glowId}-land)`
              : "#1E4034";
          const stroke = isActive
            ? "#10231B"
            : isLive
              ? isHub
                ? "#10231B"
                : "#C9F26B"
              : "#72C7D9";
          return (
            <path
              key={district.id}
              d={district.d}
              fill={fill}
              fillRule="evenodd"
              stroke={stroke}
              strokeWidth={isActive || isSelected ? 2.2 : 1}
              strokeOpacity={
                isActive || isSelected
                  ? 0.85
                  : isLive
                    ? isHub
                      ? 0.6
                      : 0.55
                    : 0.28
              }
              opacity={inFocus ? 1 : 0.28}
              filter={
                isLive && isHub && !isActive
                  ? `url(#${glowId}-hub-glow)`
                  : undefined
              }
              className="cursor-pointer transition-[opacity,fill] duration-300 outline-none"
              onMouseEnter={() => onHover(district.id)}
              onMouseLeave={() => onHover(null)}
              onClick={() => onSelect(district.id)}
              data-coverage-district={district.id}
              aria-label={`${district.name} — ${isLive ? "Active pickup district" : "Network district"}`}
            />
          );
        })}
      </g>

      {/* Collection network links — always drawn with a gentle pulse */}
      <g>
        {NETWORK_EDGES.map((edge) => {
          const isHub = edge.kind === "hub";
          const dimmed =
            focusDivision !== "all" &&
            PROJECTED_BY_ID.get(edge.from)?.division !== focusDivision &&
            PROJECTED_BY_ID.get(edge.to)?.division !== focusDivision;
          return (
            <g key={edge.id} style={{ opacity: dimmed ? 0.16 : 1 }}>
              <path
                d={edge.d}
                fill="none"
                stroke={isHub ? "#C9F26B" : "#72C7D9"}
                strokeWidth={isHub ? 1.6 : 1}
                strokeLinecap="round"
                pathLength={1}
                className={cn(
                  animate && breathing && "coverage-edge-breathe",
                )}
                style={{
                  strokeDasharray: 1,
                  strokeDashoffset: 0,
                  opacity: isHub ? 0.62 : 0.36,
                  animationDelay: `${(edge.order % 9) * 0.45}s`,
                  animationDuration: `${4.2 + (edge.order % 4) * 0.55}s`,
                }}
              />
            </g>
          );
        })}
      </g>

      {/* Collection route highlights */}
      {packetsOn && breathing ? (
        <g>
          {packetEdges.map((edge, index) => (
            <path
              key={`packet-${edge.id}`}
              d={edge.d}
              fill="none"
              stroke="#FFFDF7"
              strokeWidth="2.7"
              strokeLinecap="round"
              pathLength={100}
              className="coverage-packet"
              style={{
                animationDelay: `${index * 0.65}s`,
                animationDuration: `${4.4 + (index % 4) * 0.7}s`,
              }}
            />
          ))}
        </g>
      ) : null}

      {/* Nodes */}
      <g>
        {PROJECTED_DISTRICTS.map((district, index) => {
          const isLive = liveByDistrict.has(district.id);
          const isHub = HUB_DISTRICT_IDS.has(district.id);
          const isCapital = district.id === CAPITAL_ID;
          const isActive = activeId === district.id;
          const haloColor = isLive ? "#C9F26B" : isHub ? "#72C7D9" : null;
          return (
            <g key={`node-${district.id}`}>
              {haloColor && webDrawn && animate && breathing ? (
                <circle
                  cx={district.center.x}
                  cy={district.center.y}
                  r={isHub || isCapital ? 8 : isLive ? 6 : 4}
                  fill="none"
                  stroke={haloColor}
                  strokeWidth={isHub ? 1.7 : 1.4}
                  className="coverage-halo"
                  style={{ animationDelay: `${(index % 11) * 0.42}s` }}
                />
              ) : null}
              {(isHub || isLive) && !animate ? (
                <circle
                  cx={district.center.x}
                  cy={district.center.y}
                  r={isLive ? 8 : 6}
                  fill={haloColor ?? "#C9F26B"}
                  opacity="0.18"
                />
              ) : null}
              {isCapital ? (
                <circle
                  cx={district.center.x}
                  cy={district.center.y}
                  r="11.5"
                  fill="none"
                  stroke="#E4FF9B"
                  strokeWidth="1.3"
                  strokeOpacity="0.6"
                  pointerEvents="none"
                />
              ) : null}
              {isHub ? (
                <>
                  <circle
                    cx={district.center.x}
                    cy={district.center.y}
                    r={isActive ? 6.8 : 5.8}
                    fill="#10231B"
                    pointerEvents="none"
                  />
                  <circle
                    cx={district.center.x}
                    cy={district.center.y}
                    r={isActive ? 3.8 : 3.2}
                    fill="#E4FF9B"
                    pointerEvents="none"
                  />
                </>
              ) : (
                <circle
                  cx={district.center.x}
                  cy={district.center.y}
                  r={isActive ? 5.2 : 3.4}
                  fill={isLive ? "#C9F26B" : "#F6F2E8"}
                  fillOpacity={isLive || isActive ? 1 : 0.5}
                  stroke={isLive ? "#10231B" : "#0B1B15"}
                  strokeWidth={isActive ? 1.8 : 1.1}
                  pointerEvents="none"
                />
              )}
              {isActive && !isHub ? (
                <circle
                  cx={district.center.x}
                  cy={district.center.y}
                  r="9"
                  fill="none"
                  stroke="#C9F26B"
                  strokeWidth="1.4"
                  pointerEvents="none"
                />
              ) : null}
            </g>
          );
        })}
      </g>

      {/* Hub labels */}
      <g
        fontFamily="var(--font-geist-mono), monospace"
        fontSize="10"
        fontWeight="500"
        fill="#F6F2E8"
        pointerEvents="none"
      >
        {Array.from(HUB_IDS.entries()).map(([division, hubId]) => {
          const district = PROJECTED_BY_ID.get(hubId);
          if (!district) return null;
          const offset = HUB_LABEL_OFFSETS[hubId] ?? [9, -8];
          return (
            <text
              key={`label-${hubId}`}
              x={district.center.x + offset[0]}
              y={district.center.y + offset[1]}
              opacity={focusDivision === "all" || division === focusDivision ? 0.92 : 0.25}
              stroke="#081712"
              strokeWidth="3"
              strokeOpacity="0.9"
              strokeLinejoin="round"
              paintOrder="stroke"
              letterSpacing="0.08em"
              className="uppercase"
            >
              {division}
            </text>
          );
        })}
      </g>
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Small pieces                                                                */
/* -------------------------------------------------------------------------- */

function StatusPill({ live }: { live: boolean }) {
  return live ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F26B] px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#10231B] uppercase">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-[#10231B]" />
      Live
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F6F2E8]/20 bg-[#F6F2E8]/8 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#F6F2E8]/70 uppercase">
      <Clock3Icon aria-hidden="true" className="size-3" />
      Next
    </span>
  );
}

function DistrictOverlay({
  districtId,
  liveAreas,
  variant = "overlay",
  expanded = false,
  onToggleExpanded,
}: {
  districtId: string | null;
  liveAreas: Map<string, PublicArea[]>;
  variant?: "overlay" | "inline" | "dock";
  expanded?: boolean;
  onToggleExpanded?: () => void;
}) {
  if (!districtId) return null;
  const info = BANGLADESH_DISTRICTS.find((item) => item.id === districtId);
  if (!info) return null;
  const areas = liveAreas.get(districtId) ?? [];
  const live = areas.length > 0;
  const isOverlay = variant === "overlay";
  const expandable = live && areas.length > 2 && Boolean(onToggleExpanded);
  const expandedAreas = expandable && expanded;
  const drawerId = `coverage-areas-${info.id}-${variant}`;
  const toggleButton = (hideLabel: string) => (
    <button
      type="button"
      onClick={onToggleExpanded}
      aria-expanded={expandedAreas}
      aria-controls={drawerId}
      className="inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded-full border border-[#C9F26B]/30 bg-[#C9F26B]/8 px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-[#C9F26B] transition-colors hover:border-[#C9F26B]/60 hover:bg-[#C9F26B]/15 focus-visible:ring-2 focus-visible:ring-[#C9F26B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1B15] focus-visible:outline-none"
    >
      {expandedAreas ? hideLabel : `+${areas.length - 2} more`}
      <ChevronDownIcon
        aria-hidden="true"
        className={cn(
          "size-3 transition-transform duration-200",
          expandedAreas && "rotate-180",
        )}
      />
    </button>
  );

  if (variant === "dock") {
    // The dock lives in a fixed-height slot. Keep every line single-row with
    // truncation/overflow clipping so hovering between districts of different
    // name lengths never resizes the map canvas above it. Expanding is an
    // explicit toggle that opens a drawer above the dock, so the map panel
    // keeps the exact same size in both states.
    const shown = areas.slice(0, 2);
    return (
      <>
        <div className="flex h-full items-center gap-5 rounded-[1.75rem] border border-[#F6F2E8]/10 bg-[#0F251D]/75 px-5 text-[#F6F2E8]">
          <div className="w-[13rem] shrink-0">
            <p className="metric truncate text-[10px] tracking-[0.16em] text-[#C9F26B] uppercase">
              {info.division} division
            </p>
            <div className="mt-0.5 flex min-w-0 items-center gap-2">
              <p className="truncate font-display text-lg leading-tight font-semibold tracking-[-0.02em]">
                {info.name}
              </p>
              <span className="shrink-0">
                <StatusPill live={live} />
              </span>
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs leading-relaxed font-medium text-[#F6F2E8]/70">
              {live
                ? `${areas.length} pickup ${areas.length === 1 ? "area" : "areas"} accepting requests.`
                : "No active pickup area in this district yet."}
            </p>
            <div className="mt-1.5 flex h-6 flex-nowrap items-center gap-1.5 overflow-hidden">
              {shown.map((area) => (
                <span
                  key={area.id}
                  className="shrink-0 rounded-full bg-[#C9F26B]/15 px-2.5 py-1 text-[11px] whitespace-nowrap text-[#C9F26B]"
                >
                  {area.name}
                </span>
              ))}
              {expandable ? (
                toggleButton("Hide areas")
              ) : !live ? (
                <span className="text-[11px] whitespace-nowrap text-[#F6F2E8]/40">
                  Connected · next in network
                </span>
              ) : null}
            </div>
          </div>
          <p className="metric shrink-0 text-right text-[10px] leading-snug tracking-wide text-[#F6F2E8]/45 uppercase">
            {info.upazilas.length}
            <br />
            upazilas
          </p>
        </div>

        {expandedAreas ? (
          <div
            id={drawerId}
            className="absolute inset-x-0 bottom-full z-20 mb-3 rounded-[1.75rem] border border-[#F6F2E8]/12 bg-[#0F251D] p-5 text-[#F6F2E8] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-[#C9F26B]/10"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="metric text-[10px] tracking-[0.16em] text-[#C9F26B] uppercase">
                All {areas.length} pickup areas · {info.name}
              </p>
              <button
                type="button"
                onClick={onToggleExpanded}
                aria-expanded={expandedAreas}
                aria-controls={drawerId}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold text-[#F6F2E8]/65 transition-colors hover:text-[#C9F26B] focus-visible:ring-2 focus-visible:ring-[#C9F26B] focus-visible:outline-none"
              >
                Show less
              </button>
            </div>
            <ul className="mt-3 flex max-h-[9rem] flex-wrap gap-1.5 overflow-y-auto pr-1">
              {areas.map((area) => (
                <li
                  key={area.id}
                  className="rounded-full bg-[#C9F26B]/15 px-2.5 py-1 text-[11px] text-[#C9F26B]"
                >
                  {area.name}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </>
    );
  }

  return (
    <div
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-2xl border border-[#F6F2E8]/15 text-[#F6F2E8]",
        isOverlay
          ? "pointer-events-none absolute top-4 right-4 z-10 w-[min(17rem,calc(100%-2rem))] bg-[#0B1B15]/92 p-4 shadow-[0_20px_45px_-24px_rgba(0,0,0,0.8)] backdrop-blur-md"
          : "bg-[#0F251D] p-4",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="metric truncate text-[10px] tracking-[0.16em] text-[#C9F26B] uppercase">
            {info.division} division
          </p>
          <p className="mt-1 truncate font-display text-xl leading-tight font-semibold tracking-[-0.02em]">
            {info.name}
          </p>
        </div>
        <span className="shrink-0">
          <StatusPill live={live} />
        </span>
      </div>
      <p className="mt-2 line-clamp-2 text-xs leading-relaxed font-medium text-[#F6F2E8]/70">
        {live
          ? `${areas.length} active pickup ${areas.length === 1 ? "area" : "areas"} accepting requests.`
          : "No active pickup area in this district yet."}
      </p>
      <div
        id={isOverlay ? undefined : drawerId}
        className={cn(
          "mt-2.5 flex gap-1.5",
          expandedAreas
            ? "min-h-0 flex-1 flex-wrap content-start overflow-y-auto pr-1"
            : "h-7 flex-nowrap items-center overflow-hidden",
        )}
      >
        {(expandedAreas ? areas : areas.slice(0, 2)).map((area) => (
          <span
            key={area.id}
            className="shrink-0 rounded-full bg-[#C9F26B]/15 px-2.5 py-1 text-[11px] whitespace-nowrap text-[#C9F26B]"
          >
            {area.name}
          </span>
        ))}
        {expandable ? toggleButton("Show less") : null}
      </div>
      <p className="metric mt-auto border-t border-[#F6F2E8]/10 pt-2.5 text-[10px] tracking-wide text-[#F6F2E8]/45 uppercase">
        {info.upazilas.length} upazilas ·{" "}
        {isOverlay ? "Select to view details" : "Choose a district to switch"}
      </p>
    </div>
  );
}

function NetworkLegend({ liveDistrictCount }: { liveDistrictCount: number }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10px] tracking-[0.08em] text-[#F6F2E8]/60 uppercase">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="size-2 rounded-full bg-[#C9F26B]" />
        Active pickup
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="size-2 rounded-full bg-[#F6F2E8]/70" />
        Growth district
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="h-px w-4 border-t border-dashed border-[#FFFDF7]/80" />
        Collection link
      </span>
      <span className="metric text-[#C9F26B]">
        8 divisions · 64 districts · {liveDistrictCount} live now
      </span>
    </div>
  );
}

const PHASES = [
  {
    id: "dhaka",
    label: "01 · Nationwide network",
    title: "Built across Bangladesh.",
    description:
      "Every division and district is on the map, with Dhaka at the centre of the collection network.",
  },
  {
    id: "web",
    label: "02 · Connected coverage",
    title: "One connected network.",
    description:
      "Collection links join households, neighbourhood crews and recycling partners across all 64 districts.",
  },
  {
    id: "breath",
    label: "03 · Live pickup areas",
    title: "Coverage you can see.",
    description:
      "Lime outlines mark districts with active pickup areas in the live catalog. Select any district to see the upazilas and neighbourhoods we serve.",
  },
] as const;

/* -------------------------------------------------------------------------- */
/* Main component                                                              */
/* -------------------------------------------------------------------------- */

export function BangladeshCoverageMap({
  areas,
  areasOk,
}: {
  areas: PublicArea[];
  areasOk: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [phase, setPhase] = useState<0 | 1 | 2>(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusDivision, setFocusDivision] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [expandedForId, setExpandedForId] = useState<string | null>(null);

  const liveByDistrict = useMemo(() => buildLiveAreas(areas), [areas]);
  const liveDistrictCount = liveByDistrict.size;
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    if (liveByDistrict.has(CAPITAL_ID)) return CAPITAL_ID;
    for (const districtId of liveByDistrict.keys()) return districtId;
    return null;
  });

  // Only run the continuous web breathing while the map is actually on screen.
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "200px 0px", threshold: 0 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const next = latest < 0.16 ? 0 : latest < 0.52 ? 1 : 2;
    setPhase((current) => (current === next ? current : next));
  });

  const cameraScale = useTransform(
    scrollYProgress,
    [0, 0.16, 0.52, 1],
    [0.94, 1.005, 0.995, 1.015],
  );
  const cameraY = useTransform(
    scrollYProgress,
    [0, 0.16, 0.52, 1],
    [24, -4, 0, -4],
  );
  const activeId = hoveredId ?? selectedId;
  const areasExpanded = Boolean(activeId) && expandedForId === activeId;
  // Hovering or selecting a different district collapses any open drawer so the
  // dock stays at its fixed height while moving across the map.
  const handleHover = (id: string | null) => {
    setHoveredId(id);
    setExpandedForId(null);
  };

  const selectedDistrict = useMemo(() => {
    if (!selectedId) return null;
    const info = BANGLADESH_DISTRICTS.find((item) => item.id === selectedId);
    if (!info) return null;
    const liveAreas = liveByDistrict.get(selectedId) ?? [];
    return { ...info, liveAreas };
  }, [liveByDistrict, selectedId]);

  const filteredDistricts = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return BANGLADESH_DISTRICTS.filter((district) => {
      if (focusDivision !== "all" && district.division !== focusDivision) {
        return false;
      }
      if (!needle) return true;
      return (
        district.name.toLowerCase().includes(needle) ||
        district.division.toLowerCase().includes(needle) ||
        district.upazilas.some((upazila) => upazila.toLowerCase().includes(needle))
      );
    });
  }, [focusDivision, query]);


  const mapProps = {
    selectedId,
    hoveredId,
    focusDivision,
    liveByDistrict,
    onHover: handleHover,
    onSelect: (id: string) => {
      setSelectedId(id);
      setHoveredId(null);
      setExpandedForId(null);
    },
  } as const;
  const toggleAreasExpanded = () =>
    setExpandedForId((current) => (current === activeId ? null : activeId));

  return (
    <section
      ref={sectionRef}
      id="coverage"
      aria-labelledby="home-coverage-title"
      data-slot="coverage-section"
      // Section 07 is intentionally a dark band in both themes: the map art and
      // its native controls keep dark tokens even when the page is in light mode.
      className="dark relative isolate scroll-mt-24 overflow-clip bg-[#0B1B15] py-20 text-[#F6F2E8] [color-scheme:dark] sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(246,242,232,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(246,242,232,0.04)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_45%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -z-10 size-[620px] -translate-x-1/2 rounded-full bg-[#155E43]/35 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="metric text-xs font-medium tracking-[0.2em] text-[#C9F26B] uppercase">
              07 · Coverage across Bangladesh
            </p>
            <h2
              id="home-coverage-title"
              className="mt-3 font-display text-4xl leading-[1.02] font-semibold tracking-[-0.04em] text-balance text-[#F6F2E8] sm:text-5xl lg:text-6xl"
            >
              One network.{" "}
              <span className="text-[#C9F26B]">Every district.</span>
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#F6F2E8]/72 sm:text-lg">
              From Dhaka neighbourhoods to upazilas in every division, Bin
              Smart is built to collect across the country. Active pickup
              areas update straight from the live service-area catalog.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-5 lg:grid-cols-2">
            {[
              { label: "Divisions", value: "8", icon: Building2Icon },
              { label: "Districts", value: "64", icon: MapPinnedIcon },
              { label: "Upazilas", value: String(BANGLADESH_TOTAL_UPAZILAS), icon: CircleDotIcon },
              { label: "Live districts", value: String(liveDistrictCount), icon: SparklesIcon },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="flex items-center gap-3 rounded-2xl border border-[#F6F2E8]/10 bg-[#F6F2E8]/5 px-4 py-3"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#C9F26B]/12 text-[#C9F26B]"
                  >
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <p className="metric text-xl leading-none font-semibold text-[#F6F2E8]">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[10px] tracking-[0.12em] text-[#F6F2E8]/55 uppercase">
                      {stat.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {reduceMotion ? (
        <div className="relative mx-auto mt-8 w-full max-w-7xl px-5 sm:px-8">
          <div className="premium-card premium-card-dark relative overflow-hidden rounded-[2.5rem] border border-[#F6F2E8]/10 bg-[#07130F] p-4 sm:p-6">
            <div className="mx-auto aspect-square w-full max-w-xl">
              <MapCanvas animate={false} breathing={false} {...mapProps} />
            </div>
            <div className="mt-4 border-t border-[#F6F2E8]/10 pt-4">
              <NetworkLegend liveDistrictCount={liveDistrictCount} />
            </div>
            <div
              className={cn(
                "mt-4 overflow-hidden transition-[height] duration-200",
                areasExpanded ? "h-[20rem]" : "h-[12.5rem]",
              )}
            >
              {activeId ? (
                <DistrictOverlay
                  districtId={activeId}
                  liveAreas={liveByDistrict}
                  variant="inline"
                  expanded={areasExpanded}
                  onToggleExpanded={toggleAreasExpanded}
                />
              ) : (
                <p className="flex h-full items-center justify-center rounded-2xl border border-dashed border-[#F6F2E8]/15 px-4 text-center text-xs leading-relaxed font-medium text-[#F6F2E8]/60">
                  Hover or select a district on the map to preview its pickup
                  coverage here.
                </p>
              )}
            </div>
          </div>
          <p className="mt-3 text-center text-xs font-medium text-[#F6F2E8]/50">
            Map is stylised and not to scale. Active pickup areas come from the
            current service-area catalog.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop scroll story */}
          <div
            ref={stageRef}
            className="relative mt-8 hidden h-[230vh] lg:block"
            data-coverage-stage
          >
            <div className="sticky top-24 mx-auto h-[calc(100dvh-7.5rem)] min-h-[540px] w-full max-w-7xl px-8">
              <div className="grid h-full grid-cols-12 gap-6">
                {/* Left editorial rail */}
                <div className="premium-card premium-card-dark col-span-4 flex flex-col justify-between rounded-[2.5rem] border border-[#F6F2E8]/10 bg-[#0F251D]/70 p-7">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <NetworkIcon
                          aria-hidden="true"
                          className="size-4 text-[#C9F26B]"
                        />
                        <p className="metric text-[11px] tracking-[0.18em] text-[#C9F26B] uppercase">
                          Coverage overview
                        </p>
                      </div>
                      <span className="metric rounded-full border border-[#F6F2E8]/12 px-2.5 py-1 text-[10px] tracking-[0.14em] text-[#F6F2E8]/65">
                        {String(phase + 1).padStart(2, "0")} / 03
                      </span>
                    </div>
                    <ol className="mt-7 space-y-6">
                      {PHASES.map((item, index) => {
                        const active = index === phase;
                        const passed = index < phase;
                        return (
                          <li key={item.id} className="relative flex gap-4">
                            {index < PHASES.length - 1 ? (
                              <span
                                aria-hidden="true"
                                className={cn(
                                  "absolute top-7 left-[13px] h-[calc(100%+0.9rem)] w-px",
                                  passed ? "bg-[#C9F26B]/50" : "bg-[#F6F2E8]/12",
                                )}
                              />
                            ) : null}
                            <span
                              aria-hidden="true"
                              className={cn(
                                "relative z-10 mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold transition-colors duration-300",
                                active
                                  ? "border-[#C9F26B] bg-[#C9F26B] text-[#10231B]"
                                  : passed
                                    ? "border-[#C9F26B]/50 bg-[#C9F26B]/15 text-[#C9F26B]"
                                    : "border-[#F6F2E8]/20 text-[#F6F2E8]/45",
                              )}
                            >
                              {passed ? (
                                <CheckCircle2Icon className="size-3.5" />
                              ) : (
                                `0${index + 1}`
                              )}
                            </span>
                            <div className={cn("transition-opacity duration-300", active ? "opacity-100" : "opacity-55")}>
                              <p className="metric text-[10px] tracking-[0.16em] text-[#C9F26B] uppercase">
                                {item.label}
                              </p>
                              <h3 className="mt-1 font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em]">
                                {item.title}
                              </h3>
                              {active ? (
                                <p className="mt-2 text-sm leading-relaxed font-medium text-[#F6F2E8]/70">
                                  {item.description}
                                </p>
                              ) : null}
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {BANGLADESH_DIVISIONS.map((division) => {
                        const live = division.districts.some((district) =>
                          liveByDistrict.has(district.id),
                        );
                        return (
                          <button
                            key={division.id}
                            type="button"
                            aria-pressed={focusDivision === division.name}
                            onClick={() =>
                              setFocusDivision((current) =>
                                current === division.name ? "all" : division.name,
                              )
                            }
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#C9F26B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1B15] focus-visible:outline-none",
                              focusDivision === division.name
                                ? "border-[#C9F26B] bg-[#C9F26B] text-[#10231B]"
                                : "border-[#F6F2E8]/15 text-[#F6F2E8]/70 hover:border-[#C9F26B]/50 hover:text-[#F6F2E8]",
                            )}
                          >
                            {live ? (
                              <span
                                aria-hidden="true"
                                className="size-1.5 rounded-full bg-[#C9F26B]"
                              />
                            ) : null}
                            {division.name}
                          </button>
                        );
                      })}
                      {focusDivision !== "all" ? (
                        <button
                          type="button"
                          onClick={() => setFocusDivision("all")}
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#C9F26B] underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-[#C9F26B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1B15] focus-visible:outline-none"
                        >
                          Reset
                        </button>
                      ) : null}
                    </div>
                    <p className="text-xs leading-relaxed font-medium text-[#F6F2E8]/55">
                      {areasOk
                        ? "Lime outlines mark districts with active pickup areas in the live catalog. Select a district to inspect it."
                        : "Live service areas are unavailable right now — showing the national network only."}
                    </p>
                  </div>
                </div>

                {/* Map panel + docked details for the active district */}
                <div className="col-span-8 flex min-h-0 flex-col gap-3">
                <div className="relative min-h-0 flex-1 overflow-hidden rounded-[2.5rem] border border-[#F6F2E8]/10 bg-[#07130F]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(201,242,107,0.1),transparent_58%)]"
                  />
                  <motion.div
                    style={{ scale: cameraScale, y: cameraY }}
                    className="relative h-full w-full"
                  >
                    <MapCanvas animate breathing={inView} {...mapProps} />
                  </motion.div>

                  <div className="pointer-events-none absolute bottom-5 left-5 z-10 hidden max-w-[calc(100%-2.5rem)] rounded-2xl border border-[#F6F2E8]/12 bg-[#0B1B15]/82 px-4 py-2.5 backdrop-blur-sm lg:block">
                    <NetworkLegend liveDistrictCount={liveDistrictCount} />
                  </div>
                  </div>

                  <div className="relative h-[5.5rem] shrink-0">
                    {activeId ? (
                      <DistrictOverlay
                        districtId={activeId}
                        liveAreas={liveByDistrict}
                        variant="dock"
                        expanded={areasExpanded}
                        onToggleExpanded={toggleAreasExpanded}
                      />
                    ) : (
                      <div className="flex h-full items-center rounded-[1.75rem] border border-[#F6F2E8]/10 bg-[#0F251D]/75 px-5 text-xs leading-relaxed font-medium text-[#F6F2E8]/60">
                        Hover or select a district on the map to preview its
                        pickup coverage here.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile / tablet map */}
          <div className="relative mx-auto mt-8 w-full max-w-7xl px-5 sm:px-8 lg:hidden">
            <div className="premium-card premium-card-dark relative overflow-hidden rounded-[2.5rem] border border-[#F6F2E8]/10 bg-[#07130F] p-3 sm:p-5">
              <div className="mx-auto aspect-square w-full max-w-xl">
                <MapCanvas animate breathing={inView} {...mapProps} />
              </div>
              <div className="mt-3 border-t border-[#F6F2E8]/10 px-1 pt-3">
                <NetworkLegend liveDistrictCount={liveDistrictCount} />
              </div>
              <div
                className={cn(
                  "mt-3 overflow-hidden px-0.5 transition-[height] duration-200",
                  areasExpanded ? "h-[20rem]" : "h-[12.5rem]",
                )}
              >
                {activeId ? (
                  <DistrictOverlay
                    districtId={activeId}
                    liveAreas={liveByDistrict}
                    variant="inline"
                    expanded={areasExpanded}
                    onToggleExpanded={toggleAreasExpanded}
                  />
                ) : (
                  <p className="flex h-full items-center justify-center rounded-2xl border border-dashed border-[#F6F2E8]/15 px-4 text-center text-xs leading-relaxed font-medium text-[#F6F2E8]/60">
                    Tap any highlighted district on the map or pick one from
                    the explorer below to see its live pickup areas.
                  </p>
                )}
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed font-medium text-[#F6F2E8]/50">
              Map is stylised and not to scale. Active pickup areas come from
              the current service-area catalog.
            </p>
          </div>
        </>
      )}

      {/* Interactive district & upazila explorer */}
      <div className="relative mx-auto mt-8 w-full max-w-7xl px-5 sm:mt-10 sm:px-8">
        <div className="premium-card premium-card-dark overflow-hidden rounded-[2.5rem] border border-[#F6F2E8]/10 bg-[#0F251D]/75">
          <div className="flex flex-col gap-5 border-b border-[#F6F2E8]/10 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="metric text-[11px] font-medium tracking-[0.18em] text-[#C9F26B] uppercase">
                Explore every location
              </p>
              <h3 className="mt-2 font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em] sm:text-3xl">
                Find your district, city or upazila.
              </h3>
              <p className="mt-2 text-sm leading-relaxed font-medium text-[#F6F2E8]/65">
                Search all {BANGLADESH_DISTRICTS.length} districts and{" "}
                {BANGLADESH_TOTAL_UPAZILAS} upazilas. Active pickup areas are
                highlighted on the map and listed for every district.
              </p>
            </div>

            <div className="w-full lg:max-w-sm">
              <label
                htmlFor="coverage-search"
                className="text-[11px] font-semibold tracking-[0.12em] text-[#F6F2E8]/60 uppercase"
              >
                Search location
              </label>
              <div className="relative mt-2">
                <SearchIcon
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#F6F2E8]/45"
                />
                <input
                  id="coverage-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Try Dhaka, Sylhet or Savar…"
                  autoComplete="off"
                  spellCheck={false}
                  className="h-12 w-full rounded-2xl border border-[#F6F2E8]/15 bg-[#07130F] pr-10 pl-10 text-sm text-[#F6F2E8] placeholder:text-[#F6F2E8]/35 focus-visible:border-[#C9F26B] focus-visible:ring-2 focus-visible:ring-[#C9F26B]/40 focus-visible:outline-none"
                />
                {query.length > 0 ? (
                  <button
                    type="button"
                    aria-label="Clear location search"
                    onClick={() => setQuery("")}
                    className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-[#F6F2E8]/60 transition-colors hover:bg-[#F6F2E8]/10 hover:text-[#F6F2E8] focus-visible:ring-2 focus-visible:ring-[#C9F26B] focus-visible:outline-none"
                  >
                    <XIcon aria-hidden="true" className="size-4" />
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 border-b border-[#F6F2E8]/10 px-6 py-4 sm:px-8">
            <button
              type="button"
              aria-pressed={focusDivision === "all"}
              onClick={() => setFocusDivision("all")}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#C9F26B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1B15] focus-visible:outline-none",
                focusDivision === "all"
                  ? "border-[#C9F26B] bg-[#C9F26B] text-[#10231B]"
                  : "border-[#F6F2E8]/15 text-[#F6F2E8]/70 hover:border-[#C9F26B]/50 hover:text-[#F6F2E8]",
              )}
            >
              All divisions
            </button>
            {BANGLADESH_DIVISIONS.map((division) => (
              <button
                key={division.id}
                type="button"
                aria-pressed={focusDivision === division.name}
                onClick={() => setFocusDivision(division.name)}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#C9F26B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1B15] focus-visible:outline-none",
                  focusDivision === division.name
                    ? "border-[#C9F26B] bg-[#C9F26B] text-[#10231B]"
                    : "border-[#F6F2E8]/15 text-[#F6F2E8]/70 hover:border-[#C9F26B]/50 hover:text-[#F6F2E8]",
                )}
              >
                {division.name}
                <span className="text-[10px] opacity-60">
                  {division.districts.length}
                </span>
              </button>
            ))}
          </div>

          <div className="grid gap-0 lg:grid-cols-12">
            {/* District list */}
            <div className="border-b border-[#F6F2E8]/10 p-5 sm:p-6 lg:col-span-5 lg:border-r lg:border-b-0">
              <div className="flex items-center justify-between gap-2 px-1">
                <p
                  role="status"
                  aria-live="polite"
                  className="text-xs font-medium text-[#F6F2E8]/60"
                >
                  Showing {filteredDistricts.length} of{" "}
                  {BANGLADESH_DISTRICTS.length} districts
                </p>
                <span className="metric text-[10px] tracking-[0.12em] text-[#F6F2E8]/40 uppercase">
                  Click to inspect
                </span>
              </div>

              {filteredDistricts.length > 0 ? (
                <ul className="mt-3 max-h-[26rem] space-y-1.5 overflow-y-auto pr-1">
                  {filteredDistricts.map((district) => {
                    const liveAreas = liveByDistrict.get(district.id);
                    const live = Boolean(liveAreas?.length);
                    const selected = selectedId === district.id;
                    return (
                      <li key={district.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(district.id);
                            setExpandedForId(null);
                          }}
                          aria-pressed={selected}
                          data-coverage-district-button={district.id}
                          className={cn(
                            "flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-[#C9F26B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1B15] focus-visible:outline-none",
                            selected
                              ? "border-[#C9F26B]/60 bg-[#C9F26B]/12"
                              : "border-transparent hover:border-[#F6F2E8]/12 hover:bg-[#F6F2E8]/5",
                          )}
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-[#F6F2E8]">
                              {district.name}
                            </span>
                            <span className="mt-0.5 block text-[11px] font-medium text-[#F6F2E8]/50">
                              {district.division} division
                            </span>
                          </span>
                          <span
                            className={cn(
                              "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase",
                              live
                                ? "bg-[#C9F26B] text-[#10231B]"
                                : "bg-[#F6F2E8]/8 text-[#F6F2E8]/50",
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                "size-1.5 rounded-full",
                                live ? "bg-[#10231B]" : "bg-[#F6F2E8]/35",
                              )}
                            />
                            {live ? "Live" : "Next"}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="mt-3 flex flex-col items-center rounded-2xl border border-dashed border-[#F6F2E8]/15 px-6 py-10 text-center">
                  <MapPinnedIcon
                    aria-hidden="true"
                    className="size-6 text-[#C9F26B]"
                  />
                  <p className="mt-3 text-sm font-medium text-[#F6F2E8]">
                    No district or upazila matches that search
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#F6F2E8]/55">
                    Try another spelling or clear the division filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setFocusDivision("all");
                    }}
                    className="mt-4 rounded-full bg-[#C9F26B] px-4 py-2 text-xs font-semibold text-[#10231B] focus-visible:ring-2 focus-visible:ring-[#F6F2E8] focus-visible:outline-none"
                  >
                    Reset search
                  </button>
                </div>
              )}
            </div>

            {/* Selected district detail */}
            <div className="p-5 sm:p-6 lg:col-span-7 lg:p-8">
              {selectedDistrict ? (
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="metric text-[11px] tracking-[0.16em] text-[#C9F26B] uppercase">
                        {selectedDistrict.division} division
                      </p>
                      <h4 className="mt-1 font-display text-3xl leading-[1.05] font-semibold tracking-[-0.03em]">
                        {selectedDistrict.name}
                        {selectedDistrict.bnName ? (
                          <span className="ml-2 text-xl font-normal text-[#F6F2E8]/50">
                            {selectedDistrict.bnName}
                          </span>
                        ) : null}
                      </h4>
                    </div>
                    <StatusPill live={selectedDistrict.liveAreas.length > 0} />
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-[#F6F2E8]/10 bg-[#F6F2E8]/5 p-4">
                      <p className="metric text-[10px] tracking-[0.14em] text-[#F6F2E8]/50 uppercase">
                        Upazilas
                      </p>
                      <p className="metric mt-1 text-2xl font-semibold">
                        {selectedDistrict.upazilas.length}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#F6F2E8]/10 bg-[#F6F2E8]/5 p-4">
                      <p className="metric text-[10px] tracking-[0.14em] text-[#F6F2E8]/50 uppercase">
                        Live pickup areas
                      </p>
                      <p className="metric mt-1 text-2xl font-semibold text-[#C9F26B]">
                        {selectedDistrict.liveAreas.length}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#F6F2E8]/10 bg-[#F6F2E8]/5 p-4">
                      <p className="metric text-[10px] tracking-[0.14em] text-[#F6F2E8]/50 uppercase">
                        Network status
                      </p>
                      <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold">
                        {selectedDistrict.liveAreas.length > 0 ? (
                          <>
                            <CheckCircle2Icon
                              aria-hidden="true"
                              className="size-4 text-[#C9F26B]"
                            />
                            Live now
                          </>
                        ) : (
                          <>
                            <Clock3Icon
                              aria-hidden="true"
                              className="size-4 text-[#72C7D9]"
                            />
                            Connected · next
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  {selectedDistrict.liveAreas.length > 0 ? (
                    <div className="mt-6">
                      <p className="metric text-[10px] font-semibold tracking-[0.16em] text-[#C9F26B] uppercase">
                        Active pickup areas
                      </p>
                      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                        {selectedDistrict.liveAreas.map((area) => (
                          <li
                            key={area.id}
                            className="rounded-2xl border border-[#C9F26B]/25 bg-[#C9F26B]/8 p-3.5"
                          >
                            <p className="flex items-center gap-2 text-sm font-medium text-[#F6F2E8]">
                              <MapPinnedIcon
                                aria-hidden="true"
                                className="size-3.5 shrink-0 text-[#C9F26B]"
                              />
                              {area.name}
                            </p>
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed font-medium text-[#F6F2E8]/60">
                              {area.description}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="mt-6 rounded-2xl border border-dashed border-[#F6F2E8]/15 p-4">
                      <p className="text-sm leading-relaxed font-medium text-[#F6F2E8]/70">
                        No active pickup area in {selectedDistrict.name} yet.
                        As soon as one opens, it will appear here and light up
                        on the map automatically.
                      </p>
                    </div>
                  )}

                  {!areasOk ? (
                    <p className="mt-4 text-xs font-medium text-[#F6F2E8]/55">
                      Live pickup areas couldn&apos;t load right now, so every
                      district is shown as a network node only.
                    </p>
                  ) : null}

                  <div className="mt-6">
                    <p className="metric text-[10px] font-semibold tracking-[0.16em] text-[#F6F2E8]/50 uppercase">
                      Upazilas in {selectedDistrict.name}
                    </p>
                    {selectedDistrict.upazilas.length > 0 ? (
                      <ul className="mt-3 flex max-h-44 flex-wrap gap-1.5 overflow-y-auto pr-1">
                        {selectedDistrict.upazilas.map((upazila) => (
                          <li
                            key={upazila}
                            className="rounded-full border border-[#F6F2E8]/12 bg-[#F6F2E8]/5 px-2.5 py-1 text-[11px] text-[#F6F2E8]/70"
                          >
                            {upazila}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs font-medium text-[#F6F2E8]/50">
                        Upazila list coming soon for this district.
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex h-full min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-[#F6F2E8]/15 p-8 text-center">
                  <MapPinnedIcon
                    aria-hidden="true"
                    className="size-7 text-[#C9F26B]"
                  />
                  <p className="mt-3 font-display text-xl font-semibold">
                    Pick a district
                  </p>
                  <p className="mt-1 max-w-sm text-sm font-medium text-[#F6F2E8]/60">
                    Choose a district from the list, search for an upazila, or
                    select a district on the map to see its active pickup areas.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-relaxed font-medium text-[#F6F2E8]/50">
          <span>
            Map is stylised and not to scale. Active pickup areas come from the
            current service-area catalog.
          </span>
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a
            href="#service-area-finder"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#C9F26B] px-5 text-sm font-semibold text-[#10231B] transition-colors hover:bg-[#D8FA8A] focus-visible:ring-2 focus-visible:ring-[#F6F2E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1B15] focus-visible:outline-none"
          >
            Find your pickup area
            <ArrowDownIcon aria-hidden="true" className="size-4" />
          </a>
          <a
            href="mailto:hello@binsmart.example?subject=Partnership%20enquiry%20with%20Bin%20Smart"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#F6F2E8]/20 px-5 text-sm font-semibold text-[#F6F2E8] transition-colors hover:border-[#C9F26B] hover:text-[#C9F26B] focus-visible:ring-2 focus-visible:ring-[#C9F26B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1B15] focus-visible:outline-none"
          >
            Partner with us
            <ArrowUpRightIcon aria-hidden="true" className="size-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
