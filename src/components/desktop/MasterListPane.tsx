import { KeyboardEvent, ReactNode, useEffect, useRef } from 'react';
import { buzz, reduceMotion } from '../../lib/motion';
import { Icon } from '../Icon';
import { DesktopRow, type DesktopRowData } from './DesktopRow';

export interface FilterPill<F extends string> {
  key: F;
  label: string;
  count: number;
}

interface Props<F extends string> {
  label: string;
  searchPlaceholder: string;
  searchActions?: ReactNode;
  pills: FilterPill<F>[];
  filter: F;
  onFilter: (filter: F) => void;
  rows: DesktopRowData[];
  countText: string;
  selected: ReadonlySet<string>;
  activeId: string;
  staggerKey: number;
  onToggle: (id: string) => void;
  onToggleAll: (checked: boolean) => void;
  onSelect: (id: string) => void;
  footer?: ReactNode;
  emptyText: string;
}

/** Left pane: search, status pills, select-all and a keyboard-navigable list of rows. */
export function MasterListPane<F extends string>({
  label, searchPlaceholder, searchActions, pills, filter, onFilter, rows, countText,
  selected, activeId, staggerKey, onToggle, onToggleAll, onSelect, footer, emptyText,
}: Props<F>) {
  const listRef = useRef<HTMLUListElement>(null);
  const pillsRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // Keep the detail pane on a row that is in the visible list (also on first mount, e.g. after a
  // resize from mobile with a filter applied), and keep the active pill in view when the filter changes.
  useEffect(() => {
    if (rows.length && !rows.some((r) => r.id === activeId)) onSelect(rows[0].id);
    if (first.current) {
      first.current = false;
      return;
    }
    pillsRef.current
      ?.querySelector<HTMLElement>('.pill.active')
      ?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
  }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  const allSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));

  // ↑ / ↓ move through the list (master–detail keyboard pattern)
  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    e.preventDefault();
    const i = rows.findIndex((r) => r.id === activeId);
    const next = rows[Math.max(0, Math.min(rows.length - 1, (i < 0 ? 0 : i) + (e.key === 'ArrowDown' ? 1 : -1)))];
    if (!next) return;
    onSelect(next.id);
    requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>(`[data-id="${next.id}"] button`)?.focus());
  };

  return (
    <section className="lg:col-span-5 min-h-0 flex flex-col bg-white rounded-xl shadow-sm overflow-hidden" aria-label={label}>
      <div className="p-2 flex flex-col gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-text-subtle pointer-events-none" />
            <input
              type="search"
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="field w-full bg-surface-container-low text-text-primary placeholder:text-text-subtle pl-9 pr-3 py-2 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-focus-ring/30"
            />
          </div>
          {searchActions}
        </div>

        <div ref={pillsRef} className="scroll-x flex items-center gap-1.5 -mx-2 px-2" role="tablist" aria-label="Filter by status">
          {pills.map((pill) => (
            <button
              key={pill.key}
              type="button"
              role="tab"
              aria-selected={filter === pill.key}
              className={`pill whitespace-nowrap shrink-0 ${filter === pill.key ? 'active' : ''}`}
              onClick={() => { buzz(5); onFilter(pill.key); }}
            >
              <span>{pill.label}</span>
              <span className="pill-count">{pill.count}</span>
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
            onChange={(e) => { buzz(8); onToggleAll(e.target.checked); }}
            aria-label={`Select all ${label.toLowerCase()}`}
          />
          <span className="t-meta uppercase tracking-wider text-text-muted">
            {selected.size > 0 ? `${selected.size} selected` : 'Select all'}
          </span>
        </label>
        <span className="t-cap text-text-muted">{countText}</span>
      </div>

      <ul ref={listRef} onKeyDown={onKeyDown} className="pane flex-1 min-h-0 divide-y divide-surface-container-low">
        {rows.map((row, i) => (
          <DesktopRow
            key={row.id}
            row={row}
            index={i}
            staggerKey={staggerKey}
            active={row.id === activeId}
            checked={selected.has(row.id)}
            onToggle={onToggle}
            onOpen={(id) => { buzz(4); onSelect(id); }}
          />
        ))}
        {rows.length === 0 && <li className="p-6 text-center t-cap text-text-muted">{emptyText}</li>}
      </ul>

      {footer}
    </section>
  );
}
