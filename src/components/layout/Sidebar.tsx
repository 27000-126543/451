import {
  Train,
  Users,
  Gauge,
  Wrench,
  Warehouse,
  Zap,
  Thermometer,
  HardHat,
  FileBarChart,
  LogOut,
  Shield,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/useAuthStore";
import { ROLE_ACCESS } from "@/utils";
import { cn } from "@/components/ui/Card";
import { motion } from "framer-motion";

const menuItems = [
  { path: "/dashboard", label: "首页大屏", icon: Gauge },
  { path: "/train-monitor", label: "列车监控", icon: Train },
  { path: "/passenger-flow", label: "客流调度", icon: Users },
  { path: "/maintenance", label: "设备运维", icon: Wrench },
  { path: "/inventory", label: "备件库存", icon: Warehouse },
  { path: "/power", label: "供电监测", icon: Zap },
  { path: "/environment", label: "环控系统", icon: Thermometer },
  { path: "/construction", label: "施工管理", icon: HardHat },
  { path: "/reports", label: "分析报告", icon: FileBarChart },
];

export function Sidebar() {
  const { currentUser, switchRole } = useAuthStore();
  const nav = useNavigate();
  const allowed = ROLE_ACCESS[currentUser.role].routes;

  const logout = () => {
    nav("/login");
  };

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-60 z-40 border-r border-white/5 bg-deep-900/80 backdrop-blur-xl flex flex-col">
      <div className="h-16 px-5 flex items-center gap-3 border-b border-white/5 shrink-0">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent-success via-teal-400 to-accent-info shadow-glow flex items-center justify-center">
          <Train size={20} className="text-deep-950" strokeWidth={2.5} />
        </div>
        <div>
          <div className="font-display font-bold text-lg tracking-wider text-slate-100">
            MetroOps
          </div>
          <div className="text-[10px] text-slate-500 tracking-[0.2em] uppercase">
            Smart Ops Platform
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-1">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 px-3 pb-2 pt-1">
          功能菜单
        </div>
        {menuItems.map((m, idx) => {
          const can = allowed.includes(m.path);
          const Icon = m.icon;
          return (
            <NavLink
              key={m.path}
              to={can ? m.path : "#"}
              className={({ isActive }) =>
                cn(
                  "group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all relative",
                  can && !isActive && "text-slate-400 hover:text-slate-100 hover:bg-white/5",
                  can && isActive && "text-accent-success bg-accent-success/10 shadow-[inset_0_0_0_1px_rgba(32,201,151,0.2)]",
                  !can && "text-slate-700 cursor-not-allowed opacity-50"
                )
              }
              onClick={(e) => !can && e.preventDefault()}
            >
              {({ isActive }) => (
                <motion.div
                  initial={false}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-3 w-full"
                >
                  <div className="relative">
                    <Icon
                      size={18}
                      className={cn(
                        "transition-transform",
                        isActive && can && "text-accent-success"
                      )}
                    />
                    {isActive && can && (
                      <motion.span
                        layoutId="sidebar-dot"
                        className="absolute -right-1.5 -top-1 w-1.5 h-1.5 rounded-full bg-accent-success shadow-[0_0_8px_rgba(32,201,151,0.8)]"
                      />
                    )}
                  </div>
                  <span className="font-medium flex-1">{m.label}</span>
                  <span
                    className={cn(
                      "w-5 text-[10px] font-mono",
                      idx < 9 ? "opacity-40" : "opacity-0"
                    )}
                  >
                    {idx < 9 ? `⌘${idx + 1}` : ""}
                  </span>
                </motion.div>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/5 space-y-3 shrink-0">
        <div className="p-3 rounded-lg bg-white/5 border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-purple to-indigo-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
              {currentUser.name[0]}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-slate-100 truncate">
                {currentUser.name}
              </div>
              <div className="text-xs text-slate-400 flex items-center gap-1">
                <Shield size={10} />
                {ROLE_ACCESS[currentUser.role].name}
              </div>
            </div>
          </div>
          <div className="text-[11px] text-slate-500 truncate">
            {currentUser.department}
          </div>
        </div>

        <div className="grid grid-cols-5 gap-1">
          {(Object.keys(ROLE_ACCESS) as Array<keyof typeof ROLE_ACCESS>).map(
            (r) => (
              <button
                key={r}
                onClick={() => switchRole(r)}
                className={cn(
                  "py-1 text-[10px] font-medium rounded transition-all",
                  currentUser.role === r
                    ? "bg-accent-success/20 text-accent-success"
                    : "bg-white/5 text-slate-500 hover:text-slate-300"
                )}
                title={ROLE_ACCESS[r].name}
              >
                L{ROLE_ACCESS[r].rank}
              </button>
            )
          )}
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs text-slate-400 hover:text-accent-danger hover:bg-accent-danger/10 border border-white/5 transition-all"
        >
          <LogOut size={14} />
          退出登录
        </button>
      </div>
    </aside>
  );
}
