import {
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
  User,
} from "@/types";

const now = new Date();
const hours = now.getHours();
const dateStr = now.toISOString().split("T")[0];
const hh = (n: number) => n.toString().padStart(2, "0");

function timeOffset(minsAgo: number) {
  const d = new Date(now.getTime() - minsAgo * 60000);
  return d.toISOString();
}

export const seedUsers: User[] = [
  { id: "u1", name: "张建国", role: "repair", department: "车辆检修一部" },
  { id: "u2", name: "李明华", role: "station", department: "中心站", stationId: "s103" },
  { id: "u3", name: "王调度", role: "dispatcher", department: "运营调度中心" },
  { id: "u4", name: "赵主管", role: "maintenance", department: "设备维保部" },
  { id: "u5", name: "孙总经理", role: "general", department: "运营管理总部" },
];

export const seedLines: Line[] = [
  {
    id: "l1",
    name: "1号线",
    color: "#E11D48",
    stations: [
      { id: "s101", name: "西郊公园", lineId: "l1", position: { x: 40, y: 180 }, crowdLevel: "low", inFlow: 120, outFlow: 98, isTransfer: false },
      { id: "s102", name: "大学城", lineId: "l1", position: { x: 140, y: 180 }, crowdLevel: "medium", inFlow: 480, outFlow: 410, isTransfer: false },
      { id: "s103", name: "中心广场", lineId: "l1", position: { x: 260, y: 180 }, crowdLevel: "extreme", inFlow: 1280, outFlow: 1150, isTransfer: true },
      { id: "s104", name: "人民医院", lineId: "l1", position: { x: 380, y: 180 }, crowdLevel: "high", inFlow: 760, outFlow: 690, isTransfer: false },
      { id: "s105", name: "科技园", lineId: "l1", position: { x: 500, y: 180 }, crowdLevel: "high", inFlow: 820, outFlow: 910, isTransfer: true },
      { id: "s106", name: "东站", lineId: "l1", position: { x: 620, y: 180 }, crowdLevel: "extreme", inFlow: 1450, outFlow: 1320, isTransfer: true },
      { id: "s107", name: "滨江新区", lineId: "l1", position: { x: 740, y: 180 }, crowdLevel: "medium", inFlow: 540, outFlow: 480, isTransfer: false },
    ],
  },
  {
    id: "l2",
    name: "2号线",
    color: "#0EA5E9",
    stations: [
      { id: "s201", name: "北站", lineId: "l2", position: { x: 260, y: 40 }, crowdLevel: "high", inFlow: 920, outFlow: 870, isTransfer: false },
      { id: "s202", name: "体育馆", lineId: "l2", position: { x: 260, y: 100 }, crowdLevel: "medium", inFlow: 520, outFlow: 490, isTransfer: false },
      { id: "s103_b", name: "中心广场", lineId: "l2", position: { x: 260, y: 180 }, crowdLevel: "extreme", inFlow: 1180, outFlow: 1250, isTransfer: true },
      { id: "s204", name: "美术馆", lineId: "l2", position: { x: 260, y: 260 }, crowdLevel: "low", inFlow: 210, outFlow: 190, isTransfer: false },
      { id: "s105_b", name: "科技园", lineId: "l2", position: { x: 260, y: 340 }, crowdLevel: "high", inFlow: 780, outFlow: 820, isTransfer: true },
      { id: "s206", name: "南山公园", lineId: "l2", position: { x: 260, y: 420 }, crowdLevel: "medium", inFlow: 410, outFlow: 380, isTransfer: false },
    ],
  },
  {
    id: "l3",
    name: "3号线",
    color: "#22C55E",
    stations: [
      { id: "s301", name: "机场T3", lineId: "l3", position: { x: 500, y: 40 }, crowdLevel: "high", inFlow: 890, outFlow: 920, isTransfer: false },
      { id: "s302", name: "会展中心", lineId: "l3", position: { x: 560, y: 90 }, crowdLevel: "medium", inFlow: 540, outFlow: 510, isTransfer: false },
      { id: "s106_b", name: "东站", lineId: "l3", position: { x: 620, y: 180 }, crowdLevel: "extreme", inFlow: 1350, outFlow: 1280, isTransfer: true },
      { id: "s304", name: "金融城", lineId: "l3", position: { x: 680, y: 270 }, crowdLevel: "high", inFlow: 860, outFlow: 910, isTransfer: false },
      { id: "s305", name: "软件园", lineId: "l3", position: { x: 740, y: 360 }, crowdLevel: "medium", inFlow: 620, outFlow: 650, isTransfer: false },
      { id: "s306", name: "南部新城", lineId: "l3", position: { x: 800, y: 440 }, crowdLevel: "low", inFlow: 290, outFlow: 270, isTransfer: false },
    ],
  },
];

