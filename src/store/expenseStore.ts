import { useMemo, useSyncExternalStore } from "react";
import {
  SEED_EXPENSES, TAB_ORDER, initialsOf,
  type Expense, type ExpenseStatus, type ExpenseTab,
} from "../data/expenses";

/** Tiny external store, same API shape as customerStore / vendorStore (selector hook + setters). */
interface State {
  expenses: Expense[];
  tab: ExpenseTab;
  search: string;
  category: string;
  paid: string;
  checked: ReadonlySet<string>;
  selected: string;
}

let state: State = {
  expenses: SEED_EXPENSES,
  tab: "all",
  search: "",
  category: "",
  paid: "",
  checked: new Set(),
  selected: SEED_EXPENSES[0].id,
};
const subs = new Set<() => void>();
const set = (p: Partial<State>) => {
  state = { ...state, ...p };
  subs.forEach((f) => f());
};
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => subs.delete(f);
};

export function useExpenseStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => sel(state));
}

const inTab = (e: Expense, t: ExpenseTab) =>
  t === "all" ? true : t === "billable" ? e.billable : e.status === t;

export function useVisibleExpenses(): Expense[] {
  const { expenses, tab, search, category, paid } = useExpenseStore((s) => s);
  return useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter(
      (e) =>
        inTab(e, tab) &&
        (!category || e.category === category) &&
        (!paid || e.paidThrough === paid) &&
        (!q || `${e.vendor} ${e.id} ${e.reference ?? ""} ${e.category}`.toLowerCase().includes(q)),
    );
  }, [expenses, tab, search, category, paid]);
}

export function useExpenseCounts(): Record<ExpenseTab, number> {
  const expenses = useExpenseStore((s) => s.expenses);
  return useMemo(
    () => Object.fromEntries(TAB_ORDER.map((t) => [t, expenses.filter((e) => inTab(e, t)).length])) as Record<ExpenseTab, number>,
    [expenses],
  );
}

export function useActiveExpense(): Expense {
  const { expenses, selected } = useExpenseStore((s) => s);
  return expenses.find((e) => e.id === selected) ?? expenses[0];
}

export const setTab = (tab: ExpenseTab) => set({ tab });
export const setSearch = (search: string) => set({ search });
export const setCategory = (category: string) => set({ category });
export const setPaid = (paid: string) => set({ paid });
export const selectExpense = (selected: string) => set({ selected });
export const clearChecked = () => set({ checked: new Set() });
export const toggleChecked = (id: string) => {
  const n = new Set(state.checked);
  if (n.has(id)) n.delete(id);
  else n.add(id);
  set({ checked: n });
};
export const setAllChecked = (ids: string[], on: boolean) => {
  const n = new Set(state.checked);
  ids.forEach((id) => (on ? n.add(id) : n.delete(id)));
  set({ checked: n });
};
export const setStatus = (ids: string[], status: ExpenseStatus) =>
  set({ expenses: state.expenses.map((e) => (ids.includes(e.id) ? { ...e, status } : e)) });
export const removeExpenses = (ids: string[]) =>
  set({ expenses: state.expenses.filter((e) => !ids.includes(e.id)), checked: new Set() });

export interface NewExpense {
  mode: "single" | "mileage";
  status: "draft" | "posted" | "pending";
  amount: number;
  tax: number;
  vendor: string;
  category: string;
  paidThrough: string;
  date: string;
  billable: boolean;
  customer?: string;
  reference?: string;
  notes?: string;
}

const nextId = () => {
  const max = state.expenses.reduce((m, e) => Math.max(m, parseInt(e.id.split("-").pop() ?? "0", 10)), 0);
  return `EXP-2024-${String(max + 1).padStart(4, "0")}`;
};

export function addExpense(n: NewExpense): Expense {
  const e: Expense = {
    id: nextId(),
    mode: n.mode,
    date: n.date,
    vendor: n.vendor,
    initials: initialsOf(n.vendor),
    category: n.category,
    paidThrough: n.paidThrough,
    amount: n.amount,
    tax: n.tax,
    status: n.status,
    billable: n.billable,
    customer: n.customer,
    reference: n.reference,
    notes: n.notes,
    receipt: false,
    submittedBy: "Sarah Jenkins",
  };
  set({ expenses: [e, ...state.expenses], selected: e.id });
  return e;
}
