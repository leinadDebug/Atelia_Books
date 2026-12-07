import { FILTER_META, PILL_ORDER, STATUS_BADGE } from '../../features/invoices/data';
import { buzz } from '../../lib/motion';
import {
  setActive, setFilter, toggleAll, toggleSelected, useInvoiceStore, useVisibleInvoices,
} from '../../features/invoices/store';
import { useInvoiceActions } from '../../store/useInvoiceActions';
import { Icon } from '../Icon';
import type { DesktopRowData } from './DesktopRow';
import { MasterListPane } from './MasterListPane';

/** Left pane for invoices: wires the invoice store and actions into the shared master list. */
export function DesktopList() {
  const invoices = useVisibleInvoices();
  const filter = useInvoiceStore((s) => s.filter);
  const selected = useInvoiceStore((s) => s.selected);
  const activeId = useInvoiceStore((s) => s.activeId);
  const staggerKey = useInvoiceStore((s) => s.staggerKey);
  const { refresh } = useInvoiceActions();

  const rows: DesktopRowData[] = invoices.map((inv) => ({
    id: inv.id,
    number: inv.number,
    party: inv.client,
    amount: inv.amount,
    status: inv.status,
    badge: STATUS_BADGE[inv.status],
    dateText: inv.dateText,
    accentText: inv.accentText,
    hint: inv.hint,
    hintTone: inv.hintTone,
  }));

  const pills = PILL_ORDER.map((f) => ({ key: f, label: FILTER_META[f].label, count: FILTER_META[f].count }));

  return (
    <MasterListPane
      label="Invoices"
      searchPlaceholder="Search invoices"
      searchActions={(
        <>
          <button type="button" className="tap flex items-center justify-center rounded-lg bg-surface-container-low pressable" aria-label="Filter by date" title="Date">
            <Icon name="calendar_today" className="text-[18px] text-text-muted" />
          </button>
          <button type="button" className="tap flex items-center justify-center rounded-lg bg-surface-container-low pressable" aria-label="More filters" title="Filters">
            <Icon name="filter_list" className="text-[18px] text-text-muted" />
          </button>
          <button type="button" onClick={() => { buzz(8); refresh(); }} className="tap flex items-center justify-center rounded-lg bg-surface-container-low pressable" aria-label="Refresh invoices" title="Refresh">
            <Icon name="refresh" className="text-[18px] text-text-muted" />
          </button>
        </>
      )}
      pills={pills}
      filter={filter}
      onFilter={setFilter}
      rows={rows}
      countText={`Showing ${invoices.length} of ${FILTER_META[filter].count}`}
      selected={selected}
      activeId={activeId}
      staggerKey={staggerKey}
      onToggle={toggleSelected}
      onToggleAll={toggleAll}
      onSelect={setActive}
      emptyText="No invoices match this view."
      footer={(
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
      )}
    />
  );
}
