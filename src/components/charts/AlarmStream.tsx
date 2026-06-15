import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Clock, MapPin, Wrench, Zap, ThermometerSun, Train as TrainIcon } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { useAppStore } from "@/store/useAppStore";
import { formatDateTime, minutesAgo } from "@/utils";
import type { AlarmOrder } from "@/types";

const typeIcon: Record<AlarmOrder["type"], any> = {
  train: TrainIcon,
  equipment: Wrench,
  power: Zap,
  environment: ThermometerSun,
};

const typeLabel: Record<AlarmOrder["type"], string> = {
  train: "车辆",
  equipment: "设备",
  power: "供电",
  environment: "环控",
};

const statusLabel: Record<AlarmOrder["status"], string> = {
  pending: "待派单",
  assigned: "已派单",
  processing: "处理中",
  completed: "已完成",
  escalated: "已升级",
};

export function AlarmStream() {
  const { alarms } = useAppStore();
  const sorted = [...alarms].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="space-y-2.5 max-h-[620px] overflow-auto pr-1 mask-fade-bottom">
      <AnimatePresence initial={false}>
        {sorted.map((a, idx) => {
          const Icon = typeIcon[a.type];
          const tone =
            a.level === "critical"
              ? "danger"
              : a.level === "warning"
              ? "warning"
              : "info";
          const statusTone =
            a.status === "completed"
              ? "success"
              : a.status === "escalated"
              ? "danger"
              : a.status === "processing"
              ? "warning"
              : a.status === "assigned"
              ? "info"
              : "neutral";
          return (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, x: 20, height: 0 }}
              animate={{ opacity: 1, x: 0, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`group relative p-3.5 rounded-xl border transition-all cursor-pointer hover:scale-[1.01] ${
                a.level === "critical"
                  ? "bg-accent-danger/[0.06] border-accent-danger/20 hover:shadow-glow-danger"
                  : a.level === "warning"
                  ? "bg-accent-warning/[0.05] border-accent-warning/15 hover:shadow-glow-warning"
                  : "bg-white/[0.025] border-white/5 hover:bg-white/[0.05]"
              }`}
            >
              {a.escalated && (
                <div className="absolute top-2 right-2">
                  <Badge tone="danger" dot>
                    升级·调度中心
                  </Badge>
                </div>
              )}
              <div className="flex items-start gap-3">
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    a.level === "critical"
                      ? "bg-accent-danger/15 text-accent-danger"
                      : a.level === "warning"
                      ? "bg-accent-warning/15 text-accent-warning"
                      : "bg-accent-info/15 text-accent-info"
                  }`}
                >
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-slate-100 line-clamp-1">
                        {a.title}
                      </span>
                      <Badge tone={tone as any} size="sm" className="!text-[10px] !px-1.5">
                        {a.level === "critical" ? "紧急" : a.level === "warning" ? "警告" : "通知"}
                      </Badge>
                      <span className="text-[10px] font-mono text-slate-500">
                        {typeLabel[a.type]}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 mb-2 line-clamp-2 leading-relaxed">
                    {a.description}
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 text-[11px] text-slate-500 flex-wrap">
                      <span className="flex items-center gap-1">
                        <MapPin size={10} />
                        {a.stationId ?? a.trainId ?? "—"}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={10} />
                        {minutesAgo(a.createdAt)}
                      </span>
                      {a.assignedTeam && (
                        <span className="flex items-center gap-1 text-accent-success/80">
                          <Wrench size={10} />
                          {a.assignedTeam}
                        </span>
                      )}
                      {a.completedAt && (
                        <span className="text-accent-success/70">
                          完成 {formatDateTime(a.completedAt)}
                        </span>
                      )}
                    </div>
                    <Badge tone={statusTone as any} size="sm" className="!text-[10px] shrink-0">
                      {statusLabel[a.status]}
                    </Badge>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {sorted.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <AlertTriangle size={32} className="text-slate-700 mb-3" />
          <div className="text-sm text-slate-500">暂无告警</div>
        </div>
      )}
    </div>
  );
}
