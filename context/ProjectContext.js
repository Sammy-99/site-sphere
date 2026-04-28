"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { readStorage, writeStorage } from "@/lib/storage";
import { useData } from "./DataContext";

const ProjectContext = createContext(null);

const ACTIVE_KEY = "active_project_id";

export function ProjectProvider({ children }) {
  const { projects, ready: dataReady } = useData();
  const [activeProjectId, setActiveProjectIdState] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!dataReady) return;
    const stored = readStorage(ACTIVE_KEY, null);
    const fallback =
      projects.find((p) => p.isActive)?.id || projects[0]?.id || null;
    const initial = stored && projects.some((p) => p.id === stored) ? stored : fallback;
    setActiveProjectIdState(initial);
    if (initial) writeStorage(ACTIVE_KEY, initial);
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataReady]);

  const setActiveProjectId = (id) => {
    setActiveProjectIdState(id);
    writeStorage(ACTIVE_KEY, id);
  };

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || null,
    [projects, activeProjectId]
  );

  return (
    <ProjectContext.Provider
      value={{
        ready: hydrated,
        activeProjectId,
        activeProject,
        setActiveProjectId,
        projects,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const ctx = useContext(ProjectContext);
  if (!ctx) throw new Error("useProject must be used within ProjectProvider");
  return ctx;
}
