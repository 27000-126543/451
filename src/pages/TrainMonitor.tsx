import { useState, useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select, Input, Textarea } from "@/components/ui/Form";
import { useAppStore } from "@/store/useAppStore";
import { useAuthStore } from "@/store/useAuthStore";
import { TrendLineChart } from "@/components/charts/Charts";
import { AlarmStream } from "@/components/charts/AlarmStream";
import { cn, formatDateTime, minutesAgo } from "@/utils";
import {
  Train as TrainIcon,
  MapPin,
  Gauge,
  Thermometer,
  AlertTriangle,
  CheckCircle2,
  Upload,
  ArrowUpDown,
  Send,
  ChevronRight,
  Zap,
  Snowflake,
  DoorOpen,
  Disc,
} from "lucide-react";
import type { AlarmOrder, Train } from "@/types";

const TEAMS = [
  "车辆一部A班",
  "车辆一部B班",
  "车辆二部A班",
  "车辆空调组",
  "机电维保A组",
  "机电维保B组",
];

const statusStyle: Record<Train["status"], { bg: string; text: string; label: string; icon: any }> = {
  running: { bg: "bg-accent-success/15", text: "text-accent-success", label: "运行中", icon: TrainIcon },
  stopped: { bg: "bg-slate-500/15", text: "text-slate-400", label: "停站", icon: Disc },
  warning: { bg: "bg-accent-warning/15", text: "text-accent-warning", label: "预警", icon: AlertTriangle },
  fault: { bg: "bg-accent-danger/15", text: "text-accent-danger", label: "故障", icon: AlertTriangle },
};

const deviceStatus = (ok: boolean) =>
  ok
    ? { tone: "success" as const, label: "正常" }
    : { tone: "danger" as const, label: "异常" };

