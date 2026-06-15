import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Form";
import { useAppStore } from "@/store/useAppStore";
import { TrendLineChart } from "@/components/charts/Charts";
import { cn } from "@/utils";
import {
  Thermometer,
  Droplets,
  Wind,
  Wind as WindIcon,
  Snowflake,
  Activity,
  Gauge,
  AlertTriangle,
  RefreshCw,
  MapPin,
} from "lucide-react";
import type { EnvironmentReading } from "@/types";

const ventLabel = { auto: "自动", high: "高速", low: "低速", off: "关闭" };
const acLabel = { cooling: "制冷", heating: "制热", auto: "自动", off: "关闭" };

export default function Environment() {
  const { envReadings, selectedLineId, setSelectedLine, lines } = useAppStore();
  const [selected, setSelected] = useState<EnvironmentReading>(envReadings[0]);

  const stations = lines.flatMap((l) => l.stations.map((s) => s.id));
  const visibleEnv = envReadings.filter((e) =>
    selectedLineId === "all"
      ? true
      : lines.find((l) => l.id === selectedLineId)?.stations.some((s) => s.id === e.stationId)
  );
  const avgTemp = (visibleEnv.reduce((s, e) => s + e.temperature, 0) / (visibleEnv.length || 1)).toFixed(1);
  const avgCo2 = Math.round(visibleEnv.reduce((s, e) => s + e.co2, 0) / (visibleEnv.length || 1));
  const overCo2 = visibleEnv.filter((e) => e.co2 > 1000).length;

  return (
    <AppLayout>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-100 tracking-wide mb-1">
            环控系统管理中心
          </h1>
          <p className="text-sm text-slate-400">
            监测各站温湿度与CO₂浓度 · 自动调节通风与空调运行模式
          </p>
        </div>
        <Select
          label="线路筛选"
          value={selectedLineId}
          onChange={(e) => setSelectedLine(e.target.value)}
          options={[
            { value: "all", label: "全部线路" },
            ...lines.map((l) => ({ value: l.id, label: l.name })),
          ]}
          className="w-44"
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-warning/15 text-accent-warning"><Thermometer size={18} /></div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">平均温度</div>
              <div className="font-display font-bold text-2xl text-slate-100">{avgTemp}°C</div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-info/15 text-accent-info"><Droplets size={18} /></div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">平均湿度</div>
              <div className="font-display font-bold text-2xl text-slate-100">
                {Math.round(visibleEnv.reduce((s, e) => s + e.humidity, 0) / (visibleEnv.length || 1))}%
              </div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-success/15 text-accent-success"><Wind size={18} /></div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">平均CO₂</div>
              <div className={cn("font-display font-bold text-2xl", avgCo2 > 1000 ? "text-accent-warning" : "text-slate-100")}>
                {avgCo2}<span className="text-sm opacity-60 ml-0.5">ppm</span>
              </div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-purple/15 text-accent-purple"><Activity size={18} /></div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">监测站点</div>
              <div className="font-display font-bold text-2xl text-slate-100">{visibleEnv.length}</div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow className="!col-span-2 md:!col-span-4 xl:!col-span-1">
          <div className="flex items-center gap-3">
            <div className={cn("p-2.5 rounded-lg relative", overCo2 > 0 ? "bg-accent-danger/15 text-accent-danger" : "bg-accent-success/15 text-accent-success")}>
              <Gauge size={18} />
              {overCo2 > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent-danger text-white text-[10px] font-bold flex items-center justify-center">{overCo2}</span>
              )}
            </div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">超限站点</div>
              <div className="font-display font-bold text-2xl text-slate-100">{overCo2}</div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-4 mb-6">
        <Card
          title="环境监测总览"
          subtitle="点击站点卡片查看详情"
          className="col-span-12 lg:col-span-7"
          padding="!p-4"
        >
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
            {visibleEnv.map((e) => {
              const isSel = selected.stationId === e.stationId;
              const co2Level = e.co2 > 1200 ? "danger" : e.co2 > 1000 ? "warning" : e.co2 > 700 ? "info" : "success";
              const tempColor =
                e.temperature > 28 ? "text-accent-danger" : e.temperature > 26 ? "text-accent-warning" : "text-accent-success";
              return (
                <button
                  key={e.stationId}
                  onClick={() => setSelected(e)}
                  className={cn(
                    "p-4 rounded-xl border text-left transition-all group",
                    "bg-white/[0.03] border-white/5 hover:border-white/15",
                    isSel && "ring-1 ring-accent-success/40 border-accent-success/30 shadow-glow"
                  )}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <MapPin size={12} className="text-slate-500 shrink-0" />
                      <span className="text-sm font-medium text-slate-100 truncate">{e.stationName}</span>
                    </div>
                    <Badge tone={co2Level as any} className="!text-[10px] shrink-0 !px-1.5">
                      CO₂ {e.co2}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <div className={cn("font-display font-bold text-lg", tempColor)}>
                        {e.temperature.toFixed(1)}°
                      </div>
                      <div className="text-[10px] text-slate-500 flex items-center justify-center gap-0.5">
                        <Thermometer size={9} /> 温度
                      </div>
                    </div>
                    <div>
                      <div className="font-display font-bold text-lg text-accent-info">
                        {e.humidity}%
                      </div>
                      <div className="text-[10px] text-slate-500 flex items-center justify-center gap-0.5">
                        <Droplets size={9} /> 湿度
                      </div>
                    </div>
                    <div>
                      <div className="font-display font-bold text-lg text-accent-purple">
                        {e.ventStatus === "off" ? "关" : e.ventStatus === "auto" ? "A" : e.ventStatus.toUpperCase().slice(0, 1)}
                      </div>
                      <div className="text-[10px] text-slate-500 flex items-center justify-center gap-0.5">
                        <WindIcon size={9} /> 通风
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <Card
          title={`站点详情 · ${selected.stationName}`}
          subtitle="实时环境参数与设备运行状态"
          className="col-span-12 lg:col-span-5"
          padding="!p-4"
        >
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="p-4 rounded-xl bg-gradient-to-br from-accent-warning/10 to-transparent border border-accent-warning/15">
              <div className="text-xs text-slate-400 mb-1">当前温度</div>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="font-display font-bold text-4xl text-accent-warning">{selected.temperature.toFixed(1)}</span>
                <span className="text-lg text-slate-400">°C</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-accent-success via-accent-warning to-accent-danger rounded-full transition-all"
                  style={{ width: `${((selected.temperature - 18) / 18) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-600 mt-1 font-mono">
                <span>18°C</span><span>舒适 24°C</span><span>36°C</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-accent-info/10 to-transparent border border-accent-info/15">
              <div className="text-xs text-slate-400 mb-1">相对湿度</div>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="font-display font-bold text-4xl text-accent-info">{selected.humidity}</span>
                <span className="text-lg text-slate-400">%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 via-accent-info to-indigo-500 rounded-full transition-all"
                  style={{ width: `${selected.humidity}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-600 mt-1 font-mono">
                <span>干 20%</span><span>舒适 55%</span><span>湿 90%</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 mb-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="text-xs text-slate-400 mb-1">CO₂ 浓度</div>
                <div className="flex items-baseline gap-1">
                  <span className={cn(
                    "font-display font-bold text-4xl",
                    selected.co2 > 1200 ? "text-accent-danger" : selected.co2 > 1000 ? "text-accent-warning" : "text-accent-success"
                  )}>
                    {selected.co2}
                  </span>
                  <span className="text-sm text-slate-400">ppm</span>
                </div>
              </div>
              <Badge tone={selected.co2 > 1000 ? (selected.co2 > 1200 ? "danger" : "warning") : "success"} className="!text-[11px]">
                {selected.co2 > 1500 ? "严重超标" : selected.co2 > 1000 ? "超标" : selected.co2 > 700 ? "良好" : "优秀"}
              </Badge>
            </div>
            {selected.co2 > 1000 && (
              <div className="p-2.5 rounded-lg bg-accent-danger/10 border border-accent-danger/20 text-xs text-accent-danger flex items-start gap-1.5">
                <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                <span>已自动启动 <b>高速通风</b>，空调模式调整为 <b>新风增强</b></span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 flex items-center gap-1"><WindIcon size={11} /> 通风系统</span>
                <span className={cn("w-2 h-2 rounded-full", selected.ventStatus !== "off" ? "bg-accent-success animate-pulse" : "bg-slate-600")} />
              </div>
              <div className="font-display font-bold text-xl text-slate-100">{ventLabel[selected.ventStatus]}</div>
              <div className="text-[10px] text-slate-500 mt-0.5">由环控策略自动控制</div>
            </div>
            <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 flex items-center gap-1"><Snowflake size={11} /> 空调系统</span>
                <span className={cn("w-2 h-2 rounded-full", selected.acStatus !== "off" ? "bg-accent-info animate-pulse" : "bg-slate-600")} />
              </div>
              <div className="font-display font-bold text-xl text-slate-100">{acLabel[selected.acStatus]}</div>
              <div className="text-[10px] text-slate-500 mt-0.5">设定温度 26°C</div>
            </div>
          </div>
        </Card>
      </div>

      <Card title={`${selected.stationName} - 今日环境趋势`} subtitle="温度 / 湿度 / CO₂ 随时间变化" padding="!p-5">
        <div className="h-72">
          <TrendLineChart
            data={buildEnvHistory(selected)}
            lines={[
              { key: "temp", name: "温度(°C)", color: "#FF922B" },
              { key: "co2", name: "CO₂(÷10 ppm)", color: "#20C997" },
              { key: "hum", name: "湿度(%)", color: "#38BDF8" },
            ]}
          />
        </div>
      </Card>
    </AppLayout>
  );
}

function buildEnvHistory(e: EnvironmentReading) {
  const arr: any[] = [];
  const p = (n: number) => n.toString().padStart(2, "0");
  for (let h = 6; h <= 22; h++) {
    const peakFactor = (h >= 7 && h <= 9) || (h >= 17 && h <= 19) ? 1.35 : 1;
    arr.push({
      time: `${p(h)}:00`,
      temp: +(e.temperature + Math.sin((h - 10) / 6) * 2 + (Math.random() - 0.5) * 0.6).toFixed(1),
      hum: Math.max(35, Math.min(80, Math.round(e.humidity + Math.cos(h / 5) * 8 + (Math.random() - 0.5) * 3))),
      co2: Math.round(400 + (e.co2 - 400) * peakFactor * (0.7 + Math.random() * 0.5)),
    });
  }
  return arr;
}
