import { useState, useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select, Input, Textarea } from "@/components/ui/Form";
import { useAppStore } from "@/store/useAppStore";
import { useAuthStore } from "@/store/useAuthStore";
import { cn, formatDateTime } from "@/utils";
import {
  HardHat,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  Plus,
  Shield,
  Lock,
  Train as TrainIcon,
  ChevronLeft,
  ChevronRight,
  User,
  FileText,
  Check,
  X,
  Zap,
} from "lucide-react";
import type { ConstructionRequest } from "@/types";

const typeLabel: Record<ConstructionRequest["type"], string> = {
  inspection: "巡检作业",
  repair: "维修作业",
  upgrade: "升级改造",
};

const typeColor: Record<ConstructionRequest["type"], string> = {
  inspection: "#38BDF8",
  repair: "#FF922B",
  upgrade: "#A855F7",
};

const statusMeta: Record<ConstructionRequest["status"], { tone: any; label: string; icon: any }> = {
  pending: { tone: "warning", label: "待审批", icon: Clock },
  approved: { tone: "success", label: "已批准", icon: CheckCircle2 },
  rejected: { tone: "neutral", label: "已驳回", icon: XCircle },
  "conflict-detected": { tone: "danger", label: "时间冲突", icon: AlertTriangle },
};

export default function Construction() {
  const { lines, constructions, approveConstruction, rejectConstruction } = useAppStore();
  const currentUser = useAuthStore((s) => s.currentUser);

  const today = new Date();
  const [viewMonth, setViewMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [detail, setDetail] = useState<ConstructionRequest | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [lineFilter, setLineFilter] = useState<string>("all");

  const canApprove = currentUser.role === "dispatcher" || currentUser.role === "station" || currentUser.role === "general";

  const monthDays = useMemo(() => {
    const y = viewMonth.getFullYear();
    const m = viewMonth.getMonth();
    const first = new Date(y, m, 1);
    const firstWeekday = first.getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const days: (Date | null)[] = [];
    for (let i = 0; i < firstWeekday; i++) days.push(null);
    for (let d = 1; d <= daysInMonth; d++) days.push(new Date(y, m, d));
    while (days.length % 7 !== 0) days.push(null);
    return days;
  }, [viewMonth]);

  const visibleCRs = constructions.filter((c) => {
    if (statusFilter !== "all" && c.status !== statusFilter) return false;
    if (lineFilter !== "all" && c.lineId !== lineFilter) return false;
    return true;
  });

  function eventsOnDay(d: Date): ConstructionRequest[] {
    const dStr = d.toISOString().split("T")[0];
    return constructions.filter(
      (c) =>
        c.suggestedSlots.some((s) => s.date === dStr) ||
        c.approvedSlot?.date === dStr
    );
  }

  const prevMonth = () => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1));
  const nextMonth = () => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1));

  const monthName = `${viewMonth.getFullYear()}年${viewMonth.getMonth() + 1}月`;

  return (
    <AppLayout>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-100 tracking-wide mb-1">
            施工管理中心
          </h1>
          <p className="text-sm text-slate-400">
            夜间天窗期申请 · 系统自动推荐可用时段 · 冲突检测 · 轨道区域锁定
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <Select
            value={lineFilter}
            onChange={(e) => setLineFilter(e.target.value)}
            options={[{ value: "all", label: "全部线路" }, ...lines.map((l) => ({ value: l.id, label: l.name }))]}
            className="w-36"
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: "all", label: "全部状态" },
              { value: "pending", label: "待审批" },
              { value: "approved", label: "已批准" },
              { value: "conflict-detected", label: "时间冲突" },
              { value: "rejected", label: "已驳回" },
            ]}
            className="w-36"
          />
          <Button variant="primary" onClick={() => setShowNew(true)}>
            <Plus size={14} />
            新建施工申请
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-info/15 text-accent-info"><HardHat size={18} /></div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">申请总数</div>
              <div className="font-display font-bold text-2xl text-slate-100">{constructions.length}</div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-warning/15 text-accent-warning"><Clock size={18} /></div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">待审批</div>
              <div className="font-display font-bold text-2xl text-slate-100">{constructions.filter(c => c.status === "pending").length}</div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-success/15 text-accent-success"><CheckCircle2 size={18} /></div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">已批准</div>
              <div className="font-display font-bold text-2xl text-slate-100">{constructions.filter(c => c.status === "approved").length}</div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-danger/15 text-accent-danger"><AlertTriangle size={18} /></div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">冲突检测</div>
              <div className="font-display font-bold text-2xl text-slate-100">{constructions.filter(c => c.status === "conflict-detected").length}</div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow className="!col-span-2 md:!col-span-4 xl:!col-span-1">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-purple/15 text-accent-purple"><Lock size={18} /></div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">已锁定区域</div>
              <div className="font-display font-bold text-2xl text-slate-100">
                {constructions.reduce((s, c) => s + (c.status === "approved" ? c.lockedAreas.length : 0), 0)}
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <Card
          title="天窗期施工日历"
          subtitle="夜间00:00 ~ 04:30 · 点击日期查看作业"
          className="col-span-12 lg:col-span-8"
          padding="!p-4"
          action={
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" className="!p-1.5" onClick={prevMonth}>
                <ChevronLeft size={16} />
              </Button>
              <span className="font-display font-bold text-base text-slate-100 px-2">{monthName}</span>
              <Button variant="ghost" size="sm" className="!p-1.5" onClick={nextMonth}>
                <ChevronRight size={16} />
              </Button>
            </div>
          }
        >
          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] text-slate-500 mb-2">
            {["日", "一", "二", "三", "四", "五", "六"].map(d => (
              <div key={d} className="py-1.5 font-medium">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {monthDays.map((d, i) => {
              if (!d) return <div key={i} />;
              const events = eventsOnDay(d);
              const isToday = d.toDateString() === today.toDateString();
              return (
                <button
                  key={i}
                  className={cn(
                    "aspect-square rounded-lg p-1.5 text-left border transition-all overflow-hidden",
                    events.length > 0
                      ? "bg-white/[0.04] border-white/10 hover:border-accent-success/30"
                      : "bg-white/[0.015] border-white/[0.04] hover:bg-white/[0.03]",
                    isToday && "ring-1 ring-accent-success/50"
                  )}
                  onClick={() => events[0] && setDetail(events[0])}
                >
                  <div className={cn(
                    "text-xs font-mono mb-1",
                    isToday ? "text-accent-success font-bold" : "text-slate-400"
                  )}>
                    {d.getDate()}
                  </div>
                  <div className="space-y-0.5">
                    {events.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        className="text-[9px] px-1 py-0.5 rounded truncate text-white font-medium"
                        style={{ backgroundColor: typeColor[ev.type] }}
                        title={ev.title}
                      >
                        {ev.status === "approved" ? "✓ " : ev.status === "conflict-detected" ? "⚠ " : ""}
                        {ev.title.slice(0, 6)}
                      </div>
                    ))}
                    {events.length > 2 && (
                      <div className="text-[9px] text-slate-500">+{events.length - 2} 更多</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] border-t border-white/5 pt-3">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded" style={{ backgroundColor: typeColor.inspection }} />
              <span className="text-slate-400">{typeLabel.inspection}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded" style={{ backgroundColor: typeColor.repair }} />
              <span className="text-slate-400">{typeLabel.repair}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded" style={{ backgroundColor: typeColor.upgrade }} />
              <span className="text-slate-400">{typeLabel.upgrade}</span>
            </div>
            <div className="ml-auto flex items-center gap-1.5 text-accent-success">
              <Shield size={12} /> <span>天窗期 00:00 - 04:30</span>
            </div>
          </div>
        </Card>

        <Card
          title="施工申请列表"
          subtitle={`${visibleCRs.length}条申请 · 点击查看详情`}
          className="col-span-12 lg:col-span-4"
          padding="!p-4"
        >
          <div className="space-y-2.5 max-h-[600px] overflow-auto pr-1">
            {visibleCRs.length === 0 && (
              <div className="py-16 text-center text-slate-500 text-sm">暂无相关申请</div>
            )}
            {visibleCRs.map((c) => {
              const line = lines.find((l) => l.id === c.lineId);
              const st = statusMeta[c.status];
              const Icon = st.icon;
              return (
                <button
                  key={c.id}
                  onClick={() => setDetail(c)}
                  className={cn(
                    "w-full text-left p-3.5 rounded-xl border transition-all",
                    c.status === "conflict-detected"
                      ? "bg-accent-danger/[0.06] border-accent-danger/25 hover:shadow-glow-danger"
                      : c.status === "approved"
                      ? "bg-accent-success/[0.04] border-accent-success/15 hover:shadow-glow"
                      : "bg-white/[0.025] border-white/5 hover:bg-white/[0.05]"
                  )}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-start gap-2 min-w-0 flex-1">
                      <div
                        className="w-8 h-8 rounded-md shrink-0 flex items-center justify-center text-white text-xs font-bold"
                        style={{ backgroundColor: typeColor[c.type] }}
                      >
                        {typeLabel[c.type].slice(0, 2)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-slate-100 truncate">{c.title}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                          {line?.name}
                          {c.stationName && <>· <MapPin size={9} /> {c.stationName}</>}
                        </div>
                      </div>
                    </div>
                    <Badge tone={st.tone as any} size="sm" className="!text-[10px] shrink-0">
                      <Icon size={10} /> <span className="ml-1">{st.label}</span>
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    {c.suggestedSlots.slice(0, 1).map((s, i) => (
                      <div key={i} className="text-[11px] text-slate-400 flex items-center gap-1.5">
                        <Calendar size={10} />
                        {s.date} {s.start} - {s.end}
                        {c.approvedSlot && c.approvedSlot.date === s.date && (
                          <Badge tone="success" size="sm" className="!text-[9px] ml-1">已锁定</Badge>
                        )}
                      </div>
                    ))}
                  </div>
                  {c.status === "conflict-detected" && (
                    <div className="mt-2 p-1.5 rounded bg-accent-danger/10 border border-accent-danger/20 text-[10px] text-accent-danger flex items-start gap-1">
                      <AlertTriangle size={11} className="shrink-0 mt-0.5" />
                      <span>与其他施工申请存在时间/区域重叠，请重新选择时段</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={`施工申请详情 · ${detail?.id ?? ""}`}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDetail(null)}>关闭</Button>
            {detail && canApprove && detail.status === "pending" && (
              <>
                <Button variant="danger" onClick={() => { rejectConstruction(detail.id); setDetail(null); }}>
                  <XCircle size={14} /> 驳回申请
                </Button>
                <Button variant="primary" onClick={() => { approveConstruction(detail.id, 0); setDetail(null); }}>
                  <CheckCircle2 size={14} /> 批准施工
                </Button>
              </>
            )}
            {detail && canApprove && detail.status === "conflict-detected" && (
              <Button variant="warning" onClick={() => { approveConstruction(detail.id, 0); setDetail(null); }}>
                <Shield size={14} /> 强制批准（人工确认）
              </Button>
            )}
          </>
        }
      >
        {detail && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                <div className="text-xs text-slate-500 mb-0.5">作业类型</div>
                <Badge tone="purple" className="!text-[11px]">{typeLabel[detail.type]}</Badge>
              </div>
              <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                <div className="text-xs text-slate-500 mb-0.5">申请状态</div>
                <Badge tone={statusMeta[detail.status].tone as any}>{statusMeta[detail.status].label}</Badge>
              </div>
              <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                <div className="text-xs text-slate-500 mb-0.5 flex items-center gap-1"><User size={10} /> 申请人</div>
                <div className="font-medium text-slate-100">{detail.applicant} · {detail.department}</div>
              </div>
              <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                <div className="text-xs text-slate-500 mb-0.5 flex items-center gap-1"><Clock size={10} /> 提交时间</div>
                <div className="font-mono text-slate-200">{formatDateTime(detail.createdAt)}</div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
              <div className="text-xs uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                <TrainIcon size={12} /> 作业涉及范围
              </div>
              <div className="text-sm text-slate-200 space-y-1.5">
                <div>涉及线路：<b>{lines.find(l => l.id === detail.lineId)?.name}</b></div>
                {detail.stationName && <div>涉及车站：<b>{detail.stationName}</b></div>}
                {detail.trackSection && <div>轨道区段：<code className="px-1.5 py-0.5 rounded bg-white/5 text-accent-info">{detail.trackSection}</code></div>}
              </div>
            </div>

            <div>
              <div className="text-xs uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <Calendar size={12} /> 系统推荐天窗期时段
                <span className="text-[10px] text-slate-600 normal-case ml-1">（根据列车时刻表自动推荐）</span>
              </div>
              <div className="space-y-2">
                {detail.suggestedSlots.map((s, i) => {
                  const isApr = detail.approvedSlot?.date === s.date && detail.approvedSlot.start === s.start;
                  return (
                    <div
                      key={i}
                      className={cn(
                        "p-3 rounded-lg border flex items-center justify-between",
                        isApr
                          ? "bg-accent-success/10 border-accent-success/30"
                          : detail.status === "conflict-detected"
                          ? "bg-accent-danger/[0.06] border-accent-danger/25"
                          : "bg-white/[0.03] border-white/5"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        {isApr ? (
                          <div className="w-7 h-7 rounded-md bg-accent-success text-white flex items-center justify-center">
                            <Check size={14} />
                          </div>
                        ) : detail.status === "conflict-detected" ? (
                          <div className="w-7 h-7 rounded-md bg-accent-danger/20 text-accent-danger flex items-center justify-center">
                            <X size={14} />
                          </div>
                        ) : (
                          <div className="w-7 h-7 rounded-md bg-white/5 text-slate-400 flex items-center justify-center text-xs font-mono">
                            {i + 1}
                          </div>
                        )}
                        <div>
                          <div className="font-mono font-medium text-slate-100">{s.date} · {s.start} → {s.end}</div>
                          <div className="text-[11px] text-slate-500">作业时长 {calcDur(s)} · 含30分钟安全余量</div>
                        </div>
                      </div>
                      {isApr && <Badge tone="success" className="!text-[10px]">已批准并锁定</Badge>}
                      {detail.status === "conflict-detected" && !isApr && <Badge tone="danger" className="!text-[10px]">时段冲突</Badge>}
                    </div>
                  );
                })}
              </div>
            </div>

            {detail.status === "approved" && detail.lockedAreas.length > 0 && (
              <div className="p-4 rounded-xl bg-accent-success/10 border border-accent-success/25">
                <div className="text-xs uppercase tracking-wider text-accent-success mb-2 flex items-center gap-1.5">
                  <Lock size={12} /> 已锁定安全区域（禁止行车）
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {detail.lockedAreas.map((a, i) => (
                    <span key={i} className="px-2 py-1 rounded text-xs bg-accent-success/15 text-accent-success border border-accent-success/25">
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {detail.description && (
              <div>
                <div className="text-xs uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <FileText size={12} /> 作业说明
                </div>
                <p className="text-sm text-slate-300 leading-relaxed p-3 rounded-lg bg-white/[0.03] border border-white/5">
                  {detail.description}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={showNew}
        onClose={() => setShowNew(false)}
        title="新建施工申请"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowNew(false)}>取消</Button>
            <Button variant="primary" onClick={() => { alert("施工申请已提交，系统正在检测时间冲突..."); setShowNew(false); }}>
              提交申请
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-4">
          <Input label="申请标题" placeholder="如：中心广场屏蔽门年度检修" className="col-span-2" />
          <Select
            label="作业类型"
            options={Object.entries(typeLabel).map(([v, l]) => ({ value: v, label: l }))}
          />
          <Select
            label="涉及线路"
            options={lines.map(l => ({ value: l.id, label: l.name }))}
          />
          <Select
            label="涉及车站（可选）"
            options={[{ value: "", label: "仅区间作业" }, ...lines.flatMap(l => l.stations.map(s => ({ value: s.id, label: `${l.name} · ${s.name}` })))]}
          />
          <Input label="轨道区段（可选）" placeholder="如：L1-K5+200 ~ K5+800" />
          <div className="col-span-2 grid grid-cols-2 gap-3">
            <Input label="申请人" defaultValue={currentUser.name} disabled />
            <Input label="申请部门" defaultValue={currentUser.department} disabled />
          </div>
          <Textarea label="作业内容与安全要求" rows={4} placeholder="请描述具体施工内容、安全措施、工具与人员配置..." className="col-span-2" />
          <div className="col-span-2 p-3 rounded-lg bg-accent-info/10 border border-accent-info/20 text-xs text-accent-info flex items-start gap-2">
            <Zap size={14} className="shrink-0 mt-0.5" />
            <div>
              <b>智能推荐：</b>提交后系统将根据列车时刻表自动推荐可用天窗期（00:00-04:30）并检测与其他作业的时间冲突
            </div>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}

function calcDur(s: { start: string; end: string }) {
  const [sh, sm] = s.start.split(":").map(Number);
  const [eh, em] = s.end.split(":").map(Number);
  let mins = (eh * 60 + em) - (sh * 60 + sm);
  if (mins < 0) mins += 24 * 60;
  return `${Math.floor(mins / 60)}小时${mins % 60}分钟`;
}
