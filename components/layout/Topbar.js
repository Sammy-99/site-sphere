"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, LogOut, UserCircle2, RefreshCw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { useToast } from "@/components/ui/Toast";
import { ProjectSwitcher } from "./ProjectSwitcher";
import { cn } from "@/lib/utils";

function Avatar({ user, className = "" }) {
  const initials = (user?.name || user?.email || "?")
    .split(" ")
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const hue = user?.avatarHue ?? 215;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-xl text-sm font-semibold text-white",
        className
      )}
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 70% 55%), hsl(${(hue + 35) % 360} 70% 45%))`,
      }}
    >
      {initials || "U"}
    </span>
  );
}

export function Topbar({ onOpenMobile }) {
  const { user, signOut } = useAuth();
  const { resetDemoData } = useData();
  const toast = useToast();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line/70 bg-surface/80 px-4 backdrop-blur sm:px-6">
      <button
        onClick={onOpenMobile}
        className="rounded-xl border border-line bg-surface p-2 text-ink-mute lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="flex-1">
        <ProjectSwitcher />
      </div>

      <div ref={ref} className="relative">
        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="flex items-center gap-2 rounded-xl border border-line bg-surface px-2 py-1.5 shadow-soft hover:bg-surface-subtle"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
        >
          <Avatar user={user} />
          <span className="hidden pr-2 text-left sm:block">
            <span className="block text-sm font-medium text-ink">
              {user?.name || "Guest"}
            </span>
            <span className="block text-[11px] text-ink-mute">
              {user?.role || "Member"}
            </span>
          </span>
        </button>
        {menuOpen ? (
          <div
            role="menu"
            className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-2xl border border-line bg-surface shadow-pop animate-fade-in"
          >
            <div className="px-4 py-3">
              <p className="text-sm font-semibold text-ink">{user?.name}</p>
              <p className="text-xs text-ink-mute">{user?.email}</p>
            </div>
            <div className="border-t border-line/70 py-1">
              <Link
                href="/profile"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-4 py-2 text-sm text-ink-soft hover:bg-surface-subtle"
              >
                <UserCircle2 className="h-4 w-4" /> Profile
              </Link>
              <button
                onClick={() => {
                  resetDemoData();
                  toast.success("Demo data reset to seed values.");
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-ink-soft hover:bg-surface-subtle"
              >
                <RefreshCw className="h-4 w-4" /> Reset demo data
              </button>
            </div>
            <div className="border-t border-line/70 py-1">
              <button
                onClick={() => {
                  signOut();
                  router.push("/login");
                }}
                className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-danger-600 hover:bg-danger-50"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}

export default Topbar;
