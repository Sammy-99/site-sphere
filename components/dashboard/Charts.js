"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";
import { formatCurrency, formatNumber } from "@/lib/utils";

const PIE_COLORS = ["#1b6cea", "#10b981", "#f59e0b", "#a855f7", "#0f766e", "#ef4444"];

const tooltipStyle = {
  background: "white",
  border: "1px solid #e2e8f0",
  borderRadius: "12px",
  padding: "8px 10px",
  fontSize: "12px",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
};

export function BudgetVsSpentChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} barSize={28} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
        <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis
          stroke="#94a3b8"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(v, name) => [formatCurrency(v), name]}
        />
        <Legend
          iconType="circle"
          wrapperStyle={{ fontSize: 12, color: "#64748b" }}
        />
        <Bar dataKey="budget" name="Budget" fill="#b8dcff" radius={[8, 8, 0, 0]} />
        <Bar dataKey="spent" name="Spent" fill="#1b6cea" radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ExpensePieChart({ data }) {
  if (!data?.length) return <div className="py-12 text-center text-sm text-ink-mute">No expenses yet.</div>;
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(v, name) => [formatCurrency(v), name]}
        />
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={50}
          outerRadius={90}
          paddingAngle={2}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
          ))}
        </Pie>
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: "#64748b" }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function BurnRateChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
        <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis
          stroke="#94a3b8"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
        />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCurrency(v)} />
        <Line
          type="monotone"
          dataKey="amount"
          stroke="#1b6cea"
          strokeWidth={2.5}
          dot={{ r: 3, fill: "#1b6cea" }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function MaterialUsageArea({ data, materials }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
        <defs>
          {materials.map((m) => (
            <linearGradient key={m.id} id={`grad_${m.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={m.color} stopOpacity={0.35} />
              <stop offset="95%" stopColor={m.color} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
        <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis
          stroke="#94a3b8"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => formatNumber(v)}
        />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: "#64748b" }} />
        {materials.map((m) => (
          <Area
            key={m.id}
            type="monotone"
            dataKey={m.id}
            name={m.label}
            stroke={m.color}
            fill={`url(#grad_${m.id})`}
            strokeWidth={2}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}
