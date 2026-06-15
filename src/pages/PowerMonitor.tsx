import { useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useAppStore } from "@/store/useAppStore";
import { TrendLineChart } from "@/components/charts/Charts";
import { cn, formatDateTime, numberWithCommas } from "@/utils";
import {
  Zap,
  AlertTriangle,
  Shield,
  Activity,
  BatteryCharging,
  SwitchCamera,
  Clock,
  Substation as SubstationIcon,
  CircleDot,
} from "lucide-react";
import type { PowerReading } from "@/types";

const statusStyle = {
  normal: { tone: "success" as const, label: "正常", icon: CircleDot },
  fluctuation: { tone: "warning" as const, label: "波动异常", icon: Activity },
  "backup-active": { tone: "danger" as const, label: "备用回路投入", icon: BatteryCharging },
};

export default function PowerMonitor() {
  const { powerReadings, lines, alarms, kpi } = useAppStore();

  const powerAlarms = useMemo(
    () => alarms.filter((a) => a.type === "power").slice(0, 8),
    [alarms]
  );

  const totals = powerReadings.reduce(
    (s, p) => {
      s.voltage += p.voltage;
      s.current += p.current;
      return s;
    },
    { voltage: 0, current: 0 }
  );
  const avgV = (totals.voltage / (powerReadings.length || 1)).toFixed(2);
  const totalI = numberWithCommas(totals.current);

  const substations = Array.from(new Set(powerReadings.map((p) => p.substation)));

  const voltageHistory = buildHistory("voltage");
  const currentHistory = buildHistory("current");

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-slate-100 tracking-wide mb-1">
          供电系统监测中心
        </h1>
        <p className="text-sm text-slate-400">
          实时监测电流、电压波动 · 异常自动启动备用回路 · 通知供电专业处置
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-info/15 text-accent-info"><Zap size={18} /></div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">监测回路</div>
              <div className="font-display font-bold text-2xl text-slate-100">{powerReadings.length}</div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-warning/15 text-accent-warning"><Activity size={18} /></div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">平均电压</div>
              <div className="font-display font-bold text-2xl text-slate-100">
                {avgV}<span className="text-sm opacity-60 ml-1">kV</span>
              </div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-success/15 text-accent-success"><Shield size={18} /></div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">总负载电流</div>
              <div className="font-display font-bold text-2xl text-slate-100">
                {totalI}<span className="text-sm opacity-60 ml-1">A</span>
              </div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-purple/15 text-accent-purple"><SubstationIcon size={18} /></div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">变电站</div>
              <div className="font-display font-bold text-2xl text-slate-100">{substations.length}</div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow className="!col-span-2 md:!col-span-4 xl:!col-span-1">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-danger/15 text-accent-danger relative">
              <AlertTriangle size={18} />
              {powerAlarms.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-accent-danger text-white text-[10px] font-bold flex items-center justify-center">{powerAlarms.length}</span>
              )}
            </div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">异常告警</div>
              <div className="font-display font-bold text-2xl text-slate-100">{powerAlarms.length}</div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-4 mb-6">
        <Card
          title="供电系统拓扑"
          subtitle="变电站 → 馈线回路 → 线路供电"
          className="col-span-12 lg:col-span-7"
          padding="!p-4"
        >
          <div className="relative rounded-xl border border-white/5 bg-deep-900/30 overflow-hidden h-[440px]">
            <div className="absolute inset-0 bg-grid opacity-20" />
            <svg viewBox="0 0 780 400" className="w-full h-full">
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(32,201,151,0.7)" />
                </marker>
                <linearGradient id="flow" x1="0" x2="1">
                  <stop offset="0%" stopColor="#20C997" stopOpacity="0.2" />
                  <stop offset="50%" stopColor="#20C997" stopOpacity="1" />
                  <stop offset="100%" stopColor="#20C997" stopOpacity="0.2" />
                </linearGradient>
              </defs>

              {substations.map((ss, i) => {
                const x = 100 + i * 280;
                const y = 90;
                const lines_in_ss = powerReadings.filter((p) => p.substation === ss);
                return (
                  <g key={ss}>
                    <line
                      x1={390} y1={40} x2={x} y2={y}
                      stroke="url(#flow)" strokeWidth="3" markerEnd="url(#arrow)"
                    />
                    <g>
                      <rect x={x - 55} y={y - 25} width="110" height="50" rx="8"
                        fill="rgba(10,35,66,0.95)" stroke="rgba(56,189,248,0.5)" strokeWidth="1.5" />
                      <SubstationIcon size={18} x={x - 45} y={y - 12} fill="none" stroke="#38BDF8" strokeWidth="1.5" />
                      <text x={x - 20} y={y - 2} fontSize="11" fill="rgba(226,232,240,0.9)" fontFamily="Noto Sans SC" fontWeight="600">{ss}</text>
                      <text x={x - 20} y={y + 12} fontSize="9" fill="rgba(148,163,184,0.7)" fontFamily="JetBrains Mono">{lines_in_ss.length} 回路</text>
                    </g>
                    {lines_in_ss.map((p, j) => {
                      const line = lines.find((l) => l.id === p.lineId);
                      const endX = 70 + j * 160;
                      const endY = 300 + (i % 2) * 40;
                      const status = statusStyle[p.status];
                      return (
                        <g key={p.id}>
                          <path
                            d={`M ${x} ${y + 25} C ${x} ${y + 120}, ${endX} ${endY - 100}, ${endX} ${endY - 20}`}
                            fill="none"
                            stroke={line?.color ?? "#64748b"}
                            strokeWidth={p.status === "normal" ? 2 : 3.5}
                            strokeDasharray={p.status === "fluctuation" ? "6 4" : undefined}
                            opacity={p.status === "backup-active" ? 0.5 : 0.85}
                          />
                          {p.status !== "normal" && (
                            <circle r="5" cx={endX} cy={endY - 30} fill="#FF4757">
                              <animate attributeName="r" from="4" to="10" dur="1.2s" repeatCount="indefinite" />
                              <animate attributeName="opacity" from="0.9" to="0" dur="1.2s" repeatCount="indefinite" />
                            </circle>
                          )}
                          <g transform={`translate(${endX - 70}, ${endY})`}>
                            <rect x="0" y="0" width="140" height="60" rx="6"
                              fill={`rgba(7,24,46,0.95)`}
                              stroke={p.status === "normal" ? "rgba(32,201,151,0.4)" : p.status === "fluctuation" ? "rgba(255,146,43,0.7)" : "rgba(255,71,87,0.7)"}
                              strokeWidth="1.2" />
                            <circle cx="14" cy="15" r="4"
                              fill={statusStyle[p.status].tone === "success" ? "#20C997" : statusStyle[p.status].tone === "warning" ? "#FF922B" : "#FF4757"} />
                            <text x="26" y="18" fontSize="10" fill="rgba(226,232,240,0.9)" fontFamily="Noto Sans SC" fontWeight="600">
                              {p.circuit}
                            </text>
                            <text x="12" y="38" fontSize="9.5" fill="rgba(148,163,184,0.8)" fontFamily="JetBrains Mono">
                              U = {p.voltage.toFixed(1)} kV
                            </text>
                            <text x="72" y="38" fontSize="9.5" fill="rgba(148,163,184,0.8)" fontFamily="JetBrains Mono">
                              I = {p.current} A
                            </text>
                            <text x="12" y="53" fontSize="8.5" fill={line?.color ?? "#94a3b8"} fontFamily="Chakra Petch" fontWeight="700">
                              {line?.name}
                            </text>
                            <text x="72" y="53" fontSize="8.5"
                              fill={statusStyle[p.status].tone === "success" ? "rgba(32,201,151,0.95)" : statusStyle[p.status].tone === "warning" ? "rgba(255,146,43,0.95)" : "rgba(255,71,87,0.95)"}
                              fontFamily="Chakra Petch" fontWeight="700">
                              ● {status.label}
                            </text>
                          </g>
                        </g>
                      );
                    })}
                  </g>
                );
              })}

              <rect x="335" y="12" width="110" height="40" rx="8"
                fill="rgba(32,201,151,0.15)" stroke="rgba(32,201,151,0.5)" />
              <text x="390" y="30" fontSize="10" fill="rgba(32,201,151,0.95)" textAnchor="middle" fontFamily="Noto Sans SC" fontWeight="700">
                城市主电网 220kV
              </text>
              <text x="390" y="43" fontSize="8.5" fill="rgba(148,163,184,0.7)" textAnchor="middle" fontFamily="JetBrains Mono">
                双回路冗余
              </text>
            </svg>
          </div>
        </Card>

        <Card
          title="电压 / 电流趋势"
          subtitle="近12小时波动情况"
          className="col-span-12 lg:col-span-5"
          padding="!p-4"
        >
          <div className="h-56 mb-3">
            <div className="text-xs text-slate-400 mb-1">电压 (kV)</div>
            <TrendLineChart
              data={voltageHistory}
              lines={[{ key: "value", color: "#38BDF8", name: "电压(kV)" }]}
            />
          </div>
          <div className="h-56">
            <div className="text-xs text-slate-400 mb-1">电流 (A)</div>
            <TrendLineChart
              data={currentHistory}
              lines={[{ key: "value", color: "#FF922B", name: "电流(A)" }]}
            />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <Card
          title="供电回路实时读数"
          subtitle="毫秒级监测"
          className="col-span-12 lg:col-span-7"
          padding="!p-4"
        >
          <div className="max-h-80 overflow-auto rounded-xl border border-white/5">
            <table className="data-table">
              <thead className="sticky top-0 bg-deep-900/95 backdrop-blur">
                <tr>
                  <th>回路编号</th>
                  <th>所属变电站</th>
                  <th>供电线路</th>
                  <th className="text-right">电压 (kV)</th>
                  <th className="text-right">电流 (A)</th>
                  <th>负载率</th>
                  <th>状态</th>
                </tr>
              </thead>
              <tbody>
                {powerReadings.map((p) => {
                  const line = lines.find((l) => l.id === p.lineId);
                  const load = Math.min(100, Math.round((p.current / 1800) * 100));
                  const st = statusStyle[p.status];
                  const Icon = st.icon;
                  return (
                    <tr key={p.id}>
                      <td className="font-mono font-medium text-slate-100">{p.circuit}</td>
                      <td className="text-slate-300">{p.substation}</td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: line?.color }} />
                          <span className="text-slate-300 text-sm">{line?.name}</span>
                        </div>
                      </td>
                      <td className={cn("text-right font-mono font-bold", p.voltage < 34.5 || p.voltage > 35.5 ? "text-accent-warning" : "text-slate-100")}>
                        {p.voltage.toFixed(2)}
                      </td>
                      <td className="text-right font-mono font-bold text-slate-100">
                        {numberWithCommas(p.current)}
                      </td>
                      <td className="w-40">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                            <div
                              className={cn("h-full rounded-full", load > 85 ? "bg-accent-danger" : load > 70 ? "bg-accent-warning" : "bg-accent-success")}
                              style={{ width: `${load}%` }}
                            />
                          </div>
                          <span className="w-10 text-right font-mono text-xs text-slate-300">{load}%</span>
                        </div>
                      </td>
                      <td>
                        <Badge tone={st.tone as any} size="sm" className="!text-[10px]">
                          <Icon size={10} />
                          <span className="ml-1">{st.label}</span>
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card
          title="异常与切换记录"
          subtitle={`${powerAlarms.length}条供电事件`}
          className="col-span-12 lg:col-span-5"
          padding="!p-4"
        >
          <div className="space-y-2.5 max-h-80 overflow-auto pr-1">
            {powerAlarms.length === 0 && (
              <div className="py-16 text-center text-slate-500 text-sm">暂无异常事件</div>
            )}
            {powerAlarms.map((a, i) => (
              <div
                key={a.id}
                className={cn(
                  "p-3.5 rounded-xl border transition",
                  a.level === "critical"
                    ? "bg-accent-danger/[0.06] border-accent-danger/25"
                    : "bg-white/[0.025] border-white/5"
                )}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      "p-1.5 rounded-md shrink-0",
                      a.level === "critical" ? "bg-accent-danger/15 text-accent-danger" : "bg-accent-warning/15 text-accent-warning"
                    )}>
                      <SwitchCamera size={14} />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-slate-100">{a.title}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Clock size={10} />
                        {formatDateTime(a.createdAt)}
                      </div>
                    </div>
                  </div>
                  <Badge tone={i % 2 === 0 ? "danger" : "warning"} size="sm" className="!text-[10px] shrink-0">
                    {i % 2 === 0 ? "已切换备用" : "通知供电专业"}
                  </Badge>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed pl-8">{a.description}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}

function buildHistory(key: "voltage" | "current") {
  const arr: { time: string; value: number }[] = [];
  const p = (n: number) => n.toString().padStart(2, "0");
  for (let h = 8; h <= 19; h++) {
    for (let m = 0; m < 60; m += 30) {
      const base = key === "voltage" ? 34.9 : 1150;
      const amp = key === "voltage" ? 0.4 : 220;
      arr.push({
        time: `${p(h)}:${p(m)}`,
        value: key === "voltage"
          ? +(base + Math.sin((h + m / 60) / 3) * amp + (Math.random() - 0.5) * 0.2).toFixed(2)
          : Math.round(base + Math.sin((h + m / 60) / 2.5) * amp + (Math.random() - 0.5) * 80),
      });
    }
  }
  return arr;
}
