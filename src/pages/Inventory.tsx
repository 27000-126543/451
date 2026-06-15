import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select, Input, Textarea } from "@/components/ui/Form";
import { useAppStore } from "@/store/useAppStore";
import { useAuthStore } from "@/store/useAuthStore";
import { cn, formatCurrency, formatDateTime, numberWithCommas } from "@/utils";
import {
  Warehouse,
  AlertTriangle,
  ShoppingCart,
  TrendingDown,
  CheckCircle2,
  XCircle,
  Filter,
  Search,
  Package,
  Clock,
  Send,
  ChevronRight,
  FileCheck,
  ArrowRight,
} from "lucide-react";
import type { SparePart, PurchaseOrder } from "@/types";

export default function Inventory() {
  const { spareParts, purchaseOrders, approvePurchase, rejectPurchase } = useAppStore();
  const currentUser = useAuthStore((s) => s.currentUser);

  const [warehouse, setWarehouse] = useState("all");
  const [stockStatus, setStockStatus] = useState("all");
  const [keyword, setKeyword] = useState("");
  const [poModal, setPoModal] = useState<PurchaseOrder | null>(null);
  const [showNewPO, setShowNewPO] = useState(false);
  const [selectedParts, setSelectedParts] = useState<Record<string, number>>({});
  const [note, setNote] = useState("");

  const warehouses = Array.from(new Set(spareParts.map((p) => p.warehouse)));

  const lowStockParts = spareParts.filter((p) => p.quantity <= p.safetyLevel);
  const filteredParts = spareParts.filter((p) => {
    if (warehouse !== "all" && p.warehouse !== warehouse) return false;
    if (stockStatus === "low" && p.quantity > p.safetyLevel) return false;
    if (stockStatus === "normal" && p.quantity <= p.safetyLevel) return false;
    if (keyword && !(p.name.includes(keyword) || p.sku.includes(keyword))) return false;
    return true;
  });
  const totalValue = spareParts.reduce((s, p) => s + p.quantity * 280, 0);

  const pendingLevel1 = purchaseOrders.filter((p) => p.status === "pending-level1").length;
  const pendingLevel2 = purchaseOrders.filter((p) => p.status === "pending-level2").length;

  const isApprover = currentUser.role === "maintenance" || currentUser.role === "general";

  return (
    <AppLayout>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-100 tracking-wide mb-1">
            备件库存管理中心
          </h1>
          <p className="text-sm text-slate-400">
            备件全生命周期管理 · 库存低于安全线自动预警 · 多级审批采购
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <Select
            value={warehouse}
            onChange={(e) => setWarehouse(e.target.value)}
            options={[{ value: "all", label: "全部仓库" }, ...warehouses.map((w) => ({ value: w, label: w }))]}
            className="w-40"
          />
          <Select
            value={stockStatus}
            onChange={(e) => setStockStatus(e.target.value)}
            options={[
              { value: "all", label: "全部状态" },
              { value: "low", label: "⚠ 低库存" },
              { value: "normal", label: "库存充足" },
            ]}
            className="w-40"
          />
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              className="input-base pl-8 !py-2 w-48"
              placeholder="搜索备件/SKU..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
          <Button variant="primary" onClick={() => setShowNewPO(true)}>
            <ShoppingCart size={14} />
            新建采购申请
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-info/15 text-accent-info"><Package size={18} /></div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">SKU总数</div>
              <div className="font-display font-bold text-2xl text-slate-100">{spareParts.length}</div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-success/15 text-accent-success"><Warehouse size={18} /></div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">库存总值</div>
              <div className="font-display font-bold text-2xl text-slate-100">{formatCurrency(totalValue).slice(0, 6)}万</div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-danger/15 text-accent-danger relative">
              <AlertTriangle size={18} />
              {lowStockParts.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent-danger text-white text-[10px] font-bold flex items-center justify-center">{lowStockParts.length}</span>
              )}
            </div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">低库存预警</div>
              <div className="font-display font-bold text-2xl text-slate-100">{lowStockParts.length}</div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-warning/15 text-accent-warning">
              <Clock size={18} />
            </div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">一级审批中</div>
              <div className="font-display font-bold text-2xl text-slate-100">{pendingLevel1}</div>
            </div>
          </div>
        </Card>
        <Card padding="!p-4" glow className="!col-span-2 md:!col-span-4 xl:!col-span-1">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-accent-purple/15 text-accent-purple"><FileCheck size={18} /></div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">二级审批中</div>
              <div className="font-display font-bold text-2xl text-slate-100">{pendingLevel2}</div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-4 mb-6">
        <Card title="备件库存清单" subtitle="实时数量 · 安全线预警" className="col-span-12 xl:col-span-7" padding="!p-4">
          <div className="max-h-[560px] overflow-auto">
            <table className="data-table">
              <thead className="sticky top-0 bg-deep-900/95 backdrop-blur z-10">
                <tr>
                  <th>备件名称</th>
                  <th>SKU编码</th>
                  <th>所在仓库</th>
                  <th>单位</th>
                  <th className="text-right">当前库存</th>
                  <th className="text-right">安全线</th>
                  <th>状态</th>
                </tr>
              </thead>
              <tbody>
                {filteredParts.map((p) => {
                  const low = p.quantity <= p.safetyLevel;
                  const percent = Math.min(100, Math.round((p.quantity / Math.max(p.safetyLevel, 1)) * 50));
                  return (
                    <tr key={p.id}>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center">
                            <Package size={14} className="text-slate-400" />
                          </div>
                          <span className="font-medium text-slate-100">{p.name}</span>
                          {low && <Badge tone="danger" size="sm" className="!text-[10px] animate-pulse">预警</Badge>}
                        </div>
                      </td>
                      <td className="font-mono text-xs text-slate-400">{p.sku}</td>
                      <td className="text-slate-300">{p.warehouse}</td>
                      <td className="text-slate-400">{p.unit}</td>
                      <td className="text-right">
                        <span className={cn("font-mono font-bold", low ? "text-accent-danger" : "text-accent-success")}>
                          {numberWithCommas(p.quantity)}
                        </span>
                      </td>
                      <td className="text-right font-mono text-slate-500">{p.safetyLevel}</td>
                      <td className="w-40">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                            <div
                              className={cn("h-full rounded-full transition-all", low ? "bg-accent-danger" : "bg-accent-success")}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                          <Badge tone={low ? "danger" : "success"} size="sm" className="!text-[10px] shrink-0">
                            {low ? "偏低" : "充足"}
                          </Badge>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card
          title="采购审批流"
          subtitle={`共 ${purchaseOrders.length} 张采购单 · 多级审批`}
          className="col-span-12 xl:col-span-5"
          padding="!p-4"
        >
          <div className="space-y-3 max-h-[560px] overflow-auto pr-1">
            {purchaseOrders.map((po) => {
              const statusMeta: Record<PurchaseOrder["status"], { tone: any; label: string; step: number }> = {
                "pending-level1": { tone: "warning", label: "待一级审批", step: 1 },
                "pending-level2": { tone: "purple", label: "待二级审批", step: 2 },
                approved: { tone: "success", label: "已批准", step: 3 },
                rejected: { tone: "neutral", label: "已驳回", step: 0 },
              };
              const sm = statusMeta[po.status];
              return (
                <div
                  key={po.id}
                  className="p-4 rounded-xl border bg-white/[0.025] border-white/5 hover:border-white/10 transition cursor-pointer"
                  onClick={() => setPoModal(po)}
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <div className="font-mono font-bold text-slate-100">{po.id}</div>
                      <div className="text-[11px] text-slate-500">{formatDateTime(po.createdAt)} · 申请人：{po.applicant}</div>
                    </div>
                    <Badge tone={sm.tone as any} size="sm" className="!text-[10px] shrink-0">
                      {sm.label}
                    </Badge>
                  </div>
                  <div className="space-y-1.5 mb-3 text-xs">
                    {po.parts.slice(0, 2).map((p) => (
                      <div key={p.partId} className="flex items-center justify-between">
                        <span className="text-slate-300 truncate">{p.partName}</span>
                        <span className="font-mono text-slate-400">× {p.quantity}</span>
                      </div>
                    ))}
                    {po.parts.length > 2 && (
                      <div className="text-slate-500">...等 {po.parts.length} 项</div>
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <div className="flex items-center gap-1 text-xs text-slate-400">
                      {[1, 2, 3].map((s) => (
                        <div key={s} className="flex items-center gap-1">
                          <div
                            className={cn(
                              "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold",
                              sm.step >= s
                                ? "bg-accent-success/20 text-accent-success"
                                : "bg-white/5 text-slate-600"
                            )}
                          >
                            {sm.step > s ? <CheckCircle2 size={12} /> : s}
                          </div>
                          {s < 3 && <div className={cn("w-6 h-px", sm.step > s ? "bg-accent-success/50" : "bg-white/10")} />}
                        </div>
                      ))}
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-slate-500">合计金额</div>
                      <div className="font-display font-bold text-lg text-accent-warning">{formatCurrency(po.totalAmount)}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <Modal
        open={!!poModal}
        onClose={() => setPoModal(null)}
        title={`采购单详情 · ${poModal?.id ?? ""}`}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPoModal(null)}>关闭</Button>
            {poModal && isApprover && poModal.status === "pending-level1" && (
              <>
                <Button variant="danger" onClick={() => { rejectPurchase(poModal.id, currentUser.name, 1); setPoModal(null); }}>
                  <XCircle size={14} /> 一级驳回
                </Button>
                <Button variant="primary" onClick={() => { approvePurchase(poModal.id, currentUser.name, 1); setPoModal(null); }}>
                  <CheckCircle2 size={14} /> 一级审批通过
                </Button>
              </>
            )}
            {poModal && currentUser.role === "general" && poModal.status === "pending-level2" && (
              <>
                <Button variant="danger" onClick={() => { rejectPurchase(poModal.id, currentUser.name, 2); setPoModal(null); }}>
                  <XCircle size={14} /> 二级驳回
                </Button>
                <Button variant="primary" onClick={() => { approvePurchase(poModal.id, currentUser.name, 2); setPoModal(null); }}>
                  <CheckCircle2 size={14} /> 总经理审批
                </Button>
              </>
            )}
          </>
        }
      >
        {poModal && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                <div className="text-xs text-slate-500 mb-1">申请人</div>
                <div className="font-medium text-slate-100">{poModal.applicant}</div>
              </div>
              <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                <div className="text-xs text-slate-500 mb-1">申请时间</div>
                <div className="font-mono text-slate-200">{formatDateTime(poModal.createdAt)}</div>
              </div>
              <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                <div className="text-xs text-slate-500 mb-1">采购总额</div>
                <div className="font-display font-bold text-xl text-accent-warning">{formatCurrency(poModal.totalAmount)}</div>
              </div>
            </div>
            <div className="rounded-xl border border-white/5 overflow-hidden">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>备件名称</th>
                    <th>备件编码</th>
                    <th className="text-right">单价</th>
                    <th className="text-right">数量</th>
                    <th className="text-right">小计</th>
                  </tr>
                </thead>
                <tbody>
                  {poModal.parts.map((p) => (
                    <tr key={p.partId}>
                      <td className="font-medium text-slate-100">{p.partName}</td>
                      <td className="font-mono text-xs text-slate-500">{p.partId}</td>
                      <td className="text-right font-mono text-slate-300">{formatCurrency(p.price)}</td>
                      <td className="text-right font-mono text-slate-300">× {p.quantity}</td>
                      <td className="text-right font-mono font-bold text-accent-success">{formatCurrency(p.price * p.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-400 mb-2">审批记录</div>
              <div className="space-y-2">
                {poModal.approvals.length === 0 && (
                  <div className="p-3 rounded-lg bg-white/[0.02] border border-dashed border-white/10 text-center text-slate-500 text-xs">
                    暂无审批记录
                  </div>
                )}
                {poModal.approvals.map((a, i) => (
                  <div key={i} className="p-3 rounded-lg bg-white/[0.03] border border-white/5 text-sm flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {a.decision === "approve" ? (
                        <div className="p-1.5 rounded-md bg-accent-success/15 text-accent-success"><CheckCircle2 size={13} /></div>
                      ) : (
                        <div className="p-1.5 rounded-md bg-accent-danger/15 text-accent-danger"><XCircle size={13} /></div>
                      )}
                      <div>
                        <span className="text-slate-100 font-medium">{a.by}</span>
                        <span className="text-slate-500 text-xs mx-2">·</span>
                        <span className="text-xs text-slate-500">第{a.level}级审批 · {a.decision === "approve" ? "通过" : "驳回"}</span>
                      </div>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500">{formatDateTime(a.at)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={showNewPO}
        onClose={() => setShowNewPO(false)}
        title="新建采购申请"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowNewPO(false)}>取消</Button>
            <Button variant="primary" onClick={() => { alert("采购单已提交！"); setShowNewPO(false); setSelectedParts({}); }}>
              <Send size={14} /> 提交采购申请
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-accent-warning/10 border border-accent-warning/20 text-xs text-accent-warning flex items-start gap-2">
            <AlertTriangle size={14} className="shrink-0 mt-0.5" />
            <span>以下备件库存低于安全线，已自动加入采购建议清单</span>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-400 mb-2">选择采购备件</div>
            <div className="max-h-80 overflow-auto rounded-xl border border-white/5 divide-y divide-white/5">
              {lowStockParts.concat(spareParts.filter(p => p.quantity > p.safetyLevel).slice(0, 6)).map((p) => (
                <div key={p.id} className="p-3 flex items-center gap-3 hover:bg-white/[0.03] transition">
                  <input
                    type="checkbox"
                    checked={!!selectedParts[p.id]}
                    onChange={(e) => {
                      const next = { ...selectedParts };
                      if (e.target.checked) next[p.id] = next[p.id] ?? Math.max(1, p.safetyLevel * 2 - p.quantity);
                      else delete next[p.id];
                      setSelectedParts(next);
                    }}
                    className="w-4 h-4 rounded border-white/20 bg-deep-900"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-100 flex items-center gap-2">
                      {p.name}
                      {p.quantity <= p.safetyLevel && <Badge tone="danger" size="sm" className="!text-[10px]">预警</Badge>}
                    </div>
                    <div className="text-[11px] text-slate-500">{p.sku} · 当前库存 {p.quantity}/{p.safetyLevel} · {p.warehouse}</div>
                  </div>
                  <div className="w-28">
                    <input
                      type="number"
                      min={0}
                      value={selectedParts[p.id] ?? 0}
                      disabled={!selectedParts[p.id]}
                      onChange={(e) => setSelectedParts({ ...selectedParts, [p.id]: Math.max(0, Number(e.target.value)) })}
                      className="input-base !py-1.5 text-center text-sm"
                    />
                  </div>
                  <span className="text-xs text-slate-500 w-8 text-center">{p.unit}</span>
                </div>
              ))}
            </div>
          </div>
          <Textarea label="备注说明" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="采购原因、供应商建议、到货时间要求..." />
        </div>
      </Modal>
    </AppLayout>
  );
}
