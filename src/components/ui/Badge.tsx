import type { ReactNode } from "react";
import { cn } from "./Card";

type Tone =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "purple"
  | "neutral"
  | "crowd-low"
  | "crowd-medium"
  | "crowd-high"
  | "crowd-extreme";

const tones: Record<Tone, string> = {
  success: "bg-accent-success/15 text-accent-success border border-accent-success/30",
  warning: "bg-accent-warning/15 text-accent-warning border border-accent-warning/30",
  danger: "bg-accent-danger/15 text-accent-danger border border-accent-danger/30",
  info: "bg-accent-info/15 text-accent-info border border-accent-info/30",
  purple: "bg-accent-purple/15 text-accent-purple border border-accent-purple/30",
  neutral: "bg-white/5 text-slate-300 border border-white/10",
  "crowd-low": "bg-crowd-low/15 text-crowd-low border border-crowd-low/30",
  "crowd-medium": "bg-crowd-medium/15 text-crowd-medium border border-crowd-medium/30",
  "crowd-high": "bg-crowd-high/15 text-crowd-high border border-crowd-high/30",
  "crowd-extreme": "bg-crowd-extreme/15 text-crowd-extreme border border-crowd-extreme/30",
};

interface Props {
  tone?: Tone;
  children: ReactNode;
  className?: string;
  dot?: boolean;
}

export function Badge({ tone = "neutral", children, className, dot }: Props) {
  return (
    <span className={cn("badge", tones[tone], className)}>
      {dot && (
        <span className="relative flex w-1.5 h-1.5">
          <span
            className={cn(
              "absolute inline-flex w-full h-full rounded-full opacity-60 animate-ping",
              tone === "danger" && "bg-accent-danger",
              tone === "warning" && "bg-accent-warning",
              tone === "success" && "bg-accent-success"
            )}
          />
          <span
            className={cn(
              "relative inline-flex w-1.5 h-1.5 rounded-full",
              tone === "danger" && "bg-accent-danger",
              tone === "warning" && "bg-accent-warning",
              tone === "success" && "bg-accent-success",
              tone.startsWith("crowd") && `bg-${tone.split("-")[1]}`
            )}
          />
        </span>
      )}
      {children}
    </span>
  );
}
