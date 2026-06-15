import { AppLayout } from "@/components/layout/AppLayout";
import { KPICard } from "@/components/ui/KPICard";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/store/useAppStore";
import {
  Clock,
  Users,
  Activity,
  FileCheck2,
  Zap,
  AlertTriangle,
  Download,
  RefreshCw,
  Trophy,
  ChevronRight,
  Share2,
  Maximize2,
} from "lucide-react";
import {
  CompletionPieChart,
  DonutGauge,
  EnergyAreaChart,
  OnTimeBarChart,
  SubsystemRadar,
  TrendLineChart,
} from "@/components/charts/Charts";
import { MetroHeatmap } from "@/components/charts/MetroHeatmap";
import { AlarmStream } from "@/components/charts/AlarmStream";
import { numberWithCommas } from "@/utils";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/useAuthStore";

export default function Dashboard() {
  const {
    kpi,
    onTimeStats,
    teamRanks,
    subsystems,
    energyData,
    refreshTick,
    pendingAlarms,
  } = useAppStore();
  const nav = useNavigate();
  const canAccess = useAuthStore((s) => s.canAccess);

  const trendData = [
    { time: "周一", value: kpi.onTimeTrend[0] },
    { time: "周二", value: kpi.onTimeTrend[1] },
    { time: "周三", value: kpi.onTimeTrend[2] },
    { time: "周四", value: kpi.onTimeTrend[3] },
    { time: "周五", value: kpi.onTimeTrend[4] },
    { time: "周六", value: kpi.onTimeTrend[5] },
    { time: "今日", value: kpi.onTimeTrend[6] },
  ];

  const radarData = subsystems.map((s) => ({
    name: s.name,
    value: s.value,
    fullMark: 100,
  }));

  const pieData = [
    { name: "按时完成", value: Math.round(285 * (kpi.workOrderCompleteRate / 100)), color: "#20C997" },
    { name: "超时完成", value: 38, color: "#FF922B" },
    { name: "处理中", value: 22, color: "#38BDF8" },
    { name: "待处理", value: 15, color: "#FF4757" },
  ];

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="font-display text-2xl font-bold text-slate-100 tracking-wide">
              运营指挥中心大屏
            </h1>
            <Badge tone="success" dot className="!px-2.5 !py-0.5">
              <RefreshCw size={10} className="animate-spin" />
              <span className="ml-1">5秒自动刷新</span>
            </Badge>
          </div>
          <p className="text-sm text-slate-400">
            实时整合线路、车站、列车、设备、客流全要素，全局态势一屏总览
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm">
            <Maximize2 size={14} />
            全屏
          </Button>
          <Button variant="ghost" size="sm">
            <Share2 size={14} />
            投屏
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => canAccess("/reports") && nav("/reports")}
            disabled={!canAccess("/reports")}
          >
            <Download size={14} />
            导出月度报告
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        <KPICard
          label="列车准点率"
          value={kpi.onTimeRate}
          unit="%"
          icon={Clock}
          trend={+0.8}
          color="success"
          miniChart={kpi.onTimeTrend}
          suffix="全线共 1090 车次 · 较昨日"
          highlight
          onClick={() => canAccess("/train-monitor") && nav("/train-monitor")}
        />
        <KPICard
          label="平均拥挤指数"
          value={kpi.avgCrowdIndex}
          suffix="各站加权平均 · 较昨日"
          icon={Users}
          trend={-4}
          color="warning"
          miniChart={kpi.crowdTrend}
        />
        <KPICard
          label="设备完好率"
          value={kpi.equipmentHealth}
          unit="%"
          suffix="全系统 3,248 台 · 较昨日"
          icon={Activity}
          trend={+0.3}
          color="info"
          miniChart={[95, 95.4, 95.8, 96, 96.1, 96.2, 96.4]}
          onClick={() => canAccess("/maintenance") && nav("/maintenance")}
        />
        <KPICard
          label="工单完成率"
          value={kpi.workOrderCompleteRate}
          unit="%"
          suffix="本月 310 单 · 较上周"
          icon={FileCheck2}
          trend={+2.1}
          color="purple"
          miniChart={kpi.workOrderTrend}
        />
        <KPICard
          label="今日总能耗"
          value={(kpi.todayEnergy / 1000).toFixed(1)}
          unit="万kWh"
          suffix="较昨日同期"
          icon={Zap}
          trend={-1.5}
          color="success"
          miniChart={kpi.energyTrend.map((v) => Math.round(v / 1000))}
          onClick={() => canAccess("/power") && nav("/power")}
        />
        <KPICard
          label="待处置告警"
          value={kpi.pendingAlarms}
          suffix="含已升级工单 · 实时刷新"
          icon={AlertTriangle}
          trend={pendingAlarms}
          color="danger"
          miniChart={[6, 8, 5, 7, 9, 6, pendingAlarms]}
          badge={
            <Badge tone="danger" className="animate-pulse">
              · LIVE
            </Badge>
          }
        />
      </div>

      <div className="grid grid-cols-12 gap-4">
        <Card
          title="全网车站拥挤度热力图"
          subtitle="实时线路拓扑 · 车站拥挤度分级 · 列车运行位置"
          className="col-span-12 xl:col-span-8"
          padding="!p-4"
          action={
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm">
                <ChevronRight size={14} className="rotate-90" />
                展开详情
              </Button>
            </div>
          }
          glow
        >
          <div className="h-[440px] relative rounded-lg border border-white/5 bg-deep-900/30 overflow-hidden">
            <MetroHeatmap />
          </div>
        </Card>

        <Card
          title="实时告警处置流"
          subtitle="8条最新告警 · 自动按时间排序"
          className="col-span-12 xl:col-span-4"
          padding="!p-4"
          action={
            <Badge tone="danger" dot className="!px-2.5">
              {kpi.pendingAlarms} 条待处理
            </Badge>
          }
          glow
        >
          <AlarmStream />
        </Card>

        <Card
          title="各线路准点率对比"
          subtitle="今日累计 · 准点/延误车次明细"
          className="col-span-12 lg:col-span-6"
          action={
            <Badge tone="info" className="!px-2.5">
              tick #{refreshTick}
            </Badge>
          }
        >
          <div className="h-48">
            <OnTimeBarChart
              data={onTimeStats.map((s) => ({
                name: s.lineName,
                value: s.rate,
                color: s.color,
              }))}
            />
          </div>
          <div className="divider my-4" />
          <div className="grid grid-cols-3 gap-3">
            {onTimeStats.map((s) => (
              <div
                key={s.lineId}
                className="p-3 rounded-lg bg-white/[0.03] border border-white/5 hover:border-white/10 transition"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: s.color, boxShadow: `0 0 6px ${s.color}55` }}
                    />
                    <span className="text-xs font-medium text-slate-200">{s.lineName}</span>
                  </div>
                  <span className="font-mono font-bold text-slate-100">{s.rate}%</span>
                </div>
                <div className="text-[11px] text-slate-500 flex justify-between">
                  <span>发车 {s.total}</span>
                  <span className="text-accent-success">正点 {s.onTime}</span>
                  <span className="text-accent-danger">延误 {s.delayed}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="设备健康态势"
          subtitle="四大子系统完好率 · 综合雷达"
          className="col-span-12 lg:col-span-3"
        >
          <div className="flex items-center justify-center mb-3">
            <DonutGauge
              value={kpi.equipmentHealth}
              size={140}
              color="#38BDF8"
              label="综合完好率"
              sub="3,248台设备"
            />
          </div>
          <div className="h-44">
            <SubsystemRadar data={radarData} />
          </div>
        </Card>

        <Card
          title="维修工单统计"
          subtitle="班组效率排行 · 工单状态分布"
          className="col-span-12 lg:col-span-3"
          action={<span className="text-xs text-slate-500">近7日</span>}
        >
          <div className="h-44">
            <CompletionPieChart data={pieData} />
          </div>
          <div className="divider my-4" />
          <div className="space-y-2">
            <div className="text-[11px] uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
              <Trophy size={12} className="text-accent-warning" />
              班组效率TOP 3
            </div>
            {teamRanks.slice(0, 3).map((t, i) => (
              <div
                key={t.team}
                className="flex items-center gap-2 text-xs"
              >
                <span
                  className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold shrink-0 ${
                    i === 0
                      ? "bg-gradient-to-br from-amber-400 to-accent-warning text-deep-900"
                      : i === 1
                      ? "bg-gradient-to-br from-slate-300 to-slate-400 text-deep-900"
                      : "bg-gradient-to-br from-amber-700 to-amber-900 text-amber-100"
                  }`}
                >
                  {i + 1}
                </span>
                <span className="flex-1 text-slate-300">{t.team}</span>
                <span className="font-mono text-slate-100">{t.rate}%</span>
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="准点率趋势"
          subtitle="近7天列车准点率波动"
          className="col-span-12 lg:col-span-4"
          action={<Button variant="outline" size="sm">近30天</Button>}
        >
          <div className="h-52">
            <TrendLineChart
              data={trendData}
              stroke="#20C997"
              lines={[
                { key: "value", color: "#20C997", name: "准点率(%)" },
              ]}
            />
          </div>
        </Card>

        <Card
          title="今日能耗曲线"
          subtitle="分系统能耗构成 · 截至当前"
          className="col-span-12 lg:col-span-8"
          action={
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="text-slate-500">总能耗</span>
              <span className="text-accent-warning font-bold text-base">
                {numberWithCommas(kpi.todayEnergy)} <span className="text-xs text-slate-500">kWh</span>
              </span>
            </div>
          }
        >
          <div className="h-52">
            <EnergyAreaChart data={energyData} />
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
