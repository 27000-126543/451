import {
  Bell,
  Search,
  Calendar,
  Filter,
  RefreshCw,
  ChevronDown,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { useAuthStore } from "@/store/useAuthStore";
import { ROLE_ACCESS } from "@/utils";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Form";
import { motion, AnimatePresence } from "framer-motion";

export function Header() {
  const {
    lines,
    selectedLineId,
    selectedStationId,
    selectedDate,
    setSelectedLine,
    setSelectedStation,
    setSelectedDate,
    alarms,
    refreshTick,
  } = useAppStore();
  const { currentUser } = useAuthStore();
  const [now, setNow] = useState(new Date());
  const [showBell, setShowBell] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const pendingAlarmCount = alarms.filter(
    (a) => a.status === "pending" || a.status === "escalated"
  ).length;

  const lineOptions = [
    { value: "all", label: "全部线路" },
    ...lines.map((l) => ({ value: l.id, label: l.name })),
  ];

  const allStations = lines.flatMap((l) =>
    l.stations.map((s) => ({
      value: s.id,
      label: `${l.name} · ${s.name}`,
      lineId: l.id,
    }))
  );
  const stationOptions = [
    { value: "all", label: "全部车站" },
    ...(selectedLineId === "all"
      ? allStations
      : allStations.filter((s) => s.lineId === selectedLineId)
    ).map((s) => ({ value: s.value, label: s.label })),
  ];

  const fmt = (n: number) => n.toString().padStart(2, "0");

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-white/5 bg-deep-900/70 backdrop-blur-xl">
      <div className="h-full px-6 flex items-center justify-between gap-6">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-400">当前视图</span>
            <Badge tone="success" dot>
              <span className="pulse-dot !w-2 !h-2 text-accent-success">
                <span />
              </span>
              <span className="ml-1">LIVE</span>
            </Badge>
            <span className="text-[11px] font-mono text-slate-500">
              tick #{refreshTick}
            </span>
          </div>

          <div className="h-6 w-px bg-white/10 mx-2" />

          <div className="flex items-center gap-2 shrink-0">
            <Calendar size={14} className="text-slate-500" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-sm text-slate-200 border border-white/10 rounded px-2 py-1 focus:border-accent-success/40 transition"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 md:grid-cols-[220px_280px_auto] w-full max-w-2xl">
            <Select
              options={lineOptions}
              value={selectedLineId}
              onChange={(e) => {
                setSelectedLine(e.target.value);
                setSelectedStation("all");
              }}
            />
            <Select
              options={stationOptions}
              value={selectedStationId}
              onChange={(e) => setSelectedStation(e.target.value)}
            />
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                placeholder="搜索车站/列车/工单号..."
                className="input-base pl-9 !py-2"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden md:flex items-center gap-1 font-mono text-sm text-slate-300 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5">
            <RefreshCw size={14} className="text-accent-success animate-spin-slow" />
            <motion.span key={now.toISOString()} initial={{ y: -4, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              {fmt(now.getHours())}:{fmt(now.getMinutes())}:
              <span className="text-accent-success">{fmt(now.getSeconds())}</span>
            </motion.span>
          </div>

          <Button variant="ghost" size="sm" className="relative">
            <Filter size={15} />
            <span className="hidden md:inline">高级筛选</span>
            <ChevronDown size={14} />
          </Button>

          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              className="relative"
              onClick={() => setShowBell((v) => !v)}
            >
              <Bell size={16} />
              <AnimatePresence>
                {pendingAlarmCount > 0 && (
                  <motion.span
                    key={pendingAlarmCount}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-accent-danger text-white text-[10px] font-bold flex items-center justify-center shadow-glow-danger"
                  >
                    {pendingAlarmCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
            <AnimatePresence>
              {showBell && (
                <motion.div
                  initial={{ y: -8, opacity: 0, scale: 0.96 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: -8, opacity: 0 }}
                  className="absolute right-0 mt-2 w-80 glass-card border-white/10 p-3 text-sm max-h-80 overflow-auto"
                >
                  <div className="text-xs font-display uppercase tracking-wider text-slate-400 mb-2">
                    最新告警
                  </div>
                  <div className="space-y-2">
                    {alarms
                      .slice()
                      .sort(
                        (a, b) =>
                          new Date(b.createdAt).getTime() -
                          new Date(a.createdAt).getTime()
                      )
                      .slice(0, 5)
                      .map((a) => (
                        <div
                          key={a.id}
                          className="p-2.5 rounded-lg bg-white/5 border border-white/5"
                        >
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <span className="text-xs font-medium text-slate-200">
                              {a.title}
                            </span>
                            <Badge
                              tone={
                                a.level === "critical"
                                  ? "danger"
                                  : a.level === "warning"
                                  ? "warning"
                                  : "info"
                              }
                            >
                              {a.level === "critical"
                                ? "紧急"
                                : a.level === "warning"
                                ? "警告"
                                : "通知"}
                            </Badge>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {new Date(a.createdAt).toLocaleTimeString("zh-CN")}
                          </div>
                        </div>
                      ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5">
            <span className="w-7 h-7 rounded-full bg-gradient-to-br from-accent-purple to-indigo-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
              {currentUser.name[0]}
            </span>
            <div className="text-xs leading-tight">
              <div className="text-slate-100 font-medium">{currentUser.name}</div>
              <div className="text-slate-500">
                {ROLE_ACCESS[currentUser.role].name}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
