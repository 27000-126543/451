import { create } from "zustand";
import type {
  Line,
  Train,
  AlarmOrder,
  ScheduleSuggestion,
  Equipment,
  SparePart,
  PurchaseOrder,
  PowerReading,
  EnvironmentReading,
  ConstructionRequest,
  EnergyData,
  DashboardKPI,
  LineOnTimeStat,
  TeamRank,
  SubsystemHealth,
  CrowdLevel,
} from "@/types";
import {
  seedAlarms,
  seedConstruction,
  seedEnergyData,
  seedEnvReadings,
  seedEquipments,
  seedKPI,
  seedLines,
  seedOnTimeStats,
  seedPowerReadings,
  seedPurchaseOrders,
  seedSpareParts,
  seedSubsystems,
  seedTeamRanks,
  seedTrains,
} from "@/data/seedData";
import { clamp, randomWithin } from "@/utils";

interface AppState {
  lines: Line[];
  trains: Train[];
  alarms: AlarmOrder[];
  suggestions: ScheduleSuggestion[];
  equipments: Equipment[];
  spareParts: SparePart[];
  purchaseOrders: PurchaseOrder[];
  powerReadings: PowerReading[];
  envReadings: EnvironmentReading[];
  constructions: ConstructionRequest[];
  energyData: EnergyData[];
  kpi: DashboardKPI;
  onTimeStats: LineOnTimeStat[];
  teamRanks: TeamRank[];
  subsystems: SubsystemHealth[];
  selectedLineId: string | "all";
  selectedStationId: string | "all";
  selectedDate: string;
  refreshTick: number;

  setSelectedLine: (id: string | "all") => void;
  setSelectedStation: (id: string | "all") => void;
  setSelectedDate: (d: string) => void;

  tickRealtime: () => void;

  takeAlarm: (id: string, team: string) => void;
  completeAlarm: (id: string, photo?: string) => void;
  escalateAlarm: (id: string) => void;

  approveSuggestion: (id: string, by: string, note?: string) => void;
  rejectSuggestion: (id: string, by: string, note?: string) => void;
  checkSuggestionTimeout: () => void;

  approvePurchase: (id: string, by: string, level: number) => void;
  rejectPurchase: (id: string, by: string, level: number) => void;

  approveConstruction: (id: string, slotIndex: number) => void;
  rejectConstruction: (id: string) => void;
}

function crowdLevelFromIndex(idx: number): CrowdLevel {
  if (idx < 30) return "low";
  if (idx < 60) return "medium";
  if (idx < 85) return "high";
  return "extreme";
}

