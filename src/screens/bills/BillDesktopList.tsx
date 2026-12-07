import { KeyboardEvent, useEffect, useRef } from 'react';
import { BILL_FILTER_META, BILL_PILL_ORDER } from '../../data/bills';
import { buzz, reduceMotion } from '../../lib/motion';
import {
  setActive, setFilter, toggleAll, toggleSelected, useBillStore, useVisibleBills,
} from '../../store/billStore';
import { Icon } from '../../components/Icon';
import { BillDesktopRow } from './BillDesktopRow';

/** Left pane: search, status pills, select-all and the bills list. */
export function BillDesktopList() {
  const bills = useVisibleBills();
  const filter = useBillStore((s) => s.filter);
  const selected = useBillStore((s) => s.selected);
  const activeId = useBillStore((s) => s.activeId);
  const staggerKey = useBillStore((s) => s.staggerKey);

  const listRef = useRef<HTMLUListElement>(null);
  const pillsRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // Keep detail pane on a bill in the visible list, and keep the active pill in view
  useEffect(() => {
    if (bills.length && !bills.some((b) => b.id === activeId)) setActive(bills[0].id);
    if (first.current) {
      first.current = false;
      return;
    }
    pillsRef.current
      ?.querySelector<HTMLElement>('.pill.active')
      ?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
  }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  const allSelected = bills.length > 0 && bills.every((b) => selected.has(b.id));

  // ↑ / ↓ move through the list (master–detail keyboard pattern)
  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    e.preventDefault();
    const i = bills.findIndex((x) => x.id === activeId);
    const next = bills[Math.max(0, Math.min(bills.length - 1, (i < 0 ? 0 : i) + (e.key === 'ArrowDown' ? 1 : -1)))];
    if (!next) return;
    setActive(next.id);
    requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>(`[data-id="${next.id}"] button`)?.focus());
  };

  return (
    <section className="lg:col-span-5 min-h-0 flex flex-col bg-white rounded-xl shadow-sm overflow-hidden" aria-label="Bills">
      <div className="p-2 flex flex-col gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-text-subtle pointer-events-none" />
            <input
              type="search"
              placeholder="Search bills, vendors"
              aria-label="Search bills"
              className="field w-full bg-surface-container-low text-text-primary placeholder:text-text-subtle pl-9 pr-3 py-1.5 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-focus-ring/20 transition-all"
            />
          </div>
          <button
            type="button"
            className="tap flex items-center justify-center rounded-lg text-text-muted hover:text-text-primary pressable shrink-0"
            aria-label="Filter options"
          >
            <Icon name="tune" className="text-[20px]" />
          </button>
        </div>

        {/* Filter pills row */}
        <div ref={pillsRef} className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
          {BILL_PILL_ORDER.map((f) => (
            <button
              key={f}
              type="button"
              className={`pill whitespace-nowrap shrink-0 ${filter === f ? 'active' : ''}`}
              onClick={() => { buzz(5); setFilter(f); }}
            >
              <span>{BILL_FILTER_META[f].label}</span>
              <span className="pill-count">{BILL_FILTER_META[f].count}</span>
            </button>
          ))}
        </div>

        {/* Select all bar */}
        <div className="flex items-center justify-between px-2 pt-1 text-text-muted t-meta">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 accent-black"
              checked={allSelected}
              onChange={(e) => { buzz(5); toggleAll(e.target.checked); }}
              aria-label="Select all bills"
            />
            <span>{selected.size > 0 ? `${selected.size} selected` : 'Select all'}</span>
          </label>
          <span>{bills.length} {bills.length === 1 ? 'bill' : 'bills'}</span>
        </div>
      </div>

      {/* Bills list */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        {bills.length === 0 ? (
          <div className="p-8 text-center text-text-muted t-cap">No bills found.</div>
        ) : (
          <ul
            ref={listRef}
            tabIndex={0}
            onKeyDown={onKeyDown}
            className="divide-y divide-border-hairline outline-none"
            aria-label="Bill items"
          >
            {bills.map((bill, index) => (
              <BillDesktopRow
                key={bill.id}
                bill={bill}
                index={index}
                staggerKey={staggerKey}
                active={bill.id === activeId}
                checked={selected.has(bill.id)}
                onToggle={toggleSelected}
                onOpen={(b) => setActive(b.id)}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
