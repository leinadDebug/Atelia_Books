import { useMemo } from 'react';
import type { Filter, Invoice, Status } from '../../types';
import { createStore } from '../../store/createStore';
import { bindOrganizationData } from '../../store/organizationPersistence';
import { INVOICES } from './data';

export type DetailTab = 'preview' | 'payments' | 'audit' | 'files';

/** The invoices workspace is the app home. Creating an invoice is a separate screen. */
export type AppScreen = 'invoices' | 'new-invoice' | 'dashboard' | 'bills' | 'new-bill' | 'items' | 'new-item' | 'banking' | 'customers' | 'vendors' | 'expenses' | 'new-expense' | 'workspace';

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

const store = createStore<InvoiceState>({
  invoices: INVOICES,
  filter: 'all',
  selected: new Set(),
  activeId: INVOICES[0].id,
  activeNav: 'Home',
  detailTab: 'preview',
  screen: 'dashboard',
  staggerKey: 0,
  countKey: 0,
});
bindOrganizationData(store, 'invoices', ['invoices']);

export const getState = store.getState;
const set = store.set;
export const useInvoiceStore = store.useStore;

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
export const showExpenses = () => set({ screen: 'expenses', activeNav: 'Expenses' });
export const showWorkspace = (activeNav: string) => set({ screen: 'workspace', activeNav });
export const openNewSalesOrder = () => {
  try {
    window.localStorage.setItem("books-enterprise-new-sales-order-v1", "1");
  } catch {
    // Opening the workspace does not depend on browser storage.
  }
  showWorkspace("Sales Orders");
};

export const openRecordPayment = (invoiceId?: string) => {
  const invoice = store.getState().invoices.find((entry) => entry.id === invoiceId);
  if (invoice && typeof window !== "undefined") {
    try {
      window.localStorage.setItem("books-enterprise-payment-draft-v1", JSON.stringify({ invoice: invoice.number, customer: invoice.client }));
    } catch {
      // Payment entry remains available if browser storage is blocked.
    }
  }
  showWorkspace("Payments Received");
};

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

export const recordInvoicePayment = (id: string, amount: number) =>
  set((s) => ({ invoices: s.invoices.map((invoice) => {
    if (invoice.id !== id || !Number.isFinite(amount) || amount <= 0) return invoice;
    const paidAmount = Math.min(invoice.amount, (invoice.paidAmount ?? 0) + amount);
    return { ...invoice, paidAmount, status: paidAmount >= invoice.amount ? "paid" as const : invoice.status };
  }) }));

export const replay = () => set((s) => ({ staggerKey: s.staggerKey + 1, countKey: s.countKey + 1 }));
