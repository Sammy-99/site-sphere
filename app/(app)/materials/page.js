"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Download,
  Upload,
  Boxes,
} from "lucide-react";

import { useData } from "@/context/DataContext";
import { useProject } from "@/context/ProjectContext";
import { useToast } from "@/components/ui/Toast";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { DataTable } from "@/components/ui/DataTable";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { MaterialEntryForm } from "@/components/materials/MaterialEntryForm";
import { ImportSheetModal } from "@/components/materials/ImportSheetModal";
import { MaterialAnalytics } from "@/components/materials/MaterialAnalytics";
import { MATERIAL_TYPES, schemaFor, getMaterialType } from "@/lib/schemas";
import { exportToExcel } from "@/lib/exportSheet";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import { cn } from "@/lib/utils";

export default function MaterialsPage() {
  const { activeProject } = useProject();
  const { materials, materialsApi } = useData();
  const toast = useToast();

  const [materialId, setMaterialId] = useState(MATERIAL_TYPES[0].id);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [supplierQ, setSupplierQ] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const matType = getMaterialType(materialId);
  const schema = schemaFor(materialId);

  const scoped = useMemo(
    () =>
      activeProject
        ? materials.filter(
            (m) => m.projectId === activeProject.id && m.materialId === materialId
          )
        : [],
    [materials, activeProject, materialId]
  );

  const filtered = useMemo(() => {
    return scoped.filter((m) => {
      if (from && m.date < from) return false;
      if (to && m.date > to) return false;
      if (
        supplierQ &&
        !((m.supplier || "") + (m.vendor || ""))
          .toLowerCase()
          .includes(supplierQ.toLowerCase())
      )
        return false;
      return true;
    });
  }, [scoped, from, to, supplierQ]);

  const onAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const onEdit = (row) => {
    setEditing(row);
    setFormOpen(true);
  };
  const onDelete = (row) => setConfirm(row);
  const handleDelete = () => {
    if (!confirm) return;
    materialsApi.remove(confirm.id);
    toast.success("Entry deleted.");
    setConfirm(null);
  };
  const onSubmit = (values) => {
    if (editing) {
      materialsApi.update(editing.id, values);
      toast.success("Entry updated.");
    } else {
      materialsApi.add(values);
      toast.success("Entry added.");
    }
  };

  const onImport = (records) => {
    if (!activeProject) return;
    const stamped = records.map((r) => ({
      ...r,
      projectId: activeProject.id,
      materialId,
    }));
    materialsApi.bulkAdd(stamped);
    toast.success(`Imported ${stamped.length} ${matType.label} entries.`);
  };

  const exportRows = useMemo(() => {
    return filtered.map((r) => {
      const row = {};
      schema.columns.forEach((c) => {
        row[c.label] = r[c.key];
      });
      row["Total Cost"] = (r.quantity || 0) * (r.unitCost || 0);
      return row;
    });
  }, [filtered, schema]);

  const columns = useMemo(() => {
    const base = schema.columns.map((c) => ({
      key: c.key,
      header: c.label,
      sortable: c.type !== "string" || c.key === "supplier" || c.key === "vendor",
      align: c.type === "number" ? "right" : undefined,
      render: (r) => {
        const v = r[c.key];
        if (c.type === "date") return formatDate(v);
        if (c.type === "number") return formatNumber(v);
        return v || "—";
      },
    }));
    base.push({
      key: "total",
      header: "Total",
      align: "right",
      render: (r) => (
        <span className="font-medium text-ink">
          {formatCurrency((r.quantity || 0) * (r.unitCost || 0))}
        </span>
      ),
    });
    base.push({
      key: "actions",
      header: "",
      align: "right",
      render: (r) => (
        <div className="flex justify-end gap-1">
          <button
            onClick={() => onEdit(r)}
            className="rounded-lg p-1.5 text-ink-mute hover:bg-surface-subtle hover:text-ink"
            title="Edit"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(r)}
            className="rounded-lg p-1.5 text-ink-mute hover:bg-danger-50 hover:text-danger-600"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    });
    return base;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schema]);

  if (!activeProject) {
    return (
      <EmptyState
        title="No active project"
        description="Pick a project from the switcher to track its materials."
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Materials"
        subtitle={`${activeProject.name} · daily logs and analytics by material type`}
        actions={
          <>
            <Button
              variant="secondary"
              icon={Upload}
              onClick={() => setImportOpen(true)}
            >
              Import sheet
            </Button>
            <Button
              variant="secondary"
              icon={Download}
              onClick={() =>
                exportToExcel(
                  exportRows,
                  `${matType.id}-entries.xlsx`,
                  matType.label
                )
              }
            >
              Export
            </Button>
            <Button icon={Plus} onClick={onAdd}>
              Add entry
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
        <Card>
          <CardHeader title="Material types" subtitle="Pick to filter all data below." />
          <CardBody className="space-y-1">
            {MATERIAL_TYPES.map((m) => {
              const isActive = m.id === materialId;
              const count = materials.filter(
                (e) => e.projectId === activeProject.id && e.materialId === m.id
              ).length;
              return (
                <button
                  key={m.id}
                  onClick={() => setMaterialId(m.id)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition",
                    isActive
                      ? "bg-brand-50 text-brand-700"
                      : "text-ink-soft hover:bg-surface-subtle"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ background: m.color }}
                    />
                    {m.label}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs",
                      isActive
                        ? "bg-brand-100 text-brand-700"
                        : "bg-surface-subtle text-ink-mute"
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </CardBody>
        </Card>

        <div className="space-y-6">
          <MaterialAnalytics materialId={materialId} entries={filtered} />

          <Card>
            <CardBody>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Input type="date" label="From" value={from} onChange={(e) => setFrom(e.target.value)} />
                <Input type="date" label="To" value={to} onChange={(e) => setTo(e.target.value)} />
                <Input
                  label="Supplier / Vendor"
                  placeholder="Search…"
                  value={supplierQ}
                  onChange={(e) => setSupplierQ(e.target.value)}
                />
              </div>
            </CardBody>
          </Card>

          <DataTable
            columns={columns}
            rows={filtered}
            searchable
            searchKeys={["supplier", "vendor", "vehicle", "grade", "diameter", "site", "notes"]}
            emptyTitle={`No ${matType.label} entries match`}
            emptyDescription="Try adjusting filters or add a new entry."
            emptyIcon={Boxes}
            pageSize={10}
            initialSort={{ key: "date", dir: "desc" }}
          />
        </div>
      </div>

      <MaterialEntryForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={onSubmit}
        initial={editing}
        materialId={materialId}
        projectId={activeProject.id}
      />
      <ImportSheetModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onCommit={onImport}
        materialId={materialId}
      />
      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title="Delete entry?"
        description="This entry will be removed from the demo data."
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  );
}
