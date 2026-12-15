import { useMemo } from 'react';
import { BILLS } from './data';
import type { Bill, BillFilter, BillStatus } from '../../types';
import { createStore } from '../../store/createStore';
import { bindOrganizationData } from '../../store/organizationPersistence';
import { openNewBill as syncOpenNewBill, showBills as syncShowBills } from '../invoices/store';

export type BillDetailTab = 'preview' | 'payments' | 'audit' | 'files';

/** The bills workspace is the purchases home. Creating a bill is a separate screen. */
export type BillScreen = 'bills' | 'new-bill';

export interface BillState {
    bills: Bill[];
    filter: BillFilter;
    selected: ReadonlySet<string>;
    activeId: string;
    activeNav: string;
    detailTab: BillDetailTab;
    screen: BillScreen;
    /** Bump to replay the list's staggered entrance. */
    staggerKey: number;
    /** Bump to replay the metric count-up. */
    countKey: number;
}

const store = createStore<BillState>({
    bills: BILLS,
    filter: 'all',
    selected: new Set(),
    activeId: BILLS[0].id,
    activeNav: 'Bills',
    detailTab: 'preview',
    screen: 'bills',
    staggerKey: 0,
    countKey: 0,
});
bindOrganizationData(store, 'bills', ['bills']);

export const getState = store.getState;
const set = store.set;
export const useBillStore = store.useStore;

/** Bills matching the current filter. */
export function useVisibleBills(): Bill[] {
    const bills = useBillStore((s) => s.bills);
    const filter = useBillStore((s) => s.filter);
    return useMemo(() => (filter === 'all' ? bills : bills.filter((b) => b.status === filter)), [bills, filter]);
}

export function useActiveBill(): Bill {
    const bills = useBillStore((s) => s.bills);
    const id = useBillStore((s) => s.activeId);
    return bills.find((b) => b.id === id) ?? bills[0];
}

/* ---------- actions (pure state changes; toasts live in the screens/hooks) ---------- */
const visibleOf = (s: BillState) => (s.filter === 'all' ? s.bills : s.bills.filter((b) => b.status === s.filter));

export const setFilter = (filter: BillFilter) =>
    set((s) => ({ filter, selected: new Set(), staggerKey: s.staggerKey + 1 })); // hidden rows can't stay selected

export const toggleSelected = (id: string) =>
    set((s) => {
        const next = new Set(s.selected);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return { selected: next };
    });

export const toggleAll = (checked: boolean) =>
    set((s) => ({ selected: checked ? new Set(visibleOf(s).map((b) => b.id)) : new Set() }));

export const clearSelection = () => set({ selected: new Set() });

export const setActive = (id: string) =>
    set((s) => (s.activeId === id ? {} : { activeId: id, detailTab: 'preview' as BillDetailTab }));

export const setNav = (activeNav: string) => set({ activeNav });
export const setDetailTab = (detailTab: BillDetailTab) => set({ detailTab });

export const openNewBill = () => {
    syncOpenNewBill();
    set({ screen: 'new-bill', selected: new Set() });
};
export const showBills = () => {
    syncShowBills();
    set({ screen: 'bills' });
};

/** Insert or replace a bill created from the new-bill screen, then show it in the list. */
export const upsertBill = (bill: Bill) => {
    syncShowBills();
    set((s) => {
        const exists = s.bills.some((b) => b.id === bill.id);
        return {
            bills: exists ? s.bills.map((b) => (b.id === bill.id ? bill : b)) : [bill, ...s.bills],
            activeId: bill.id,
            filter: 'all' as BillFilter,
            selected: new Set<string>(),
            staggerKey: s.staggerKey + 1,
            screen: 'bills',
        };
    });
};

export const setStatus = (id: string, status: BillStatus) =>
    set((s) => ({ bills: s.bills.map((b) => (b.id === id ? { ...b, status } : b)) }));

export const replay = () => set((s) => ({ staggerKey: s.staggerKey + 1, countKey: s.countKey + 1 }));
