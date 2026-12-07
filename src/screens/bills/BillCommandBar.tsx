import { useCallback, useRef, useState } from 'react';
import { BILL_FILTER_META, BILL_METRICS, BILL_SHEET_ORDER } from '../../data/bills';
import { useCountUp } from '../../hooks/useCountUp';
import { buzz, formatMoney } from '../../lib/motion';
import { openNewBill, setFilter, useBillStore } from '../../store/billStore';
import { Icon } from '../../components/Icon';
import { MenuPanel, useDismiss } from '../../components/desktop/Menu';
import { useToast } from '../../components/Toast';

/** View switcher + metrics ribbon + page actions for Bills. */
export function BillCommandBar() {
  const filter = useBillStore((s) => s.filter);
  const countKey = useBillStore((s) => s.countKey);
  const unpaid = useCountUp(BILL_METRICS.unpaid, countKey);
  const overdue = useCountUp(BILL_METRICS.overdue, countKey);
  const { toast } = useToast();

  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, wrapRef);

  return (
    <div className="shrink-0 flex items-center justify-between gap-4 pb-4">
      <div className="flex items-center gap-4 min-w-0">
        <div ref={wrapRef} className="relative">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={open}
            className="group flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white shadow-sm pressable"
          >
            <span className="t-h2 tracking-tight text-text-primary whitespace-nowrap">{BILL_FILTER_META[filter].title}</span>
            <span className="t-meta px-2 py-0.5 rounded-full bg-surface-container">{BILL_FILTER_META[filter].count}</span>
            <Icon name="expand_more" className={`text-[18px] text-text-subtle transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
          {open && (
            <MenuPanel label="Choose bill view" className="top-full left-0 mt-1.5 w-60">
              {BILL_SHEET_ORDER.map((f) => (
                <button
                  key={f}
                  type="button"
                  role="menuitemradio"
                  aria-checked={filter === f}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors ${
                    filter === f ? 'bg-surface-container-low text-text-primary' : 'text-text-muted hover:bg-surface-hover hover:text-text-primary'
                  }`}
                  style={{ fontSize: 'var(--fs-ui)', fontWeight: 500 }}
                  onClick={() => {
                    buzz(5);
                    setFilter(f);
                    setOpen(false);
                  }}
                >
                  <span className={f === 'overdue' ? 'text-error' : ''}>{BILL_FILTER_META[f].title}</span>
                  <span className={`t-meta ${f === 'overdue' ? 'bg-error-container text-error px-1.5 rounded' : 'text-text-subtle'}`}>
                    {BILL_FILTER_META[f].count}
                  </span>
                </button>
              ))}
            </MenuPanel>
          )}
        </div>

        <div className="h-4 w-px bg-border-hairline" />

        <div className="flex items-center gap-6 text-text-muted">
          <div className="flex items-baseline gap-2">
            <span className="t-meta uppercase text-text-subtle tracking-wider">Unpaid</span>
            <span className="t-label text-text-primary tabular-nums">{formatMoney(unpaid)}</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="t-meta uppercase text-text-subtle tracking-wider">Overdue</span>
            <span className="t-label text-error tabular-nums">{formatMoney(overdue)}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button type="button" className="btn btn-primary" onClick={openNewBill}>
          <Icon name="add" className="text-[18px]" />
          New Bill
        </button>
        <button type="button" className="btn btn-ghost" aria-label="Import bills" onClick={() => toast('Importing vendor bills CSV / OFX...')}>
          <Icon name="upload" className="text-[18px] text-text-subtle" />
          <span className="hidden xl:inline">Import</span>
        </button>
        <button type="button" className="btn btn-ghost" aria-label="Export bills" onClick={() => toast('Exporting bills register CSV...')}>
          <Icon name="download" className="text-[18px] text-text-subtle" />
          <span className="hidden xl:inline">Export</span>
        </button>
        <button type="button" className="btn btn-ghost !px-0 w-10" aria-label="More actions" onClick={() => toast('Bills batch options')}>
          <Icon name="more_horiz" className="text-[20px]" />
        </button>
      </div>
    </div>
  );
}
