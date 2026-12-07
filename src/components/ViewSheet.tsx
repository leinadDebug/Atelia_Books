import { FILTER_META, SHEET_ORDER } from '../features/invoices/data';
import { Overlay, usePanelDrag } from '../hooks/useOverlay';
import type { Filter } from '../types';

interface Props {
  overlay: Overlay;
  filter: Filter;
  onSelect: (f: Filter) => void;
}

export function ViewSheet({ overlay, filter, onSelect }: Props) {
  usePanelDrag(overlay, 'y');
  const { open, setOpen, panelRef, scrimRef } = overlay;

  return (
    <>
      <div
        ref={scrimRef}
        className={`overlay-scrim fixed inset-0 bg-black/40 z-50 ${open ? 'open' : ''}`}
        onClick={() => setOpen(false)}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Choose invoice view"
        className={`sheet-panel fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-2xl p-2 ${open ? 'open' : ''}`}
        style={{ paddingBottom: 'calc(.5rem + var(--safe-b))' }}
      >
        <div className="py-2 -mt-1">
          <div className="mx-auto h-1 w-10 rounded-full bg-surface-container-highest" />
        </div>
        <p className="t-meta uppercase tracking-wider text-text-subtle px-3 pb-1">View</p>
        {SHEET_ORDER.map((f) => (
          <button
            key={f}
            type="button"
            className={`sheetopt ${filter === f ? 'active' : ''}`}
            onClick={() => {
              onSelect(f);
              setOpen(false);
            }}
          >
            <span className={f === 'overdue' ? 'text-error' : ''}>{FILTER_META[f].title}</span>
            <span
              className={`t-meta ${
                f === 'overdue' ? 'bg-error-container text-error px-1.5 rounded' : f === 'all' ? 'text-text-muted' : 'text-text-subtle'
              }`}
            >
              {FILTER_META[f].count}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}
