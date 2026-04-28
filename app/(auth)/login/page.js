"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { ArrowRight, Mail, Lock, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  const router = useRouter();
  const { ready, user, onboarded, signIn } = useAuth();
  const toast = useToast();
  const [mode, setMode] = useState("signin");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { email: "demo@buildboard.app", password: "demo1234", name: "Sam Builder" },
  });

  useEffect(() => {
    if (!ready) return;
    if (user) router.replace(onboarded ? "/dashboard" : "/onboarding");
  }, [ready, user, onboarded, router]);

  const onSubmit = async (values) => {
    await new Promise((r) => setTimeout(r, 350));
    signIn({ email: values.email, name: values.name || values.email.split("@")[0] });
    toast.success(mode === "signup" ? "Account created — let’s get you set up." : "Welcome back!");
    router.replace("/onboarding");
  };

  return (
    <div className="grid w-full grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
      <div className="hidden flex-col justify-center lg:flex">
        <h1 className="text-4xl font-semibold tracking-tight text-ink">
          Run every job site
          <br />
          with calm clarity.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
          BuildBoard pulls projects, expenses, materials, equipment and crew
          into one light, airy workspace — so you can stop chasing spreadsheets
          and start finishing jobs on time.
        </p>
        <ul className="mt-8 space-y-3 text-sm text-ink-soft">
          {[
            "Live dashboards scoped to the project you’re standing on.",
            "Daily material logs with Excel import per material type.",
            "Equipment maintenance + worker certification tracking.",
            "Export anything to Excel in one click.",
          ].map((b) => (
            <li key={b} className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-brand-500" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="card card-pad sm:p-8">
        <div className="mb-2 flex items-center gap-1.5 rounded-xl border border-line bg-surface-muted/60 p-1 text-sm">
          {[
            { id: "signin", label: "Sign in" },
            { id: "signup", label: "Create account" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setMode(t.id)}
              className={
                mode === t.id
                  ? "flex-1 rounded-lg bg-surface px-3 py-2 font-medium text-ink shadow-soft"
                  : "flex-1 rounded-lg px-3 py-2 text-ink-mute hover:text-ink"
              }
            >
              {t.label}
            </button>
          ))}
        </div>
        <h2 className="mt-4 text-xl font-semibold text-ink">
          {mode === "signup" ? "Create your workspace" : "Welcome back"}
        </h2>
        <p className="mt-1 text-sm text-ink-mute">
          {mode === "signup"
            ? "Spin up a demo workspace in 30 seconds."
            : "Sign in to continue to your dashboard."}
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          {mode === "signup" && (
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-9 h-4 w-4 text-ink-faint" />
              <Input
                label="Your name"
                placeholder="Jordan Chen"
                className="pl-9"
                {...register("name", { required: "Name is required" })}
                error={errors.name?.message}
              />
            </div>
          )}
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-9 h-4 w-4 text-ink-faint" />
            <Input
              type="email"
              label="Email"
              placeholder="you@company.com"
              className="pl-9"
              {...register("email", {
                required: "Email is required",
                pattern: { value: /\S+@\S+\.\S+/, message: "Enter a valid email" },
              })}
              error={errors.email?.message}
            />
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-9 h-4 w-4 text-ink-faint" />
            <Input
              type="password"
              label="Password"
              placeholder="••••••••"
              className="pl-9"
              {...register("password", { required: "Password is required", minLength: { value: 4, message: "Use 4+ characters" } })}
              error={errors.password?.message}
            />
          </div>

          <Button type="submit" loading={isSubmitting} iconRight={ArrowRight} className="w-full">
            {mode === "signup" ? "Create account" : "Sign in"}
          </Button>

          <p className="text-center text-xs text-ink-mute">
            This is a frontend demo — any non-empty credentials will work and
            data persists locally to your browser.
          </p>
        </form>
      </div>
    </div>
  );
}
