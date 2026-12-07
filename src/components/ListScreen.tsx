import { RefObject, useEffect, useRef, useState } from 'react';
import { FILTER_META, METRICS, PILL_ORDER } from '../features/invoices/data';
import { useCountUp } from '../hooks/useCountUp';
import { buzz, formatMoney, reduceMotion } from '../lib/motion';
import { openNewInvoice } from '../features/invoices/store';
import type { Filter, Invoice } from '../types';
import { Icon } from './Icon';
import { InvoiceRow } from './InvoiceRow';

interface Props {
  sectionRef: RefObject<HTMLElement>;
  hidden: boolean;
  invoices: Invoice[];
  filter: Filter;
  onFilter: (f: Filter) => void;
  onOpenSheet: () => void;
  selected: ReadonlySet<string>;
  onToggle: (id: string) => void;
  onToggleAll: (checked: boolean) => void;
  onOpenInvoice: (inv: Invoice) => void;
  onRemind: (inv: Invoice) => void;
  onPaid: (inv: Invoice) => void;
  staggerKey: number;
  countKey: number;
}

export function ListScreen({
  sectionRef, hidden, invoices, filter, onFilter, onOpenSheet, selected, onToggle, onToggleAll,
  onOpenInvoice, onRemind, onPaid, staggerKey, countKey,
}: Props) {
  const [openRow, setOpenRow] = useState<string | null>(null);
  const pillsRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  const unpaid = useCountUp(METRICS.unpaid, countKey);
  const overdue = useCountUp(METRICS.overdue, countKey);

  // Reset open swipe row + centre the active pill when the filter changes
  useEffect(() => {
    setOpenRow(null);
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    pillsRef.current
      ?.querySelector<HTMLElement>('.pill.active')
      ?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
  }, [filter]);

  const allSelected = invoices.length > 0 && invoices.every((i) => selected.has(i.id));

  return (
    <section
      ref={sectionRef}
      hidden={hidden}
      className="px-4 pt-4"
      style={{ paddingBottom: 'calc(2rem + var(--safe-b))' }}
    >
      {/* Title / view switcher */}
      <button
        type="button"
        onClick={onOpenSheet}
        className="w-full min-h-[48px] flex items-center justify-between gap-2 px-4 rounded-xl bg-white shadow-sm pressable"
        aria-haspopup="dialog"
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className="t-h2 text-text-primary truncate">{FILTER_META[filter].title}</span>
          <span className="t-meta px-2 py-0.5 rounded-full bg-surface-container">{FILTER_META[filter].count}</span>
        </span>
        <Icon name="expand_more" className="text-text-subtle" />
      </button>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3 mt-3">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="t-meta uppercase tracking-wider text-text-subtle">Unpaid</p>
          <p className="t-h2 text-text-primary mt-1">{formatMoney(unpaid)}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="t-meta uppercase tracking-wider text-text-subtle">Overdue</p>
          <p className="t-h2 text-error mt-1">{formatMoney(overdue)}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 mt-3">
        <button type="button" className="btn btn-primary flex-1" onClick={openNewInvoice}>
          <Icon name="add" className="text-[20px]" />
          New Invoice
        </button>
        <button type="button" className="btn btn-ghost w-12 !px-0" aria-label="Import">
          <Icon name="upload" className="text-[20px] text-text-subtle" />
        </button>
        <button type="button" className="btn btn-ghost w-12 !px-0" aria-label="Export">
          <Icon name="download" className="text-[20px] text-text-subtle" />
        </button>
        <button type="button" className="btn btn-ghost w-12 !px-0" aria-label="More actions">
          <Icon name="more_horiz" className="text-[20px]" />
        </button>
      </div>

      {/* List card */}
      <div className="mt-4 bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-3 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-text-subtle pointer-events-none" />
              <input
                type="search"
                inputMode="search"
                enterKeyHint="search"
                placeholder="Search invoices"
                className="w-full min-h-[48px] bg-surface-container-low rounded-lg pl-10 pr-3 field text-text-primary placeholder:text-text-subtle outline-none focus:bg-white focus:ring-2 focus:ring-focus-ring/30"
              />
            </div>
            <button type="button" className="tap flex items-center justify-center rounded-lg bg-surface-container-low pressable" aria-label="Filter by date">
              <Icon name="calendar_today" className="text-[20px] text-text-muted" />
            </button>
            <button type="button" className="tap flex items-center justify-center rounded-lg bg-surface-container-low pressable" aria-label="More filters">
              <Icon name="filter_list" className="text-[20px] text-text-muted" />
            </button>
          </div>

          <div ref={pillsRef} className="scroll-x flex items-center gap-2 -mx-3 px-3" role="tablist" aria-label="Filter by status">
            {PILL_ORDER.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                className={`pill ${filter === f ? 'active' : ''}`}
                onClick={() => { buzz(5); onFilter(f); }}
              >
                {FILTER_META[f].label} {FILTER_META[f].count}
              </button>
            ))}
          </div>
        </div>

        <div className="px-2 bg-surface-container-low/60 flex items-center justify-between">
          <label className="flex items-center gap-1 min-h-[48px] px-2 cursor-pointer">
            <input
              type="checkbox"
              className="w-5 h-5 accent-black"
              checked={allSelected}
              onChange={(e) => { buzz(8); onToggleAll(e.target.checked); }}
            />
            <span className="t-meta uppercase tracking-wider text-text-muted pl-2">Select all</span>
          </label>
          <span className="t-cap text-text-muted pr-2">
            Showing {invoices.length} of {FILTER_META[filter].count}
          </span>
        </div>

        <ul className="divide-y divide-surface-container-low">
          {invoices.map((inv, i) => (
            <InvoiceRow
              key={inv.id}
              invoice={inv}
              index={i}
              staggerKey={staggerKey}
              selected={selected.has(inv.id)}
              openId={openRow}
              onOpenChange={setOpenRow}
              onToggle={onToggle}
              onOpen={onOpenInvoice}
              onRemind={onRemind}
              onPaid={onPaid}
            />
          ))}
        </ul>

        {invoices.length === 0 && <p className="p-6 text-center t-cap text-text-muted">No invoices match this view.</p>}

        <div className="p-2 bg-surface-container-low/70 flex items-center justify-between">
          <span className="t-cap text-text-muted pl-2">Page 1 of 25</span>
          <div className="flex items-center">
            <button type="button" className="tap flex items-center justify-center rounded-lg opacity-40" disabled aria-label="Previous page">
              <Icon name="chevron_left" />
            </button>
            <button type="button" className="tap flex items-center justify-center rounded-lg pressable" aria-label="Next page">
              <Icon name="chevron_right" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
