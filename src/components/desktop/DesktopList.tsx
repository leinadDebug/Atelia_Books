import { KeyboardEvent, useEffect, useRef } from 'react';
import { FILTER_META, PILL_ORDER } from '../../data/invoices';
import { buzz, reduceMotion } from '../../lib/motion';
import {
  setActive, setFilter, toggleAll, toggleSelected, useInvoiceStore, useVisibleInvoices,
} from '../../store/invoiceStore';
import { useInvoiceActions } from '../../store/useInvoiceActions';
import { Icon } from '../Icon';
import { DesktopRow } from './DesktopRow';

/** Left pane: search, status pills, select-all and the invoice list. */
export function DesktopList() {
  const invoices = useVisibleInvoices();
  const filter = useInvoiceStore((s) => s.filter);
  const selected = useInvoiceStore((s) => s.selected);
  const activeId = useInvoiceStore((s) => s.activeId);
  const staggerKey = useInvoiceStore((s) => s.staggerKey);
  const { refresh } = useInvoiceActions();

  const listRef = useRef<HTMLUListElement>(null);
  const pillsRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // Keep the detail pane on an invoice that is in the visible list (also on first mount, e.g. after a
  // resize from mobile with a filter applied), and keep the active pill in view when the filter changes.
  useEffect(() => {
    if (invoices.length && !invoices.some((i) => i.id === activeId)) setActive(invoices[0].id);
    if (first.current) {
      first.current = false;
      return;
    }
    pillsRef.current
      ?.querySelector<HTMLElement>('.pill.active')
      ?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
  }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  const allSelected = invoices.length > 0 && invoices.every((i) => selected.has(i.id));

  // ↑ / ↓ move through the list (master–detail keyboard pattern)
  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    e.preventDefault();
    const i = invoices.findIndex((x) => x.id === activeId);
    const next = invoices[Math.max(0, Math.min(invoices.length - 1, (i < 0 ? 0 : i) + (e.key === 'ArrowDown' ? 1 : -1)))];
    if (!next) return;
    setActive(next.id);
    requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>(`[data-id="${next.id}"] button`)?.focus());
  };

  return (
    <section className="lg:col-span-5 min-h-0 flex flex-col bg-white rounded-xl shadow-sm overflow-hidden" aria-label="Invoices">
      <div className="p-2 flex flex-col gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-text-subtle pointer-events-none" />
            <input
              type="search"
              placeholder="Search invoices"
              aria-label="Search invoices"
              className="field w-full bg-surface-container-low text-text-primary placeholder:text-text-subtle pl-9 pr-3 py-2 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-focus-ring/30"
            />
          </div>
          <button type="button" className="tap flex items-center justify-center rounded-lg bg-surface-container-low pressable" aria-label="Filter by date" title="Date">
            <Icon name="calendar_today" className="text-[18px] text-text-muted" />
          </button>
          <button type="button" className="tap flex items-center justify-center rounded-lg bg-surface-container-low pressable" aria-label="More filters" title="Filters">
            <Icon name="filter_list" className="text-[18px] text-text-muted" />
          </button>
          <button type="button" onClick={() => { buzz(8); refresh(); }} className="tap flex items-center justify-center rounded-lg bg-surface-container-low pressable" aria-label="Refresh invoices" title="Refresh">
            <Icon name="refresh" className="text-[18px] text-text-muted" />
          </button>
        </div>

        <div ref={pillsRef} className="scroll-x flex items-center gap-1.5 -mx-2 px-2" role="tablist" aria-label="Filter by status">
          {PILL_ORDER.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              className={`pill ${filter === f ? 'active' : ''}`}
              onClick={() => { buzz(5); setFilter(f); }}
            >
              {FILTER_META[f].label} {FILTER_META[f].count}
            </button>
          ))}
        </div>
      </div>

      <div className="px-3 py-1 bg-surface-container-low/60 flex items-center justify-between shrink-0">
        <label className="flex items-center gap-2 min-h-[36px] cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 accent-black"
            checked={allSelected}
            onChange={(e) => { buzz(8); toggleAll(e.target.checked); }}
          />
          <span className="t-meta uppercase tracking-wider text-text-muted">Select all</span>
        </label>
        <span className="t-cap text-text-muted">Showing {invoices.length} of {FILTER_META[filter].count}</span>
      </div>

      <ul ref={listRef} onKeyDown={onKeyDown} className="pane flex-1 min-h-0 divide-y divide-surface-container-low">
        {invoices.map((inv, i) => (
          <DesktopRow
            key={inv.id}
            invoice={inv}
            index={i}
            staggerKey={staggerKey}
            active={inv.id === activeId}
            checked={selected.has(inv.id)}
            onToggle={toggleSelected}
            onOpen={(x) => { buzz(4); setActive(x.id); }}
          />
        ))}
        {invoices.length === 0 && <li className="p-6 text-center t-cap text-text-muted">No invoices match this view.</li>}
      </ul>

      <div className="px-3 py-1 bg-surface-container-low/70 flex items-center justify-between shrink-0">
        <span className="t-cap text-text-muted">Page 1 of 25</span>
        <div className="flex items-center">
          <button type="button" className="tap flex items-center justify-center rounded-lg opacity-40" disabled aria-label="Previous page">
            <Icon name="chevron_left" className="text-[20px]" />
          </button>
          <button type="button" className="tap flex items-center justify-center rounded-lg pressable" aria-label="Next page">
            <Icon name="chevron_right" className="text-[20px]" />
          </button>
        </div>
      </div>
    </section>
  );
}