const stationPool = ["s101", "s102", "s103", "s104", "s105", "s106", "s107", "s201", "s202", "s204", "s206", "s301", "s302", "s304", "s305", "s306"];

function speedHistory() {
  const arr: { time: string; speed: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 30000);
    arr.push({
      time: `${hh(d.getHours())}:${hh(d.getMinutes())}`,
      speed: Math.round(50 + Math.random() * 60),
    });
  }
  return arr;
}

export const seedTrains: Train[] = [
  { id: "t01", name: "0101号", lineId: "l1", speed: 72, position: 18, fromStation: "西郊公园", toStation: "大学城", direction: "down", status: "running", onboardDevices: { traction: true, brake: true, door: true, ac: true, signal: true }, speedHistory: speedHistory() },
  { id: "t02", name: "0103号", lineId: "l1", speed: 0, position: 42, fromStation: "中心广场", toStation: "人民医院", direction: "down", status: "stopped", onboardDevices: { traction: true, brake: true, door: true, ac: true, signal: true }, speedHistory: speedHistory() },
  { id: "t03", name: "0105号", lineId: "l1", speed: 65, position: 67, fromStation: "人民医院", toStation: "科技园", direction: "down", status: "warning", onboardDevices: { traction: true, brake: true, door: true, ac: false, signal: true }, speedHistory: speedHistory() },
  { id: "t04", name: "0107号", lineId: "l1", speed: 58, position: 82, fromStation: "科技园", toStation: "东站", direction: "down", status: "running", onboardDevices: { traction: true, brake: true, door: true, ac: true, signal: true }, speedHistory: speedHistory() },
  { id: "t05", name: "0109号", lineId: "l1", speed: 80, position: 30, fromStation: "滨江新区", toStation: "东站", direction: "up", status: "running", onboardDevices: { traction: true, brake: true, door: true, ac: true, signal: true }, speedHistory: speedHistory() },
  { id: "t06", name: "0111号", lineId: "l1", speed: 0, position: 55, fromStation: "中心广场", toStation: "大学城", direction: "up", status: "fault", onboardDevices: { traction: false, brake: true, door: true, ac: true, signal: false }, speedHistory: speedHistory() },
  { id: "t07", name: "0202号", lineId: "l2", speed: 68, position: 22, fromStation: "北站", toStation: "体育馆", direction: "down", status: "running", onboardDevices: { traction: true, brake: true, door: true, ac: true, signal: true }, speedHistory: speedHistory() },
  { id: "t08", name: "0204号", lineId: "l2", speed: 55, position: 55, fromStation: "中心广场", toStation: "美术馆", direction: "down", status: "running", onboardDevices: { traction: true, brake: true, door: true, ac: true, signal: true }, speedHistory: speedHistory() },
  { id: "t09", name: "0206号", lineId: "l2", speed: 62, position: 78, fromStation: "科技园", toStation: "南山公园", direction: "down", status: "warning", onboardDevices: { traction: true, brake: false, door: true, ac: true, signal: true }, speedHistory: speedHistory() },
  { id: "t10", name: "0301号", lineId: "l3", speed: 74, position: 30, fromStation: "机场T3", toStation: "会展中心", direction: "down", status: "running", onboardDevices: { traction: true, brake: true, door: true, ac: true, signal: true }, speedHistory: speedHistory() },
  { id: "t11", name: "0303号", lineId: "l3", speed: 50, position: 58, fromStation: "东站", toStation: "金融城", direction: "down", status: "running", onboardDevices: { traction: true, brake: true, door: true, ac: true, signal: true }, speedHistory: speedHistory() },
  { id: "t12", name: "0305号", lineId: "l3", speed: 0, position: 82, fromStation: "软件园", toStation: "南部新城", direction: "down", status: "stopped", onboardDevices: { traction: true, brake: true, door: true, ac: true, signal: true }, speedHistory: speedHistory() },
];

