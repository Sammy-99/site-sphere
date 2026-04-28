"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Download,
  Users,
  Building2,
  ShieldCheck,
  AlertTriangle,
  Star,
} from "lucide-react";

import { useData } from "@/context/DataContext";
import { useProject } from "@/context/ProjectContext";
import { useToast } from "@/components/ui/Toast";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/DataTable";
import { Tabs } from "@/components/ui/Tabs";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { MemberForm } from "@/components/team/MemberForm";
import { VendorForm } from "@/components/team/VendorForm";
import { exportToExcel } from "@/lib/exportSheet";
import { formatCurrency, formatDate, daysUntil } from "@/lib/utils";

function CertChips({ certs = [] }) {
  if (!certs.length)
    return <span className="text-xs text-ink-faint">—</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {certs.map((c, i) => {
        const d = daysUntil(c.expiresOn);
        const tone = d == null ? "neutral" : d < 0 ? "danger" : d <= 30 ? "warn" : "neutral";
        return (
          <Badge key={i} tone={tone}>
            {c.name}
            {d != null ? (
              <span className="ml-1 opacity-80">
                · {d < 0 ? `${Math.abs(d)}d overdue` : d <= 30 ? `${d}d left` : formatDate(c.expiresOn, "MMM yyyy")}
              </span>
            ) : null}
          </Badge>
        );
      })}
    </div>
  );
}

function Stars({ value = 0 }) {
  const full = Math.round(value);
  return (
    <span className="inline-flex items-center gap-0.5 text-amber-500">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={
            i < full
              ? "h-3.5 w-3.5 fill-current"
              : "h-3.5 w-3.5 text-amber-200"
          }
        />
      ))}
      <span className="ml-1 text-xs text-ink-mute">{value?.toFixed(1)}</span>
    </span>
  );
}

