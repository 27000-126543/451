import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Line, Station } from "@/types";
import { crowdColor, crowdLabel, numberWithCommas } from "@/utils";
import { Badge } from "@/components/ui/Badge";
import { useAppStore } from "@/store/useAppStore";

export function MetroHeatmap() {
  const { lines, trains, selectedLineId } = useAppStore();
  const [hoverStation, setHoverStation] = useState<Station | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const visibleLines = useMemo(
    () => (selectedLineId === "all" ? lines : lines.filter((l) => l.id === selectedLineId)),
    [lines, selectedLineId]
  );

  const SVG_W = 880;
  const SVG_H = 480;

  const transferStations = useMemo(() => {
    const map = new Map<string, { count: number; stations: Station[] }>();
    lines.forEach((l) =>
      l.stations.forEach((s) => {
        if (s.name.includes("中心广场") || s.name.includes("科技园") || s.name.includes("东站")) {
          const key = s.name;
          const cur = map.get(key) ?? { count: 0, stations: [] };
          cur.count++;
          cur.stations.push(s);
          map.set(key, cur);
        }
      })
    );
    return map;
  }, [lines]);

  return (
    <div
      className="relative w-full h-full"
      onMouseMove={(e) => {
        const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
        setMousePos({ x: e.clientX - r.left, y: e.clientY - r.top });
      }}
      onMouseLeave={() => setHoverStation(null)}
    >
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="w-full h-full bg-[radial-gradient(ellipse_at_30%_40%,rgba(32,201,151,0.08),transparent_60%)]" />
      </div>
      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="w-full h-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {visibleLines.map((l) => (
            <linearGradient key={l.id} id={`linegrad-${l.id}`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor={l.color} stopOpacity="0.3" />
              <stop offset="50%" stopColor={l.color} stopOpacity="1" />
              <stop offset="100%" stopColor={l.color} stopOpacity="0.3" />
            </linearGradient>
          ))}
          <filter id="glow">
            <feGaussianBlur stdDeviation="3.5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {visibleLines.map((l) => {
          const pts = l.stations.map((s) => `${s.position.x},${s.position.y}`).join(" ");
          return (
            <g key={`line-${l.id}`}>
              <polyline
                points={pts}
                fill="none"
                stroke={l.color}
                strokeWidth="14"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.12"
              />
              <polyline
                points={pts}
                fill="none"
                stroke={`url(#linegrad-${l.id})`}
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#glow)"
              />
              <text
                x={l.stations[0].position.x - 20}
                y={l.stations[0].position.y - 18}
                fill={l.color}
                fontSize="11"
                fontFamily="Chakra Petch, monospace"
                fontWeight="700"
                textAnchor="end"
              >
                {l.name}
              </text>
            </g>
          );
        })}

        {visibleLines.map((l) =>
          l.stations.map((s) => {
            const c = crowdColor(s.crowdLevel);
            const isTransfer = transferStations.has(s.name);
            const radius = isTransfer ? 10 : 7;
            return (
              <g
                key={`st-${s.id}`}
                className="cursor-pointer"
                onMouseEnter={() => setHoverStation(s)}
                onMouseLeave={() => setHoverStation((hs) => (hs?.id === s.id ? null : hs))}
              >
                <motion.circle
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: Math.random() * 2,
                    ease: "easeInOut",
                  }}
                  cx={s.position.x}
                  cy={s.position.y}
                  r={radius + 10}
                  fill={c}
                  opacity={s.crowdLevel === "extreme" ? 0.25 : s.crowdLevel === "high" ? 0.18 : 0.1}
                />
                <circle
                  cx={s.position.x}
                  cy={s.position.y}
                  r={radius}
                  fill="#07182e"
                  stroke={c}
                  strokeWidth="2.5"
                  filter={s.crowdLevel === "extreme" ? "url(#glow)" : undefined}
                />
                <circle
                  cx={s.position.x}
                  cy={s.position.y}
                  r={radius - 3}
                  fill={c}
                />
                <text
                  x={s.position.x}
                  y={s.position.y + 26}
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="rgba(203,213,225,0.75)"
                  fontFamily="Noto Sans SC, sans-serif"
                >
                  {s.name}
                </text>
                {isTransfer && (
                  <text
                    x={s.position.x}
                    y={s.position.y + 39}
                    textAnchor="middle"
                    fontSize="8.5"
                    fill="rgba(168,85,247,0.9)"
                    fontFamily="Chakra Petch, monospace"
                    fontWeight="700"
                    letterSpacing="1"
                  >
                    ◇ 换乘
                  </text>
                )}
              </g>
            );
          })
        )}

        {visibleLines.map((l) => {
          const lineTrains = trains.filter((t) => t.lineId === l.id);
          return lineTrains.map((t) => {
            const stations = l.stations;
            const fromIdx =
              t.direction === "down"
                ? Math.floor((t.position / 100) * (stations.length - 1))
                : Math.floor((t.position / 100) * (stations.length - 1));
            const toIdx = Math.min(stations.length - 1, fromIdx + 1);
            const f = stations[fromIdx];
            const to = stations[toIdx] ?? f;
            const frac = ((t.position / 100) * (stations.length - 1)) % 1 || 0;
            const x = f.position.x + (to.position.x - f.position.x) * frac;
            const y = f.position.y + (to.position.y - f.position.y) * frac;
            const statusColor =
              t.status === "fault"
                ? "#FF4757"
                : t.status === "warning"
                ? "#FF922B"
                : t.status === "stopped"
                ? "#94A3B8"
                : "#20C997";
            const dir = t.direction === "down" ? 1 : -1;
            return (
              <g key={`tr-${t.id}`} transform={`translate(${x},${y})`}>
                <rect
                  x={-10 * dir}
                  y={-6}
                  width="20"
                  height="12"
                  rx="3"
                  fill="#0A2342"
                  stroke={statusColor}
                  strokeWidth="2"
                  filter="url(#glow)"
                />
                <rect
                  x={-6 * dir}
                  y={-3}
                  width="3"
                  height="6"
                  rx="0.5"
                  fill={statusColor}
                  opacity="0.9"
                />
                <rect
                  x={0}
                  y={-3}
                  width="3"
                  height="6"
                  rx="0.5"
                  fill={statusColor}
                  opacity="0.9"
                />
                {(t.status === "fault" || t.status === "warning") && (
                  <circle
                    r="14"
                    fill="none"
                    stroke={statusColor}
                    strokeWidth="1"
                    opacity="0.5"
                  >
                    <animate
                      attributeName="r"
                      from="10"
                      to="22"
                      dur="1.5s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      from="0.7"
                      to="0"
                      dur="1.5s"
                      repeatCount="indefinite"
                    />
                  </circle>
                )}
                <text
                  x={0}
                  y={-14}
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  fill={statusColor}
                >
                  {t.speed > 0 ? `${t.speed}` : "◆"}
                </text>
              </g>
            );
          });
        })}
      </svg>

      <AnimatePresence>
        {hoverStation && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            style={{
              left: Math.min(mousePos.x + 16, 600),
              top: Math.max(mousePos.y - 120, 0),
            }}
            className="absolute w-56 rounded-xl border border-white/10 bg-deep-900/95 backdrop-blur-xl p-4 shadow-2xl z-10"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="font-display font-semibold text-slate-100">
                {hoverStation.name}
              </div>
              <Badge tone={`crowd-${hoverStation.crowdLevel}` as any} dot>
                {crowdLabel(hoverStation.crowdLevel)}
              </Badge>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">进站客流</span>
                <span className="font-mono text-accent-info font-medium">
                  {numberWithCommas(hoverStation.inFlow)} <span className="text-slate-500">人/分</span>
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">出站客流</span>
                <span className="font-mono text-accent-purple font-medium">
                  {numberWithCommas(hoverStation.outFlow)} <span className="text-slate-500">人/分</span>
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">换乘站</span>
                <span className={hoverStation.isTransfer ? "text-accent-success" : "text-slate-500"}>
                  {hoverStation.isTransfer ? "是" : "否"}
                </span>
              </div>
            </div>
            <div
              className="mt-3 h-1.5 rounded-full bg-white/5 overflow-hidden"
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width: `${(hoverStation.inFlow + hoverStation.outFlow) / 28}%`,
                  backgroundColor: crowdColor(hoverStation.crowdLevel),
                }}
                className="h-full rounded-full"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute bottom-3 left-4 flex items-center gap-4 text-[11px]">
        {(["low", "medium", "high", "extreme"] as const).map((lv) => (
          <div key={lv} className="flex items-center gap-1.5">
            <span
              className="w-3 h-3 rounded-full shadow-[0_0_6px_currentColor]"
              style={{ backgroundColor: crowdColor(lv), color: crowdColor(lv) }}
            />
            <span className="text-slate-400">{crowdLabel(lv)}</span>
          </div>
        ))}
      </div>

      <div className="absolute bottom-3 right-4 flex items-center gap-4 text-[11px]">
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-2.5 rounded-sm border-2 border-accent-success" />
          <span className="text-slate-400">正常</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-2.5 rounded-sm border-2 border-accent-warning" />
          <span className="text-slate-400">预警</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-2.5 rounded-sm border-2 border-accent-danger" />
          <span className="text-slate-400">故障</span>
        </div>
      </div>
    </div>
  );
}