export const seedAlarms: AlarmOrder[] = [
  { id: "alarm001", type: "train", level: "critical", trainId: "t06", lineId: "l1", title: "111号列车牵引系统故障", description: "牵引电机输出异常，列车已停靠中心广场站，需紧急检修", createdAt: timeOffset(25), status: "processing", assignedTeam: "车辆一部A班", assignedAt: timeOffset(23), escalated: false },
  { id: "alarm002", type: "equipment", level: "warning", equipmentId: "eq015", stationId: "s106", lineId: "l1", title: "东站2号屏蔽门异常开关", description: "屏蔽门开合延迟超阈值，需现场检查机械结构", createdAt: timeOffset(40), status: "assigned", assignedTeam: "机电维保B组", assignedAt: timeOffset(38), escalated: false },
  { id: "alarm003", type: "power", level: "critical", stationId: "s105", lineId: "l1", title: "科技园站供电波动", description: "35kV母线电压跌落12%，已启动备用回路", createdAt: timeOffset(8), status: "pending", escalated: false },
  { id: "alarm004", type: "equipment", level: "notice", equipmentId: "eq023", stationId: "s103", lineId: "l1", title: "中心广场自动扶梯3号运行异响", description: "上行梯级轻微震动，建议天窗期检修", createdAt: timeOffset(120), status: "pending", escalated: true },
  { id: "alarm005", type: "environment", level: "warning", stationId: "s201", lineId: "l2", title: "北站CO2浓度超标", description: "站厅区域CO2浓度达1350ppm，环控系统已加强通风", createdAt: timeOffset(15), status: "completed", assignedTeam: "环控一班", assignedAt: timeOffset(14), completedAt: timeOffset(2), photoUrl: "fixed", escalated: false },
  { id: "alarm006", type: "train", level: "warning", trainId: "t03", lineId: "l1", title: "105号列车空调故障", description: "3号车厢空调压缩机停机，车厢温度偏高", createdAt: timeOffset(55), status: "assigned", assignedTeam: "车辆空调组", assignedAt: timeOffset(52), escalated: false },
  { id: "alarm007", type: "equipment", level: "critical", equipmentId: "eq008", stationId: "s301", lineId: "l3", title: "机场T3站ATS信号机故障", description: "S3信号机红灯灭灯，已启用人工调度", createdAt: timeOffset(5), status: "pending", escalated: false },
  { id: "alarm008", type: "power", level: "notice", stationId: "s304", lineId: "l3", title: "金融城站UPS自检告警", description: "UPS电池组容量降至82%，建议检测", createdAt: timeOffset(180), status: "completed", assignedTeam: "供电二组", assignedAt: timeOffset(178), completedAt: timeOffset(90), escalated: false },
];

export const seedSuggestions: ScheduleSuggestion[] = [
  { id: "sg001", type: "adjust-interval", lineId: "l1", stationId: "s103", reason: "中心广场晚高峰客流激增，站台拥挤度达极端", currentInterval: 4, suggestedInterval: 2.5, createdAt: timeOffset(8), validUntil: timeOffset(-22), status: "pending" },
  { id: "sg002", type: "add-train", lineId: "l1", stationId: "s106", reason: "东站到达客流集中，出闸排队超80人", addTrainCount: 2, createdAt: timeOffset(18), validUntil: timeOffset(-12), status: "pending" },
  { id: "sg003", type: "adjust-interval", lineId: "l2", reason: "2号线整体客流较常态下降30%，建议延长间隔", currentInterval: 3.5, suggestedInterval: 5, createdAt: timeOffset(35), validUntil: timeOffset(5), status: "approved", reviewedBy: "王调度", reviewedAt: timeOffset(30), note: "已通知车辆段调整" },
  { id: "sg004", type: "add-train", lineId: "l3", stationId: "s301", reason: "机场T3航班集中到达，客流峰值预警", addTrainCount: 1, createdAt: timeOffset(90), validUntil: timeOffset(60), status: "auto-effected", reviewedAt: timeOffset(60), note: "超时自动生效" },
  { id: "sg005", type: "adjust-interval", lineId: "l2", stationId: "s201", reason: "北站活动散场，上行客流激增", currentInterval: 4, suggestedInterval: 3, createdAt: timeOffset(70), validUntil: timeOffset(40), status: "rejected", reviewedBy: "王调度", reviewedAt: timeOffset(65), note: "后续列车运力充足，观察10分钟" },
];

