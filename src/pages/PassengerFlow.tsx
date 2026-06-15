import { useState, useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select, Textarea } from "@/components/ui/Form";
import { useAppStore } from "@/store/useAppStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useCountdown } from "@/hooks/useCountdown";
import { TrendLineChart } from "@/components/charts/Charts";
import { cn, crowdColor, crowdLabel, numberWithCommas } from "@/utils";
import {
  Users,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Zap,
  Timer,
  ChevronDown,
  ArrowRightLeft,
  TimerReset,
  Send,
  FileCheck,
  Filter,
} from "lucide-react";
import type { ScheduleSuggestion } from "@/types";

export default function PassengerFlow() {
  const { lines, suggestions, approveSuggestion, rejectSuggestion, selectedLineId, setSelectedLine } = useAppStore();
  const currentUser = useAuthStore((s) => s.currentUser);
  const [approval, setApproval] = useState<{ data: ScheduleSuggestion; type: "approve" | "reject" } | null>(null);
  const [note, setNote] = useState("");
  const [crowdFilter, setCrowdFilter] = useState<string>("all");
  const [suggestionStatus, setSuggestionStatus] = useState<string>("all");

  const stations = useMemo(
    () =>
      lines
        .filter((l) => (selectedLineId === "all" ? true : l.id === selectedLineId))
        .flatMap((l) =>
          l.stations.map((s) => ({
            ...s,
            lineId: l.id,
            lineName: l.name,
            lineColor: l.color,
            crowdIdx: Math.round(((s.inFlow + s.outFlow) / (s.isTransfer ? 2400 : 1600)) * 100),
          }))
        )
        .sort((a, b) => b.crowdIdx - a.crowdIdx)
        .filter((s) => (crowdFilter === "all" ? true : s.crowdLevel === crowdFilter)),
    [lines, selectedLineId, crowdFilter]
  );

  const filteredSuggestions = useMemo(
    () =>
      suggestions.filter((s) =>
        suggestionStatus === "all" ? true : s.status === suggestionStatus
      ),
    [suggestions, suggestionStatus]
  );

  const totals = stations.reduce(
    (acc, s) => {
      acc.in += s.inFlow;
      acc.out += s.outFlow;
      return acc;
    },
    { in: 0, out: 0 }
  );

  const avgCrowd = Math.round(stations.reduce((a, s) => a + s.crowdIdx, 0) / (stations.length || 1));

  const pendingCount = suggestions.filter((s) => s.status === "pending").length;

  return (
    <AppLayout>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-100 tracking-wide mb-1">
            客流调度中心
          </h1>
          <p className="text-sm text-slate-400">
            客流传感器5秒回传 · 拥挤度智能分析 · 调度建议审批（30分钟超时自动生效）
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <Select
            label="线路"
            value={selectedLineId}
            onChange={(e) => setSelectedLine(e.target.value)}
            options={[
              { value: "all", label: "全部线路" },
              ...lines.map((l) => ({ value: l.id, label: l.name })),
            ]}
            className="w-40"
          />
          <Select
            label="拥挤度筛选"
            value={crowdFilter}
            onChange={(e) => setCrowdFilter(e.target.value)}
            options={[
              { value: "all", label: "全部等级" },
              { value: "extreme", label: "极度拥挤" },
              { value: "high", label: "拥挤" },
              { value: "medium", label: "适中" },
              { value: "low", label: "舒适" },
            ]}
            className="w-40"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4 mb-6">
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-info/15 text-accent-info">
              <Users size={18} />
            </div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">监控车站</div>
              <div className="font-display font-bold text-2xl text-slate-100">{stations.length}</div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-success/15 text-accent-success">
              <TrendingUp size={18} />
            </div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">进站人数/分</div>
              <div className="font-display font-bold text-2xl text-slate-100">
                {numberWithCommas(totals.in)}
              </div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-purple/15 text-accent-purple">
              <ArrowRightLeft size={18} />
            </div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">出站人数/分</div>
              <div className="font-display font-bold text-2xl text-slate-100">
                {numberWithCommas(totals.out)}
              </div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-warning/15 text-accent-warning">
              <GaugeIcon size={18} />
            </div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">平均拥挤指数</div>
              <div className="font-display font-bold text-2xl text-slate-100">{avgCrowd}</div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow className="!col-span-2 md:!col-span-4 xl:!col-span-1">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-danger/15 text-accent-danger relative">
              <FileCheck size={18} />
              {pendingCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-accent-danger text-white text-[10px] font-bold flex items-center justify-center">
                  {pendingCount}
                </span>
              )}
            </div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">待审批建议</div>
              <div className="font-display font-bold text-2xl text-slate-100">{pendingCount}</div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-4 mb-6">
        <Card
          title="实时客流看板"
          subtitle="按拥挤度降序 · 5秒自动刷新"
          className="col-span-12 lg:col-span-7"
          padding="!p-4"
          action={
            <div className="flex items-center gap-4 text-[11px]">
              {(["extreme", "high", "medium", "low"] as const).map((lv) => (
                <div key={lv} className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-sm"
                    style={{ backgroundColor: crowdColor(lv) }}
                  />
                  <span className="text-slate-400">{crowdLabel(lv)}</span>
                </div>
              ))}
            </div>
          }
        >
          <div className="max-h-[520px] overflow-auto">
            <table className="data-table">
              <thead className="sticky top-0 bg-deep-900/95 backdrop-blur z-10">
                <tr>
                  <th>车站</th>
                  <th>所属线路</th>
                  <th>进站/分</th>
                  <th>出站/分</th>
                  <th className="w-56">拥挤指数</th>
                  <th>状态</th>
                  <th>趋势</th>
                </tr>
              </thead>
              <tbody>
                {stations.map((s, i) => (
                  <tr key={s.id} className="animate-fade-in">
                    <td>
                      <div className="flex items-center gap-2">
                        <span className="w-5 text-center text-xs font-mono text-slate-600">{i + 1}</span>
                        <span className="font-medium text-slate-100">{s.name}</span>
                        {s.isTransfer && (
                          <Badge tone="purple" className="!text-[10px] !px-1.5">
                            换乘
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: s.lineColor }}
                        />
                        <span className="text-xs text-slate-300">{s.lineName}</span>
                      </div>
                    </td>
                    <td className="font-mono text-accent-info">{numberWithCommas(s.inFlow)}</td>
                    <td className="font-mono text-accent-purple">{numberWithCommas(s.outFlow)}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                              width: `${Math.min(s.crowdIdx, 100)}%`,
                              backgroundColor: crowdColor(s.crowdLevel),
                              boxShadow: `0 0 10px ${crowdColor(s.crowdLevel)}88`,
                            }}
                          />
                        </div>
                        <span
                          className="font-mono font-bold text-sm w-8 text-right"
                          style={{ color: crowdColor(s.crowdLevel) }}
                        >
                          {s.crowdIdx}
                        </span>
                      </div>
                    </td>
                    <td>
                      <Badge tone={`crowd-${s.crowdLevel}` as any} dot>
                        {crowdLabel(s.crowdLevel)}
                      </Badge>
                    </td>
                    <td>
                      {Math.random() > 0.5 ? (
                        <TrendingUp size={14} className="text-accent-danger" />
                      ) : (
                        <TrendingUp size={14} className="text-accent-success rotate-180" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card
          title="调度建议审批"
          subtitle="超30分钟未处理自动生效 · 需调度主管审批"
          className="col-span-12 lg:col-span-5"
          padding="!p-4"
          action={
            <div className="flex items-center gap-2">
              <Select
                value={suggestionStatus}
                onChange={(e) => setSuggestionStatus(e.target.value)}
                options={[
                  { value: "all", label: "全部状态" },
                  { value: "pending", label: "待审批" },
                  { value: "approved", label: "已批准" },
                  { value: "rejected", label: "已驳回" },
                  { value: "auto-effected", label: "自动生效" },
                ]}
                className="w-32"
              />
              <Button variant="ghost" size="sm">
                <Filter size={12} />
              </Button>
            </div>
          }
        >
          <div className="space-y-3 max-h-[520px] overflow-auto pr-1">
            {filteredSuggestions.length === 0 && (
              <div className="py-20 text-center text-slate-500 text-sm">暂无相关建议</div>
            )}
            {filteredSuggestions.map((sg) => {
              const line = lines.find((l) => l.id === sg.lineId);
              return (
                <SuggestionCard
                  key={sg.id}
                  sg={sg}
                  lineName={line?.name ?? sg.lineId}
                  lineColor={line?.color ?? "#475569"}
                  onApprove={() => setApproval({ type: "approve", data: sg })}
                  onReject={() => setApproval({ type: "reject", data: sg })}
                />
              );
            })}
          </div>
        </Card>
      </div>

      <Card title="全天客流趋势" subtitle="今日进出站人次随时间变化" padding="!p-5">
        <div className="h-64">
          <TrendLineChart
            data={stations[0]?.crowdIdx ? buildDayFlow() : buildDayFlow()}
            lines={[
              { key: "in", name: "进站(人/分)", color: "#38BDF8" },
              { key: "out", name: "出站(人/分)", color: "#A855F7" },
              { key: "crowd", name: "拥挤指数", color: "#20C997" },
            ]}
          />
        </div>
      </Card>

      <Modal
        open={!!approval}
        onClose={() => setApproval(null)}
        title={approval?.type === "approve" ? "审批通过确认" : "驳回建议确认"}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setApproval(null)}>
              取消
            </Button>
            <Button
              variant={approval?.type === "approve" ? "primary" : "danger"}
              onClick={() => {
                if (approval) {
                  if (approval.type === "approve") {
                    approveSuggestion(approval.data.id, currentUser.name, note || "审批通过");
                  } else {
                    rejectSuggestion(approval.data.id, currentUser.name, note || "资源不足，暂不调整");
                  }
                  setNote("");
                  setApproval(null);
                }
              }}
            >
              {approval?.type === "approve" ? (
                <>
                  <CheckCircle2 size={14} /> 确认批准
                </>
              ) : (
                <>
                  <XCircle size={14} /> 确认驳回
                </>
              )}
            </Button>
          </>
        }
      >
        {approval && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">建议类型</span>
                <Badge tone="info">
                  {approval.data.type === "add-train" ? "增开列次" : "调整行车间隔"}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">涉及线路</span>
                <span className="font-medium text-slate-100">{lines.find((l) => l.id === approval.data.lineId)?.name}</span>
              </div>
              {approval.data.currentInterval && (
                <div className="flex justify-between">
                  <span className="text-slate-400">当前间隔</span>
                  <span className="font-mono">{approval.data.currentInterval}分钟</span>
                </div>
              )}
              {approval.data.suggestedInterval && (
                <div className="flex justify-between">
                  <span className="text-slate-400">建议间隔</span>
                  <span className="font-mono text-accent-success font-bold">
                    {approval.data.suggestedInterval}分钟
                  </span>
                </div>
              )}
              {approval.data.addTrainCount && (
                <div className="flex justify-between">
                  <span className="text-slate-400">建议增开</span>
                  <span className="font-mono text-accent-success font-bold">
                    {approval.data.addTrainCount}列次
                  </span>
                </div>
              )}
              <div className="pt-2 border-t border-white/5 text-slate-300 leading-relaxed">
                <span className="text-slate-400">触发原因：</span>
                {approval.data.reason}
              </div>
            </div>
            <Textarea
              label={approval.type === "approve" ? "审批备注（可选）" : "驳回原因（必填）"}
              rows={3}
              placeholder={approval.type === "approve" ? "请输入审批意见..." : "请输入驳回原因..."}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            {approval.type === "approve" && (
              <div className="p-3 rounded-lg bg-accent-success/10 border border-accent-success/20 text-xs text-accent-success flex items-start gap-2">
                <Zap size={14} className="shrink-0 mt-0.5" />
                <span>批准后行车间隔/列次将立即生效，系统将同步通知车辆段与调度班组</span>
              </div>
            )}
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}

function GaugeIcon(props: any) {
  return <Gauge {...props} />;
}
import { Gauge } from "lucide-react";

function SuggestionCard({
  sg,
  lineName,
  lineColor,
  onApprove,
  onReject,
}: {
  sg: ScheduleSuggestion;
  lineName: string;
  lineColor: string;
  onApprove: () => void;
  onReject: () => void;
}) {
  const cd = useCountdown(sg.validUntil);
  const statusBadge = {
    pending: { tone: "warning" as const, label: "待审批", icon: Timer },
    approved: { tone: "success" as const, label: "已批准", icon: CheckCircle2 },
    rejected: { tone: "neutral" as const, label: "已驳回", icon: XCircle },
    "auto-effected": { tone: "info" as const, label: "自动生效", icon: TimerReset },
  }[sg.status];
  const Icon = statusBadge.icon;

  return (
    <div
      className={cn(
        "p-4 rounded-xl border transition-all",
        sg.status === "pending"
          ? "bg-accent-warning/[0.05] border-accent-warning/20 hover:shadow-glow-warning"
          : sg.status === "approved"
          ? "bg-accent-success/[0.04] border-accent-success/15"
          : sg.status === "auto-effected"
          ? "bg-accent-info/[0.04] border-accent-info/15"
          : "bg-white/[0.02] border-white/5"
      )}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-md flex items-center justify-center text-white text-[11px] font-bold shrink-0"
            style={{ backgroundColor: lineColor }}
          >
            {lineName.slice(0, 1)}
          </div>
          <div>
            <div className="font-medium text-sm text-slate-100">
              {sg.type === "add-train"
                ? `建议增开 ${sg.addTrainCount} 列次`
                : `建议行车间隔 ${sg.currentInterval}' → ${sg.suggestedInterval}'`}
            </div>
            <div className="text-[11px] text-slate-500">{lineName}</div>
          </div>
        </div>
        <Badge tone={statusBadge.tone} className="!text-[10px] shrink-0">
          <Icon size={10} />
          <span className="ml-1">{statusBadge.label}</span>
        </Badge>
      </div>
      <p className="text-xs text-slate-400 mb-3 leading-relaxed">{sg.reason}</p>

      {sg.status === "pending" ? (
        <>
          <div className="flex items-center justify-between mb-3 p-2 rounded-lg bg-accent-warning/10 border border-accent-warning/20">
            <div className="flex items-center gap-2 text-xs text-accent-warning">
              <Clock size={13} />
              <span>审批倒计时</span>
            </div>
            <div className="font-mono font-bold text-accent-warning text-lg">
              {String(cd.minutes).padStart(2, "0")}:{String(cd.seconds).padStart(2, "0")}
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="primary" size="sm" onClick={onApprove} className="flex-1">
              <CheckCircle2 size={13} />
              批准
            </Button>
            <Button variant="ghost" size="sm" onClick={onReject} className="flex-1">
              <XCircle size={13} />
              驳回
            </Button>
          </div>
        </>
      ) : (
        <div className="text-[11px] text-slate-500 flex items-center justify-between">
          <span>
            {sg.reviewedBy ?? "系统"} · {sg.reviewedAt ? new Date(sg.reviewedAt).toLocaleString("zh-CN", { hour12: false }) : ""}
          </span>
          {sg.note && <span className="truncate ml-2 max-w-[200px]">备注：{sg.note}</span>}
        </div>
      )}
    </div>
  );
}

function buildDayFlow() {
  const arr: any[] = [];
  const hh = (n: number) => n.toString().padStart(2, "0");
  for (let h = 5; h <= 22; h++) {
    const peak = (h >= 7 && h <= 9) || (h >= 17 && h <= 19);
    const base = peak ? 1100 : 550;
    const wave = Math.sin((h - 5) / 18 * Math.PI) * 300;
    arr.push({
      time: `${hh(h)}:00`,
      in: Math.round(base + wave + (Math.random() - 0.5) * 120),
      out: Math.round(base + wave * 0.9 + (Math.random() - 0.5) * 100),
      crowd: Math.round(50 + (peak ? 35 : 15) + (Math.random() - 0.5) * 10),
    });
  }
  return arr;
}
