import { BILL_FILTER_META, BILL_PILL_ORDER, BILL_STATUS_BADGE } from '../../data/bills';
import { MasterListPane } from '../../components/desktop/MasterListPane';
import type { DesktopRowData } from '../../components/desktop/DesktopRow';
import { Icon } from '../../components/Icon';
import {
  setActive, setFilter, toggleAll, toggleSelected, useBillStore, useVisibleBills,
} from '../../store/billStore';

/** Left pane for bills: wires the bill store into the shared master list. */
export function BillDesktopList() {
  const bills = useVisibleBills();
  const filter = useBillStore((s) => s.filter);
  const selected = useBillStore((s) => s.selected);
  const activeId = useBillStore((s) => s.activeId);
  const staggerKey = useBillStore((s) => s.staggerKey);

  const rows: DesktopRowData[] = bills.map((bill) => ({
    id: bill.id,
    number: bill.number,
    party: bill.vendor,
    amount: bill.amount,
    status: bill.status,
    badge: BILL_STATUS_BADGE[bill.status],
    dateText: bill.dateText,
    accentText: bill.accentText,
    hint: bill.hint,
    hintTone: bill.hintTone,
  }));

  const pills = BILL_PILL_ORDER.map((f) => ({ key: f, label: BILL_FILTER_META[f].label, count: BILL_FILTER_META[f].count }));

  return (
    <MasterListPane
      label="Bills"
      searchPlaceholder="Search bills, vendors"
      searchActions={(
        <button
          type="button"
          className="tap flex items-center justify-center rounded-lg text-text-muted hover:text-text-primary pressable shrink-0"
          aria-label="Filter options"
        >
          <Icon name="tune" className="text-[20px]" />
        </button>
      )}
      pills={pills}
      filter={filter}
      onFilter={setFilter}
      rows={rows}
      countText={`${bills.length} ${bills.length === 1 ? 'bill' : 'bills'}`}
      selected={selected}
      activeId={activeId}
      staggerKey={staggerKey}
      onToggle={toggleSelected}
      onToggleAll={toggleAll}
      onSelect={setActive}
      emptyText="No bills found."
    />
  );
}
