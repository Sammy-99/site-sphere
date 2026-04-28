"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, FolderKanban } from "lucide-react";
import { useProject } from "@/context/ProjectContext";
import { cn } from "@/lib/utils";

export function ProjectSwitcher() {
  const { projects, activeProject, setActiveProjectId } = useProject();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-sm shadow-soft hover:bg-surface-subtle"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
          <FolderKanban className="h-4 w-4" />
        </span>
        <span className="hidden text-left sm:block">
          <span className="block text-[11px] uppercase tracking-wide text-ink-faint">
            Active project
          </span>
          <span className="block truncate text-sm font-medium text-ink">
            {activeProject ? activeProject.name : "Select a project"}
          </span>
        </span>
        <span className="block sm:hidden text-sm font-medium text-ink truncate max-w-[140px]">
          {activeProject ? activeProject.name : "Select"}
        </span>
        <ChevronDown className="h-4 w-4 text-ink-mute" />
      </button>
      {open ? (
        <div
          role="listbox"
          className="absolute left-0 z-30 mt-2 w-72 overflow-hidden rounded-2xl border border-line bg-surface shadow-pop animate-fade-in"
        >
          <div className="border-b border-line/70 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
            Switch project
          </div>
          <ul className="max-h-72 overflow-y-auto py-1">
            {projects.length === 0 ? (
              <li className="px-4 py-3 text-sm text-ink-mute">
                No projects yet.
              </li>
            ) : (
              projects.map((p) => {
                const active = p.id === activeProject?.id;
                return (
                  <li key={p.id}>
                    <button
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        setActiveProjectId(p.id);
                        setOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-start gap-3 px-4 py-2.5 text-left hover:bg-surface-subtle",
                        active && "bg-brand-50/60"
                      )}
                    >
                      <span className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                        <FolderKanban className="h-3.5 w-3.5" />
                      </span>
                      <span className="flex-1">
                        <span className="block text-sm font-medium text-ink">
                          {p.name}
                        </span>
                        <span className="block text-xs text-ink-mute">
                          {p.code} · {p.status}
                        </span>
                      </span>
                      {active ? (
                        <Check className="mt-1 h-4 w-4 text-brand-600" />
                      ) : null}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export default ProjectSwitcher;
