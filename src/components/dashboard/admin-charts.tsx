"use client";

import type { ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  formatCount,
  formatKgFromGrams,
  formatTakaFromPoisha,
} from "@/lib/format";
import {
  formatDashboardMonth,
  formatDashboardMonthShort,
  type DashboardCategoryDistributionRow,
  type DashboardMonthlyCountPoint,
  type DashboardMonthlyRevenuePoint,
  type DashboardRecyclingBreakdown,
  type DashboardStatusCount,
} from "@/lib/analytics";
import {
  getRequestStatusMeta,
  type RequestStatus,
} from "@/lib/request-status";
import type { StatusTone } from "@/components/ui/status-badge";

/**
 * Recharts visualizations for the admin dashboard (Section 27).
 *
 * All colours come from the theme's CSS custom properties so charts follow
 * light/dark mode, and every chart is fed only real aggregation rows from
 * `GET /api/admin/dashboard`. Animations are disabled so charts render
 * immediately and respect reduced-motion preferences.
 */

interface TooltipPayloadEntry {
  payload?: unknown;
}

interface DashboardTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<TooltipPayloadEntry>;
}

function TooltipShell({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      {children}
    </div>
  );
}

function MonthlyRequestsTooltip({ active, payload }: DashboardTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload as DashboardMonthlyCountPoint | undefined;
  if (!row) return null;
  return (
    <TooltipShell>
      <p className="font-medium text-foreground">
        {formatDashboardMonth(row.month)}
      </p>
      <p className="metric mt-1 text-muted-foreground">
        {formatCount(row.count)} request{row.count === 1 ? "" : "s"}
      </p>
    </TooltipShell>
  );
}

function MonthlyRevenueTooltip({ active, payload }: DashboardTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload as DashboardMonthlyRevenuePoint | undefined;
  if (!row) return null;
  return (
    <TooltipShell>
      <p className="font-medium text-foreground">
        {formatDashboardMonth(row.month)}
      </p>
      <p className="metric mt-1 text-foreground">
        {formatTakaFromPoisha(row.amountPoisha)}
      </p>
      <p className="metric mt-0.5 text-muted-foreground">
        {formatCount(row.paymentCount)} verified payment
        {row.paymentCount === 1 ? "" : "s"}
      </p>
    </TooltipShell>
  );
}

interface CategorySlice {
  name: string;
  value: number;
  requestCount: number;
  color: string;
  percent: number;
}

function CategoryTooltip({ active, payload }: DashboardTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const slice = payload[0]?.payload as CategorySlice | undefined;
  if (!slice) return null;
  return (
    <TooltipShell>
      <p className="font-medium text-foreground">{slice.name}</p>
      <p className="metric mt-1 text-foreground">
        {formatKgFromGrams(slice.value)}
      </p>
      <p className="metric mt-0.5 text-muted-foreground">
        {formatCount(slice.requestCount)} request
        {slice.requestCount === 1 ? "" : "s"} · {slice.percent}% of weight
      </p>
    </TooltipShell>
  );
}

interface RecyclingSlice {
  key: string;
  name: string;
  value: number;
  color: string;
  percent: number;
}

function RecyclingTooltip({ active, payload }: DashboardTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const slice = payload[0]?.payload as RecyclingSlice | undefined;
  if (!slice) return null;
  return (
    <TooltipShell>
      <p className="font-medium text-foreground">{slice.name}</p>
      <p className="metric mt-1 text-foreground">
        {formatKgFromGrams(slice.value)}
      </p>
      <p className="metric mt-0.5 text-muted-foreground">
        {slice.percent}% of collected weight
      </p>
    </TooltipShell>
  );
}

interface StatusChartRow {
  status: RequestStatus;
  label: string;
  count: number;
  percent: number;
  fill: string;
}

function StatusTooltip({ active, payload }: DashboardTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload as StatusChartRow | undefined;
  if (!row) return null;
  return (
    <TooltipShell>
      <p className="font-medium text-foreground">{row.label}</p>
      <p className="metric mt-1 text-muted-foreground">
        {formatCount(row.count)} request{row.count === 1 ? "" : "s"} ·{" "}
        {row.percent}%
      </p>
    </TooltipShell>
  );
}

const AXIS_TICK = {
  fill: "var(--muted-foreground)",
  fontSize: 11,
} as const;

/** Poisha → compact taka label for the revenue Y axis. */
function formatTakaAxis(poisha: number): string {
  if (!Number.isFinite(poisha) || poisha <= 0) return "৳0";
  const taka = poisha / 100;
  if (taka >= 1_000) {
    const thousands = taka / 1_000;
    return `৳${thousands % 1 === 0 ? thousands.toFixed(0) : thousands.toFixed(1)}k`;
  }
  return `৳${formatCount(Math.round(taka))}`;
}

