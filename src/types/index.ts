export type UserRole =
  | "repair"
  | "station"
  | "dispatcher"
  | "maintenance"
  | "general";

export interface User {
  id: string;
  name: string;
  role: UserRole;
  department: string;
  stationId?: string;
}

export const ROLE_LABEL: Record<UserRole, string> = {
  repair: "检修人员",
  station: "值班站长",
  dispatcher: "调度员",
  maintenance: "维修主管",
  general: "总经理",
};

export type CrowdLevel = "low" | "medium" | "high" | "extreme";

export interface Station {
  id: string;
  name: string;
  lineId: string;
  position: { x: number; y: number };
  crowdLevel: CrowdLevel;
  inFlow: number;
  outFlow: number;
  isTransfer: boolean;
}

export interface Line {
  id: string;
  name: string;
  color: string;
  stations: Station[];
}

export type TrainStatus = "running" | "stopped" | "warning" | "fault";
export type TrainDirection = "up" | "down";

export interface Train {
  id: string;
  name: string;
  lineId: string;
  speed: number;
  position: number;
  fromStation: string;
  toStation: string;
  direction: TrainDirection;
  status: TrainStatus;
  onboardDevices: {
    traction: boolean;
    brake: boolean;
    door: boolean;
    ac: boolean;
    signal: boolean;
  };
  speedHistory: { time: string; speed: number }[];
}

export type AlarmType = "train" | "equipment" | "power" | "environment";
export type AlarmLevel = "critical" | "warning" | "notice";
export type AlarmStatus =
  | "pending"
  | "assigned"
  | "processing"
  | "completed"
  | "escalated";

export interface AlarmOrder {
  id: string;
  type: AlarmType;
  level: AlarmLevel;
  trainId?: string;
  equipmentId?: string;
  stationId?: string;
  lineId?: string;
  title: string;
  description: string;
  createdAt: string;
  status: AlarmStatus;
  assignedTeam?: string;
  assignedAt?: string;
  completedAt?: string;
  photoUrl?: string;
  escalated: boolean;
}

export type SuggestionType = "add-train" | "adjust-interval";
export type SuggestionStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "auto-effected";

export interface ScheduleSuggestion {
  id: string;
  type: SuggestionType;
  lineId: string;
  stationId?: string;
  reason: string;
  currentInterval?: number;
  suggestedInterval?: number;
  addTrainCount?: number;
  createdAt: string;
  validUntil: string;
  status: SuggestionStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  note?: string;
}

export type EquipmentType =
  | "signal"
  | "power"
  | "hvac"
  | "door"
  | "escalator"
  | "elevator";
export type EquipmentStatus = "normal" | "warning" | "fault";

export interface Equipment {
  id: string;
  name: string;
  stationId: string;
  stationName: string;
  type: EquipmentType;
  status: EquipmentStatus;
  lastMaintain: string;
  position: { x: number; y: number };
}

export interface SparePart {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  safetyLevel: number;
  warehouse: string;
  unit: string;
  lastUpdated: string;
}

export type POStatus =
  | "pending-level1"
  | "pending-level2"
  | "approved"
  | "rejected";

export interface PurchaseApproval {
  level: number;
  by: string;
  at: string;
  decision: "approve" | "reject";
}

export interface PurchaseOrder {
  id: string;
  parts: { partId: string; partName: string; quantity: number; price: number }[];
  totalAmount: number;
  status: POStatus;
  createdAt: string;
  applicant: string;
  approvals: PurchaseApproval[];
}

export type PowerStatus = "normal" | "fluctuation" | "backup-active";

export interface PowerReading {
  id: string;
  substation: string;
  circuit: string;
  lineId: string;
  voltage: number;
  current: number;
  timestamp: string;
  status: PowerStatus;
}

export type VentStatus = "auto" | "high" | "low" | "off";
export type ACStatus = "cooling" | "heating" | "auto" | "off";

export interface EnvironmentReading {
  stationId: string;
  stationName: string;
  temperature: number;
  humidity: number;
  co2: number;
  ventStatus: VentStatus;
  acStatus: ACStatus;
  timestamp: string;
}

export type ConstructionType = "inspection" | "repair" | "upgrade";
export type ConstructionStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "conflict-detected";

export interface TimeSlot {
  date: string;
  start: string;
  end: string;
}

export interface ConstructionRequest {
  id: string;
  title: string;
  lineId: string;
  stationId?: string;
  stationName?: string;
  trackSection?: string;
  type: ConstructionType;
  applicant: string;
  department: string;
  suggestedSlots: TimeSlot[];
  approvedSlot?: TimeSlot;
  status: ConstructionStatus;
  lockedAreas: string[];
  createdAt: string;
  description?: string;
}

export interface EnergyData {
  time: string;
  total: number;
  traction: number;
  hvac: number;
  lighting: number;
  other: number;
}

export interface DashboardKPI {
  onTimeRate: number;
  avgCrowdIndex: number;
  equipmentHealth: number;
  workOrderCompleteRate: number;
  todayEnergy: number;
  pendingAlarms: number;
  onTimeTrend: number[];
  energyTrend: number[];
  workOrderTrend: number[];
  crowdTrend: number[];
}

export interface LineOnTimeStat {
  lineId: string;
  lineName: string;
  rate: number;
  total: number;
  onTime: number;
  delayed: number;
  color: string;
}

export interface TeamRank {
  team: string;
  completed: number;
  avgTime: string;
  rate: number;
}

export interface SubsystemHealth {
  name: string;
  key: "signal" | "power" | "hvac" | "door";
  value: number;
  color: string;
}
