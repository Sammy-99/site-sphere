"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Download,
  Receipt,
  HardHat,
  Wrench,
  ListChecks,
} from "lucide-react";

import { useData } from "@/context/DataContext";
import { useProject } from "@/context/ProjectContext";
import { useToast } from "@/components/ui/Toast";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { DataTable } from "@/components/ui/DataTable";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { ExpenseForm } from "@/components/expenses/ExpenseForm";
import { exportToExcel } from "@/lib/exportSheet";
import { formatCurrency, formatDate } from "@/lib/utils";

const TABS = [
  { value: "All", label: "All", icon: ListChecks },
  { value: "Site", label: "Site", icon: HardHat },
  { value: "Team", label: "Team", icon: Receipt },
  { value: "Others", label: "Others", icon: Wrench },
];

export default function ExpensesPage() {
  const { activeProject } = useProject();
  const { expenses, expensesApi } = useData();
  const toast = useToast();

  const [tab, setTab] = useState("All");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("All");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const scoped = useMemo(
    () =>
      activeProject
        ? expenses.filter((e) => e.projectId === activeProject.id)
        : [],
    [expenses, activeProject]
  );

  const filtered = useMemo(() => {
    return scoped.filter((e) => {
      if (tab !== "All" && e.category !== tab) return false;
      if (paymentFilter !== "All" && e.paymentMethod !== paymentFilter) return false;
      if (from && e.date < from) return false;
      if (to && e.date > to) return false;
      return true;
    });
  }, [scoped, tab, paymentFilter, from, to]);

  const counts = useMemo(() => {
    const by = { All: scoped.length, Site: 0, Team: 0, Others: 0 };
    scoped.forEach((e) => (by[e.category] = (by[e.category] || 0) + 1));
    return by;
  }, [scoped]);

  const totals = useMemo(() => {
    const sum = filtered.reduce((s, e) => s + (e.amount || 0), 0);
    return { count: filtered.length, sum };
  }, [filtered]);

  const onAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const onEdit = (row) => {
    setEditing(row);
    setFormOpen(true);
  };
  const onSubmit = (values) => {
    if (editing) {
      expensesApi.update(editing.id, values);
      toast.success("Expense updated.");
    } else {
      expensesApi.add(values);
      toast.success("Expense added.");
    }
  };
  const onDelete = (row) => setConfirm(row);
  const handleDelete = () => {
    if (!confirm) return;
    expensesApi.remove(confirm.id);
    toast.success("Expense deleted.");
    setConfirm(null);
  };

  const exportRows = useMemo(
    () =>
      filtered.map((e) => ({
        Date: e.date,
        Category: e.category,
        Description: e.description,
        Vendor: e.vendor,
        Amount: e.amount,
        "Payment Method": e.paymentMethod,
        Notes: e.notes,
      })),
    [filtered]
  );

  const columns = [
    {
      key: "date",
      header: "Date",
      sortable: true,
      render: (r) => formatDate(r.date),
    },
    {
      key: "category",
      header: "Category",
      sortable: true,
      render: (r) => <Badge tone="brand">{r.category}</Badge>,
    },
    {
      key: "description",
      header: "Description",
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-medium text-ink">{r.description}</p>
          {r.notes ? (
            <p className="text-xs text-ink-mute">{r.notes}</p>
          ) : null}
        </div>
      ),
    },
    { key: "vendor", header: "Vendor", sortable: true },
    { key: "paymentMethod", header: "Payment" },
    {
      key: "amount",
      header: "Amount",
      sortable: true,
      align: "right",
      render: (r) => (
        <span className="font-medium text-ink">{formatCurrency(r.amount)}</span>
      ),
    },
    {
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
    },
  ];

  if (!activeProject) {
    return (
      <EmptyState
        title="No active project"
        description="Pick a project from the switcher to view its expenses."
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expenses"
        subtitle={`${activeProject.name} · ${totals.count} entries · ${formatCurrency(totals.sum)} total`}
        actions={
          <>
            <Button
              variant="secondary"
              icon={Download}
              onClick={() => exportToExcel(exportRows, "expenses.xlsx", "Expenses")}
            >
              Export
            </Button>
            <Button icon={Plus} onClick={onAdd}>
              Add expense
            </Button>
          </>
        }
      />

      <Card>
        <CardBody>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <Tabs
              value={tab}
              onChange={setTab}
              items={TABS.map((t) => ({ ...t, count: counts[t.value] || 0 }))}
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:flex lg:items-end">
              <Input
                type="date"
                label="From"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
              <Input
                type="date"
                label="To"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
              <Select
                label="Payment"
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
              >
                {["All", "Bank Transfer", "Card", "Cash", "Check"].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </Select>
            </div>
          </div>
        </CardBody>
      </Card>

      <DataTable
        columns={columns}
        rows={filtered}
        searchable
        searchKeys={["description", "vendor", "category", "paymentMethod"]}
        emptyTitle="No expenses match"
        emptyDescription="Adjust filters or add a new expense."
        emptyIcon={Receipt}
        pageSize={12}
      />

      <ExpenseForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={onSubmit}
        initial={editing}
        projectId={activeProject.id}
      />
      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title="Delete expense?"
        description={`This will remove "${confirm?.description || ""}" permanently from the demo.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  );
}