export default function TeamPage() {
  const { activeProject } = useProject();
  const { team, vendors, teamApi, vendorsApi } = useData();
  const toast = useToast();

  const [tab, setTab] = useState("team");
  const [memberOpen, setMemberOpen] = useState(false);
  const [memberEditing, setMemberEditing] = useState(null);
  const [memberConfirm, setMemberConfirm] = useState(null);
  const [vendorOpen, setVendorOpen] = useState(false);
  const [vendorEditing, setVendorEditing] = useState(null);
  const [vendorConfirm, setVendorConfirm] = useState(null);

  const scopedTeam = useMemo(
    () => (activeProject ? team.filter((t) => t.projectId === activeProject.id) : []),
    [team, activeProject]
  );
  const scopedVendors = useMemo(
    () =>
      activeProject ? vendors.filter((v) => v.projectId === activeProject.id) : [],
    [vendors, activeProject]
  );

  const expiringSoon = useMemo(() => {
    let count = 0;
    scopedTeam.forEach((t) =>
      (t.certifications || []).forEach((c) => {
        const d = daysUntil(c.expiresOn);
        if (d != null && d <= 30) count++;
      })
    );
    return count;
  }, [scopedTeam]);

  const memberColumns = [
    {
      key: "name",
      header: "Member",
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-medium text-ink">{r.name}</p>
          <p className="text-xs text-ink-mute">{r.email || "—"}</p>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      sortable: true,
      render: (r) => <Badge tone="brand">{r.role}</Badge>,
    },
    {
      key: "status",
      header: "Status",
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: "phone",
      header: "Phone",
      render: (r) => r.phone || "—",
    },
    {
      key: "hourlyRate",
      header: "Rate",
      sortable: true,
      align: "right",
      render: (r) =>
        r.hourlyRate ? `${formatCurrency(r.hourlyRate)}/hr` : "—",
    },
    {
      key: "certifications",
      header: "Certifications",
      render: (r) => <CertChips certs={r.certifications} />,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (r) => (
        <div className="flex justify-end gap-1">
          <button
            onClick={() => {
              setMemberEditing(r);
              setMemberOpen(true);
            }}
            className="rounded-lg p-1.5 text-ink-mute hover:bg-surface-subtle hover:text-ink"
            title="Edit"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => setMemberConfirm(r)}
            className="rounded-lg p-1.5 text-ink-mute hover:bg-danger-50 hover:text-danger-600"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  const vendorColumns = [
    {
      key: "name",
      header: "Vendor",
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-medium text-ink">{r.name}</p>
          <p className="text-xs text-ink-mute">{r.contact || "—"}</p>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      sortable: true,
      render: (r) => <Badge tone="brand">{r.category}</Badge>,
    },
    {
      key: "rating",
      header: "Rating",
      sortable: true,
      render: (r) => <Stars value={r.rating || 0} />,
    },
    {
      key: "email",
      header: "Email",
      render: (r) => r.email || "—",
    },
    {
      key: "phone",
      header: "Phone",
      render: (r) => r.phone || "—",
    },
    {
      key: "notes",
      header: "Notes",
      render: (r) => (
        <span className="text-ink-soft">{r.notes || "—"}</span>
      ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (r) => (
        <div className="flex justify-end gap-1">
          <button
            onClick={() => {
              setVendorEditing(r);
              setVendorOpen(true);
            }}
            className="rounded-lg p-1.5 text-ink-mute hover:bg-surface-subtle hover:text-ink"
            title="Edit"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => setVendorConfirm(r)}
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
        description="Pick a project from the switcher to manage team and vendors."
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team & Vendors"
        subtitle={`${activeProject.name} · ${scopedTeam.length} members · ${scopedVendors.length} vendors`}
        actions={
          <>
            <Button
              variant="secondary"
              icon={Download}
              onClick={() => {
                if (tab === "team") {
                  exportToExcel(
                    scopedTeam.map((t) => ({
                      Name: t.name,
                      Role: t.role,
                      Email: t.email,
                      Phone: t.phone,
                      "Hourly Rate": t.hourlyRate,
                      Status: t.status,
                      Certifications: (t.certifications || [])
                        .map((c) => `${c.name} (exp ${c.expiresOn})`)
                        .join("; "),
                    })),
                    "team.xlsx",
                    "Team"
                  );
                } else {
                  exportToExcel(
                    scopedVendors.map((v) => ({
                      Name: v.name,
                      Category: v.category,
                      Contact: v.contact,
                      Email: v.email,
                      Phone: v.phone,
                      Rating: v.rating,
                      Notes: v.notes,
                    })),
                    "vendors.xlsx",
                    "Vendors"
                  );
                }
              }}
            >
              Export
            </Button>
            {tab === "team" ? (
              <Button
                icon={Plus}
                onClick={() => {
                  setMemberEditing(null);
                  setMemberOpen(true);
                }}
              >
                Add member
              </Button>
            ) : (
              <Button
                icon={Plus}
                onClick={() => {
                  setVendorEditing(null);
                  setVendorOpen(true);
                }}
              >
                Add vendor
              </Button>
            )}
          </>
        }
      />

      {expiringSoon > 0 ? (
        <div className="flex items-start gap-3 rounded-2xl border border-warn-100 bg-warn-50 p-4 text-warn-600">
          <AlertTriangle className="mt-0.5 h-5 w-5" />
          <div className="text-sm">
            <p className="font-semibold">
              {expiringSoon} certification{expiringSoon > 1 ? "s" : ""} expiring soon
            </p>
            <p>Schedule renewals to keep the crew compliant.</p>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-2xl border border-accent-100 bg-accent-50/60 p-4 text-accent-700">
          <ShieldCheck className="mt-0.5 h-5 w-5" />
          <div className="text-sm">
            <p className="font-semibold">All certifications current</p>
            <p>Nothing expires in the next 30 days on this project.</p>
          </div>
        </div>
      )}

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { value: "team", label: "Team", icon: Users, count: scopedTeam.length },
          { value: "vendors", label: "Vendors", icon: Building2, count: scopedVendors.length },
        ]}
      />

      {tab === "team" ? (
        <DataTable
          columns={memberColumns}
          rows={scopedTeam}
          searchable
          searchKeys={["name", "role", "email", "phone", "status"]}
          emptyTitle="No team members yet"
          emptyDescription="Add crew to track roles and certifications."
          emptyIcon={Users}
          pageSize={10}
          initialSort={{ key: "name", dir: "asc" }}
        />
      ) : (
        <DataTable
          columns={vendorColumns}
          rows={scopedVendors}
          searchable
          searchKeys={["name", "category", "contact", "email", "phone"]}
          emptyTitle="No vendors yet"
          emptyDescription="Add suppliers, sub-contractors and service providers."
          emptyIcon={Building2}
          pageSize={10}
          initialSort={{ key: "name", dir: "asc" }}
        />
      )}

      <MemberForm
        open={memberOpen}
        onClose={() => setMemberOpen(false)}
        onSubmit={(values) => {
          if (memberEditing) {
            teamApi.update(memberEditing.id, values);
            toast.success("Member updated.");
          } else {
            teamApi.add(values);
            toast.success("Member added.");
          }
        }}
        initial={memberEditing}
        projectId={activeProject.id}
      />
      <ConfirmDialog
        open={!!memberConfirm}
        onClose={() => setMemberConfirm(null)}
        title={`Remove ${memberConfirm?.name || "member"}?`}
        description="They will be removed from this project in the demo data."
        destructive
        confirmLabel="Remove"
        onConfirm={() => {
          teamApi.remove(memberConfirm.id);
          toast.success("Member removed.");
        }}
      />

      <VendorForm
        open={vendorOpen}
        onClose={() => setVendorOpen(false)}
        onSubmit={(values) => {
          if (vendorEditing) {
            vendorsApi.update(vendorEditing.id, values);
            toast.success("Vendor updated.");
          } else {
            vendorsApi.add(values);
            toast.success("Vendor added.");
          }
        }}
        initial={vendorEditing}
        projectId={activeProject.id}
      />
      <ConfirmDialog
        open={!!vendorConfirm}
        onClose={() => setVendorConfirm(null)}
        title={`Remove ${vendorConfirm?.name || "vendor"}?`}
        description="The vendor will be deleted from this project in the demo."
        destructive
        confirmLabel="Remove"
        onConfirm={() => {
          vendorsApi.remove(vendorConfirm.id);
          toast.success("Vendor removed.");
        }}
      />
    </div>
  );
}
