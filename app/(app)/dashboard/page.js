"use client";

import { useMemo } from "react";
import {
  Wallet,
  TrendingDown,
  PiggyBank,
  Users,
  HardHat,
  Wrench,
  AlertTriangle,
  CalendarClock,
} from "lucide-react";
import { format, subMonths, startOfMonth } from "date-fns";

import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  BudgetVsSpentChart,
  ExpensePieChart,
  BurnRateChart,
  MaterialUsageArea,
} from "@/components/dashboard/Charts";

import { useData } from "@/context/DataContext";
import { useProject } from "@/context/ProjectContext";
import { MATERIAL_TYPES } from "@/lib/schemas";
import { formatCurrency, formatNumber, formatDate, daysUntil } from "@/lib/utils";

export default function DashboardPage() {
  const { activeProject } = useProject();
  const {
    expenses,
    materials,
    equipment,
    maintenance,
    team,
  } = useData();

  const scoped = useMemo(() => {
    if (!activeProject) {
      return { expenses: [], materials: [], equipment: [], maintenance: [], team: [] };
    }
    const eq = equipment.filter((e) => e.projectId === activeProject.id);
    const eqIds = new Set(eq.map((e) => e.id));
    return {
      expenses: expenses.filter((e) => e.projectId === activeProject.id),
      materials: materials.filter((m) => m.projectId === activeProject.id),
      equipment: eq,
      maintenance: maintenance.filter((m) => eqIds.has(m.equipmentId)),
      team: team.filter((t) => t.projectId === activeProject.id),
    };
  }, [activeProject, expenses, materials, equipment, maintenance, team]);

  const totals = useMemo(() => {
    const totalSpent = scoped.expenses.reduce((s, e) => s + (e.amount || 0), 0);
    const materialsCost = scoped.materials.reduce(
      (s, m) => s + (m.quantity || 0) * (m.unitCost || 0),
      0
    );
    const projectSpent = totalSpent + materialsCost;
    const budget = activeProject?.budget || 0;
    const remaining = budget - projectSpent;
    const burnPct = budget ? (projectSpent / budget) * 100 : 0;
    return { totalSpent, materialsCost, projectSpent, remaining, burnPct, budget };
  }, [scoped.expenses, scoped.materials, activeProject]);

  const expensesByCategory = useMemo(() => {
    const map = new Map();
    scoped.expenses.forEach((e) => {
      map.set(e.category, (map.get(e.category) || 0) + e.amount);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [scoped.expenses]);

  const burnByMonth = useMemo(() => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const ref = startOfMonth(subMonths(new Date(), i));
      months.push({
        key: format(ref, "yyyy-MM"),
        label: format(ref, "MMM"),
        amount: 0,
      });
    }
    const idx = Object.fromEntries(months.map((m, i) => [m.key, i]));
    [
      ...scoped.expenses,
      ...scoped.materials.map((m) => ({
        date: m.date,
        amount: (m.quantity || 0) * (m.unitCost || 0),
      })),
    ].forEach((e) => {
      const k = e.date?.slice(0, 7);
      if (k in idx) months[idx[k]].amount += e.amount;
    });
    return months;
  }, [scoped.expenses, scoped.materials]);

  const materialUsage = useMemo(() => {
    const days = [];
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = format(d, "yyyy-MM-dd");
      const row = { key, label: format(d, "MMM d") };
      MATERIAL_TYPES.forEach((m) => (row[m.id] = 0));
      days.push(row);
    }
    const idx = Object.fromEntries(days.map((d, i) => [d.key, i]));
    scoped.materials.forEach((m) => {
      if (m.date in idx) days[idx[m.date]][m.materialId] += m.quantity || 0;
    });
    return days;
  }, [scoped.materials]);

  const topMaterials = useMemo(() => {
    const sums = MATERIAL_TYPES.map((m) => ({
      ...m,
      total: scoped.materials
        .filter((x) => x.materialId === m.id)
        .reduce((s, x) => s + (x.quantity || 0), 0),
    }));
    return sums.sort((a, b) => b.total - a.total).slice(0, 4);
  }, [scoped.materials]);

  const certsExpiringSoon = useMemo(() => {
    const flat = [];
    scoped.team.forEach((t) =>
      (t.certifications || []).forEach((c) => {
        const d = daysUntil(c.expiresOn);
        if (d != null && d <= 60) {
          flat.push({ ...c, member: t.name, days: d });
        }
      })
    );
    return flat.sort((a, b) => a.days - b.days).slice(0, 5);
  }, [scoped.team]);

  const outOfOrder = useMemo(
    () => scoped.equipment.filter((e) => e.status !== "In Use" && e.status !== "Idle"),
    [scoped.equipment]
  );

  if (!activeProject) {
    return (
      <EmptyState
        title="No active project"
        description="Create a project or pick one from the project switcher to populate the dashboard."
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${activeProject.name}`}
        subtitle={`${activeProject.code} · ${activeProject.location} · Manager: ${activeProject.manager}`}
        actions={<StatusBadge status={activeProject.status} />}
      />

      {totals.burnPct > 90 ? (
        <div className="flex items-start gap-3 rounded-2xl border border-warn-100 bg-warn-50 p-4 text-warn-600">
          <AlertTriangle className="mt-0.5 h-5 w-5" />
          <div className="text-sm">
            <p className="font-semibold">Budget watch</p>
            <p>
              You’ve used {totals.burnPct.toFixed(1)}% of the project budget.
              Consider tightening approvals or adjusting scope.
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Project Budget"
          value={formatCurrency(activeProject.budget)}
          hint={`Ends ${formatDate(activeProject.endDate)}`}
          icon={Wallet}
          iconTone="brand"
        />
        <StatCard
          label="Spent to date"
          value={formatCurrency(totals.projectSpent)}
          hint={`${totals.burnPct.toFixed(1)}% of budget`}
          icon={TrendingDown}
          iconTone={totals.burnPct > 90 ? "danger" : "warn"}
        />
        <StatCard
          label="Remaining"
          value={formatCurrency(totals.remaining)}
          hint={totals.remaining >= 0 ? "Within budget" : "Over budget"}
          icon={PiggyBank}
          iconTone={totals.remaining >= 0 ? "accent" : "danger"}
        />
        <StatCard
          label="Headcount"
          value={formatNumber(scoped.team.length)}
          hint={`${scoped.equipment.length} equipment items`}
          icon={Users}
          iconTone="accent"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Budget vs Spent"
            subtitle="Approved budget against billed expenses + materials"
          />
          <CardBody>
            <BudgetVsSpentChart
              data={[
                {
                  name: activeProject.name,
                  budget: activeProject.budget,
                  spent: totals.projectSpent,
                },
              ]}
            />
          </CardBody>
        </Card>
        <Card>
          <CardHeader
            title="Expenses by Category"
            subtitle={`${scoped.expenses.length} entries`}
          />
          <CardBody>
            <ExpensePieChart data={expensesByCategory} />
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Monthly Burn Rate"
            subtitle="Last 6 months across expenses + materials"
          />
          <CardBody>
            <BurnRateChart data={burnByMonth} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader
            title="Top Materials"
            subtitle="Cumulative consumption"
          />
          <CardBody className="space-y-3">
            {topMaterials.map((m) => (
              <div key={m.id} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-ink-soft">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ background: m.color }}
                  />
                  {m.label}
                </span>
                <span className="text-sm font-medium text-ink">
                  {formatNumber(m.total)} {m.unit}
                </span>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Material Usage — last 14 days"
          subtitle="Daily quantity per material"
        />
        <CardBody>
          <MaterialUsageArea data={materialUsage} materials={MATERIAL_TYPES} />
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Equipment Watchlist"
            subtitle="Items needing attention"
          />
          <CardBody>
            {outOfOrder.length === 0 ? (
              <EmptyState
                icon={Wrench}
                title="All equipment in good shape"
                description="Nothing flagged for maintenance or out of order on this project."
              />
            ) : (
              <ul className="divide-y divide-line/70">
                {outOfOrder.map((e) => (
                  <li key={e.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-medium text-ink">{e.name}</p>
                      <p className="text-xs text-ink-mute">
                        {e.type} · {e.serial}
                      </p>
                    </div>
                    <StatusBadge status={e.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Certifications expiring soon"
            subtitle="Crew compliance over the next 60 days"
          />
          <CardBody>
            {certsExpiringSoon.length === 0 ? (
              <EmptyState
                icon={CalendarClock}
                title="All certifications are current"
                description="No team certifications are expiring in the next 60 days."
              />
            ) : (
              <ul className="divide-y divide-line/70">
                {certsExpiringSoon.map((c, i) => (
                  <li key={i} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-medium text-ink">
                        {c.member} · {c.name}
                      </p>
                      <p className="text-xs text-ink-mute">Expires {formatDate(c.expiresOn)}</p>
                    </div>
                    <Badge tone={c.days < 0 ? "danger" : c.days <= 30 ? "warn" : "neutral"} icon={HardHat}>
                      {c.days < 0 ? `${Math.abs(c.days)}d overdue` : `in ${c.days}d`}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
