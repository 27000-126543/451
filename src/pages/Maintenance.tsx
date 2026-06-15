import { useState, useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select, Input, Textarea } from "@/components/ui/Form";
import { useAppStore } from "@/store/useAppStore";
import { useAuthStore } from "@/store/useAuthStore";
import { cn, formatDateTime, numberWithCommas } from "@/utils";
import {
  Wrench,
  Camera,
  CheckCircle2,
  MapPin,
  AlertTriangle,
  Activity,
  Search,
  Send,
  Clock,
  Disc,
  Thermometer,
  Elevator,
  DoorOpen,
  Zap,
  ArrowUpDown,
  Image as ImageIcon,
  Eye,
} from "lucide-react";
import type { AlarmOrder, Equipment, EquipmentStatus } from "@/types";

const eqTypeMeta: Record<Equipment["type"], { name: string; icon: any; color: string }> = {
  signal: { name: "信号设备", icon: Disc, color: "#38BDF8" },
  power: { name: "供电设备", icon: Zap, color: "#FACC15" },
  hvac: { name: "环控设备", icon: Thermometer, color: "#20C997" },
  door: { name: "屏蔽门", icon: DoorOpen, color: "#A855F7" },
  escalator: { name: "自动扶梯", icon: ArrowUpDown, color: "#FF922B" },
  elevator: { name: "垂直电梯", icon: Elevator, color: "#F472B6" },
};

const statusTone: Record<EquipmentStatus, any> = {
  normal: { tone: "success", label: "正常" },
  warning: { tone: "warning", label: "预警" },
  fault: { tone: "danger", label: "故障" },
};

const TEAMS = ["机电维保A组", "机电维保B组", "通号一组", "通号二组", "环控一班", "环控二班", "供电一组"];

