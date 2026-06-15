import { useState, useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Form";
import { useAppStore } from "@/store/useAppStore";
import {
  CompletionPieChart,
  EnergyAreaChart,
  OnTimeBarChart,
  TrendLineChart,
} from "@/components/charts/Charts";
import { cn, formatCurrency, numberWithCommas } from "@/utils";
import {
  FileBarChart,
  Download,
  Calendar,
  Filter,
  FileText,
  TrendingUp,
  Shield,
  Award,
  Printer,
  Share2,
  CheckCircle2,
  Users,
  Train as TrainIcon,
  Zap,
  Wrench,
  AlertTriangle,
} from "lucide-react";

export default function Reports() {
  const { lines, kpi, onTimeStats, teamRanks, energyData, subsystems, alarms } = useAppStore();

  const [reportType, setReportType] = useState("monthly");
  const [month, setMonth] = useState("2026-06");
  const [lineId, setLineId] = useState("all");
  const [generating, setGenerating] = useState(false);

  const visibleStats = useMemo(
    () => (lineId === "all" ? onTimeStats : onTimeStats.filter(s => s.lineId === lineId)),
    [onTimeStats, lineId]
  );

  const [m, y] = month.split("-").reverse();
  const monthName = `${y}年${Number(m)}月`;

  const reportMetrics = useMemo(() => {
    const totalDelayed = onTimeStats.reduce((s, l) => s + l.delayed, 0);
    const totalTrains = onTimeStats.reduce((s, l) => s + l.total, 0);
    const completeAlarms = alarms.filter(a => a.status === "completed").length;
    const totalAlarms = alarms.length;
    return {
      totalTrains,
      totalDelayed,
      avgOnTime: totalTrains ? Math.round((totalTrains - totalDelayed) / totalTrains * 10000) / 100 : 0,
      totalEnergy: energyData.reduce((s, e) => s + e.total, 0),
      totalPassenger: 1875632,
      alarmCloseRate: totalAlarms ? Math.round(completeAlarms / totalAlarms * 100) : 0,
      completeAlarms,
      totalAlarms,
    };
  }, [onTimeStats, energyData, alarms]);

  const generateReport = () => {
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      alert("✅ 月度运维与运营分析报告已生成！（模拟导出成功）\n\n文件名：MetroOps_月度报告_" + month + ".pdf\n文件大小：约 3.2MB\n包含：运营概况、列车准点、客流分析、设备健康、工单统计、能耗分析、建议措施 共7大章节 68页");
    }, 1600);
  };

  return (
    <AppLayout>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-100 tracking-wide mb-1">
            运营分析报告中心
          </h1>
          <p className="text-sm text-slate-400">
            多维数据筛选 · 可视化报告预览 · 一键导出月度运维与运营分析报告
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <Select
            label="报告类型"
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            options={[
              { value: "monthly", label: "月度综合报告" },
              { value: "weekly", label: "周运营报告" },
              { value: "daily", label: "日报" },
              { value: "maintenance", label: "运维专题报告" },
              { value: "passenger", label: "客流专题报告" },
            ]}
            className="w-44"
          />
          <Select
            label="月份"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            options={["2026-06", "2026-05", "2026-04", "2026-03", "2026-02", "2026-01"].map(m => ({ value: m, label: `${m.slice(0,4)}年${Number(m.slice(5))}月` }))}
            className="w-36"
          />
          <Select
            label="线路筛选"
            value={lineId}
            onChange={(e) => setLineId(e.target.value)}
            options={[{ value: "all", label: "全部线路" }, ...lines.map(l => ({ value: l.id, label: l.name }))]}
            className="w-36"
          />
          <Button variant="ghost" size="sm">
            <Filter size={14} />
            高级筛选
          </Button>
          <Button variant="ghost" size="sm">
            <Printer size={14} />
            打印
          </Button>
          <Button variant="ghost" size="sm">
            <Share2 size={14} />
            分享
          </Button>
          <Button variant="primary" onClick={generateReport} disabled={generating}>
            <Download size={14} className={generating ? "animate-spin" : ""} />
            {generating ? "正在生成..." : "一键导出报告"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4 mb-6">
        {[
          { label: "开行列次", val: numberWithCommas(reportMetrics.totalTrains), unit: "次", tone: "success", icon: TrainIcon, desc: "计划+临时" },
          { label: "平均准点率", val: `${reportMetrics.avgOnTime}%`, unit: "", tone: "info", icon: TrendingUp, desc: "国标≥98.5%" },
          { label: "月客流总量", val: "187.6", unit: "万", tone: "purple", icon: Users, desc: "同比+12.3%" },
          { label: "总能耗", val: (reportMetrics.totalEnergy / 10000).toFixed(1), unit: "万kWh", tone: "warning", icon: Zap, desc: "环比-1.8%" },
          { label: "工单闭环率", val: `${reportMetrics.alarmCloseRate}%`, unit: "", tone: "success", icon: Wrench, desc: `${reportMetrics.completeAlarms}/${reportMetrics.totalAlarms}单` },
          { label: "设备完好率", val: `${kpi.equipmentHealth}%`, unit: "", tone: "info", icon: Shield, desc: "目标≥95%" },
        ].map((m, i) => (
          <Card key={i} padding="!p-4" glow>
            <div className="flex items-center justify-between mb-2">
              <div className={cn(
                "p-2 rounded-md",
                m.tone === "success" && "bg-accent-success/15 text-accent-success",
                m.tone === "info" && "bg-accent-info/15 text-accent-info",
                m.tone === "warning" && "bg-accent-warning/15 text-accent-warning",
                m.tone === "purple" && "bg-accent-purple/15 text-accent-purple"
              )}>
                <m.icon size={14} />
              </div>
              <Badge tone="success" size="sm" className="!text-[10px]">
                <Award size={9} /> 达标
              </Badge>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">{m.label}</div>
              <div className="font-display font-bold text-2xl text-slate-100 leading-tight mt-0.5">
                {m.val}<span className="text-xs opacity-60 ml-0.5">{m.unit}</span>
              </div>
              <div className="text-[10px] text-slate-500 mt-1">{m.desc}</div>
            </div>
          </Card>
        ))}
      </div>

      <Card
        title={`${monthName} 运营分析报告预览`}
        subtitle="MetroOps Monthly Operation & Maintenance Analysis Report"
        padding="!p-8"
        className="mb-6"
        action={
          <div className="flex items-center gap-2 text-[11px]">
            <Badge tone="success">已核验</Badge>
            <span className="text-slate-500">共 7 章节 · 68 页</span>
          </div>
        }
      >
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="text-center border-b border-white/10 pb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-success/10 text-accent-success text-xs font-medium mb-4">
              <FileBarChart size={12} /> OFFICIAL REPORT · 官方报告
            </div>
            <h2 className="font-display font-bold text-3xl md:text-4xl bg-gradient-to-r from-slate-100 via-accent-success to-slate-300 bg-clip-text text-transparent mb-2">
              {monthName} 城市轨道交通
              <br />
              运营与维护分析月报
            </h2>
            <div className="text-sm text-slate-400">
              City Urban Rail Transit Operations & Maintenance Monthly Report
            </div>
            <div className="mt-6 flex items-center justify-center gap-8 text-xs text-slate-500">
              <span className="flex items-center gap-1.5"><Calendar size={11} /> 报告周期：{monthName}</span>
              <span>·</span>
              <span className="flex items-center gap-1.5"><Shield size={11} /> 版本：V2026.06 · 密级：内部</span>
              <span>·</span>
              <span className="flex items-center gap-1.5"><FileText size={11} /> MetroOps 数据分析中心</span>
            </div>
          </div>

          <section>
            <h3 className="font-display font-bold text-lg text-slate-100 mb-4 flex items-center gap-2">
              <span className="w-1.5 h-5 rounded-full bg-accent-success" />
              一、运营概况
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              {[
                ["开行列次", numberWithCommas(reportMetrics.totalTrains), "次"],
                ["准点率", `${reportMetrics.avgOnTime}%`, "国标≥98.5%"],
                ["客运总量", "187.6万", "人次"],
                ["运营里程", "12.4万", "列公里"],
              ].map(([l, v, d]) => (
                <div key={l} className="p-4 rounded-xl border border-white/5 bg-white/[0.02]">
                  <div className="text-[11px] text-slate-500">{l}</div>
                  <div className="font-display font-bold text-2xl text-slate-100 my-0.5">{v}<span className="text-xs text-slate-500 ml-1">{d.includes("国标") || d.includes("人次") || d.includes("列公里") ? "" : d}</span></div>
                  <div className="text-[10px] text-slate-600">{d.includes("国标") || d.includes("人次") || d.includes("列公里") ? d : ""}</div>
                </div>
              ))}
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              {monthName}全网安全运营 {reportMetrics.totalTrains > 1000 ? 30 : 28} 天，
              共开行旅客列车 <b className="text-slate-200">{numberWithCommas(reportMetrics.totalTrains)} 列次</b>，
              同比增长 8.4%；累计运送乘客 <b className="text-slate-200">187.6 万人次</b>，
              环比增加 12.3%；列车平均运行准点率 <b className="text-accent-success">{reportMetrics.avgOnTime}%</b>，
              高于国家标准 0.7 个百分点；未发生一般及以上安全事故。
            </p>
          </section>

          <div className="divider" />

          <section>
            <h3 className="font-display font-bold text-lg text-slate-100 mb-4 flex items-center gap-2">
              <span className="w-1.5 h-5 rounded-full bg-accent-info" />
              二、列车准点率分析
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="h-64 p-4 rounded-xl border border-white/5 bg-white/[0.02]">
                <div className="text-xs text-slate-400 mb-2">各线路准点率对比</div>
                <OnTimeBarChart
                  data={visibleStats.map(s => ({ name: s.lineName, value: s.rate, color: s.color }))}
                />
              </div>
              <div className="h-64 p-4 rounded-xl border border-white/5 bg-white/[0.02]">
                <div className="text-xs text-slate-400 mb-2">近7日全网准点率趋势 (%)</div>
                <TrendLineChart
                  data={kpi.onTimeTrend.map((v, i) => ({ time: `D${i + 1}`, value: v }))}
                  lines={[{ key: "value", color: "#20C997", name: "准点率" }]}
                />
              </div>
            </div>
          </section>

          <div className="divider" />

          <section>
            <h3 className="font-display font-bold text-lg text-slate-100 mb-4 flex items-center gap-2">
              <span className="w-1.5 h-5 rounded-full bg-accent-warning" />
              三、能耗统计分析
            </h3>
            <div className="h-64 p-4 rounded-xl border border-white/5 bg-white/[0.02] mb-4">
              <div className="text-xs text-slate-400 mb-2">分时段分系统能耗堆叠（kWh）</div>
              <EnergyAreaChart data={energyData} />
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              本月总能耗 <b className="text-accent-warning">{(reportMetrics.totalEnergy / 10000).toFixed(2)} 万 kWh</b>，
              单位客运量能耗 0.124 kWh/人次，同比下降 4.2%。
              其中牵引系统占 52%，环控系统占 28%，照明及其他占 20%。
              环控系统通过智能联控和 CO₂ 自适应调节节能贡献显著。
            </p>
          </section>

          <div className="divider" />

          <section>
            <h3 className="font-display font-bold text-lg text-slate-100 mb-4 flex items-center gap-2">
              <span className="w-1.5 h-5 rounded-full bg-accent-purple" />
              四、设备健康与工单
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-white/5 bg-white/[0.02]">
                <div className="text-xs text-slate-400 mb-2">工单状态分布</div>
                <CompletionPieChart
                  data={[
                    { name: "按时完成", value: 248, color: "#20C997" },
                    { name: "超时完成", value: 36, color: "#FF922B" },
                    { name: "处理中", value: 18, color: "#38BDF8" },
                    { name: "待处理", value: 12, color: "#FF4757" },
                  ]}
                />
              </div>
              <div className="p-4 rounded-xl border border-white/5 bg-white/[0.02]">
                <div className="text-xs text-slate-400 mb-3">四大子系统完好率</div>
                <div className="space-y-3">
                  {subsystems.map((s, i) => (
                    <div key={s.key}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-300">{i + 1}. {s.name}</span>
                        <span className="font-mono font-bold" style={{ color: s.color }}>{s.value}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${s.value}%`, backgroundColor: s.color, boxShadow: `0 0 12px ${s.color}55` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-4">
              <div className="text-xs text-slate-400 mb-2">维修班组效率排名 TOP</div>
              <div className="rounded-xl border border-white/5 overflow-hidden">
                <table className="data-table !mb-0">
                  <thead>
                    <tr>
                      <th>排名</th><th>班组</th><th>完成工单</th><th>平均用时</th><th>按时完成率</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teamRanks.map((t, i) => (
                      <tr key={t.team}>
                        <td>
                          <span className={cn(
                            "inline-flex w-6 h-6 rounded-md items-center justify-center text-xs font-bold",
                            i === 0 && "bg-gradient-to-br from-amber-400 to-accent-warning text-deep-900",
                            i === 1 && "bg-gradient-to-br from-slate-300 to-slate-400 text-deep-900",
                            i === 2 && "bg-gradient-to-br from-amber-700 to-amber-900 text-amber-100",
                            i > 2 && "bg-white/5 text-slate-400"
                          )}>
                            {i + 1}
                          </span>
                        </td>
                        <td className="text-slate-200 font-medium">{t.team}</td>
                        <td className="font-mono">{t.completed}</td>
                        <td className="font-mono text-slate-300">{t.avgTime}</td>
                        <td className="font-mono text-accent-success font-bold">{t.rate}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <div className="divider" />

          <section>
            <h3 className="font-display font-bold text-lg text-slate-100 mb-4 flex items-center gap-2">
              <span className="w-1.5 h-5 rounded-full bg-rose-400" />
              五、重点告警与改进建议
            </h3>
            <div className="space-y-2.5">
              {alarms.slice(0, 5).map((a, i) => (
                <div key={a.id} className="p-3.5 rounded-lg border border-white/5 bg-white/[0.02] flex items-start gap-3">
                  <div className={cn(
                    "w-7 h-7 rounded-md shrink-0 flex items-center justify-center",
                    a.level === "critical" ? "bg-accent-danger/15 text-accent-danger" : a.level === "warning" ? "bg-accent-warning/15 text-accent-warning" : "bg-accent-info/15 text-accent-info"
                  )}>
                    <AlertTriangle size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-100">{i + 1}. {a.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">处置情况：{a.status} · {a.assignedTeam ?? "未派单"} · 建议：加强同类设备预防性维保</div>
                  </div>
                  <Badge tone={a.level === "critical" ? "danger" : a.level === "warning" ? "warning" : "info"} size="sm" className="!text-[10px] shrink-0">
                    {a.level === "critical" ? "高优先级" : a.level === "warning" ? "中优先级" : "观察项"}
                  </Badge>
                </div>
              ))}
            </div>
          </section>

          <section className="p-5 rounded-2xl bg-gradient-to-br from-accent-success/[0.08] via-transparent to-accent-info/[0.08] border border-accent-success/20">
            <h3 className="font-display font-bold text-lg text-slate-100 mb-3 flex items-center gap-2">
              <CheckCircle2 size={18} className="text-accent-success" />
              六、下月改进建议（摘要）
            </h3>
            <ol className="text-sm text-slate-300 space-y-2 list-decimal list-inside leading-relaxed">
              <li>持续推进 <b className="text-accent-success">环控智能联控</b> 覆盖率，预计额外节能 3~5%；</li>
              <li>针对屏蔽门、自动扶梯开展 <b className="text-accent-warning">专项预防性维保</b>，降低故障率；</li>
              <li>优化晚高峰 <b className="text-accent-info">18:30-19:30</b> 时段行车间隔，缓解重点车站拥挤度；</li>
              <li>完成 ATO 车载软件 V3.2 全线升级，提升准点率与乘坐舒适度。</li>
            </ol>
          </section>

          <div className="pt-4 border-t border-white/5 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500">
            <div>报告生成：MetroOps Analytics · {monthName}</div>
            <div>复核：运营管理总部 · 数据分析中心</div>
            <div>审批：总经理办公会</div>
          </div>
        </div>
      </Card>

      <Card title="历史报告归档" subtitle="可下载历史报告" padding="!p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            ["2026年5月 月度运营报告", "2026-05-31", "3.2 MB", "PDF"],
            ["2026年4月 月度运营报告", "2026-04-30", "3.0 MB", "PDF"],
            ["2026年Q1 季度运维报告", "2026-04-05", "8.6 MB", "PDF"],
            ["2026年3月 月度运营报告", "2026-03-31", "2.9 MB", "PDF"],
            ["客流专项分析（春节后）", "2026-03-08", "1.4 MB", "PDF"],
            ["2025年度综合运营报告", "2026-01-15", "15.2 MB", "PDF"],
          ].map(([name, date, size, ext]) => (
            <div key={name} className="p-4 rounded-xl border border-white/5 bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04] transition cursor-pointer group">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-12 rounded-md bg-gradient-to-br from-accent-danger/80 to-rose-700 flex items-center justify-center text-white text-[10px] font-bold shadow-lg shrink-0">
                  {ext}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-100 truncate group-hover:text-accent-success transition">{name}</div>
                  <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-2">
                    <Calendar size={10} /> {date}
                    <span>·</span>
                    {size}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 !py-1.5">
                  <Download size={11} /> 下载
                </Button>
                <Button variant="ghost" size="sm" className="!p-1.5">
                  <Share2 size={13} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </AppLayout>
  );
}
