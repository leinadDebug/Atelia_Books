import { useRef } from 'react';
import { HINT_CLASS, STATUS_BADGE } from '../../data/invoices';
import { useBadgePop } from '../../hooks/useBadgePop';
import { useStaggerIn } from '../../hooks/useStaggerIn';
import { buzz, formatMoney } from '../../lib/motion';
import type { Invoice } from '../../types';

interface Props {
  invoice: Invoice;
  index: number;
  staggerKey: number;
  active: boolean;
  checked: boolean;
  onToggle: (id: string) => void;
  onOpen: (inv: Invoice) => void;
}

/** One invoice in the desktop list. Click = show in the detail pane; checkbox = bulk select. */
export function DesktopRow({ invoice: inv, index, staggerKey, active, checked, onToggle, onOpen }: Props) {
  const liRef = useRef<HTMLLIElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  useStaggerIn(liRef, index, staggerKey);
  useBadgePop(badgeRef, inv.status);
  const badge = STATUS_BADGE[inv.status];

  return (
    <li
      ref={liRef}
      data-id={inv.id}
      className={`flex items-stretch transition-colors ${
        active ? 'bg-surface-container-high/60 shadow-[inset_3px_0_0_0_#0A0A0B]' : checked ? 'bg-surface-container-low' : 'bg-white hover:bg-surface-hover/70'
      }`}
    >
      <label className="flex items-center justify-center w-11 shrink-0 cursor-pointer">
        <input
          type="checkbox"
          className="w-4 h-4 accent-black"
          checked={checked}
          onChange={() => { buzz(5); onToggle(inv.id); }}
          aria-label={`Select ${inv.number}`}
        />
      </label>
      <button
        type="button"
        onClick={() => onOpen(inv)}
        aria-current={active ? 'true' : undefined}
        className="flex-1 min-w-0 text-left py-3 pr-4 outline-offset-[-2px]"
      >
        <span className="flex justify-between gap-3 items-start">
          <span className="min-w-0">
            <span className={`block t-cap ${active ? 'text-text-primary font-semibold' : 'text-text-muted'}`}>{inv.number}</span>
            <span className={`block t-body text-text-primary truncate ${active ? 'font-semibold' : 'font-medium'}`}>{inv.client}</span>
          </span>
          <span className="text-right shrink-0">
            <span className="block t-body font-semibold text-text-primary tabular-nums">{formatMoney(inv.amount)}</span>
            <span ref={badgeRef} className={`statusbadge mt-0.5 ${badge.className}`}>{badge.label}</span>
          </span>
        </span>
        <span className="flex flex-wrap items-baseline justify-between gap-x-2 mt-1 t-cap text-text-subtle">
          <span className="whitespace-nowrap">
            {inv.dateText}
            {inv.accentText && <span className="text-error font-medium">{inv.accentText}</span>}
          </span>
          <span className={`ml-auto whitespace-nowrap ${HINT_CLASS[inv.hintTone]}`}>{inv.hint}</span>
        </span>
      </button>
    </li>
  );
}
