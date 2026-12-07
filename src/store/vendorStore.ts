import { useMemo, useSyncExternalStore } from 'react';
import { VENDORS, type Vendor, type VendorForm, type VendorTab } from '../data/vendors';

export interface VendorState {
  vendors: Vendor[];
  selected: string;
  checked: ReadonlySet<string>;
  search: string;
  tab: VendorTab;
  /** '' = all */
  terms: string;
  /** '' = all, otherwise 'Overdue' | 'Current' */
  aging: string;
}

type Listener = () => void;
const listeners = new Set<Listener>();

let state: VendorState = {
  vendors: VENDORS,
  selected: VENDORS[0].id,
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
function set(patch: Partial<VendorState> | ((s: VendorState) => Partial<VendorState>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  listeners.forEach((l) => l());
}

/** Subscribe to a slice. The selector must return a stable reference (a field, not a fresh array). */
export function useVendorStore<T>(selector: (s: VendorState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(state));
}

export function useVisibleVendors(): Vendor[] {
  const vendors = useVendorStore((s) => s.vendors);
  const search = useVendorStore((s) => s.search);
  const tab = useVendorStore((s) => s.tab);
  const terms = useVendorStore((s) => s.terms);
  const aging = useVendorStore((s) => s.aging);
  return useMemo(() => {
    const needle = search.trim().toLowerCase();
    return vendors.filter((v) => {
      if (needle && ![v.name, v.id, v.contact, v.email, v.category].join(' ').toLowerCase().includes(needle)) return false;
      if (tab === 'active' && !v.active) return false;
      if (tab === 'inactive' && v.active) return false;
      if (tab === 'overdue' && !v.overdue) return false;
      if (tab === 'taxid' && v.taxId) return false;
      if (terms && v.terms !== terms) return false;
      if (aging === 'Overdue' && !v.overdue) return false;
      if (aging === 'Current' && v.overdue) return false;
      return true;
    });
  }, [vendors, search, tab, terms, aging]);
}

export function useVendorCounts(): Record<VendorTab, number> {
  const vendors = useVendorStore((s) => s.vendors);
  return useMemo(
    () => ({
      all: vendors.length,
      active: vendors.filter((v) => v.active).length,
      overdue: vendors.filter((v) => v.overdue).length,
      taxid: vendors.filter((v) => !v.taxId).length,
      inactive: vendors.filter((v) => !v.active).length,
    }),
    [vendors],
  );
}

export function useActiveVendor(): Vendor {
  const vendors = useVendorStore((s) => s.vendors);
  const id = useVendorStore((s) => s.selected);
  return vendors.find((v) => v.id === id) ?? vendors[0];
}

/* ---------- actions ---------- */
export const setSearch = (search: string) => set({ search });
export const setTab = (tab: VendorTab) => set({ tab, checked: new Set() });
export const setTerms = (terms: string) => set({ terms });
export const setAging = (aging: string) => set({ aging });
export const selectVendor = (selected: string) => set({ selected });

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

/** Create a vendor from the new-vendor form, then show it at the top of an unfiltered list. */
export function addVendor(f: VendorForm): Vendor {
  const contact = `${f.firstName} ${f.lastName}`.trim();
  const name = f.displayName.trim() || f.companyName.trim() || contact || 'New Vendor';
  // Only the last four digits of an account reference are ever kept
  const last4 = f.accountRef.replace(/\D/g, '').slice(-4);
  const payoutNote = [f.bankName.trim(), last4 && `••${last4}`].filter(Boolean).join(' ') || undefined;
  let created!: Vendor;
  set((s) => {
    created = {
      id: `VEND-${2001 + s.vendors.length}`,
      initials: name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'NV',
      name,
      category: f.category,
      contact,
      email: f.email,
      phone: f.phone || f.mobile || undefined,
      address: [f.street, f.city, f.state, f.postal].filter(Boolean).join(', ') || undefined,
      taxId: f.taxId || undefined,
      terms: f.terms,
      balance: Number(f.openingBalance) || 0,
      aging: 'Current',
      payout: f.payoutMethod,
      payoutNote,
      autoPay: f.autoPay,
      active: true,
      ytdSpend: 0,
    };
    return { vendors: [created, ...s.vendors], selected: created.id, checked: new Set(), search: '', tab: 'all', terms: '', aging: '' };
  });
  return created;
}