const eqTypes: Equipment["type"][] = ["signal", "power", "hvac", "door", "escalator", "elevator"];
const eqStatuses: Equipment["status"][] = ["normal", "normal", "normal", "normal", "warning", "normal", "fault", "normal"];
const eqNameMap: Record<Equipment["type"], string[]> = {
  signal: ["S1信号机", "S2信号机", "ATS控制器", "应答器", "道岔控制器"],
  power: ["变压器A组", "UPS电源1号", "配电柜B区", "整流器", "接触网监测"],
  hvac: ["空调主机1号", "空调主机2号", "新风机组", "排风机组", "冷水机组"],
  door: ["1号屏蔽门组", "2号屏蔽门组", "3号屏蔽门组", "4号屏蔽门组"],
  escalator: ["1号自动扶梯", "2号自动扶梯", "3号自动扶梯", "4号自动扶梯"],
  elevator: ["1号垂直电梯", "2号垂直电梯", "3号无障碍电梯"],
};

function seedEquipments(): Equipment[] {
  const list: Equipment[] = [];
  let i = 1;
  stationPool.forEach((sid) => {
    const s = seedLines.flatMap((l) => l.stations).find((x) => x.id === sid);
    const sn = s?.name || sid;
    eqTypes.forEach((t) => {
      const count = t === "escalator" ? 3 : 2;
      for (let c = 0; c < count; c++) {
        const names = eqNameMap[t];
        const status = eqStatuses[Math.floor(Math.random() * eqStatuses.length)];
        list.push({
          id: `eq${String(i).padStart(3, "0")}`,
          name: names[c % names.length],
          stationId: sid,
          stationName: sn,
          type: t,
          status: i === 15 ? "warning" : i === 8 ? "fault" : status,
          lastMaintain: timeOffset(Math.floor(Math.random() * 60 * 24 * 5)).split("T")[0],
          position: { x: 20 + Math.random() * 560, y: 20 + Math.random() * 320 },
        });
        i++;
      }
    });
  });
  return list;
}
export const seedEquipments: Equipment[] = seedEquipments();

export const seedSpareParts: SparePart[] = [
  { id: "sp001", name: "牵引电机轴承", sku: "TRC-BR-001", quantity: 18, safetyLevel: 25, warehouse: "车辆段主仓", unit: "套", lastUpdated: dateStr },
  { id: "sp002", name: "空调压缩机", sku: "HVAC-CP-102", quantity: 6, safetyLevel: 8, warehouse: "机电仓库", unit: "台", lastUpdated: dateStr },
  { id: "sp003", name: "屏蔽门电机", sku: "PSD-MT-033", quantity: 3, safetyLevel: 10, warehouse: "机电仓库", unit: "台", lastUpdated: dateStr },
  { id: "sp004", name: "信号机灯泡", sku: "SIG-BL-201", quantity: 52, safetyLevel: 40, warehouse: "通号仓", unit: "只", lastUpdated: dateStr },
  { id: "sp005", name: "UPS电池组", sku: "PWR-BT-120", quantity: 4, safetyLevel: 6, warehouse: "供电仓", unit: "组", lastUpdated: dateStr },
  { id: "sp006", name: "自动扶梯梯级", sku: "ESC-ST-045", quantity: 35, safetyLevel: 30, warehouse: "机电仓库", unit: "块", lastUpdated: dateStr },
  { id: "sp007", name: "制动闸片", sku: "BRK-PD-088", quantity: 12, safetyLevel: 20, warehouse: "车辆段主仓", unit: "副", lastUpdated: dateStr },
  { id: "sp008", name: "应答器天线", sku: "SIG-AN-155", quantity: 2, safetyLevel: 5, warehouse: "通号仓", unit: "套", lastUpdated: dateStr },
  { id: "sp009", name: "风机皮带", sku: "HVAC-BT-012", quantity: 28, safetyLevel: 20, warehouse: "环控仓", unit: "条", lastUpdated: dateStr },
  { id: "sp010", name: "光纤模块", sku: "NET-FO-10G", quantity: 22, safetyLevel: 15, warehouse: "通号仓", unit: "个", lastUpdated: dateStr },
];

