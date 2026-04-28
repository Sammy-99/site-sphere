"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  FolderKanban,
  Download,
  ExternalLink,
  LayoutGrid,
  List,
} from "lucide-react";

import { useData } from "@/context/DataContext";
import { useProject } from "@/context/ProjectContext";
import { useToast } from "@/components/ui/Toast";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/DataTable";
import { Card, CardBody } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { exportToExcel } from "@/lib/exportSheet";
import { formatCurrency, formatDate } from "@/lib/utils";

function ProjectCard({ p, isActive, onEdit, onDelete, onSetActive }) {
  return (
    <div className="card card-pad flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-ink-faint">
            {p.code}
          </p>
          <h3 className="mt-0.5 text-lg font-semibold text-ink">{p.name}</h3>
          <p className="mt-0.5 text-xs text-ink-mute">
            {p.client || "—"} · {p.location || "—"}
          </p>
        </div>
        <StatusBadge status={p.status} />
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-ink-mute">
          <span>Progress</span>
          <span className="font-medium text-ink">{p.progress || 0}%</span>
        </div>
        <div className="mt-1.5 h-1.5 w-full rounded-full bg-line">
          <div
            className="h-1.5 rounded-full bg-brand-500"
            style={{ width: `${Math.min(100, p.progress || 0)}%` }}
          />
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-xs text-ink-mute">Budget</dt>
          <dd className="font-medium text-ink">{formatCurrency(p.budget)}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink-mute">Manager</dt>
          <dd className="font-medium text-ink">{p.manager || "—"}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink-mute">Start</dt>
          <dd className="font-medium text-ink">{formatDate(p.startDate)}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink-mute">End</dt>
          <dd className="font-medium text-ink">{formatDate(p.endDate)}</dd>
        </div>
      </dl>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          href={`/projects/${p.id}`}
          className="btn-secondary"
          title="Open detail"
        >
          <ExternalLink className="h-4 w-4" /> Open
        </Link>
        {!isActive ? (
          <Button variant="ghost" icon={CheckCircle2} onClick={() => onSetActive(p.id)}>
            Set active
          </Button>
        ) : (
          <span className="chip bg-accent-50 text-accent-700 border border-accent-100">
            <CheckCircle2 className="h-3.5 w-3.5" /> Active
          </span>
        )}
        <Button variant="ghost" icon={Pencil} onClick={() => onEdit(p)}>
          Edit
        </Button>
        <Button variant="ghost" icon={Trash2} onClick={() => onDelete(p)}>
          Delete
        </Button>
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const { projects, projectsApi } = useData();
  const { activeProjectId, setActiveProjectId } = useProject();
  const toast = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [view, setView] = useState("grid");

  const onAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const onEdit = (p) => {
    setEditing(p);
    setFormOpen(true);
  };

  const onSubmit = (values) => {
    if (editing) {
      projectsApi.update(editing.id, values);
      toast.success("Project updated.");
    } else {
      const created = projectsApi.add(values);
      toast.success("Project created.");
      if (projects.length === 0) {
        projectsApi.setActive(created.id);
        setActiveProjectId(created.id);
      }
    }
  };

  const onDelete = (p) => setConfirm(p);
  const handleDelete = () => {
    if (!confirm) return;
    projectsApi.remove(confirm.id);
    toast.success(`${confirm.name} removed.`);
    if (confirm.id === activeProjectId) {
      const next = projects.find((x) => x.id !== confirm.id);
      setActiveProjectId(next?.id || null);
    }
    setConfirm(null);
  };

  const handleSetActive = (id) => {
    projectsApi.setActive(id);
    setActiveProjectId(id);
    toast.info("Active project switched.");
  };

  const exportRows = useMemo(
    () =>
      projects.map((p) => ({
        Name: p.name,
        Code: p.code,
        Client: p.client,
        Location: p.location,
        Status: p.status,
        Manager: p.manager,
        Budget: p.budget,
        "Start Date": p.startDate,
        "End Date": p.endDate,
        Progress: p.progress,
      })),
    [projects]
  );

  const columns = [
    {
      key: "name",
      header: "Project",
      sortable: true,
      render: (p) => (
        <div>
          <p className="font-medium text-ink">{p.name}</p>
          <p className="text-xs text-ink-mute">{p.code} · {p.client || "—"}</p>
        </div>
      ),
    },
    { key: "status", header: "Status", sortable: true, render: (p) => <StatusBadge status={p.status} /> },
    { key: "manager", header: "Manager", sortable: true },
    { key: "location", header: "Location" },
    {
      key: "budget",
      header: "Budget",
      sortable: true,
      align: "right",
      render: (p) => formatCurrency(p.budget),
    },
    {
      key: "progress",
      header: "Progress",
      sortable: true,
      render: (p) => (
        <div className="flex w-32 items-center gap-2">
          <div className="h-1.5 flex-1 rounded-full bg-line">
            <div
              className="h-1.5 rounded-full bg-brand-500"
              style={{ width: `${Math.min(100, p.progress || 0)}%` }}
            />
          </div>
          <span className="text-xs text-ink-mute">{p.progress || 0}%</span>
        </div>
      ),
    },
    {
      key: "actions",
      header: "",
      render: (p) => (
        <div className="flex justify-end gap-1">
          {p.id !== activeProjectId ? (
            <button
              onClick={() => handleSetActive(p.id)}
              className="rounded-lg p-1.5 text-ink-mute hover:bg-surface-subtle hover:text-ink"
              title="Set active"
            >
              <CheckCircle2 className="h-4 w-4" />
            </button>
          ) : (
            <span className="chip bg-accent-50 text-accent-700 border border-accent-100">
              Active
            </span>
          )}
          <Link
            href={`/projects/${p.id}`}
            className="rounded-lg p-1.5 text-ink-mute hover:bg-surface-subtle hover:text-ink"
            title="Open"
          >
            <ExternalLink className="h-4 w-4" />
          </Link>
          <button
            onClick={() => onEdit(p)}
            className="rounded-lg p-1.5 text-ink-mute hover:bg-surface-subtle hover:text-ink"
            title="Edit"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(p)}
            className="rounded-lg p-1.5 text-ink-mute hover:bg-danger-50 hover:text-danger-600"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
      align: "right",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        subtitle="Each project scopes everything else in the workspace. One can be active at a time."
        actions={
          <>
            <div className="inline-flex rounded-xl border border-line bg-surface p-1">
              <button
                onClick={() => setView("grid")}
                className={
                  view === "grid"
                    ? "rounded-lg bg-brand-50 px-2.5 py-1.5 text-brand-700"
                    : "rounded-lg px-2.5 py-1.5 text-ink-mute hover:text-ink"
                }
                aria-label="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setView("table")}
                className={
                  view === "table"
                    ? "rounded-lg bg-brand-50 px-2.5 py-1.5 text-brand-700"
                    : "rounded-lg px-2.5 py-1.5 text-ink-mute hover:text-ink"
                }
                aria-label="Table view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
            <Button
              variant="secondary"
              icon={Download}
              onClick={() => exportToExcel(exportRows, "projects.xlsx", "Projects")}
            >
              Export
            </Button>
            <Button icon={Plus} onClick={onAdd}>
              New project
            </Button>
          </>
        }
      />

      {projects.length === 0 ? (
        <Card>
          <CardBody>
            <div className="py-8 text-center">
              <FolderKanban className="mx-auto h-10 w-10 text-ink-faint" />
              <h3 className="mt-3 text-base font-semibold text-ink">No projects yet</h3>
              <p className="mt-1 text-sm text-ink-mute">Kick things off by creating your first project.</p>
              <div className="mt-4">
                <Button icon={Plus} onClick={onAdd}>
                  New project
                </Button>
              </div>
            </div>
          </CardBody>
        </Card>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard
              key={p.id}
              p={p}
              isActive={p.id === activeProjectId}
              onEdit={onEdit}
              onDelete={onDelete}
              onSetActive={handleSetActive}
            />
          ))}
        </div>
      ) : (
        <DataTable
          columns={columns}
          rows={projects}
          searchable
          searchKeys={["name", "code", "client", "location", "manager", "status"]}
          emptyTitle="No projects"
        />
      )}

      <ProjectForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={onSubmit}
        initial={editing}
      />
      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={`Delete ${confirm?.name || "project"}?`}
        description="This will also remove its expenses, materials, equipment links and team allocations from the demo."
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  );
}
