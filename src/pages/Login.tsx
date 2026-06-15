import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Train,
  Shield,
  Wrench,
  Users,
  Gauge,
  HardHat,
  ArrowRight,
  CheckCircle2,
  Rocket,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { UserRole, ROLE_LABEL } from "@/types";
import { ROLE_ACCESS } from "@/utils";
import { Button } from "@/components/ui/Button";

interface RoleOption {
  role: UserRole;
  icon: any;
  color: string;
  title: string;
  desc: string;
  features: string[];
}

const roles: RoleOption[] = [
  {
    role: "repair",
    icon: Wrench,
    color: "from-amber-500 to-accent-warning",
    title: ROLE_LABEL.repair,
    desc: "处理分配工单，现场检修与照片回传",
    features: ["查看分配工单", "接单与处置", "上传修复照片", "检修记录"],
  },
  {
    role: "station",
    icon: Users,
    color: "from-sky-500 to-accent-info",
    title: ROLE_LABEL.station,
    desc: "管理本站运营、客流与施工审批",
    features: ["本站客流监控", "设备工单管理", "本站施工审批", "环控数据"],
  },
  {
    role: "dispatcher",
    icon: Gauge,
    color: "from-emerald-500 to-accent-success",
    title: ROLE_LABEL.dispatcher,
    desc: "全线列车调度、客流调整、告警升级",
    features: ["列车实时监控", "客流调度审批", "告警工单升级", "施工冲突检测"],
  },
  {
    role: "maintenance",
    icon: HardHat,
    color: "from-violet-500 to-accent-purple",
    title: ROLE_LABEL.maintenance,
    desc: "全线路设备、备件、班组管理",
    features: ["设备完好率分析", "备件采购审批", "维修班组分配", "月度报表导出"],
  },
  {
    role: "general",
    icon: Rocket,
    color: "from-rose-500 to-accent-danger",
    title: ROLE_LABEL.general,
    desc: "全局数据总览、规则配置与审批流程",
    features: ["全局大屏总览", "所有审批流程", "运营规则调整", "决策分析报告"],
  },
];

