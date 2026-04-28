"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { readStorage, writeStorage } from "@/lib/storage";
import { buildSeed } from "@/lib/mockData";
import { uid } from "@/lib/utils";

const DataContext = createContext(null);

const KEYS = {
  projects: "data_projects",
  expenses: "data_expenses",
  materials: "data_materials",
  equipment: "data_equipment",
  maintenance: "data_maintenance",
  team: "data_team",
  vendors: "data_vendors",
};

function loadAll() {
  const seed = buildSeed();
  return {
    projects: readStorage(KEYS.projects, null) ?? seed.projects,
    expenses: readStorage(KEYS.expenses, null) ?? seed.expenses,
    materials: readStorage(KEYS.materials, null) ?? seed.materials,
    equipment: readStorage(KEYS.equipment, null) ?? seed.equipment,
    maintenance: readStorage(KEYS.maintenance, null) ?? seed.maintenance,
    team: readStorage(KEYS.team, null) ?? seed.team,
    vendors: readStorage(KEYS.vendors, null) ?? seed.vendors,
  };
}

export function DataProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState({
    projects: [],
    expenses: [],
    materials: [],
    equipment: [],
    maintenance: [],
    team: [],
    vendors: [],
  });

  useEffect(() => {
    const all = loadAll();
    setState(all);
    Object.entries(all).forEach(([k, v]) => writeStorage(KEYS[k], v));
    setReady(true);
  }, []);

  // Functional update that also persists to localStorage. Returns the latest
  // value for the slice for callers that need it (e.g. ids of records added).
  const updateSlice = useCallback((key, updater) => {
    let nextValue;
    setState((curr) => {
      nextValue = updater(curr[key]);
      writeStorage(KEYS[key], nextValue);
      return { ...curr, [key]: nextValue };
    });
    return nextValue;
  }, []);

  const makeCrud = useCallback(
    (key) => ({
      add: (record) => {
        const stamped = { id: uid(key.slice(0, 3)), ...record };
        updateSlice(key, (curr) => [stamped, ...curr]);
        return stamped;
      },
      update: (id, patch) => {
        updateSlice(key, (curr) =>
          curr.map((r) => (r.id === id ? { ...r, ...patch } : r))
        );
      },
      remove: (id) => {
        updateSlice(key, (curr) => curr.filter((r) => r.id !== id));
      },
      bulkAdd: (records) => {
        const stamped = records.map((r) => ({ id: uid(key.slice(0, 3)), ...r }));
        updateSlice(key, (curr) => [...stamped, ...curr]);
        return stamped;
      },
      replaceAll: (records) => {
        updateSlice(key, () => records);
      },
    }),
    [updateSlice]
  );

  const projectsApi = useMemo(() => {
    const base = makeCrud("projects");
    return {
      ...base,
      setActive: (id) => {
        updateSlice("projects", (curr) =>
          curr.map((p) => ({ ...p, isActive: p.id === id }))
        );
      },
    };
  }, [makeCrud, updateSlice]);

  const expensesApi = useMemo(() => makeCrud("expenses"), [makeCrud]);
  const materialsApi = useMemo(() => makeCrud("materials"), [makeCrud]);
  const equipmentApi = useMemo(() => makeCrud("equipment"), [makeCrud]);
  const maintenanceApi = useMemo(() => makeCrud("maintenance"), [makeCrud]);
  const teamApi = useMemo(() => makeCrud("team"), [makeCrud]);
  const vendorsApi = useMemo(() => makeCrud("vendors"), [makeCrud]);

  const resetDemoData = useCallback(() => {
    const seed = buildSeed();
    Object.entries(seed).forEach(([k, v]) => writeStorage(KEYS[k], v));
    setState(seed);
  }, []);

  return (
    <DataContext.Provider
      value={{
        ready,
        ...state,
        projectsApi,
        expensesApi,
        materialsApi,
        equipmentApi,
        maintenanceApi,
        teamApi,
        vendorsApi,
        resetDemoData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
