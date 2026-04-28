"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  Receipt,
  Boxes,
  Wrench,
  Users,
  UserCircle2,
  X,
} from "lucide-react";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/expenses", label: "Expenses", icon: Receipt },
  { href: "/materials", label: "Material", icon: Boxes },
  { href: "/equipment", label: "Equipment", icon: Wrench },
  { href: "/team", label: "Team Member", icon: Users },
];

const SECONDARY = [{ href: "/profile", label: "Profile", icon: UserCircle2 }];

export function SidebarInner({ onNavigate }) {
  const pathname = usePathname();
  const isActive = (href) => pathname === href || pathname?.startsWith(href + "/");

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 pb-4 pt-6">
        <Logo />
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        <p className="px-3 pb-2 pt-2 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
          Main
        </p>
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "nav-item",
              isActive(item.href) && "nav-item-active"
            )}
          >
            <item.icon
              className={cn(
                "h-4 w-4",
                isActive(item.href) ? "text-brand-700" : "text-ink-mute"
              )}
            />
            <span>{item.label}</span>
          </Link>
        ))}
        <div className="my-4 border-t border-line/70" />
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
          Account
        </p>
        {SECONDARY.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "nav-item",
              isActive(item.href) && "nav-item-active"
            )}
          >
            <item.icon
              className={cn(
                "h-4 w-4",
                isActive(item.href) ? "text-brand-700" : "text-ink-mute"
              )}
            />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className="mx-3 mb-4 rounded-2xl border border-brand-100 bg-brand-50/60 p-4 text-xs text-brand-800">
        <p className="font-semibold text-brand-700">Demo Mode</p>
        <p className="mt-1 text-brand-700/80">
          All data is local to your browser. Reset anytime from your profile.
        </p>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden lg:flex lg:w-72 lg:shrink-0 lg:flex-col lg:border-r lg:border-line/70 lg:bg-surface">
      <SidebarInner />
    </aside>
  );
}

export function MobileDrawer({ open, onClose }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 lg:hidden">
      <div
        className="absolute inset-0 bg-ink/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div className="relative ml-auto flex h-full w-full max-w-xs flex-col bg-surface shadow-pop animate-slide-in-right">
        <div className="absolute right-3 top-3">
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-1.5 text-ink-mute hover:bg-surface-subtle hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <SidebarInner onNavigate={onClose} />
      </div>
    </div>
  );
}

export default Sidebar;
