import type { Vendor } from '../../data/vendors';

// Shared with the Customers screen
export { FilterMenu, SectionTitle, iconBtn, money } from '../../features/customers/parts';

export function AgingPill({ v, note = false }: { v: Pick<Vendor, 'overdue' | 'aging' | 'agingNote'>; note?: boolean }) {
  return (
    <span className="inline-flex flex-col items-start gap-0.5 min-w-0 max-w-full">
      <span
        className={`inline-flex items-center gap-1.5 max-w-full px-2 py-0.5 rounded-full t-meta font-medium ${
          v.overdue ? 'bg-error-container text-on-error-container' : 'bg-surface-container-high text-text-primary'
        }`}
      >
        <i className={`w-1.5 h-1.5 rounded-full shrink-0 ${v.overdue ? 'bg-error' : 'bg-text-primary'}`} />
        <span className="truncate">{v.aging}</span>
      </span>
      {note && v.agingNote && <span className="t-meta text-text-muted">{v.agingNote}</span>}
    </span>
  );
}
