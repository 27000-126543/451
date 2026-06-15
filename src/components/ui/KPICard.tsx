import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "./Card";
import type { ComponentType } from "react";

interface KPICardProps {
  label: string;
  value: string | number;
  suffix?: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  trend?: number;
  trendLabel?: string;
  color: "success" | "warning" | "danger" | "info" | "purple";
  miniChart?: number[];
  unit?: string;
  highlight?: boolean;
  onClick?: () => void;
  badge?: ReactNode;
}

const colorMap: Record<KPICardProps["color"], { bg: string; border: string; text: string; shadow: string; chart: string }> = {
  success: {
    bg: "from-accent-success/10 via-accent-success/5 to-transparent",
    border: "border-accent-success/20",
    text: "text-accent-success",
    shadow: "group-hover:shadow-glow",
    chart: "#20C997",
  },
  warning: {
    bg: "from-accent-warning/10 via-accent-warning/5 to-transparent",
    border: "border-accent-warning/20",
    text: "text-accent-warning",
    shadow: "group-hover:shadow-glow-warning",
    chart: "#FF922B",
  },
  danger: {
    bg: "from-accent-danger/10 via-accent-danger/5 to-transparent",
    border: "border-accent-danger/20",
    text: "text-accent-danger",
    shadow: "group-hover:shadow-glow-danger",
    chart: "#FF4757",
  },
  info: {
    bg: "from-accent-info/10 via-accent-info/5 to-transparent",
    border: "border-accent-info/20",
    text: "text-accent-info",
    shadow: "group-hover:shadow-glow-info",
    chart: "#38BDF8",
  },
  purple: {
    bg: "from-accent-purple/10 via-accent-purple/5 to-transparent",
    border: "border-accent-purple/20",
    text: "text-accent-purple",
    shadow: "group-hover:shadow-[0_0_20px_rgba(168,85,247,0.25)]",
    chart: "#A855F7",
  },
};

export function KPICard({
  label,
  value,
  suffix,
  icon: Icon,
  trend,
  trendLabel = "较昨日",
  color,
  miniChart,
  unit,
  highlight = false,
  onClick,
  badge,
}: KPICardProps) {
  const c = colorMap[color];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 20 }}
      onClick={onClick}
      className={cn(
        "kpi-card group cursor-pointer",
        `bg-gradient-to-br ${c.bg}`,
        c.border,
        c.shadow,
        highlight && "ring-1 ring-accent-success/30"
      )}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          "--mx",
          `${e.clientX - r.left}px`
        );
        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
    >
      <div className="flex items-start justify-between mb-4 relative z-10">
        <div className="flex items-center gap-2">
          <div className={cn("p-2 rounded-lg bg-white/5 backdrop-blur", c.text)}>
            <Icon size={20} />
          </div>
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            {label}
          </span>
        </div>
        {badge}
      </div>

      <div className="flex items-end justify-between gap-4 relative z-10">
        <div>
          <motion.div
            key={String(value)}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "font-display font-bold text-stroke leading-none tracking-tight",
              "text-4xl md:text-5xl",
              c.text
            )}
          >
            {value}
            {unit && (
              <span className="text-lg md:text-xl ml-1 opacity-60 font-medium">
                {unit}
              </span>
            )}
          </motion.div>
          {suffix && (
            <div className="text-xs text-slate-400 mt-1.5">{suffix}</div>
          )}
          {trend !== undefined && (
            <div className="flex items-center gap-1 mt-3 text-xs">
              {trend > 0 ? (
                <TrendingUp size={14} className="text-accent-success" />
              ) : trend < 0 ? (
                <TrendingDown size={14} className="text-accent-danger" />
              ) : (
                <Minus size={14} className="text-slate-500" />
              )}
              <span
                className={cn(
                  "font-medium",
                  trend > 0 && "text-accent-success",
                  trend < 0 && "text-accent-danger",
                  trend === 0 && "text-slate-500"
                )}
              >
                {trend > 0 ? "+" : ""}
                {trend}%
              </span>
              <span className="text-slate-500">{trendLabel}</span>
            </div>
          )}
        </div>

        {miniChart && miniChart.length >= 2 && (
          <svg width="100" height="40" viewBox="0 0 100 40" className="shrink-0 opacity-90">
            <defs>
              <linearGradient id={`grad-${label}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={c.chart} stopOpacity="0.4" />
                <stop offset="100%" stopColor={c.chart} stopOpacity="0" />
              </linearGradient>
            </defs>
            {(() => {
              const max = Math.max(...miniChart, 1);
              const min = Math.min(...miniChart);
              const range = max - min || 1;
              const pts = miniChart.map((v, i) => {
                const x = (i / (miniChart.length - 1)) * 100;
                const y = 36 - ((v - min) / range) * 30;
                return `${x},${y}`;
              });
              const path = pts.join(" ");
              const areaPath = `M0,40 L${pts} L100,40 Z`;
              return (
                <>
                  <motion.path
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    d={areaPath}
                    fill={`url(#grad-${label})`}
                  />
                  <polyline
                    points={path}
                    fill="none"
                    stroke={c.chart}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx={100}
                    cy={36 - ((miniChart[miniChart.length - 1] - min) / range) * 30}
                    r="3"
                    fill={c.chart}
                  />
                </>
              );
            })()}
          </svg>
        )}
      </div>
    </motion.div>
  );
}
