import { useRef } from 'react';
import { BILL_STATUS_BADGE } from '../../data/bills';
import { HINT_CLASS } from '../../data/invoices';
import { useBadgePop } from '../../hooks/useBadgePop';
import { useStaggerIn } from '../../hooks/useStaggerIn';
import { buzz, formatMoney } from '../../lib/motion';
import type { Bill } from '../../types';

interface Props {
  bill: Bill;
  index: number;
  staggerKey: number;
  active: boolean;
  checked: boolean;
  onToggle: (id: string) => void;
  onOpen: (bill: Bill) => void;
}

/** One bill in the desktop list. Click = show in the detail pane; checkbox = bulk select. */
export function BillDesktopRow({ bill, index, staggerKey, active, checked, onToggle, onOpen }: Props) {
  const liRef = useRef<HTMLLIElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  useStaggerIn(liRef, index, staggerKey);
  useBadgePop(badgeRef, bill.status);
  const badge = BILL_STATUS_BADGE[bill.status];

  return (
    <li
      ref={liRef}
      data-id={bill.id}
      className={`flex items-stretch transition-colors ${
        active ? 'bg-surface-container-high/60 shadow-[inset_3px_0_0_0_#0A0A0B]' : checked ? 'bg-surface-container-low' : 'bg-white hover:bg-surface-hover/70'
      }`}
    >
      <label className="flex items-center justify-center w-11 shrink-0 cursor-pointer">
        <input
          type="checkbox"
          className="w-4 h-4 accent-black"
          checked={checked}
          onChange={() => { buzz(5); onToggle(bill.id); }}
          aria-label={`Select ${bill.number}`}
        />
      </label>
      <button
        type="button"
        onClick={() => onOpen(bill)}
        aria-current={active ? 'true' : undefined}
        className="flex-1 min-w-0 text-left py-3 pr-4 outline-offset-[-2px]"
      >
        <span className="flex justify-between gap-3 items-start">
          <span className="min-w-0">
            <span className={`block t-cap ${active ? 'text-text-primary font-semibold' : 'text-text-muted'}`}>{bill.number}</span>
            <span className={`block t-body text-text-primary truncate ${active ? 'font-semibold' : 'font-medium'}`}>{bill.vendor}</span>
          </span>
          <span className="text-right shrink-0">
            <span className="block t-body font-semibold text-text-primary tabular-nums">{formatMoney(bill.amount)}</span>
            <span ref={badgeRef} className={`statusbadge mt-0.5 ${badge.className}`}>{badge.label}</span>
          </span>
        </span>
        <span className="flex flex-wrap items-baseline justify-between gap-x-2 mt-1 t-cap text-text-subtle">
          <span className="whitespace-nowrap">
            {bill.dateText}
            {bill.accentText && <span className="text-error font-medium">{bill.accentText}</span>}
          </span>
          <span className={`ml-auto whitespace-nowrap ${HINT_CLASS[bill.hintTone]}`}>{bill.hint}</span>
        </span>
      </button>
    </li>
  );
}
