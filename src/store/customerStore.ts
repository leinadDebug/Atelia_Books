import { useMemo, useSyncExternalStore } from 'react';
import { Customer, CustomerForm, CUSTOMERS, CustomerTab } from '../data/customers';

export interface CustomerState {
  customers: Customer[];
  selected: string;
  checked: ReadonlySet<string>;
  search: string;
  tab: CustomerTab;
  /** '' = all */
  terms: string;
  /** '' = all, otherwise 'Overdue' | 'Current' */
  aging: string;
}

type Listener = () => void;
const listeners = new Set<Listener>();

let state: CustomerState = {
  customers: CUSTOMERS,
  selected: CUSTOMERS[0].id,
  checked: new Set(),
  search: '',
  tab: 'all',
  terms: '',
  aging: '',
};

const subscribe = (l: Listener) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
function set(patch: Partial<CustomerState> | ((s: CustomerState) => Partial<CustomerState>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  listeners.forEach((l) => l());
}

/** Subscribe to a slice. The selector must return a stable reference (a field, not a fresh array). */
export function useCustomerStore<T>(selector: (s: CustomerState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(state));
}

export function useVisibleCustomers(): Customer[] {
  const customers = useCustomerStore((s) => s.customers);
  const search = useCustomerStore((s) => s.search);
  const tab = useCustomerStore((s) => s.tab);
  const terms = useCustomerStore((s) => s.terms);
  const aging = useCustomerStore((s) => s.aging);
  return useMemo(() => {
    const needle = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (needle && ![c.name, c.id, c.contact, c.email, c.sector].join(' ').toLowerCase().includes(needle)) return false;
      if (tab === 'active' && !c.active) return false;
      if (tab === 'inactive' && c.active) return false;
      if (tab === 'overdue' && !c.overdue) return false;
      if (tab === 'portal' && !c.portalActive) return false;
      if (terms && c.terms !== terms) return false;
      if (aging === 'Overdue' && !c.overdue) return false;
      if (aging === 'Current' && c.overdue) return false;
      return true;
    });
  }, [customers, search, tab, terms, aging]);
}

export function useCustomerCounts(): Record<CustomerTab, number> {
  const customers = useCustomerStore((s) => s.customers);
  return useMemo(
    () => ({
      all: customers.length,
      active: customers.filter((c) => c.active).length,
      overdue: customers.filter((c) => c.overdue).length,
      portal: customers.filter((c) => c.portalActive).length,
      inactive: customers.filter((c) => !c.active).length,
    }),
    [customers],
  );
}

export function useActiveCustomer(): Customer {
  const customers = useCustomerStore((s) => s.customers);
  const id = useCustomerStore((s) => s.selected);
  return customers.find((c) => c.id === id) ?? customers[0];
}

/* ---------- actions ---------- */
export const setSearch = (search: string) => set({ search });
export const setTab = (tab: CustomerTab) => set({ tab, checked: new Set() });
export const setTerms = (terms: string) => set({ terms });
export const setAging = (aging: string) => set({ aging });
export const resetFilters = () => set({ search: '', tab: 'all', terms: '', aging: '' });
export const selectCustomer = (selected: string) => set({ selected });

export const toggleChecked = (id: string) =>
  set((s) => {
    const next = new Set(s.checked);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return { checked: next };
  });
export const setAllChecked = (ids: string[], on: boolean) =>
  set((s) => {
    const next = new Set(s.checked);
    ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
    return { checked: next };
  });
export const clearChecked = () => set({ checked: new Set() });

/** Create a customer from the new-customer form, then show it at the top of an unfiltered list. */
export function addCustomer(f: CustomerForm): Customer {
  const contact = `${f.firstName} ${f.lastName}`.trim();
  const name = f.displayName.trim() || f.companyName.trim() || contact || 'New Customer';
  let created!: Customer;
  set((s) => {
    created = {
      id: `CUST-${1001 + s.customers.length}`,
      initials: name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'NC',
      name,
      sector: f.type,
      contact,
      email: f.email,
      phone: f.phone || f.mobile || undefined,
      address: [f.street, f.city, f.state, f.postal].filter(Boolean).join(', ') || undefined,
      ein: f.taxId || undefined,
      terms: f.terms,
      limit: Number(f.creditLimit) || 0,
      balance: Number(f.openingBalance) || 0,
      aging: 'Current',
      portal: f.portal ? 'Invited' : 'Disabled',
      portalActive: false,
      active: true,
    };
    return { customers: [created, ...s.customers], selected: created.id, checked: new Set(), search: '', tab: 'all', terms: '', aging: '' };
  });
  return created;
}
