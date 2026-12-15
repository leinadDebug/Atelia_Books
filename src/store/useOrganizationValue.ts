import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { useWorkspace } from "../features/organizations/store";

const STORAGE_KEY = "books-enterprise-org-workspace-values-v1";
type Values = Record<string, Record<string, unknown>>;

function readValue<T>(organizationId: string, key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const all: unknown = raw ? JSON.parse(raw) : {};
    if (!all || typeof all !== "object" || Array.isArray(all)) return fallback;
    const value = (all as Values)[organizationId]?.[key];
    return value === undefined ? fallback : value as T;
  } catch {
    return fallback;
  }
}

function writeValue<T>(organizationId: string, key: string, value: T) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    const all = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Values : {};
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      ...all,
      [organizationId]: { ...(all[organizationId] ?? {}), [key]: value },
    }));
  } catch {
    // Keep the current workspace usable if browser storage is unavailable or full.
  }
}

export function useOrganizationValue<T>(key: string, fallback: T): [T, Dispatch<SetStateAction<T>>] {
  const organizationId = useWorkspace((state) => state.activeOrganizationId);
  const [snapshot, setSnapshot] = useState(() => ({
    organizationId,
    value: readValue(organizationId, key, fallback),
  }));
  const value = snapshot.organizationId === organizationId
    ? snapshot.value
    : readValue(organizationId, key, fallback);

  useEffect(() => {
    if (snapshot.organizationId !== organizationId) {
      setSnapshot({ organizationId, value: readValue(organizationId, key, fallback) });
    }
  }, [fallback, key, organizationId, snapshot.organizationId]);

  const setValue: Dispatch<SetStateAction<T>> = (next) => {
    const resolved = typeof next === "function"
      ? (next as (current: T) => T)(value)
      : next;
    setSnapshot({ organizationId, value: resolved });
    writeValue(organizationId, key, resolved);
  };

  return [value, setValue];
}
