import { createStore } from "../../store/createStore";
import { notifyOrganizationChanged } from "../../store/organizationPersistence";

export type OrganizationRole = "Owner" | "Admin" | "Accountant" | "Staff" | "Viewer";

export interface Organization {
  id: string;
  name: string;
  currency: string;
  role: OrganizationRole;
  industry: string;
  country: string;
  createdAt: string;
}

interface WorkspaceState {
  organizations: Organization[];
  activeOrganizationId: string;
}

interface Invite {
  code: string;
  organizationId: string;
  role: OrganizationRole;
}

const STORAGE_KEY = "books-enterprise-demo-workspaces-v1";
const seedOrganization: Organization = {
  id: "ORG-849204",
  name: "Acme Corp US",
  currency: "USD ($)",
  role: "Owner",
  industry: "Software & Technology",
  country: "United States",
  createdAt: "2026-01-01T00:00:00.000Z",
};
const invites: Invite[] = [
  { code: "ACME-9942", organizationId: seedOrganization.id, role: "Accountant" },
];

function readInitialState(): WorkspaceState {
  if (typeof window === "undefined") {
    return { organizations: [seedOrganization], activeOrganizationId: seedOrganization.id };
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (
        parsed &&
        typeof parsed === "object" &&
        "organizations" in parsed &&
        "activeOrganizationId" in parsed &&
        Array.isArray(parsed.organizations)
      ) {
        const organizations = parsed.organizations.filter(
          (org): org is Organization =>
            !!org &&
            typeof org === "object" &&
            "id" in org && typeof org.id === "string" &&
            "name" in org && typeof org.name === "string" &&
            "role" in org && typeof org.role === "string",
        );
        if (organizations.length) {
          const activeOrganizationId =
            typeof parsed.activeOrganizationId === "string" &&
            organizations.some((org) => org.id === parsed.activeOrganizationId)
              ? parsed.activeOrganizationId
              : organizations[0].id;
          return { organizations, activeOrganizationId };
        }
      }
    }
  } catch {
    // Ignore corrupt or unavailable browser storage and start with demo data.
  }
  return { organizations: [seedOrganization], activeOrganizationId: seedOrganization.id };
}

const store = createStore<WorkspaceState>(readInitialState());
export const useWorkspace = store.useStore;

function save(next: Partial<WorkspaceState> | ((state: WorkspaceState) => Partial<WorkspaceState>)) {
  const previousOrganizationId = store.getState().activeOrganizationId;
  store.set((state) => {
    const patch = typeof next === "function" ? next(state) : next;
    const updated = { ...state, ...patch };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // The current tab remains usable if browser storage is disabled or full.
    }
    return updated;
  });
  if (store.getState().activeOrganizationId !== previousOrganizationId) notifyOrganizationChanged();
}

export function selectOrganization(id: string) {
  save((state) =>
    state.organizations.some((org) => org.id === id)
      ? { activeOrganizationId: id }
      : {},
  );
}

function makeOrganizationId(existing: Organization[]) {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const random = new Uint32Array(1);
    if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(random);
    else random[0] = Math.floor(Math.random() * 1_000_000_000);
    const candidate = `ORG-${String(random[0] % 1_000_000).padStart(6, "0")}`;
    if (!existing.some((org) => org.id === candidate)) return candidate;
  }
  return `ORG-${Date.now().toString().slice(-6)}`;
}

export function createOrganization(input: {
  name: string;
  industry: string;
  country: string;
  currency: string;
}) {
  const name = input.name.trim().slice(0, 100);
  if (!name) return { ok: false as const, message: "Enter a legal company name." };
  if (store.getState().organizations.some((organization) => organization.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase())) {
    return { ok: false as const, message: "An organization with this name already exists in this browser." };
  }
  const organization: Organization = {
    id: makeOrganizationId(store.getState().organizations),
    name,
    industry: input.industry.trim().slice(0, 80) || "Other",
    country: input.country.trim().slice(0, 80) || "United States",
    currency: input.currency,
    role: "Owner",
    createdAt: new Date().toISOString(),
  };
  save((state) => ({
    organizations: [organization, ...state.organizations],
    activeOrganizationId: organization.id,
  }));
  return { ok: true as const, organization };
}

export function validateInvite(value: string) {
  const normalized = value.trim().toUpperCase();
  if (!/^[A-Z0-9]{4,8}-?[A-Z0-9]{0,4}$/.test(normalized)) return null;
  const invite = invites.find((candidate) => candidate.code === normalized);
  const organization = invite && store.getState().organizations.find(
    (candidate) => candidate.id === invite.organizationId,
  );
  return invite && organization ? { invite, organization } : null;
}

export function joinOrganization(value: string) {
  const match = validateInvite(value);
  if (!match) return { ok: false as const, message: "That demo invite code is not recognized." };
  save((state) => ({
    organizations: state.organizations.some((org) => org.id === match.organization.id)
      ? state.organizations.map((org) =>
          org.id === match.organization.id ? { ...org, role: match.invite.role } : org,
        )
      : [...state.organizations, { ...match.organization, role: match.invite.role }],
    activeOrganizationId: match.organization.id,
  }));
  return { ok: true as const, organization: match.organization, role: match.invite.role };
}
