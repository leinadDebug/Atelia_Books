import { useRef } from 'react';
import { HINT_CLASS } from '../../features/invoices/data';
import { useBadgePop } from '../../hooks/useBadgePop';
import { useStaggerIn } from '../../hooks/useStaggerIn';
import { buzz, formatMoney } from '../../lib/motion';

/** Display fields for one document (invoice or bill) in a master list. */
export interface DesktopRowData {
  id: string;
  number: string;
  party: string;
  amount: number;
  status: string;
  badge: { label: string; className: string };
  dateText: string;
  accentText?: string;
  hint: string;
  hintTone: keyof typeof HINT_CLASS;
}

interface Props {
  row: DesktopRowData;
  index: number;
  staggerKey: number;
  active: boolean;
  checked: boolean;
  onToggle: (id: string) => void;
  onOpen: (id: string) => void;
}

/** One document in a desktop master list. Click = show in the detail pane; checkbox = bulk select. */
export function DesktopRow({ row, index, staggerKey, active, checked, onToggle, onOpen }: Props) {
  const liRef = useRef<HTMLLIElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  useStaggerIn(liRef, index, staggerKey);
  useBadgePop(badgeRef, row.status);

  return (
    <li
      ref={liRef}
      data-id={row.id}
      className={`flex items-stretch transition-colors ${
        active ? 'bg-surface-container-high/60 shadow-[inset_3px_0_0_0_#0A0A0B]' : checked ? 'bg-surface-container-low' : 'bg-white hover:bg-surface-hover/70'
      }`}
    >
      <label className="flex items-center justify-center w-11 shrink-0 cursor-pointer">
        <input
          type="checkbox"
          className="w-4 h-4 accent-black"
          checked={checked}
          onChange={() => { buzz(5); onToggle(row.id); }}
          aria-label={`Select ${row.number}`}
        />
      </label>
      <button
        type="button"
        onClick={() => onOpen(row.id)}
        aria-current={active ? 'true' : undefined}
        className="flex-1 min-w-0 text-left py-3 pr-4 outline-offset-[-2px]"
      >
        <span className="flex justify-between gap-3 items-start">
          <span className="min-w-0">
            <span className={`block t-cap ${active ? 'text-text-primary font-semibold' : 'text-text-muted'}`}>{row.number}</span>
            <span className={`block t-body text-text-primary truncate ${active ? 'font-semibold' : 'font-medium'}`}>{row.party}</span>
          </span>
          <span className="text-right shrink-0">
            <span className="block t-body font-semibold text-text-primary tabular-nums">{formatMoney(row.amount)}</span>
            <span ref={badgeRef} className={`statusbadge mt-0.5 ${row.badge.className}`}>{row.badge.label}</span>
          </span>
        </span>
        <span className="flex flex-wrap items-baseline justify-between gap-x-2 mt-1 t-cap text-text-subtle">
          <span className="whitespace-nowrap">
            {row.dateText}
            {row.accentText && <span className="text-error font-medium">{row.accentText}</span>}
          </span>
          <span className={`ml-auto whitespace-nowrap ${HINT_CLASS[row.hintTone]}`}>{row.hint}</span>
        </span>
      </button>
    </li>
  );
}
