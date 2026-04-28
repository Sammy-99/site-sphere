"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  RefreshCw,
  Save,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { useToast } from "@/components/ui/Toast";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PageHeader } from "@/components/ui/PageHeader";

export default function ProfilePage() {
  const { user, updateProfile, signOut, resetOnboarding } = useAuth();
  const { resetDemoData } = useData();
  const toast = useToast();
  const router = useRouter();

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    role: user?.role || "",
    company: user?.company || "",
  });
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmSignout, setConfirmSignout] = useState(false);

  const handleSave = () => {
    updateProfile(form);
    toast.success("Profile updated.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        subtitle="Manage your account, company info, and demo data."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Account" subtitle="Personal details on your workspace." />
          <CardBody>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <Input
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <Input
                label="Role / Title"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              />
              <Input
                label="Company"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
              />
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Button icon={Save} onClick={handleSave}>
                Save changes
              </Button>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Workspace" subtitle="Demo data lives in your browser." />
          <CardBody className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl bg-brand-50/60 p-3">
              <Building2 className="mt-0.5 h-5 w-5 text-brand-600" />
              <div>
                <p className="text-sm font-medium text-ink">{form.company || "—"}</p>
                <p className="text-xs text-ink-mute">{form.role || "Member"}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-ink-soft">
                <ShieldCheck className="h-4 w-4 text-accent-600" />
                Local-only storage (no server)
              </div>
              <div className="flex items-center gap-2 text-ink-soft">
                <ShieldCheck className="h-4 w-4 text-accent-600" />
                Reset anytime — your seed data returns
              </div>
            </div>
            <Button
              variant="secondary"
              icon={RefreshCw}
              onClick={() => setConfirmReset(true)}
              className="w-full"
            >
              Reset demo data
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                resetOnboarding();
                toast.info("Onboarding reset. Visit any page to see it again.");
              }}
              className="w-full"
            >
              Replay onboarding
            </Button>
            <Button
              variant="danger"
              icon={LogOut}
              onClick={() => setConfirmSignout(true)}
              className="w-full"
            >
              Sign out
            </Button>
          </CardBody>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset demo data?"
        description="All projects, expenses, materials, equipment and team records will be replaced with the original sample data."
        confirmLabel="Reset everything"
        destructive
        onConfirm={() => {
          resetDemoData();
          toast.success("Demo data restored.");
        }}
      />
      <ConfirmDialog
        open={confirmSignout}
        onClose={() => setConfirmSignout(false)}
        title="Sign out?"
        description="You can sign back in at any time. Your local data stays on this device."
        confirmLabel="Sign out"
        destructive
        onConfirm={() => {
          signOut();
          router.replace("/login");
        }}
      />
    </div>
  );
}
