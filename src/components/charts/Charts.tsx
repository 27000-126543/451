import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  CartesianGrid,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
} from "recharts";
import type { ReactNode } from "react";
import { cn } from "@/components/ui/Card";

const baseAxisStyle = {
  stroke: "rgba(148,163,184,0.4)",
  fontSize: 11,
  fontFamily: '"Noto Sans SC", system-ui',
};

const baseTooltip = {
  contentStyle: {
    backgroundColor: "rgba(7,24,46,0.95)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 8,
    color: "#e2e8f0",
    fontSize: 12,
    backdropFilter: "blur(8px)",
  },
  labelStyle: { color: "#20C997", fontWeight: 600, marginBottom: 4 },
};

export interface StatBar {
  name: string;
  value: number;
  color?: string;
  extra?: number;
}

export function OnTimeBarChart({
  data,
  className,
}: {
  data: StatBar[];
  className?: string;
}) {
  return (
    <div className={cn("w-full h-full", className)}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis dataKey="name" tick={baseAxisStyle} axisLine={false} tickLine={false} />
          <YAxis
            domain={[90, 100]}
            tick={baseAxisStyle}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            {...baseTooltip}
            formatter={(v: any) => [`${v}%`, "准点率"]}
            cursor={{ fill: "rgba(32,201,151,0.06)" }}
          />
          <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={36}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.color ?? "#20C997"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export interface TrendPoint {
  time: string;
  value: number;
  value2?: number;
  value3?: number;
}

export function TrendLineChart({
  data,
  stroke = "#20C997",
  className,
  height,
  lines = [{ key: "value", color: stroke, name: "数值" }],
}: {
  data: TrendPoint[];
  stroke?: string;
  className?: string;
  height?: number;
  lines?: { key: string; color: string; name: string }[];
}) {
  return (
    <div className={cn("w-full", className)} style={{ height: height ?? "100%" }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
          <defs>
            {lines.map((l) => (
              <linearGradient key={l.key} id={`line-${l.key}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={l.color} stopOpacity="0.3" />
                <stop offset="100%" stopColor={l.color} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis dataKey="time" tick={baseAxisStyle} axisLine={false} tickLine={false} />
          <YAxis tick={baseAxisStyle} axisLine={false} tickLine={false} />
          <Tooltip {...baseTooltip} />
          {lines.map((l) => (
            <Line
              key={l.key}
              type="monotone"
              dataKey={l.key}
              name={l.name}
              stroke={l.color}
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, fill: l.color, stroke: "#fff", strokeWidth: 2 }}
              fill={`url(#line-${l.key})`}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DonutGauge({
  value,
  color = "#20C997",
  size = 160,
  label,
  sub,
}: {
  value: number;
  color?: string;
  size?: number;
  label?: ReactNode;
  sub?: string;
}) {
  const r = size / 2 - 10;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(value, 100) / 100) * c;
  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={10}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
        <defs>
          <filter id="gauge-glow">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div
          className="font-display font-bold text-4xl"
          style={{ color }}
        >
          {value.toFixed(1)}
          <span className="text-lg opacity-60">%</span>
        </div>
        {label && <div className="text-sm text-slate-200 mt-0.5">{label}</div>}
        {sub && <div className="text-[11px] text-slate-500 mt-1">{sub}</div>}
      </div>
    </div>
  );
}

export interface PieItem {
  name: string;
  value: number;
  color: string;
}

export function CompletionPieChart({
  data,
  className,
  size,
}: {
  data: PieItem[];
  className?: string;
  size?: { w: number; h: number };
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className={cn("flex items-center gap-4", className)}>
      <div style={{ width: size?.w ?? 180, height: size?.h ?? 180 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="60%"
              outerRadius="85%"
              paddingAngle={3}
              stroke="rgba(7,24,46,1)"
              strokeWidth={2}
            >
              {data.map((d, i) => (
                <Cell key={i} fill={d.color} />
              ))}
            </Pie>
            <Tooltip {...baseTooltip} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex-1 space-y-2">
        {data.map((d) => (
          <div key={d.name} className="flex items-center gap-3 text-sm">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: d.color, boxShadow: `0 0 8px ${d.color}55` }}
            />
            <span className="text-slate-300 flex-1">{d.name}</span>
            <span className="font-mono text-slate-200">{d.value}</span>
            <span className="text-xs text-slate-500 w-12 text-right">
              {((d.value / total) * 100).toFixed(0)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EnergyAreaChart({
  data,
  className,
}: {
  data: any[];
  className?: string;
}) {
  const colors = {
    traction: "#E11D48",
    hvac: "#22C55E",
    lighting: "#38BDF8",
    other: "#A855F7",
  };
  return (
    <div className={cn("w-full h-full", className)}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
          <defs>
            {(Object.keys(colors) as (keyof typeof colors)[]).map((k) => (
              <linearGradient key={k} id={`energy-${k}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={colors[k]} stopOpacity="0.65" />
                <stop offset="100%" stopColor={colors[k]} stopOpacity="0.05" />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis dataKey="time" tick={baseAxisStyle} axisLine={false} tickLine={false} />
          <YAxis tick={baseAxisStyle} axisLine={false} tickLine={false} />
          <Tooltip {...baseTooltip} />
          <Legend
            iconType="circle"
            wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
            formatter={(v: string) => {
              const m: Record<string, string> = {
                traction: "牵引系统",
                hvac: "环控系统",
                lighting: "照明系统",
                other: "其他",
              };
              return <span className="text-slate-400">{m[v] ?? v}</span>;
            }}
          />
          <Area
            type="monotone"
            stackId="1"
            dataKey="other"
            stroke={colors.other}
            strokeWidth={1.5}
            fill={`url(#energy-other)`}
          />
          <Area
            type="monotone"
            stackId="1"
            dataKey="lighting"
            stroke={colors.lighting}
            strokeWidth={1.5}
            fill={`url(#energy-lighting)`}
          />
          <Area
            type="monotone"
            stackId="1"
            dataKey="hvac"
            stroke={colors.hvac}
            strokeWidth={1.5}
            fill={`url(#energy-hvac)`}
          />
          <Area
            type="monotone"
            stackId="1"
            dataKey="traction"
            stroke={colors.traction}
            strokeWidth={1.5}
            fill={`url(#energy-traction)`}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SubsystemRadar({
  data,
  className,
}: {
  data: { name: string; value: number; fullMark?: number }[];
  className?: string;
}) {
  return (
    <div className={cn("w-full h-full", className)}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
          <PolarGrid stroke="rgba(255,255,255,0.08)" />
          <PolarAngleAxis dataKey="name" tick={{ ...baseAxisStyle, fill: "rgba(203,213,225,0.8)" }} />
          <PolarRadiusAxis
            angle={90}
            domain={[80, 100]}
            tick={baseAxisStyle}
            stroke="rgba(255,255,255,0.1)"
          />
          <Radar
            dataKey="value"
            stroke="#20C997"
            strokeWidth={2}
            fill="#20C997"
            fillOpacity={0.25}
          />
          <Tooltip {...baseTooltip} formatter={(v: any) => [`${v}%`, "完好率"]} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