export default function Login() {
  const [selected, setSelected] = useState<UserRole>("general");
  const [hovered, setHovered] = useState<UserRole | null>(null);
  const nav = useNavigate();
  const switchRole = useAuthStore((s) => s.switchRole);
  const users = useAuthStore((s) => s.users);

  const enter = () => {
    switchRole(selected);
    nav("/dashboard");
  };

  const selectedUser = users.find((u) => u.role === selected);

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-40" />
      <div className="absolute top-1/4 -left-40 w-[500px] h-[500px] rounded-full bg-accent-success/10 blur-[120px]" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] rounded-full bg-accent-purple/10 blur-[140px]" />
      <div className="absolute top-0 right-1/3 w-[400px] h-[400px] rounded-full bg-accent-info/10 blur-[120px]" />

      <div className="relative w-full lg:w-7/12 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 mb-12"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-success via-teal-400 to-accent-info shadow-glow flex items-center justify-center">
              <Train size={26} className="text-deep-950" strokeWidth={2.5} />
            </div>
            <div>
              <div className="font-display font-bold text-2xl tracking-wider text-slate-100">
                MetroOps Platform
              </div>
              <div className="text-xs text-slate-500 tracking-[0.3em] uppercase">
                城市轨道交通智慧运维与客流调度平台
              </div>
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-display text-4xl md:text-5xl font-bold leading-tight mb-4"
          >
            <span className="bg-gradient-to-r from-accent-success via-teal-300 to-accent-info bg-clip-text text-transparent">
              一体化智慧运营
            </span>
            <br />
            <span className="text-slate-200">全要素 · 实时 · 智能决策</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 mb-12 max-w-xl leading-relaxed"
          >
            整合线路、车站、列车、信号、供电、环控六大核心要素。
            5秒级实时客流、毫秒级告警响应、智能调度建议与多级审批，
            为城市轨道交通运营效率与安全保驾护航。
          </motion.p>

          <div className="mb-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex items-center gap-2 mb-4"
            >
              <Shield size={16} className="text-accent-success" />
              <span className="text-xs uppercase tracking-[0.2em] text-slate-400">
                选择角色进入（演示环境）
              </span>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <AnimatePresence>
                {roles.map((r, idx) => {
                  const Icon = r.icon;
                  const isSel = selected === r.role;
                  const isHover = hovered === r.role;
                  return (
                    <motion.button
                      key={r.role}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + idx * 0.08 }}
                      onMouseEnter={() => setHovered(r.role)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => setSelected(r.role)}
                      className={`group relative text-left p-4 rounded-xl border transition-all duration-300 ${
                        isSel
                          ? "bg-white/5 border-accent-success/40 shadow-glow"
                          : "bg-white/[0.02] border-white/10 hover:border-white/20 hover:bg-white/5"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div
                          className={`w-10 h-10 rounded-lg bg-gradient-to-br ${r.color} flex items-center justify-center shadow-lg transition-transform duration-300 ${
                            isHover || isSel ? "scale-110 -rotate-6" : ""
                          }`}
                        >
                          <Icon size={20} className="text-white" />
                        </div>
                        {isSel && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="text-accent-success"
                          >
                            <CheckCircle2 size={20} />
                          </motion.div>
                        )}
                      </div>
                      <div className="font-display font-semibold text-slate-100 mb-1 flex items-center gap-2">
                        {r.title}
                        <span className="text-[10px] font-mono text-slate-500">
                          L{ROLE_ACCESS[r.role].rank}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mb-3 leading-relaxed">
                        {r.desc}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {r.features.map((f) => (
                          <span
                            key={f}
                            className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-slate-400 border border-white/5"
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-12 h-12 rounded-full bg-gradient-to-br ${
                  roles.find((r) => r.role === selected)?.color ?? "from-slate-500 to-slate-700"
                } flex items-center justify-center text-lg font-bold text-white shrink-0 shadow-lg`}
              >
                {selectedUser?.name?.[0] ?? "?"}
              </div>
              <div className="min-w-0">
                <div className="text-slate-100 font-medium">
                  {selectedUser?.name}
                </div>
                <div className="text-xs text-slate-500 truncate">
                  {selectedUser?.department} · {ROLE_LABEL[selected]}
                </div>
              </div>
            </div>
            <Button variant="primary" size="lg" onClick={enter}>
              进入控制台
              <ArrowRight size={18} />
            </Button>
          </motion.div>
        </div>
      </div>

      <div className="hidden lg:flex relative w-5/12 items-center justify-center p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-deep-800/50 via-transparent to-accent-success/5" />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="relative w-full max-w-md aspect-square"
        >
          <div className="absolute inset-0 rounded-[40px] border border-white/10 bg-gradient-to-br from-deep-800/80 to-deep-900/80 backdrop-blur-sm shadow-2xl overflow-hidden p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-accent-danger/80" />
                <div className="w-3 h-3 rounded-full bg-accent-warning/80" />
                <div className="w-3 h-3 rounded-full bg-accent-success/80" />
              </div>
              <span className="text-[10px] font-mono text-slate-500">LIVE-DASHBOARD</span>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                { label: "准点率", v: "98.7", u: "%", c: "from-accent-success to-teal-400" },
                { label: "设备完好率", v: "96.4", u: "%", c: "from-accent-info to-sky-400" },
                { label: "工单完成率", v: "92.1", u: "%", c: "from-accent-purple to-violet-400" },
                { label: "今日能耗", v: "38.7", u: "K", c: "from-accent-warning to-amber-400" },
              ].map((m, i) => (
                <motion.div
                  key={m.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  className="p-3 rounded-xl bg-white/5 border border-white/10"
                >
                  <div className="text-[10px] text-slate-400 mb-1">{m.label}</div>
                  <div className={`font-display font-bold text-2xl bg-gradient-to-r ${m.c} bg-clip-text text-transparent`}>
                    {m.v}
                    <span className="text-sm opacity-60">{m.u}</span>
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="h-40 rounded-xl bg-white/5 border border-white/10 p-3 mb-3 overflow-hidden">
              <svg viewBox="0 0 400 140" className="w-full h-full">
                <defs>
                  <linearGradient id="login-g1" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#20C997" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#20C997" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,100 L40,85 L80,92 L120,70 L160,78 L200,50 L240,62 L280,40 L320,55 L360,30 L400,45 L400,140 L0,140 Z"
                  fill="url(#login-g1)"
                />
                <path
                  d="M0,100 L40,85 L80,92 L120,70 L160,78 L200,50 L240,62 L280,40 L320,55 L360,30 L400,45"
                  fill="none"
                  stroke="#20C997"
                  strokeWidth="2"
                />
                <path
                  d="M0,120 L40,118 L80,110 L120,115 L160,98 L200,102 L240,88 L280,92 L320,80 L360,85 L400,72"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
              </svg>
            </div>
            <div className="space-y-2">
              {["0111号牵引系统故障", "东站2号屏蔽门异常", "3号线供电波动告警"].map(
                (t, i) => (
                  <motion.div
                    key={t}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.9 + i * 0.15 }}
                    className="flex items-center gap-2 p-2 rounded-lg bg-white/5 border border-white/5 text-xs"
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        i === 0 ? "bg-accent-danger animate-pulse" : i === 1 ? "bg-accent-warning" : "bg-accent-info"
                      }`}
                    />
                    <span className="text-slate-300 flex-1 truncate">{t}</span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {12 - i * 3}m
                    </span>
                  </motion.div>
                )
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
