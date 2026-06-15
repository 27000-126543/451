import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { useRealTimeData } from "@/hooks/useRealTimeData";

interface Props {
  children: ReactNode;
  className?: string;
  realtime?: boolean;
}

export function AppLayout({ children, className, realtime = true }: Props) {
  useRealTimeData(realtime);
  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="pl-60 min-h-screen">
        <Header />
        <main className={`p-6 ${className ?? ""}`}>{children}</main>
      </div>
      <div className="fixed inset-0 pointer-events-none bg-grid opacity-[0.3] -z-10" />
      <div className="fixed top-0 left-60 right-0 h-64 pointer-events-none bg-radial-glow -z-10" />
    </div>
  );
}