export const useAppStore = create<AppState>((set, get) => ({
  lines: seedLines,
  trains: seedTrains,
  alarms: seedAlarms,
  suggestions: seedSuggestions,
  equipments: seedEquipments,
  spareParts: seedSpareParts,
  purchaseOrders: seedPurchaseOrders,
  powerReadings: seedPowerReadings,
  envReadings: seedEnvReadings,
  constructions: seedConstruction,
  energyData: seedEnergyData(),
  kpi: seedKPI,
  onTimeStats: seedOnTimeStats,
  teamRanks: seedTeamRanks,
  subsystems: seedSubsystems,
  selectedLineId: "all",
  selectedStationId: "all",
  selectedDate: new Date().toISOString().split("T")[0],
  refreshTick: 0,

  setSelectedLine: (id) => set({ selectedLineId: id }),
  setSelectedStation: (id) => set({ selectedStationId: id }),
  setSelectedDate: (d) => set({ selectedDate: d }),

  tickRealtime: () => {
    const s = get();
    const nowISO = new Date().toISOString();

    const newTrains = s.trains.map((t) => {
      const delta = randomWithin(-8, 12);
      const newSpeed = t.status === "stopped" ? 0 : clamp(t.speed + delta, 0, 110);
      let newPos = t.position + (t.direction === "down" ? 1 : -1) * (newSpeed / 200);
      if (newPos > 100) newPos = 2;
      if (newPos < 0) newPos = 98;
      const last = t.speedHistory.slice(1);
      const hh = new Date().getHours().toString().padStart(2, "0");
      const mm = new Date().getMinutes().toString().padStart(2, "0");
      last.push({ time: `${hh}:${mm}`, speed: newSpeed });
      return { ...t, speed: newSpeed, position: newPos, speedHistory: last };
    });

    const newLines = s.lines.map((l) => ({
      ...l,
      stations: l.stations.map((st) => {
        const deltaIn = randomWithin(-60, 80);
        const deltaOut = randomWithin(-70, 70);
        const inFlow = Math.max(0, st.inFlow + deltaIn);
        const outFlow = Math.max(0, st.outFlow + deltaOut);
        const crowdIdx = clamp(
          (inFlow + outFlow) / (st.isTransfer ? 2400 : 1600) * 100,
          10,
          98
        );
        return {
          ...st,
          inFlow,
          outFlow,
          crowdLevel: crowdLevelFromIndex(crowdIdx),
        };
      }),
    }));

    const newEnv = s.envReadings.map((e) => ({
      ...e,
      temperature: +(e.temperature + (Math.random() - 0.5) * 0.6).toFixed(1),
      humidity: clamp(Math.round(e.humidity + (Math.random() - 0.5) * 3), 35, 80),
      co2: clamp(Math.round(e.co2 + (Math.random() - 0.5) * 60), 400, 1600),
      timestamp: nowISO,
    }));

    const newPower = s.powerReadings.map((p) => ({
      ...p,
      voltage: +(p.voltage + (Math.random() - 0.5) * 0.4).toFixed(1),
      current: clamp(Math.round(p.current + (Math.random() - 0.5) * 40), 600, 1800),
      timestamp: nowISO,
    }));

    const pending = s.alarms.filter(
      (a) => a.status === "pending" && !a.escalated
    );
    const twoHoursAgo = Date.now() - 2 * 60 * 60 * 1000;
    let escalatedCount = 0;
    const updatedAlarms = s.alarms.map((a) => {
      if (a.status === "pending" && new Date(a.createdAt).getTime() < twoHoursAgo) {
        escalatedCount++;
        return { ...a, escalated: true, status: "escalated" as const };
      }
      return a;
    });

    const newKPI = {
      ...s.kpi,
      pendingAlarms: s.alarms.filter(
        (a) => a.status === "pending" || a.status === "assigned"
      ).length + escalatedCount,
      onTimeRate: +(s.kpi.onTimeRate + (Math.random() - 0.5) * 0.2).toFixed(1),
      equipmentHealth: +(s.kpi.equipmentHealth + (Math.random() - 0.5) * 0.2).toFixed(1),
      workOrderCompleteRate: +(
        s.kpi.workOrderCompleteRate + (Math.random() - 0.5) * 0.3
      ).toFixed(1),
      todayEnergy: s.kpi.todayEnergy + randomWithin(8, 30),
    };

    set({
      trains: newTrains,
      lines: newLines,
      envReadings: newEnv,
      powerReadings: newPower,
      alarms: updatedAlarms,
      kpi: newKPI,
      refreshTick: s.refreshTick + 1,
    });
  },

  takeAlarm: (id, team) =>
    set((s) => ({
      alarms: s.alarms.map((a) =>
        a.id === id
          ? { ...a, status: "assigned" as const, assignedTeam: team, assignedAt: new Date().toISOString() }
          : a
      ),
    })),

  completeAlarm: (id, photo) =>
    set((s) => ({
      alarms: s.alarms.map((a) =>
        a.id === id
          ? { ...a, status: "completed" as const, completedAt: new Date().toISOString(), photoUrl: photo ?? a.photoUrl }
          : a
      ),
    })),

  escalateAlarm: (id) =>
    set((s) => ({
      alarms: s.alarms.map((a) => (a.id === id ? { ...a, escalated: true, status: "escalated" as const } : a)),
    })),

  approveSuggestion: (id, by, note) =>
    set((s) => ({
      suggestions: s.suggestions.map((sg) =>
        sg.id === id
          ? { ...sg, status: "approved" as const, reviewedBy: by, reviewedAt: new Date().toISOString(), note }
          : sg
      ),
    })),

  rejectSuggestion: (id, by, note) =>
    set((s) => ({
      suggestions: s.suggestions.map((sg) =>
        sg.id === id
          ? { ...sg, status: "rejected" as const, reviewedBy: by, reviewedAt: new Date().toISOString(), note }
          : sg
      ),
    })),

  checkSuggestionTimeout: () => {
    const now = Date.now();
    set((s) => ({
      suggestions: s.suggestions.map((sg) =>
        sg.status === "pending" && new Date(sg.validUntil).getTime() < now
          ? { ...sg, status: "auto-effected" as const, reviewedAt: new Date().toISOString(), note: "30分钟未处理自动生效" }
          : sg
      ),
    }));
  },

  approvePurchase: (id, by, level) =>
    set((s) => ({
      purchaseOrders: s.purchaseOrders.map((po) => {
        if (po.id !== id) return po;
        const newApprovals = [
          ...po.approvals,
          { level, by, at: new Date().toISOString(), decision: "approve" as const },
        ];
        const nextStatus =
          level === 1 ? "pending-level2" : level === 2 ? "approved" : po.status;
        return { ...po, approvals: newApprovals, status: nextStatus as any };
      }),
    })),

  rejectPurchase: (id, by, level) =>
    set((s) => ({
      purchaseOrders: s.purchaseOrders.map((po) =>
        po.id === id
          ? {
              ...po,
              status: "rejected" as const,
              approvals: [
                ...po.approvals,
                { level, by, at: new Date().toISOString(), decision: "reject" as const },
              ],
            }
          : po
      ),
    })),

  approveConstruction: (id, slotIdx) =>
    set((s) => ({
      constructions: s.constructions.map((c) =>
        c.id === id
          ? {
              ...c,
              status: "approved" as const,
              approvedSlot: c.suggestedSlots[slotIdx],
              lockedAreas: [`${c.lineId}-${c.stationName ?? c.trackSection ?? "区间"}作业区`],
            }
          : c
      ),
    })),

  rejectConstruction: (id) =>
    set((s) => ({
      constructions: s.constructions.map((c) =>
        c.id === id ? { ...c, status: "rejected" as const } : c
      ),
    })),
}));
