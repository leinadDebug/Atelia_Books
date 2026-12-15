import type { createStore } from "./createStore";

type StoreLike<S> = ReturnType<typeof createStore<S>>;

const ORGANIZATIONS_KEY = "books-enterprise-demo-workspaces-v1";
const DATA_KEY = "books-enterprise-org-data-v1";
const CHANGE_EVENT = "books-enterprise-organization-changed";

type StoredData = Record<string, Record<string, unknown>>;

function activeOrganizationId(): string {
  if (typeof window === "undefined") return "ORG-849204";
  try {
    const value = window.localStorage.getItem(ORGANIZATIONS_KEY);
    const parsed = value ? JSON.parse(value) as { activeOrganizationId?: unknown } : null;
    return typeof parsed?.activeOrganizationId === "string" ? parsed.activeOrganizationId : "ORG-849204";
  } catch {
    return "ORG-849204";
  }
}

function readOrganizationData(organizationId: string): Record<string, unknown> | undefined {
  try {
    const value = window.localStorage.getItem(DATA_KEY);
    const parsed: unknown = value ? JSON.parse(value) : {};
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return undefined;
    const data = (parsed as StoredData)[organizationId];
    return data && typeof data === "object" && !Array.isArray(data) ? data : undefined;
  } catch {
    return undefined;
  }
}

function writeOrganizationData(organizationId: string, data: Record<string, unknown>) {
  try {
    const value = window.localStorage.getItem(DATA_KEY);
    const parsed: unknown = value ? JSON.parse(value) : {};
    const all = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as StoredData : {};
    window.localStorage.setItem(DATA_KEY, JSON.stringify({ ...all, [organizationId]: data }));
  } catch {
    // Keep the app usable when browser storage is unavailable or full.
  }
}

/** Persists only organization-owned records; UI filters and selections stay transient. */
export function bindOrganizationData<S extends object>(
  store: StoreLike<S>,
  namespace: string,
  fields: (keyof S)[],
) {
  if (typeof window === "undefined") return;
  let organizationId = activeOrganizationId();
  const defaults = Object.fromEntries(fields.map((field) => [field, store.getState()[field]])) as Partial<S>;
  const read = (id: string): Partial<S> => {
    const saved = readOrganizationData(id)?.[namespace];
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
      const seed: Partial<S> = structuredClone(defaults);
      writeOrganizationData(id, { ...(readOrganizationData(id) ?? {}), [namespace]: seed as Record<string, unknown> });
      return seed;
    }
    const savedFields = saved as Record<string, unknown>;
    return Object.fromEntries(fields.map((field) => [field, savedFields[String(field)] ?? defaults[field]])) as Partial<S>;
  };

  store.set(read(organizationId));
  const persist = () => {
    const current = store.getState();
    const data = Object.fromEntries(fields.map((field) => [field, current[field]]));
    writeOrganizationData(organizationId, { ...(readOrganizationData(organizationId) ?? {}), [namespace]: data });
  };
  const unsubscribe = store.subscribe(persist);
  window.addEventListener(CHANGE_EVENT, () => {
    organizationId = activeOrganizationId();
    store.set(read(organizationId));
  });
  persist();
  return unsubscribe;
}

export function notifyOrganizationChanged() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(CHANGE_EVENT));
}
