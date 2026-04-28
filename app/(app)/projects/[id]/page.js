"use client";

import { useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Calendar,
  Wallet,
  Users,
  Wrench,
  Boxes,
  Receipt,
  Pencil,
} from "lucide-react";

import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { StatusBadge, Badge } from "@/components/ui/Badge";
import { useData } from "@/context/DataContext";
import { useProject } from "@/context/ProjectContext";
import { useToast } from "@/components/ui/Toast";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";

export default function ProjectDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const toast = useToast();
  const { projects, expenses, materials, equipment, team, projectsApi } = useData();
  const { activeProjectId, setActiveProjectId } = useProject();

  const project = projects.find((p) => p.id === id);

  const stats = useMemo(() => {
    if (!project) return null;
    const ex = expenses.filter((e) => e.projectId === project.id);
    const mt = materials.filter((m) => m.projectId === project.id);
    const eq = equipment.filter((e) => e.projectId === project.id);
    const tm = team.filter((t) => t.projectId === project.id);
    const expensesTotal = ex.reduce((s, e) => s + (e.amount || 0), 0);
    const materialsTotal = mt.reduce(
      (s, m) => s + (m.quantity || 0) * (m.unitCost || 0),
      0
    );
    return {
      expenses: ex,
      materials: mt,
      equipment: eq,
      team: tm,
      expensesTotal,
      materialsTotal,
    };
  }, [project, expenses, materials, equipment, team]);

  if (!project) {
    return (
      <div className="space-y-4">
        <Link href="/projects" className="inline-flex items-center gap-1 text-sm text-ink-mute hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> Back to projects
        </Link>
        <Card>
          <CardBody>
            <p className="text-sm text-ink-mute">Project not found.</p>
          </CardBody>
        </Card>
      </div>
    );
  }

  const totalSpent = stats.expensesTotal + stats.materialsTotal;
  const remaining = (project.budget || 0) - totalSpent;
  const burnPct = project.budget ? (totalSpent / project.budget) * 100 : 0;

  return (
    <div className="space-y-6">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1 text-sm text-ink-mute hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" /> Back to projects
      </Link>

      <PageHeader
        title={project.name}
        subtitle={`${project.code} · ${project.location || "—"} · ${project.client || "—"}`}
        actions={
          <>
            <StatusBadge status={project.status} />
            {activeProjectId !== project.id ? (
              <Button
                variant="secondary"
                icon={CheckCircle2}
                onClick={() => {
                  projectsApi.setActive(project.id);
                  setActiveProjectId(project.id);
                  toast.info("Active project switched.");
                }}
              >
                Set active
              </Button>
            ) : (
              <Badge tone="success" icon={CheckCircle2}>Active</Badge>
            )}
            <Button
              icon={Pencil}
              onClick={() => router.push("/projects?edit=" + project.id)}
              variant="ghost"
            >
              Edit on list
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardBody>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Wallet className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs uppercase tracking-wide text-ink-mute">Budget</p>
                <p className="text-lg font-semibold text-ink">{formatCurrency(project.budget)}</p>
              </div>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-warn-50 text-warn-600">
                <Receipt className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs uppercase tracking-wide text-ink-mute">Spent</p>
                <p className="text-lg font-semibold text-ink">{formatCurrency(totalSpent)}</p>
              </div>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <div className="flex items-center gap-3">
              <span className={
                "flex h-10 w-10 items-center justify-center rounded-xl " +
                (remaining >= 0 ? "bg-accent-50 text-accent-700" : "bg-danger-50 text-danger-600")
              }>
                <Wallet className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs uppercase tracking-wide text-ink-mute">Remaining</p>
                <p className="text-lg font-semibold text-ink">{formatCurrency(remaining)}</p>
              </div>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-50 text-accent-700">
                <Calendar className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs uppercase tracking-wide text-ink-mute">Duration</p>
                <p className="text-lg font-semibold text-ink">
                  {formatDate(project.startDate, "MMM d")} → {formatDate(project.endDate, "MMM d, yyyy")}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Overview" subtitle="Snapshot of this project." />
        <CardBody>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2 text-sm">
              <p className="flex items-center gap-2 text-ink-soft">
                <Building2 className="h-4 w-4 text-ink-mute" /> {project.client || "—"}
              </p>
              <p className="flex items-center gap-2 text-ink-soft">
                <Users className="h-4 w-4 text-ink-mute" /> {project.manager || "—"} (Manager)
              </p>
              <p className="text-ink-soft">{project.description || "No description provided."}</p>
            </div>
            <div>
              <div className="flex items-center justify-between text-xs text-ink-mute">
                <span>Progress</span>
                <span className="font-medium text-ink">{project.progress || 0}%</span>
              </div>
              <div className="mt-1.5 h-2 w-full rounded-full bg-line">
                <div className="h-2 rounded-full bg-brand-500" style={{ width: `${Math.min(100, project.progress || 0)}%` }} />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-ink-mute">
                <span>Burn</span>
                <span className={burnPct > 90 ? "text-danger-600" : "text-ink"}>
                  {burnPct.toFixed(1)}%
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full rounded-full bg-line">
                <div
                  className={"h-2 rounded-full " + (burnPct > 90 ? "bg-danger-500" : "bg-accent-500")}
                  style={{ width: `${Math.min(100, burnPct)}%` }}
                />
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Linked records"
            subtitle="Counts and totals scoped to this project."
          />
          <CardBody className="space-y-3">
            {[
              {
                icon: Receipt,
                label: "Expenses",
                count: stats.expenses.length,
                total: formatCurrency(stats.expensesTotal),
                href: "/expenses",
              },
              {
                icon: Boxes,
                label: "Material entries",
                count: stats.materials.length,
                total: formatCurrency(stats.materialsTotal),
                href: "/materials",
              },
              {
                icon: Wrench,
                label: "Equipment",
                count: stats.equipment.length,
                total: formatNumber(
                  stats.equipment.reduce((s, e) => s + (e.hoursLogged || 0), 0)
                ) + " hrs",
                href: "/equipment",
              },
              {
                icon: Users,
                label: "Team members",
                count: stats.team.length,
                total: stats.team.filter((t) => t.status === "Active").length + " active",
                href: "/team",
              },
            ].map((row) => {
              const Icon = row.icon;
              return (
                <Link
                  key={row.label}
                  href={row.href}
                  className="flex items-center justify-between rounded-xl border border-line/70 bg-surface-muted/40 px-4 py-3 hover:border-brand-200 hover:bg-brand-50/40"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface text-brand-700 border border-line">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-sm font-medium text-ink">{row.label}</span>
                      <span className="block text-xs text-ink-mute">{row.count} entries</span>
                    </span>
                  </span>
                  <span className="text-sm font-medium text-ink">{row.total}</span>
                </Link>
              );
            })}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Recent expenses" subtitle="Latest 5 entries on this project." />
          <CardBody>
            {stats.expenses.length === 0 ? (
              <p className="text-sm text-ink-mute">No expenses logged yet.</p>
            ) : (
              <ul className="divide-y divide-line/70">
                {stats.expenses
                  .slice()
                  .sort((a, b) => (b.date > a.date ? 1 : -1))
                  .slice(0, 5)
                  .map((e) => (
                    <li key={e.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="text-sm font-medium text-ink">{e.description}</p>
                        <p className="text-xs text-ink-mute">
                          {e.category} · {formatDate(e.date)}
                        </p>
                      </div>
                      <p className="text-sm font-medium text-ink">
                        {formatCurrency(e.amount)}
                      </p>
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