export const seedPurchaseOrders: PurchaseOrder[] = [
  {
    id: "PO-2026-0612",
    parts: [
      { partId: "sp001", partName: "牵引电机轴承", quantity: 30, price: 4800 },
      { partId: "sp007", partName: "制动闸片", quantity: 25, price: 1200 },
    ],
    totalAmount: 174000,
    status: "approved",
    createdAt: timeOffset(60 * 24 * 3),
    applicant: "赵主管",
    approvals: [
      { level: 1, by: "维修主管", at: timeOffset(60 * 24 * 3 - 180), decision: "approve" },
      { level: 2, by: "总经理", at: timeOffset(60 * 24 * 2), decision: "approve" },
    ],
  },
  {
    id: "PO-2026-0614",
    parts: [
      { partId: "sp003", partName: "屏蔽门电机", quantity: 15, price: 6500 },
      { partId: "sp008", partName: "应答器天线", quantity: 10, price: 18000 },
    ],
    totalAmount: 277500,
    status: "pending-level2",
    createdAt: timeOffset(60 * 20),
    applicant: "赵主管",
    approvals: [{ level: 1, by: "维修主管", at: timeOffset(60 * 18), decision: "approve" }],
  },
  {
    id: "PO-2026-0615-01",
    parts: [{ partId: "sp005", partName: "UPS电池组", quantity: 8, price: 22000 }],
    totalAmount: 176000,
    status: "pending-level1",
    createdAt: timeOffset(120),
    applicant: "赵主管",
    approvals: [],
  },
];

export const seedPowerReadings: PowerReading[] = [
  { id: "pw1", substation: "主变电站A", circuit: "1号线馈线1", lineId: "l1", voltage: 34.8, current: 1285, timestamp: timeOffset(0), status: "normal" },
  { id: "pw2", substation: "主变电站A", circuit: "1号线馈线2", lineId: "l1", voltage: 35.1, current: 1310, timestamp: timeOffset(0), status: "normal" },
  { id: "pw3", substation: "主变电站B", circuit: "2号线馈线1", lineId: "l2", voltage: 34.2, current: 980, timestamp: timeOffset(0), status: "fluctuation" },
  { id: "pw4", substation: "主变电站B", circuit: "2号线馈线2", lineId: "l2", voltage: 35.0, current: 1025, timestamp: timeOffset(0), status: "backup-active" },
  { id: "pw5", substation: "主变电站C", circuit: "3号线馈线1", lineId: "l3", voltage: 34.9, current: 1120, timestamp: timeOffset(0), status: "normal" },
  { id: "pw6", substation: "主变电站C", circuit: "3号线馈线2", lineId: "l3", voltage: 35.0, current: 1085, timestamp: timeOffset(0), status: "normal" },
];

export const seedEnvReadings: EnvironmentReading[] = [
  { stationId: "s103", stationName: "中心广场", temperature: 26.2, humidity: 58, co2: 890, ventStatus: "high", acStatus: "cooling", timestamp: timeOffset(0) },
  { stationId: "s106", stationName: "东站", temperature: 25.8, humidity: 62, co2: 1020, ventStatus: "high", acStatus: "cooling", timestamp: timeOffset(0) },
  { stationId: "s201", stationName: "北站", temperature: 27.1, humidity: 65, co2: 1350, ventStatus: "high", acStatus: "cooling", timestamp: timeOffset(0) },
  { stationId: "s105", stationName: "科技园", temperature: 26.0, humidity: 55, co2: 780, ventStatus: "auto", acStatus: "auto", timestamp: timeOffset(0) },
  { stationId: "s301", stationName: "机场T3", temperature: 25.5, humidity: 52, co2: 720, ventStatus: "auto", acStatus: "cooling", timestamp: timeOffset(0) },
  { stationId: "s101", stationName: "西郊公园", temperature: 24.8, humidity: 50, co2: 520, ventStatus: "low", acStatus: "auto", timestamp: timeOffset(0) },
  { stationId: "s306", stationName: "南部新城", temperature: 25.0, humidity: 53, co2: 480, ventStatus: "low", acStatus: "auto", timestamp: timeOffset(0) },
  { stationId: "s206", stationName: "南山公园", temperature: 24.5, humidity: 60, co2: 450, ventStatus: "auto", acStatus: "off", timestamp: timeOffset(0) },
];

