import { useMemo, useSyncExternalStore } from 'react';
import { INVOICES } from '../data/invoices';
import type { Filter, Invoice, Status } from '../types';

export type DetailTab = 'preview' | 'payments' | 'audit' | 'files';

/** The invoices workspace is the app home. Creating an invoice is a separate screen. */
export type AppScreen = 'invoices' | 'new-invoice' | 'dashboard' | 'bills' | 'new-bill' | 'items' | 'new-item' | 'banking' | 'customers' | 'vendors' | 'expenses' | 'new-expense';

export interface InvoiceState {
  invoices: Invoice[];
  filter: Filter;
  selected: ReadonlySet<string>;
  activeId: string;
  activeNav: string;
  detailTab: DetailTab;
  screen: AppScreen;
  /** Bump to replay the list's staggered entrance. */
  staggerKey: number;
  /** Bump to replay the metric count-up. */
  countKey: number;
}

/* ---------- tiny external store (no dependency) ---------- */
type Listener = () => void;
const listeners = new Set<Listener>();

let state: InvoiceState = {
  invoices: INVOICES,
  filter: 'all',
  selected: new Set(),
  activeId: INVOICES[0].id,
  activeNav: 'Home',
  detailTab: 'preview',
  screen: 'dashboard',
  staggerKey: 0,
  countKey: 0,
};

export const getState = (): InvoiceState => state;
const subscribe = (l: Listener) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
function set(patch: Partial<InvoiceState> | ((s: InvoiceState) => Partial<InvoiceState>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  listeners.forEach((l) => l());
}

/** Subscribe to a slice. The selector must return a stable reference (a field, not a fresh array). */
export function useInvoiceStore<T>(selector: (s: InvoiceState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(state));
}

/** Invoices matching the current filter. */
export function useVisibleInvoices(): Invoice[] {
  const invoices = useInvoiceStore((s) => s.invoices);
  const filter = useInvoiceStore((s) => s.filter);
  return useMemo(() => (filter === 'all' ? invoices : invoices.filter((i) => i.status === filter)), [invoices, filter]);
}

export function useActiveInvoice(): Invoice {
  const invoices = useInvoiceStore((s) => s.invoices);
  const id = useInvoiceStore((s) => s.activeId);
  return invoices.find((i) => i.id === id) ?? invoices[0];
}

/* ---------- actions (pure state changes; toasts live in useInvoiceActions) ---------- */
const visibleOf = (s: InvoiceState) => (s.filter === 'all' ? s.invoices : s.invoices.filter((i) => i.status === s.filter));

export const setFilter = (filter: Filter) =>
  set((s) => ({ filter, selected: new Set(), staggerKey: s.staggerKey + 1 })); // hidden rows can't stay selected

export const toggleSelected = (id: string) =>
  set((s) => {
    const next = new Set(s.selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return { selected: next };
  });

export const toggleAll = (checked: boolean) =>
  set((s) => ({ selected: checked ? new Set(visibleOf(s).map((i) => i.id)) : new Set() }));

export const clearSelection = () => set({ selected: new Set() });

export const setActive = (id: string) =>
  set((s) => (s.activeId === id ? {} : { activeId: id, detailTab: 'preview' as DetailTab }));

export const setNav = (activeNav: string) => set({ activeNav });
export const setDetailTab = (detailTab: DetailTab) => set({ detailTab });

export const openNewInvoice = () => set({ screen: 'new-invoice', selected: new Set() });
export const showInvoices = () => set({ screen: 'invoices', activeNav: 'Invoices' });
export const showDashboard = () => set({ screen: 'dashboard', activeNav: 'Home' });
export const showBills = () => set({ screen: 'bills', activeNav: 'Bills' });
export const openNewBill = () => set({ screen: 'new-bill', activeNav: 'Bills' });
export const showVendors = () => set({ screen: 'vendors', activeNav: 'Vendors' });
export const showCustomers = () => set({ screen: 'customers', activeNav: 'Customers' });
export const showBanking = () => set({ screen: 'banking', activeNav: 'Banking' });
export const showItems = () => set({ screen: 'items', activeNav: 'Items' });
export const openNewItem = () => set({ screen: 'new-item', activeNav: 'Items' });
export const openExpense = () => set({ screen: 'expenses', activeNav: 'Expenses' })
export const showExpenses = () => set({ screen: 'expenses', activeNav: 'Expenses' });

/** Insert or replace an invoice created from the new-invoice screen, then show it in the list. */
export const upsertInvoice = (invoice: Invoice) =>
  set((s) => {
    const exists = s.invoices.some((i) => i.id === invoice.id);
    return {
      invoices: exists ? s.invoices.map((i) => (i.id === invoice.id ? invoice : i)) : [invoice, ...s.invoices],
      activeId: invoice.id,
      filter: 'all' as Filter,
      selected: new Set<string>(),
      staggerKey: s.staggerKey + 1,
    };
  });

export const setStatus = (id: string, status: Status) =>
  set((s) => ({ invoices: s.invoices.map((i) => (i.id === id ? { ...i, status } : i)) }));

export const replay = () => set((s) => ({ staggerKey: s.staggerKey + 1, countKey: s.countKey + 1 }));