export default function TrainMonitor() {
  const {
    trains,
    lines,
    selectedLineId,
    setSelectedLine,
    alarms,
    takeAlarm,
    completeAlarm,
    escalateAlarm,
  } = useAppStore();
  const currentUser = useAuthStore((s) => s.currentUser);
  const [selectedTrain, setSelectedTrain] = useState<Train | null>(null);
  const [alarmAction, setAlarmAction] = useState<{ type: "assign" | "complete" | "escalate"; data: AlarmOrder } | null>(null);
  const [team, setTeam] = useState(TEAMS[0]);
  const [note, setNote] = useState("");

  const visibleTrains = useMemo(
    () => (selectedLineId === "all" ? trains : trains.filter((t) => t.lineId === selectedLineId)),
    [trains, selectedLineId]
  );

  const trainAlarms = useMemo(
    () => alarms.filter((a) => a.type === "train" || a.trainId),
    [alarms]
  );

  const stats = {
    total: visibleTrains.length,
    running: visibleTrains.filter((t) => t.status === "running").length,
    stopped: visibleTrains.filter((t) => t.status === "stopped").length,
    warning: visibleTrains.filter((t) => t.status === "warning").length,
    fault: visibleTrains.filter((t) => t.status === "fault").length,
    avgSpeed: Math.round(visibleTrains.reduce((s, t) => s + t.speed, 0) / (visibleTrains.length || 1)),
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-100 tracking-wide mb-1">
            列车运行监控中心
          </h1>
          <p className="text-sm text-slate-400">
            实时采集列车速度、位置和车载设备状态，异常自动告警与工单处置
          </p>
        </div>
        <Select
          label="线路筛选"
          options={[
            { value: "all", label: "全部线路" },
            ...lines.map((l) => ({ value: l.id, label: l.name })),
          ]}
          value={selectedLineId}
          onChange={(e) => setSelectedLine(e.target.value)}
          className="w-48"
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        {[
          { label: "监控列车", val: stats.total, tone: "info", icon: TrainIcon },
          { label: "正常运行", val: stats.running, tone: "success", icon: TrainIcon },
          { label: "停站中", val: stats.stopped, tone: "neutral", icon: Disc },
          { label: "预警状态", val: stats.warning, tone: "warning", icon: AlertTriangle },
          { label: "故障状态", val: stats.fault, tone: "danger", icon: AlertTriangle },
          { label: "平均速度", val: `${stats.avgSpeed} km/h`, tone: "success", icon: Gauge },
        ].map((s) => (
          <Card key={s.label} padding="!p-4" glow>
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "p-2.5 rounded-lg shrink-0",
                  s.tone === "success" && "bg-accent-success/15 text-accent-success",
                  s.tone === "warning" && "bg-accent-warning/15 text-accent-warning",
                  s.tone === "danger" && "bg-accent-danger/15 text-accent-danger",
                  s.tone === "info" && "bg-accent-info/15 text-accent-info",
                  s.tone === "neutral" && "bg-slate-500/15 text-slate-400"
                )}
              >
                <s.icon size={18} />
              </div>
              <div>
                <div className="text-[11px] text-slate-400 uppercase tracking-wider">{s.label}</div>
                <div className="font-display font-bold text-2xl text-slate-100">{s.val}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-4">
        <Card title="列车运行态势" subtitle="点击查看列车详情 · 速度与状态实时更新" className="col-span-12 xl:col-span-8" padding="!p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[620px] overflow-auto pr-1">
            {visibleTrains.map((t) => {
              const line = lines.find((l) => l.id === t.lineId);
              const st = statusStyle[t.status];
              return (
                <button
                  key={t.id}
                  onClick={() => setSelectedTrain(t)}
                  className={cn(
                    "text-left p-4 rounded-xl border transition-all group",
                    "bg-white/[0.03] border-white/5 hover:border-white/15",
                    selectedTrain?.id === t.id && "ring-1 ring-accent-success/40 border-accent-success/30 shadow-glow"
                  )}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
                        style={{ backgroundColor: line?.color ?? "#475569" }}
                      >
                        <TrainIcon size={18} />
                      </div>
                      <div>
                        <div className="font-display font-bold text-slate-100">{t.name}</div>
                        <div className="text-[11px] text-slate-500">{line?.name}</div>
                      </div>
                    </div>
                    <Badge tone={st.text.replace("text-", "").replace("accent-", "") as any} className="!text-[10px]">
                      {st.label}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-3">
                    <MapPin size={12} />
                    <span className="truncate">
                      {t.fromStation} → {t.toStation}
                    </span>
                    <ArrowUpDown size={10} className={cn(t.direction === "down" ? "" : "rotate-180")} />
                  </div>
                  <div className="h-1.5 rounded-full bg-white/5 overflow-hidden mb-3 relative">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-1000",
                        t.status === "fault" ? "bg-accent-danger" : t.status === "warning" ? "bg-accent-warning" : "bg-gradient-to-r from-accent-success to-teal-400"
                      )}
                      style={{ width: `${t.position}%` }}
                    />
                    <div
                      className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white shadow-lg -ml-1"
                      style={{ left: `${t.position}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">区间 {t.position.toFixed(0)}%</span>
                    <span className="font-mono font-bold text-accent-success">
                      <Gauge size={10} className="inline mr-1 -mt-0.5" />
                      {t.speed} km/h
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <Card
          title="车辆告警工单"
          subtitle="超2小时未接单自动升级调度中心"
          className="col-span-12 xl:col-span-4"
          padding="!p-4"
        >
          <AlarmStream />
        </Card>

        {selectedTrain && (
          <Card
            title={`列车详情 · ${selectedTrain.name}`}
            subtitle={lines.find((l) => l.id === selectedTrain.lineId)?.name}
            className="col-span-12"
            action={
              <Button variant="ghost" size="sm" onClick={() => setSelectedTrain(null)}>
                关闭详情
              </Button>
            }
          >
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 md:col-span-8 space-y-4">
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
                  <div className="section-title !mb-3">
                    <span className="section-title-dot" />
                    实时速度曲线
                  </div>
                  <div className="h-44">
                    <TrendLineChart
                      data={selectedTrain.speedHistory.map((h) => ({
                        time: h.time,
                        value: h.speed,
                      }))}
                      lines={[{ key: "value", color: "#20C997", name: "速度(km/h)" }]}
                    />
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
                  <div className="section-title !mb-4">
                    <span className="section-title-dot" />
                    车载设备状态
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {[
                      { key: "traction", name: "牵引系统", icon: Zap, val: selectedTrain.onboardDevices.traction },
                      { key: "brake", name: "制动系统", icon: Disc, val: selectedTrain.onboardDevices.brake },
                      { key: "door", name: "车门系统", icon: DoorOpen, val: selectedTrain.onboardDevices.door },
                      { key: "ac", name: "空调系统", icon: Snowflake, val: selectedTrain.onboardDevices.ac },
                      { key: "signal", name: "信号系统", icon: TrainIcon, val: selectedTrain.onboardDevices.signal },
                    ].map((d) => {
                      const ds = deviceStatus(d.val);
                      return (
                        <div
                          key={d.key}
                          className={cn(
                            "p-3 rounded-lg border text-center transition",
                            ds.tone === "success"
                              ? "bg-accent-success/5 border-accent-success/15"
                              : "bg-accent-danger/10 border-accent-danger/25 shadow-glow-danger"
                          )}
                        >
                          <d.icon
                            size={22}
                            className={cn(
                              "mx-auto mb-2",
                              ds.tone === "success" ? "text-accent-success" : "text-accent-danger"
                            )}
                          />
                          <div className="text-xs font-medium text-slate-200 mb-0.5">{d.name}</div>
                          <Badge tone={ds.tone} size="sm" className="!text-[10px]">
                            {ds.label}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="col-span-12 md:col-span-4 space-y-4">
                <div className="p-4 rounded-xl bg-gradient-to-br from-deep-700/40 to-deep-900/40 border border-white/5">
                  <div className="text-xs text-slate-400 mb-1">当前时速</div>
                  <div className="font-display font-bold text-6xl text-accent-success mb-3">
                    {selectedTrain.speed}
                    <span className="text-xl ml-2 opacity-60 text-slate-400">km/h</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400">运行区间</span>
                      <span className="text-slate-100">
                        {selectedTrain.fromStation} <ChevronRight size={12} className="inline" /> {selectedTrain.toStation}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">运行方向</span>
                      <span className="text-slate-100">{selectedTrain.direction === "down" ? "下行" : "上行"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">区间进度</span>
                      <span className="text-accent-success font-mono">{selectedTrain.position.toFixed(0)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">运行状态</span>
                      <Badge tone={statusStyle[selectedTrain.status].text.replace("text-", "").replace("accent-", "") as any}>
                        {statusStyle[selectedTrain.status].label}
                      </Badge>
                    </div>
                  </div>
                </div>

                {trainAlarms
                  .filter((a) => a.trainId === selectedTrain.id)
                  .map((a) => (
                    <div
                      key={a.id}
                      className="p-4 rounded-xl bg-accent-danger/[0.06] border border-accent-danger/20"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <AlertTriangle size={16} className="text-accent-danger shrink-0 mt-0.5" />
                          <div className="text-sm font-medium text-slate-100">{a.title}</div>
                        </div>
                        <Badge tone="danger" size="sm" className="!text-[10px] shrink-0">
                          {a.level === "critical" ? "紧急" : "警告"}
                        </Badge>
                      </div>
                      <div className="text-xs text-slate-400 mb-3">{a.description}</div>
                      <div className="flex gap-2">
                        <Button variant="warning" size="sm" onClick={() => setAlarmAction({ type: "assign", data: a })}>
                          <Send size={12} />
                          派单
                        </Button>
                        {a.status !== "completed" && (
                          <Button variant="outline" size="sm" onClick={() => setAlarmAction({ type: "complete", data: a })}>
                            <CheckCircle2 size={12} />
                            完成
                          </Button>
                        )}
                        <Button variant="danger" size="sm" onClick={() => setAlarmAction({ type: "escalate", data: a })}>
                          升级调度
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </Card>
        )}
      </div>

      <Modal
        open={!!alarmAction && alarmAction?.type === "assign"}
        onClose={() => setAlarmAction(null)}
        title={`派单处置 · ${alarmAction?.data.title ?? ""}`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setAlarmAction(null)}>
              取消
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (alarmAction) {
                  takeAlarm(alarmAction.data.id, team);
                  setAlarmAction(null);
                }
              }}
            >
              确认派单
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="p-3 rounded-lg bg-white/5 border border-white/5 text-sm">
            <div className="flex justify-between mb-1">
              <span className="text-slate-400">告警级别</span>
              <Badge tone={alarmAction?.data.level === "critical" ? "danger" : "warning"}>
                {alarmAction?.data.level === "critical" ? "紧急" : "警告"}
              </Badge>
            </div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-400">创建时间</span>
              <span>{alarmAction && formatDateTime(alarmAction.data.createdAt)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">生成时长</span>
              <span>{alarmAction && minutesAgo(alarmAction.data.createdAt)}</span>
            </div>
          </div>
          <Select
            label="分配班组"
            value={team}
            onChange={(e) => setTeam(e.target.value)}
            options={TEAMS.map((t) => ({ value: t, label: t }))}
          />
          <Textarea
            label="处置备注（可选）"
            placeholder="现场处置要求、注意事项..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <div className="p-3 rounded-lg bg-accent-warning/10 border border-accent-warning/20 text-xs text-accent-warning flex items-start gap-2">
            <AlertTriangle size={14} className="shrink-0 mt-0.5" />
            <span>工单超2小时未接单将自动升级至调度中心，系统将同步通知管理层</span>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!alarmAction && alarmAction?.type === "complete"}
        onClose={() => setAlarmAction(null)}
        title={`完成工单 · ${alarmAction?.data.title ?? ""}`}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setAlarmAction(null)}>
              取消
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (alarmAction) {
                  completeAlarm(alarmAction.data.id, "uploaded");
                  setAlarmAction(null);
                }
              }}
            >
              确认完成
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Textarea label="处置说明" placeholder="简述现场处置过程与结果..." rows={4} />
          <div>
            <div className="text-xs text-slate-400 mb-1.5 uppercase tracking-wider">修复照片（必填）</div>
            <button className="w-full p-8 rounded-lg border-2 border-dashed border-white/15 hover:border-accent-success/40 hover:bg-accent-success/5 transition flex flex-col items-center gap-2">
              <Upload size={28} className="text-slate-500" />
              <span className="text-sm text-slate-400">点击或拖拽上传照片</span>
              <span className="text-xs text-slate-600">JPG/PNG, 最大5MB</span>
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!alarmAction && alarmAction?.type === "escalate"}
        onClose={() => setAlarmAction(null)}
        title="升级至调度中心确认"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setAlarmAction(null)}>
              取消
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (alarmAction) {
                  escalateAlarm(alarmAction.data.id);
                  setAlarmAction(null);
                }
              }}
            >
              确认升级
            </Button>
          </>
        }
      >
        <div className="p-4 rounded-xl bg-accent-danger/10 border border-accent-danger/25 text-sm leading-relaxed">
          工单将升级至 <span className="font-bold text-accent-danger">运营调度中心</span>
          ，系统将同时通知：
          <ul className="mt-2 space-y-1 list-disc list-inside text-slate-300">
            <li>当班调度主管（当前操作员：{currentUser.name}）</li>
            <li>设备维保部部长</li>
            <li>分管运营副总经理</li>
          </ul>
        </div>
      </Modal>
    </AppLayout>
  );
}
