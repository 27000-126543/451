import { CrowdLevel, UserRole } from "@/types";

export function formatTime(iso: string): string {
  const d = new Date(iso);
  const p = (n: number) => n.toString().padStart(2, "0");
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const p = (n: number) => n.toString().padStart(2, "0");
  return `${d.getMonth() + 1}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function minutesAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diff < 1) return "刚刚";
  if (diff < 60) return `${diff}分钟前`;
  const h = Math.floor(diff / 60);
  if (h < 24) return `${h}小时前`;
  return `${Math.floor(h / 24)}天前`;
}

export function minutesLeft(iso: string): number {
  return Math.max(0, Math.floor((new Date(iso).getTime() - Date.now()) / 60000));
}

export function formatMMSS(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const p = (n: number) => n.toString().padStart(2, "0");
  return `${p(m)}:${p(s)}`;
}

export function crowdColor(level: CrowdLevel): string {
  return { low: "#20C997", medium: "#FACC15", high: "#FF922B", extreme: "#FF4757" }[level];
}

export function crowdLabel(level: CrowdLevel): string {
  return { low: "舒适", medium: "适中", high: "拥挤", extreme: "极度拥挤" }[level];
}

export const ROLE_ACCESS: Record<
  UserRole,
  { routes: string[]; name: string; rank: number }
> = {
  repair: {
    name: "检修人员",
    rank: 1,
    routes: ["/dashboard", "/maintenance"],
  },
  station: {
    name: "值班站长",
    rank: 2,
    routes: ["/dashboard", "/passenger-flow", "/maintenance", "/environment", "/construction"],
  },
  dispatcher: {
    name: "调度员",
    rank: 3,
    routes: [
      "/dashboard",
      "/train-monitor",
      "/passenger-flow",
      "/construction",
    ],
  },
  maintenance: {
    name: "维修主管",
    rank: 4,
    routes: [
      "/dashboard",
      "/train-monitor",
      "/maintenance",
      "/inventory",
      "/power",
      "/environment",
      "/reports",
    ],
  },
  general: {
    name: "总经理",
    rank: 5,
    routes: [
      "/dashboard",
      "/train-monitor",
      "/passenger-flow",
      "/maintenance",
      "/inventory",
      "/power",
      "/environment",
      "/construction",
      "/reports",
    ],
  },
};

export function hasAccess(role: UserRole, route: string): boolean {
  return ROLE_ACCESS[role].routes.includes(route);
}

export function rankAtLeast(role: UserRole, minRank: number): boolean {
  return ROLE_ACCESS[role].rank >= minRank;
}

export function numberWithCommas(n: number): string {
  return n.toLocaleString("zh-CN");
}

export function formatCurrency(n: number): string {
  return "¥" + n.toLocaleString("zh-CN");
}

export function randomWithin(min: number, max: number): number {
  return Math.round(min + Math.random() * (max - min));
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}