export const seedConstruction: ConstructionRequest[] = [
  {
    id: "CR-0615-01",
    title: "中心广场屏蔽门整体检修",
    lineId: "l1",
    stationId: "s103",
    stationName: "中心广场",
    trackSection: "L1-上行-K5+200",
    type: "repair",
    applicant: "机电部-李工",
    department: "机电维保部",
    suggestedSlots: [
      { date: dateStr, start: "00:30", end: "03:00" },
      { date: dateStr, start: "03:15", end: "04:30" },
    ],
    approvedSlot: { date: dateStr, start: "00:30", end: "03:00" },
    status: "approved",
    lockedAreas: ["L1-中心广场上行站台", "屏蔽门供电回路1-4"],
    createdAt: timeOffset(60 * 24 * 2),
    description: "更换2号门驱动电机，润滑全部导轨",
  },
  {
    id: "CR-0615-02",
    title: "科技园-东站区间轨道打磨",
    lineId: "l1",
    trackSection: "L1-K7+100~K8+600",
    type: "inspection",
    applicant: "工务-王工",
    department: "工务段",
    suggestedSlots: [{ date: dateStr, start: "01:00", end: "03:30" }],
    status: "pending",
    lockedAreas: [],
    createdAt: timeOffset(60 * 5),
    description: "区间波磨检测及小型打磨作业",
  },
  {
    id: "CR-0615-03",
    title: "2号线ATO软件升级",
    lineId: "l2",
    type: "upgrade",
    applicant: "通号-陈工",
    department: "通号部",
    suggestedSlots: [{ date: dateStr, start: "00:30", end: "03:00" }],
    status: "conflict-detected",
    lockedAreas: [],
    createdAt: timeOffset(60 * 3),
    description: "全线ATO车载+地面版本升级至V3.2",
  },
  {
    id: "CR-0616-01",
    title: "3号线冷水机组年度保养",
    lineId: "l3",
    stationId: "s301",
    stationName: "机场T3",
    type: "inspection",
    applicant: "环控-刘工",
    department: "环控部",
    suggestedSlots: [
      { date: new Date(now.getTime() + 86400000).toISOString().split("T")[0], start: "00:00", end: "04:00" },
    ],
    status: "pending",
    lockedAreas: [],
    createdAt: timeOffset(60 * 72),
  },
];

export function seedEnergyData(): EnergyData[] {
  const arr: EnergyData[] = [];
  for (let h = 0; h <= hours; h++) {
    const base = 2500 + Math.sin((h - 7) / 24 * Math.PI * 2) * 800 + (h >= 7 && h <= 9 ? 1200 : h >= 17 && h <= 19 ? 1500 : 0);
    const traction = base * 0.52;
    const hvac = base * 0.28;
    const lighting = base * 0.13;
    const other = base * 0.07;
    arr.push({
      time: `${hh(h)}:00`,
      total: Math.round(base),
      traction: Math.round(traction),
      hvac: Math.round(hvac),
      lighting: Math.round(lighting),
      other: Math.round(other),
    });
  }
  return arr;
}

export const seedKPI: DashboardKPI = {
  onTimeRate: 98.7,
  avgCrowdIndex: 68,
  equipmentHealth: 96.4,
  workOrderCompleteRate: 92.1,
  todayEnergy: 38756,
  pendingAlarms: 4,
  onTimeTrend: [97.8, 98.1, 97.9, 98.3, 98.0, 98.5, 98.7],
  energyTrend: [32100, 33500, 34200, 35800, 36900, 37500, 38756],
  workOrderTrend: [88, 90, 89, 91, 92, 93, 92.1],
  crowdTrend: [45, 52, 60, 72, 78, 70, 68],
};

export const seedOnTimeStats: LineOnTimeStat[] = [
  { lineId: "l1", lineName: "1号线", rate: 98.2, total: 420, onTime: 412, delayed: 8, color: "#E11D48" },
  { lineId: "l2", lineName: "2号线", rate: 99.1, total: 360, onTime: 357, delayed: 3, color: "#0EA5E9" },
  { lineId: "l3", lineName: "3号线", rate: 98.9, total: 310, onTime: 306, delayed: 4, color: "#22C55E" },
];

export const seedTeamRanks: TeamRank[] = [
  { team: "车辆一部A班", completed: 42, avgTime: "48分", rate: 98 },
  { team: "机电维保B组", completed: 38, avgTime: "55分", rate: 95 },
  { team: "通号一组", completed: 31, avgTime: "42分", rate: 97 },
  { team: "环控一班", completed: 28, avgTime: "36分", rate: 96 },
  { team: "供电二组", completed: 25, avgTime: "50分", rate: 93 },
];

export const seedSubsystems: SubsystemHealth[] = [
  { name: "信号系统", key: "signal", value: 97.8, color: "#38BDF8" },
  { name: "供电系统", key: "power", value: 95.2, color: "#FACC15" },
  { name: "环控系统", key: "hvac", value: 98.5, color: "#20C997" },
  { name: "屏蔽门", key: "door", value: 94.1, color: "#FF922B" },
];
