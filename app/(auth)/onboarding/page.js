"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Building2, FolderPlus, Users, Sparkles, Check } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { useProject } from "@/context/ProjectContext";
import { useToast } from "@/components/ui/Toast";
import { Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { todayISO } from "@/lib/utils";
import { addDays, format } from "date-fns";
import { cn } from "@/lib/utils";

const STEPS = [
  { id: "company", label: "Company", icon: Building2 },
  { id: "project", label: "First project", icon: FolderPlus },
  { id: "team", label: "Invite team", icon: Users },
  { id: "done", label: "All set", icon: Sparkles },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { ready, user, onboarded, updateProfile, completeOnboarding } = useAuth();
  const { projectsApi, teamApi } = useData();
  const { setActiveProjectId } = useProject();
  const toast = useToast();

  const [step, setStep] = useState(0);
  const [company, setCompany] = useState({ name: user?.company || "Demo Construction Co.", role: user?.role || "Project Manager" });
  const [project, setProject] = useState({
    name: "",
    code: "",
    client: "",
    location: "",
    budget: 250000,
    startDate: todayISO(),
    endDate: format(addDays(new Date(), 180), "yyyy-MM-dd"),
    status: "Planning",
  });
  const [invites, setInvites] = useState([
    { name: "", role: "Engineer", email: "" },
    { name: "", role: "Worker", email: "" },
  ]);

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace("/login");
    else if (onboarded) router.replace("/dashboard");
  }, [ready, user, onboarded, router]);

  const next = () => setStep((s) => Math.min(STEPS.length - 1, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  const finish = () => {
    updateProfile({ company: company.name, role: company.role });
    if (project.name.trim()) {
      const created = projectsApi.add({
        name: project.name.trim(),
        code: project.code || project.name.slice(0, 4).toUpperCase() + "-001",
        client: project.client,
        location: project.location,
        status: project.status,
        startDate: project.startDate,
        endDate: project.endDate,
        budget: Number(project.budget) || 0,
        description: "",
        manager: user?.name || "Manager",
        progress: 0,
        isActive: true,
      });
      // Mark only this one active to avoid multiple actives
      projectsApi.setActive(created.id);
      setActiveProjectId(created.id);
      invites
        .filter((i) => i.email && i.name)
        .forEach((i) =>
          teamApi.add({
            projectId: created.id,
            name: i.name,
            role: i.role,
            email: i.email,
            phone: "",
            hourlyRate: 0,
            certifications: [],
            status: "Active",
          })
        );
    }
    completeOnboarding();
    toast.success("You’re all set — welcome to BuildBoard.");
    router.replace("/dashboard");
  };

  if (!ready || !user) return null;

  const Stepper = (
    <ol className="grid grid-cols-4 gap-2 sm:gap-4">
      {STEPS.map((s, i) => {
        const Icon = s.icon;
        const done = i < step;
        const active = i === step;
        return (
          <li key={s.id} className="flex flex-col items-center text-center">
            <span
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-xl border text-sm font-medium",
                done
                  ? "border-accent-200 bg-accent-50 text-accent-700"
                  : active
                  ? "border-brand-200 bg-brand-50 text-brand-700"
                  : "border-line bg-surface text-ink-mute"
              )}
            >
              {done ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
            </span>
            <span className={cn("mt-2 text-xs", active ? "text-ink" : "text-ink-mute")}>
              {s.label}
            </span>
          </li>
        );
      })}
    </ol>
  );

  return (
    <div className="w-full max-w-2xl">
      <div className="card p-6 sm:p-8">
        <h1 className="text-2xl font-semibold text-ink">Set up your workspace</h1>
        <p className="mt-1 text-sm text-ink-mute">A quick three-step tour. You can change anything later.</p>
        <div className="my-6">{Stepper}</div>

        {step === 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Company name"
              value={company.name}
              onChange={(e) => setCompany({ ...company, name: e.target.value })}
              placeholder="Acme Construction"
            />
            <Input
              label="Your role"
              value={company.role}
              onChange={(e) => setCompany({ ...company, role: e.target.value })}
              placeholder="Project Manager"
            />
          </div>
        )}

        {step === 1 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Project name"
              value={project.name}
              onChange={(e) => setProject({ ...project, name: e.target.value })}
              placeholder="Riverview Towers"
            />
            <Input
              label="Project code"
              value={project.code}
              onChange={(e) => setProject({ ...project, code: e.target.value })}
              placeholder="RVT-2026"
            />
            <Input
              label="Client"
              value={project.client}
              onChange={(e) => setProject({ ...project, client: e.target.value })}
              placeholder="Metro Realty"
            />
            <Input
              label="Location"
              value={project.location}
              onChange={(e) => setProject({ ...project, location: e.target.value })}
              placeholder="New York, NY"
            />
            <Input
              type="date"
              label="Start date"
              value={project.startDate}
              onChange={(e) => setProject({ ...project, startDate: e.target.value })}
            />
            <Input
              type="date"
              label="End date"
              value={project.endDate}
              onChange={(e) => setProject({ ...project, endDate: e.target.value })}
            />
            <Input
              type="number"
              label="Budget (USD)"
              value={project.budget}
              onChange={(e) => setProject({ ...project, budget: e.target.value })}
              min={0}
            />
            <Select
              label="Status"
              value={project.status}
              onChange={(e) => setProject({ ...project, status: e.target.value })}
            >
              {["Planning", "Active", "On Hold", "Completed"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <p className="text-sm text-ink-mute">
              Invite a couple of teammates to your first project (optional).
            </p>
            {invites.map((inv, i) => (
              <div key={i} className="grid grid-cols-1 gap-3 rounded-xl border border-line p-3 sm:grid-cols-3">
                <Input
                  label={i === 0 ? "Name" : ""}
                  placeholder="Full name"
                  value={inv.name}
                  onChange={(e) => {
                    const next = [...invites];
                    next[i].name = e.target.value;
                    setInvites(next);
                  }}
                />
                <Select
                  label={i === 0 ? "Role" : ""}
                  value={inv.role}
                  onChange={(e) => {
                    const next = [...invites];
                    next[i].role = e.target.value;
                    setInvites(next);
                  }}
                >
                  {["Manager", "Engineer", "Operator", "Worker", "Safety", "Admin"].map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </Select>
                <Input
                  label={i === 0 ? "Email" : ""}
                  type="email"
                  placeholder="name@company.com"
                  value={inv.email}
                  onChange={(e) => {
                    const next = [...invites];
                    next[i].email = e.target.value;
                    setInvites(next);
                  }}
                />
              </div>
            ))}
            <button
              onClick={() => setInvites([...invites, { name: "", role: "Worker", email: "" }])}
              className="text-sm font-medium text-brand-600 hover:text-brand-700"
            >
              + Add another teammate
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-50 text-accent-600">
              <Sparkles className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-ink">You’re all set</h2>
            <p className="mt-1 text-sm text-ink-mute">
              We’ll drop you into your dashboard with sample data so you can poke around.
            </p>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between">
          <Button variant="ghost" icon={ArrowLeft} onClick={back} disabled={step === 0}>
            Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button iconRight={ArrowRight} onClick={next}>
              Continue
            </Button>
          ) : (
            <Button onClick={finish} iconRight={Sparkles}>
              Enter dashboard
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