/** Monthly collection requests — 12 zero-filled Dhaka months, oldest first. */
export function MonthlyRequestsChart({
  points,
}: {
  points: DashboardMonthlyCountPoint[];
}) {
  return (
    <div
      className="h-full w-full"
      role="img"
      aria-label="Bar chart of monthly collection requests for the last 12 Dhaka months"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={points}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          barCategoryGap="24%"
        >
          <CartesianGrid
            stroke="var(--border)"
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis
            dataKey="month"
            tickFormatter={(value) =>
              formatDashboardMonthShort(String(value))
            }
            tick={AXIS_TICK}
            axisLine={{ stroke: "var(--border)" }}
            tickLine={false}
            interval="preserveStartEnd"
            minTickGap={4}
            tickMargin={8}
          />
          <YAxis
            allowDecimals={false}
            width={34}
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value) => formatCount(Number(value))}
          />
          <Tooltip
            content={<MonthlyRequestsTooltip />}
            cursor={{ fill: "var(--muted)", opacity: 0.5 }}
          />
          <Bar
            dataKey="count"
            fill="var(--chart-1)"
            radius={[6, 6, 0, 0]}
            maxBarSize={34}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Monthly revenue — verified successful payments bucketed by Dhaka month. */
export function MonthlyRevenueChart({
  points,
}: {
  points: DashboardMonthlyRevenuePoint[];
}) {
  return (
    <div
      className="h-full w-full"
      role="img"
      aria-label="Area chart of monthly verified revenue for the last 12 Dhaka months"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={points}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="admin-revenue-fill" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor="var(--chart-2)"
                stopOpacity={0.35}
              />
              <stop
                offset="95%"
                stopColor="var(--chart-2)"
                stopOpacity={0.03}
              />
            </linearGradient>
          </defs>
          <CartesianGrid
            stroke="var(--border)"
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis
            dataKey="month"
            tickFormatter={(value) =>
              formatDashboardMonthShort(String(value))
            }
            tick={AXIS_TICK}
            axisLine={{ stroke: "var(--border)" }}
            tickLine={false}
            interval="preserveStartEnd"
            minTickGap={4}
            tickMargin={8}
          />
          <YAxis
            width={50}
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value) => formatTakaAxis(Number(value))}
          />
          <Tooltip
            content={<MonthlyRevenueTooltip />}
            cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
          />
          <Area
            type="monotone"
            dataKey="amountPoisha"
            stroke="var(--chart-2)"
            strokeWidth={2}
            fill="url(#admin-revenue-fill)"
            dot={false}
            activeDot={{
              r: 4,
              fill: "var(--chart-2)",
              stroke: "var(--card)",
              strokeWidth: 2,
            }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Waste category distribution — collected actual grams by saved snapshot. */
export function CategoryDistributionChart({
  rows,
}: {
  rows: DashboardCategoryDistributionRow[];
}) {
  const total = rows.reduce((sum, row) => sum + row.actualGrams, 0);
  const slices: CategorySlice[] = rows.map((row, index) => ({
    name: row.categoryName || "Unknown category",
    value: row.actualGrams,
    requestCount: row.requestCount,
    color: `var(--chart-${(index % 5) + 1})`,
    percent:
      total > 0 ? Math.round((row.actualGrams / total) * 100) : 0,
  }));

  return (
    <div className="flex h-full flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
      <div className="relative mx-auto h-40 w-full max-w-56 shrink-0 sm:mx-0 sm:h-full sm:w-[45%] sm:max-w-none">
        <div
          className="h-full w-full"
          role="img"
          aria-label="Donut chart of collected waste weight by category"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
              <Pie
                data={slices}
                dataKey="value"
                nameKey="name"
                innerRadius="58%"
                outerRadius="84%"
                paddingAngle={2}
                stroke="var(--card)"
                strokeWidth={2}
                isAnimationActive={false}
              >
                {slices.map((slice, index) => (
                  <Cell key={`${slice.name}-${index}`} fill={slice.color} />
                ))}
              </Pie>
              <Tooltip content={<CategoryTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
          <span className="metric text-[11px] leading-tight font-semibold text-foreground sm:text-xs">
            {formatKgFromGrams(total)}
          </span>
          <span className="text-[10px] leading-tight text-muted-foreground">
            collected
          </span>
        </div>
      </div>

      <ul
        className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1"
        aria-label="Collected weight by category"
      >
        {slices.map((slice, index) => (
          <li
            key={`${slice.name}-${index}`}
            className="flex items-start justify-between gap-3 text-xs"
          >
            <span className="flex min-w-0 items-start gap-2">
              <span
                className="mt-1 size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: slice.color }}
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block truncate font-medium text-foreground">
                  {slice.name}
                </span>
                <span className="block text-muted-foreground">
                  {formatCount(slice.requestCount)} request
                  {slice.requestCount === 1 ? "" : "s"} · {slice.percent}%
                </span>
              </span>
            </span>
            <span className="metric shrink-0 font-medium whitespace-nowrap text-foreground">
              {formatKgFromGrams(slice.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Recycled vs non-recycled waste with collected-but-awaiting weight separate. */
export function RecyclingBreakdownChart({
  breakdown,
}: {
  breakdown: DashboardRecyclingBreakdown;
}) {
  const slices: RecyclingSlice[] = [
    {
      key: "recyclable",
      name: "Recycled",
      value: breakdown.recyclableGrams,
      color: "var(--chart-1)",
      percent: 0,
    },
    {
      key: "nonRecyclable",
      name: "Non-recycled",
      value: breakdown.nonRecyclableGrams,
      color: "var(--chart-3)",
      percent: 0,
    },
    {
      key: "awaiting",
      name: "Awaiting processing",
      value: breakdown.awaitingProcessingGrams,
      color: "var(--chart-4)",
      percent: 0,
    },
  ];
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const withPercent = slices.map((slice) => ({
    ...slice,
    percent: total > 0 ? Math.round((slice.value / total) * 100) : 0,
  }));
  const pieSlices = withPercent.filter((slice) => slice.value > 0);

  return (
    <div className="flex h-full flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
      <div className="relative mx-auto h-40 w-full max-w-56 shrink-0 sm:mx-0 sm:h-full sm:w-[45%] sm:max-w-none">
        <div
          className="h-full w-full"
          role="img"
          aria-label="Donut chart of collected weight split into recycled, non-recycled and awaiting processing"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
              <Pie
                data={pieSlices}
                dataKey="value"
                nameKey="name"
                innerRadius="58%"
                outerRadius="84%"
                paddingAngle={2}
                stroke="var(--card)"
                strokeWidth={2}
                isAnimationActive={false}
              >
                {pieSlices.map((slice) => (
                  <Cell key={slice.key} fill={slice.color} />
                ))}
              </Pie>
              <Tooltip content={<RecyclingTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
          <span className="metric text-[11px] leading-tight font-semibold text-foreground sm:text-xs">
            {formatKgFromGrams(total)}
          </span>
          <span className="text-[10px] leading-tight text-muted-foreground">
            collected
          </span>
        </div>
      </div>

      <ul
        className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-1"
        aria-label="Collected weight by recycling outcome"
      >
        {withPercent.map((slice) => (
          <li
            key={slice.key}
            className="flex items-start justify-between gap-3 text-xs"
          >
            <span className="flex min-w-0 items-start gap-2">
              <span
                className="mt-1 size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: slice.color }}
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block font-medium text-foreground">
                  {slice.name}
                </span>
                <span className="block text-muted-foreground">
                  {slice.percent}% of collected weight
                </span>
              </span>
            </span>
            <span className="metric shrink-0 font-medium whitespace-nowrap text-foreground">
              {formatKgFromGrams(slice.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const STATUS_FILL: Record<StatusTone, string> = {
  success: "var(--chart-1)",
  warning: "var(--chart-3)",
  danger: "var(--destructive)",
  info: "var(--chart-4)",
  signal: "var(--chart-2)",
  neutral: "var(--muted-foreground)",
};

/** Collection request status distribution — all nine statuses zero-filled. */
export function StatusDistributionChart({
  rows,
}: {
  rows: DashboardStatusCount[];
}) {
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  const data: StatusChartRow[] = rows.map((row) => {
    const meta = getRequestStatusMeta(row.status);
    return {
      status: row.status,
      label: meta.label,
      count: row.count,
      percent: total > 0 ? Math.round((row.count / total) * 100) : 0,
      fill: STATUS_FILL[meta.tone],
    };
  });

  return (
    <div
      className="h-full w-full"
      role="img"
      aria-label="Horizontal bar chart of collection requests by status, all nine statuses"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 28, left: 4, bottom: 4 }}
          barCategoryGap="26%"
        >
          <CartesianGrid
            stroke="var(--border)"
            strokeDasharray="3 3"
            horizontal={false}
          />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={AXIS_TICK}
            axisLine={{ stroke: "var(--border)" }}
            tickLine={false}
            tickFormatter={(value) => formatCount(Number(value))}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={98}
            tick={{ ...AXIS_TICK, fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            content={<StatusTooltip />}
            cursor={{ fill: "var(--muted)", opacity: 0.5 }}
          />
          <Bar
            dataKey="count"
            radius={[0, 6, 6, 0]}
            isAnimationActive={false}
          >
            {data.map((row) => (
              <Cell key={row.status} fill={row.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