export default function Maintenance() {
  const {
    equipments,
    alarms,
    lines,
    takeAlarm,
    completeAlarm,
    selectedLineId,
    selectedStationId,
    setSelectedLine,
    setSelectedStation,
  } = useAppStore();
  const currentUser = useAuthStore((s) => s.currentUser);
  const role = currentUser.role;

  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [keyword, setKeyword] = useState("");
  const [detail, setDetail] = useState<Equipment | null>(null);
  const [alarmAction, setAlarmAction] = useState<{ type: "assign" | "complete"; data: AlarmOrder } | null>(null);
  const [team, setTeam] = useState(TEAMS[0]);
  const [eqAlarms, setEqAlarms] = useState<AlarmOrder[]>([]);

  const equipmentAlarms = useMemo(
    () => alarms.filter((a) => a.type === "equipment" || a.equipmentId),
    [alarms]
  );

  const visibleEq = useMemo(() => {
    let list = equipments;
    if (selectedLineId !== "all") {
      const stations = lines.find((l) => l.id === selectedLineId)?.stations.map((s) => s.id) ?? [];
      list = list.filter((e) => stations.includes(e.stationId));
    }
    if (selectedStationId !== "all") {
      list = list.filter((e) => e.stationId === selectedStationId);
    }
    if (typeFilter !== "all") list = list.filter((e) => e.type === typeFilter);
    if (statusFilter !== "all") list = list.filter((e) => e.status === statusFilter);
    if (keyword) {
      const k = keyword.toLowerCase();
      list = list.filter(
        (e) => e.name.toLowerCase().includes(k) || e.stationName.toLowerCase().includes(k)
      );
    }
    return list;
  }, [equipments, selectedLineId, selectedStationId, lines, typeFilter, statusFilter, keyword]);

  const eqStats = useMemo(() => {
    const total = visibleEq.length;
    const normal = visibleEq.filter((e) => e.status === "normal").length;
    const warning = visibleEq.filter((e) => e.status === "warning").length;
    const fault = visibleEq.filter((e) => e.status === "fault").length;
    return { total, normal, warning, fault, health: total ? Math.round((normal / total) * 1000) / 10 : 0 };
  }, [visibleEq]);

  const showDetail = (e: Equipment) => {
    setDetail(e);
    setEqAlarms(equipmentAlarms.filter((a) => a.equipmentId === e.id));
  };

  return (
    <AppLayout>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-100 tracking-wide mb-1">
            设备运维管理中心
          </h1>
          <p className="text-sm text-slate-400">
            车站设备故障自动定位 · 按紧急程度分配班组 · 完成后上传修复照片
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <Select
            value={selectedLineId}
            onChange={(e) => setSelectedLine(e.target.value)}
            options={[{ value: "all", label: "全部线路" }, ...lines.map((l) => ({ value: l.id, label: l.name }))]}
            className="w-36"
          />
          <Select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            options={[
              { value: "all", label: "全部类型" },
              { value: "signal", label: "信号设备" },
              { value: "power", label: "供电设备" },
              { value: "hvac", label: "环控设备" },
              { value: "door", label: "屏蔽门" },
              { value: "escalator", label: "自动扶梯" },
              { value: "elevator", label: "垂直电梯" },
            ]}
            className="w-36"
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: "all", label: "全部状态" },
              { value: "normal", label: "正常" },
              { value: "warning", label: "预警" },
              { value: "fault", label: "故障" },
            ]}
            className="w-32"
          />
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              className="input-base pl-8 !py-2 w-56"
              placeholder="搜索设备/车站..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {[
          { label: "设备总数", val: eqStats.total, tone: "info", icon: Wrench },
          { label: "正常运行", val: eqStats.normal, tone: "success", icon: CheckCircle2 },
          { label: "预警状态", val: eqStats.warning, tone: "warning", icon: Activity },
          { label: "故障设备", val: eqStats.fault, tone: "danger", icon: AlertTriangle },
          { label: "完好率", val: `${eqStats.health}%`, tone: "success", icon: Activity },
        ].map((s) => (
          <Card key={s.label} padding="!p-4" glow>
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "p-2.5 rounded-lg shrink-0",
                  s.tone === "success" && "bg-accent-success/15 text-accent-success",
                  s.tone === "warning" && "bg-accent-warning/15 text-accent-warning",
                  s.tone === "danger" && "bg-accent-danger/15 text-accent-danger",
                  s.tone === "info" && "bg-accent-info/15 text-accent-info"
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
        <Card
          title="设备管理地图"
          subtitle="车站平面图分布 · 故障设备闪烁告警"
          className="col-span-12 lg:col-span-7"
          padding="!p-4"
        >
          <div className="relative rounded-xl border border-white/5 bg-deep-900/40 overflow-hidden h-[460px]">
            <div className="absolute inset-0 bg-grid opacity-30" />
            <svg viewBox="0 0 600 360" className="w-full h-full">
              <defs>
                <pattern id="station-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                  <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="600" height="360" fill="url(#station-grid)" />
              <rect x="40" y="60" width="520" height="90" rx="8" fill="rgba(56,189,248,0.05)" stroke="rgba(56,189,248,0.15)" strokeDasharray="4 4" />
              <text x="52" y="78" fontSize="10" fill="rgba(56,189,248,0.7)" fontFamily="Chakra Petch">STATION - HALL / 站厅层</text>
              <rect x="40" y="180" width="520" height="90" rx="8" fill="rgba(168,85,247,0.05)" stroke="rgba(168,85,247,0.15)" strokeDasharray="4 4" />
              <text x="52" y="198" fontSize="10" fill="rgba(168,85,247,0.7)" fontFamily="Chakra Petch">PLATFORM L1 / 站台层</text>
              <rect x="40" y="300" width="520" height="40" rx="8" fill="rgba(32,201,151,0.05)" stroke="rgba(32,201,151,0.15)" strokeDasharray="4 4" />
              <text x="52" y="322" fontSize="10" fill="rgba(32,201,151,0.7)" fontFamily="Chakra Petch">MECHANICAL ROOM / 设备机房</text>
              {visibleEq.slice(0, 50).map((e) => {
                const meta = eqTypeMeta[e.type];
                const Icon = meta.icon;
                return (
                  <g
                    key={e.id}
                    className="cursor-pointer"
                    onClick={() => showDetail(e)}
                  >
                    {(e.status === "fault" || e.status === "warning") && (
                      <circle
                        cx={e.position.x}
                        cy={e.position.y}
                        r="16"
                        fill={meta.color}
                        opacity={0.2}
                      >
                        <animate
                          attributeName="r"
                          from="12"
                          to="24"
                          dur="1.2s"
                          repeatCount="indefinite"
                        />
                        <animate
                          attributeName="opacity"
                          from="0.45"
                          to="0"
                          dur="1.2s"
                          repeatCount="indefinite"
                        />
                      </circle>
                    )}
                    <rect
                      x={e.position.x - 10}
                      y={e.position.y - 10}
                      width="20"
                      height="20"
                      rx="4"
                      fill="#07182e"
                      stroke={meta.color}
                      strokeWidth={e.status === "normal" ? 1.5 : 2.5}
                    />
                    <text
                      x={e.position.x}
                      y={e.position.y + 4}
                      fontSize="12"
                      fill={meta.color}
                      textAnchor="middle"
                      fontFamily="Chakra Petch"
                      fontWeight="700"
                    >
                      {e.type.slice(0, 1).toUpperCase()}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="absolute bottom-3 left-3 flex items-center gap-3 text-[11px] bg-deep-900/80 backdrop-blur p-2 rounded-lg border border-white/5">
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-accent-success/70" /><span className="text-slate-400">正常</span></div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-accent-warning/70 animate-pulse" /><span className="text-slate-400">预警</span></div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-accent-danger/70 animate-pulse" /><span className="text-slate-400">故障</span></div>
            </div>
          </div>
        </Card>

        <Card
          title="维修工单中心"
          subtitle={`${equipmentAlarms.length}条设备工单 · 按紧急程度分级`}
          className="col-span-12 lg:col-span-5"
          padding="!p-4"
        >
          <div className="space-y-2.5 max-h-[460px] overflow-auto pr-1">
            {equipmentAlarms.length === 0 && (
              <div className="py-16 text-center text-slate-500 text-sm">暂无设备工单</div>
            )}
            {equipmentAlarms.map((a) => {
              const eq = equipments.find((e) => e.id === a.equipmentId);
              const eqMeta = eq ? eqTypeMeta[eq.type] : null;
              const levelBg =
                a.level === "critical"
                  ? "bg-accent-danger/[0.07] border-accent-danger/25 hover:shadow-glow-danger"
                  : a.level === "warning"
                  ? "bg-accent-warning/[0.05] border-accent-warning/20 hover:shadow-glow-warning"
                  : "bg-white/[0.02] border-white/5";
              return (
                <div
                  key={a.id}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${levelBg}`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-start gap-2 min-w-0 flex-1">
                      {eqMeta && (
                        <div
                          className="w-9 h-9 rounded-lg shrink-0 flex items-center justify-center"
                          style={{ backgroundColor: `${eqMeta.color}15`, color: eqMeta.color }}
                        >
                          <eqMeta.icon size={16} />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-sm font-medium text-slate-100 truncate">{a.title}</span>
                          <Badge
                            tone={a.level === "critical" ? "danger" : a.level === "warning" ? "warning" : "info"}
                            size="sm"
                            className="!text-[10px] shrink-0"
                          >
                            {a.level === "critical" ? "紧急" : a.level === "warning" ? "普通" : "轻微"}
                          </Badge>
                          {a.escalated && (
                            <Badge tone="danger" size="sm" className="!text-[10px] shrink-0">
                              已升级
                            </Badge>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-2 flex-wrap">
                          <span className="flex items-center gap-1">
                            <MapPin size={10} /> {eq?.stationName ?? a.stationId ?? "—"}
                          </span>
                          <span>·</span>
                          <span>{eqMeta?.name ?? "—"}</span>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <Clock size={10} /> {formatDateTime(a.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Badge
                      tone={
                        a.status === "completed"
                          ? "success"
                          : a.status === "processing" || a.status === "assigned"
                          ? "info"
                          : a.status === "escalated"
                          ? "danger"
                          : "warning"
                      }
                      size="sm"
                      className="!text-[10px] shrink-0"
                    >
                      {a.status === "pending" ? "待派单" : a.status === "assigned" ? "已派单" : a.status === "processing" ? "处理中" : a.status === "completed" ? "已完成" : "已升级"}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-400 mb-3 line-clamp-2 leading-relaxed">
                    {a.description}
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      {a.assignedTeam && (
                        <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5 text-slate-300">
                          <Wrench size={10} className="inline mr-1" />
                          {a.assignedTeam}
                        </span>
                      )}
                      {a.photoUrl && (
                        <Badge tone="success" size="sm" className="!text-[10px]">
                          <Camera size={10} />
                          <span className="ml-1">已上传照片</span>
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {a.status === "pending" && (role === "maintenance" || role === "station" || role === "general") && (
                        <Button variant="warning" size="sm" onClick={() => setAlarmAction({ type: "assign", data: a })}>
                          <Send size={11} />
                          派单
                        </Button>
                      )}
                      {a.assignedTeam && a.status !== "completed" && (role === "repair" || role === "maintenance" || role === "general") && (
                        <Button variant="primary" size="sm" onClick={() => setAlarmAction({ type: "complete", data: a })}>
                          <CheckCircle2 size={11} />
                          完成
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" className="!p-1.5">
                        <Eye size={14} />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={`设备详情 · ${detail?.name ?? ""}`}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDetail(null)}>
              关闭
            </Button>
            {detail && (detail.status !== "normal" || eqAlarms.length > 0) && (
              <Button variant="warning" onClick={() => eqAlarms[0] && setAlarmAction({ type: "assign", data: eqAlarms[0] })}>
                派发维修工单
              </Button>
            )}
          </>
        }
      >
        {detail && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block mb-0.5">所属车站</span>
                  <span className="text-slate-100 font-medium">{detail.stationName}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block mb-0.5">设备类型</span>
                  <Badge tone="info">{eqTypeMeta[detail.type].name}</Badge>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block mb-0.5">运行状态</span>
                  <Badge tone={statusTone[detail.status].tone as any}>{statusTone[detail.status].label}</Badge>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block mb-0.5">上次维护</span>
                  <span className="font-mono text-slate-200">{detail.lastMaintain}</span>
                </div>
              </div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-400 mb-2">相关工单</div>
              {eqAlarms.length === 0 ? (
                <div className="p-6 rounded-lg bg-white/[0.02] border border-dashed border-white/10 text-center text-slate-500 text-sm">
                  暂无相关工单
                </div>
              ) : (
                <div className="space-y-2">
                  {eqAlarms.map((a) => (
                    <div key={a.id} className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <span className="text-sm font-medium text-slate-100">{a.title}</span>
                        <Badge tone={a.level === "critical" ? "danger" : a.level === "warning" ? "warning" : "info"} size="sm">
                          {a.level}
                        </Badge>
                      </div>
                      <div className="text-[11px] text-slate-500">{formatDateTime(a.createdAt)} · {a.assignedTeam ?? "未派单"}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={!!alarmAction && alarmAction.type === "assign"}
        onClose={() => setAlarmAction(null)}
        title={`派发工单 · ${alarmAction?.data.title ?? ""}`}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setAlarmAction(null)}>取消</Button>
            <Button
              variant="warning"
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
          <Select
            label="分配班组"
            value={team}
            onChange={(e) => setTeam(e.target.value)}
            options={TEAMS.map((t) => ({ value: t, label: t }))}
          />
          <div className="p-3 rounded-lg bg-accent-warning/10 border border-accent-warning/20 text-xs text-accent-warning flex items-start gap-2">
            <AlertTriangle size={13} className="shrink-0 mt-0.5" />
            <span>系统根据班组当前负载与位置自动推荐：<b>{TEAMS[1]}</b></span>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!alarmAction && alarmAction.type === "complete"}
        onClose={() => setAlarmAction(null)}
        title={`完成工单 · ${alarmAction?.data.title ?? ""}`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setAlarmAction(null)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (alarmAction) {
                  completeAlarm(alarmAction.data.id, "photo");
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
          <Textarea label="维修说明" placeholder="请详细描述维修过程与结果..." rows={3} />
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-400 mb-1.5">修复照片（必填）</div>
            <button className="w-full p-10 rounded-xl border-2 border-dashed border-white/15 hover:border-accent-success/40 hover:bg-accent-success/5 transition flex flex-col items-center gap-2">
              <ImageIcon size={32} className="text-slate-500" />
              <span className="text-sm text-slate-400">上传修复后现场照片</span>
              <span className="text-xs text-slate-600">最多9张，支持拖拽</span>
            </button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}
