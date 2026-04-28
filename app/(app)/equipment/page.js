"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Download,
  Wrench,
  HardHat,
  AlertTriangle,
} from "lucide-react";

import { useData } from "@/context/DataContext";
import { useProject } from "@/context/ProjectContext";
import { useToast } from "@/components/ui/Toast";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/DataTable";
import { Tabs } from "@/components/ui/Tabs";
import { StatusBadge, Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { EquipmentForm } from "@/components/equipment/EquipmentForm";
import { MaintenanceForm } from "@/components/equipment/MaintenanceForm";
import { exportToExcel } from "@/lib/exportSheet";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";

export default function EquipmentPage() {
  const { activeProject } = useProject();
  const { equipment, maintenance, equipmentApi, maintenanceApi } = useData();
  const toast = useToast();

  const [tab, setTab] = useState("equipment");
  const [eqFormOpen, setEqFormOpen] = useState(false);
  const [eqEditing, setEqEditing] = useState(null);
  const [eqConfirm, setEqConfirm] = useState(null);
  const [mntFormOpen, setMntFormOpen] = useState(false);
  const [mntEditing, setMntEditing] = useState(null);
  const [mntConfirm, setMntConfirm] = useState(null);

  const scopedEq = useMemo(
    () => (activeProject ? equipment.filter((e) => e.projectId === activeProject.id) : []),
    [equipment, activeProject]
  );
  const eqIds = useMemo(() => new Set(scopedEq.map((e) => e.id)), [scopedEq]);
  const scopedMnt = useMemo(
    () => maintenance.filter((m) => eqIds.has(m.equipmentId)),
    [maintenance, eqIds]
  );

  const eqByName = useMemo(() => {
    const map = new Map();
    scopedEq.forEach((e) => map.set(e.id, e));
    return map;
  }, [scopedEq]);

  const eqColumns = [
    {
      key: "name",
      header: "Equipment",
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-medium text-ink">{r.name}</p>
          <p className="text-xs text-ink-mute">{r.type} · {r.serial}</p>
        </div>
      ),
    },
    { key: "status", header: "Status", sortable: true, render: (r) => <StatusBadge status={r.status} /> },
    { key: "location", header: "Location" },
    { key: "operator", header: "Operator" },
    {
      key: "hoursLogged",
      header: "Hours",
      sortable: true,
      align: "right",
      render: (r) => formatNumber(r.hoursLogged),
    },
    {
      key: "purchaseDate",
      header: "Acquired",
      sortable: true,
      render: (r) => formatDate(r.purchaseDate),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (r) => (
        <div className="flex justify-end gap-1">
          <button
            onClick={() => {
              setEqEditing(r);
              setEqFormOpen(true);
            }}
            className="rounded-lg p-1.5 text-ink-mute hover:bg-surface-subtle hover:text-ink"
            title="Edit"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => setEqConfirm(r)}
            className="rounded-lg p-1.5 text-ink-mute hover:bg-danger-50 hover:text-danger-600"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  const mntColumns = [
    {
      key: "equipment",
      header: "Equipment",
      render: (r) => {
        const eq = eqByName.get(r.equipmentId);
        return (
          <div>
            <p className="font-medium text-ink">{eq?.name || "Unknown"}</p>
            <p className="text-xs text-ink-mute">{eq?.type} · {eq?.serial}</p>
          </div>
        );
      },
    },
    {
      key: "issueType",
      header: "Issue",
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-medium text-ink">{r.issueType}</p>
          {r.notes ? <p className="text-xs text-ink-mute">{r.notes}</p> : null}
        </div>
      ),
    },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    {
      key: "reportedDate",
      header: "Reported",
      sortable: true,
      render: (r) => formatDate(r.reportedDate),
    },
    {
      key: "daysToFix",
      header: "Days",
      sortable: true,
      align: "right",
      render: (r) => formatNumber(r.daysToFix),
    },
    {
      key: "estimatedCost",
      header: "Cost",
      sortable: true,
      align: "right",
      render: (r) => formatCurrency(r.estimatedCost),
    },
    { key: "technician", header: "Technician" },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (r) => (
        <div className="flex justify-end gap-1">
          <button
            onClick={() => {
              setMntEditing(r);
              setMntFormOpen(true);
            }}
            className="rounded-lg p-1.5 text-ink-mute hover:bg-surface-subtle hover:text-ink"
            title="Edit"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => setMntConfirm(r)}
            className="rounded-lg p-1.5 text-ink-mute hover:bg-danger-50 hover:text-danger-600"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  const totalDowntimeCost = scopedMnt.reduce((s, m) => s + (m.estimatedCost || 0), 0);
  const openIssues = scopedMnt.filter((m) => m.status !== "Completed").length;

  if (!activeProject) {
    return (
      <EmptyState
        title="No active project"
        description="Pick a project from the switcher to manage its equipment."
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Equipment"
        subtitle={`${activeProject.name} · ${scopedEq.length} units · ${openIssues} open maintenance`}
        actions={
          <>
            <Button
              variant="secondary"
              icon={Download}
              onClick={() => {
                if (tab === "equipment") {
                  exportToExcel(
                    scopedEq.map((e) => ({
                      Name: e.name,
                      Type: e.type,
                      Serial: e.serial,
                      Status: e.status,
                      Location: e.location,
                      Operator: e.operator,
                      Hours: e.hoursLogged,
                      Acquired: e.purchaseDate,
                    })),
                    "equipment.xlsx",
                    "Equipment"
                  );
                } else {
                  exportToExcel(
                    scopedMnt.map((m) => ({
                      Equipment: eqByName.get(m.equipmentId)?.name,
                      Issue: m.issueType,
                      Status: m.status,
                      Reported: m.reportedDate,
                      "Days to Fix": m.daysToFix,
                      "Est. Cost": m.estimatedCost,
                      Technician: m.technician,
                      Notes: m.notes,
                    })),
                    "maintenance.xlsx",
                    "Maintenance"
                  );
                }
              }}
            >
              Export
            </Button>
            {tab === "equipment" ? (
              <Button
                icon={Plus}
                onClick={() => {
                  setEqEditing(null);
                  setEqFormOpen(true);
                }}
              >
                Add equipment
              </Button>
            ) : (
              <Button
                icon={Plus}
                onClick={() => {
                  setMntEditing(null);
                  setMntFormOpen(true);
                }}
                disabled={scopedEq.length === 0}
              >
                Log maintenance
              </Button>
            )}
          </>
        }
      />

      {openIssues > 0 ? (
        <div className="flex items-start gap-3 rounded-2xl border border-warn-100 bg-warn-50 p-4 text-warn-600">
          <AlertTriangle className="mt-0.5 h-5 w-5" />
          <div className="text-sm">
            <p className="font-semibold">
              {openIssues} maintenance issue{openIssues > 1 ? "s" : ""} open
            </p>
            <p>
              Estimated repair spend on this project is{" "}
              {formatCurrency(totalDowntimeCost)}.
            </p>
          </div>
        </div>
      ) : null}

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { value: "equipment", label: "Equipment", icon: HardHat, count: scopedEq.length },
          { value: "maintenance", label: "Maintenance", icon: Wrench, count: scopedMnt.length },
        ]}
      />

      {tab === "equipment" ? (
        <DataTable
          columns={eqColumns}
          rows={scopedEq}
          searchable
          searchKeys={["name", "type", "serial", "operator", "location", "status"]}
          emptyTitle="No equipment yet"
          emptyDescription="Add machinery to track availability and operators."
          pageSize={10}
          initialSort={{ key: "name", dir: "asc" }}
        />
      ) : (
        <DataTable
          columns={mntColumns}
          rows={scopedMnt}
          searchable
          searchKeys={["issueType", "status", "technician", "notes"]}
          emptyTitle="No maintenance records"
          emptyDescription="Log issues to track downtime and fix cost."
          pageSize={10}
          initialSort={{ key: "reportedDate", dir: "desc" }}
        />
      )}

      <EquipmentForm
        open={eqFormOpen}
        onClose={() => setEqFormOpen(false)}
        onSubmit={(values) => {
          if (eqEditing) {
            equipmentApi.update(eqEditing.id, values);
            toast.success("Equipment updated.");
          } else {
            equipmentApi.add(values);
            toast.success("Equipment added.");
          }
        }}
        initial={eqEditing}
        projectId={activeProject.id}
      />
      <ConfirmDialog
        open={!!eqConfirm}
        onClose={() => setEqConfirm(null)}
        title={`Delete ${eqConfirm?.name || "equipment"}?`}
        description="Maintenance records linked to this item will be orphaned in the demo data."
        destructive
        confirmLabel="Delete"
        onConfirm={() => {
          equipmentApi.remove(eqConfirm.id);
          toast.success("Equipment deleted.");
        }}
      />

      <MaintenanceForm
        open={mntFormOpen}
        onClose={() => setMntFormOpen(false)}
        onSubmit={(values) => {
          if (mntEditing) {
            maintenanceApi.update(mntEditing.id, values);
            toast.success("Maintenance updated.");
          } else {
            maintenanceApi.add(values);
            toast.success("Maintenance logged.");
          }
        }}
        initial={mntEditing}
        equipmentList={scopedEq}
      />
      <ConfirmDialog
        open={!!mntConfirm}
        onClose={() => setMntConfirm(null)}
        title="Delete maintenance record?"
        description="This entry will be permanently removed from the demo."
        destructive
        confirmLabel="Delete"
        onConfirm={() => {
          maintenanceApi.remove(mntConfirm.id);
          toast.success("Record deleted.");
        }}
      />
    </div>
  );
}
