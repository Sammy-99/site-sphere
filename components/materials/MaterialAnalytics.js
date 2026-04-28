"use client";

import { useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { format, subDays } from "date-fns";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { getMaterialType } from "@/lib/schemas";

export function MaterialAnalytics({ materialId, entries }) {
  const matType = getMaterialType(materialId);

  const summary = useMemo(() => {
    const qty = entries.reduce((s, e) => s + (e.quantity || 0), 0);
    const cost = entries.reduce(
      (s, e) => s + (e.quantity || 0) * (e.unitCost || 0),
      0
    );
    const avgUnit = qty > 0 ? cost / qty : 0;
    const supplierMap = new Map();
    entries.forEach((e) => {
      const k = e.supplier || e.vendor || "—";
      supplierMap.set(k, (supplierMap.get(k) || 0) + (e.quantity || 0));
    });
    const topSupplier = [...supplierMap.entries()].sort((a, b) => b[1] - a[1])[0];
    return { qty, cost, avgUnit, topSupplier };
  }, [entries]);

  const series = useMemo(() => {
    const days = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = subDays(now, i);
      days.push({
        key: format(d, "yyyy-MM-dd"),
        label: format(d, "MMM d"),
        quantity: 0,
      });
    }
    const idx = Object.fromEntries(days.map((d, i) => [d.key, i]));
    entries.forEach((e) => {
      if (e.date in idx) days[idx[e.date]].quantity += e.quantity || 0;
    });
    return days;
  }, [entries]);

  return (
    <Card>
      <CardHeader
        title={`${matType?.label} analytics`}
        subtitle="Filtered totals and 30-day usage trend."
      />
      <CardBody className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-surface-muted/60 p-3">
            <p className="text-xs uppercase tracking-wide text-ink-mute">Total qty</p>
            <p className="mt-1 text-lg font-semibold text-ink">
              {formatNumber(summary.qty)} {matType?.unit}
            </p>
          </div>
          <div className="rounded-xl bg-surface-muted/60 p-3">
            <p className="text-xs uppercase tracking-wide text-ink-mute">Total cost</p>
            <p className="mt-1 text-lg font-semibold text-ink">
              {formatCurrency(summary.cost)}
            </p>
          </div>
          <div className="rounded-xl bg-surface-muted/60 p-3">
            <p className="text-xs uppercase tracking-wide text-ink-mute">Avg unit cost</p>
            <p className="mt-1 text-lg font-semibold text-ink">
              {formatCurrency(summary.avgUnit)}
            </p>
          </div>
          <div className="rounded-xl bg-surface-muted/60 p-3">
            <p className="text-xs uppercase tracking-wide text-ink-mute">Top supplier</p>
            <p className="mt-1 text-sm font-semibold text-ink truncate">
              {summary.topSupplier
                ? `${summary.topSupplier[0]} (${formatNumber(summary.topSupplier[1])})`
                : "—"}
            </p>
          </div>
        </div>

        <div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={series} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
              <defs>
                <linearGradient id="matQty" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={matType?.color || "#1b6cea"} stopOpacity={0.45} />
                  <stop offset="95%" stopColor={matType?.color || "#1b6cea"} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
              <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  background: "white",
                  border: "1px solid #e2e8f0",
                  borderRadius: "12px",
                  padding: "8px 10px",
                  fontSize: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="quantity"
                stroke={matType?.color || "#1b6cea"}
                fill="url(#matQty)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardBody>
    </Card>
  );
}

export default MaterialAnalytics;
