import { PointerEvent as ReactPointerEvent, useEffect, useRef } from 'react';
import { useBadgePop } from '../hooks/useBadgePop';
import { useStaggerIn } from '../hooks/useStaggerIn';
import { HINT_CLASS, STATUS_BADGE } from '../features/invoices/data';
import { EASE, buzz, formatMoney } from '../lib/motion';
import type { Invoice } from '../types';
import { Icon } from './Icon';

const ACTIONS_W = 144;

interface Props {
  invoice: Invoice;
  index: number;
  staggerKey: number;
  selected: boolean;
  openId: string | null;
  onOpenChange: (id: string | null) => void;
  onToggle: (id: string) => void;
  onOpen: (inv: Invoice) => void;
  onRemind: (inv: Invoice) => void;
  onPaid: (inv: Invoice) => void;
}

export function InvoiceRow({
  invoice: inv, index, staggerKey, selected, openId, onOpenChange, onToggle, onOpen, onRemind, onPaid,
}: Props) {
  const liRef = useRef<HTMLLIElement>(null);
  const fgRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const g = useRef({ cur: 0, base: 0, sx: null as number | null, sy: 0, t0: 0, lock: null as 'x' | 'y' | null, suppress: false });
  const openIdRef = useRef(openId);
  openIdRef.current = openId;

  const setX = (x: number, smooth: boolean) => {
    const el = fgRef.current;
    if (!el) return;
    g.current.cur = x;
    el.style.transition = smooth ? `transform .38s ${EASE}` : 'none';
    el.style.transform = x ? `translateX(${x}px)` : '';
  };

  // Staggered entrance whenever the list is (re)shown
  useStaggerIn(liRef, index, staggerKey);

  // Another row opened (or the list reset) → close this one
  useEffect(() => {
    if (openId !== inv.id && g.current.cur !== 0) setX(0, true);
  }, [openId, inv.id]);

  // Bounce the badge when the status changes
  useBadgePop(badgeRef, inv.status);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const s = g.current;
    s.sx = e.clientX; s.sy = e.clientY; s.base = s.cur; s.t0 = performance.now(); s.lock = null;
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = g.current;
    if (s.sx == null) return;
    const dx = e.clientX - s.sx;
    const dy = e.clientY - s.sy;
    if (!s.lock && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      s.lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (s.lock === 'x') {
        onOpenChange(inv.id);
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    }
    if (s.lock === 'x') {
      let x = s.base + dx;
      if (x > 0) x *= 0.2; // rubber-band right
      if (x < -ACTIONS_W) x = -ACTIONS_W + (x + ACTIONS_W) * 0.3; // rubber-band past the buttons
      setX(x, false);
    }
  };
  const endPointer = () => {
    const s = g.current;
    if (s.sx == null) return;
    if (s.lock === 'x') {
      const v = (s.cur - s.base) / Math.max(1, performance.now() - s.t0);
      const open = s.cur < -ACTIONS_W * 0.45 || (v < -0.45 && s.cur < -24);
      if (open !== (s.base !== 0)) buzz(8);
      setX(open ? -ACTIONS_W : 0, true);
      if (!open && openIdRef.current === inv.id) onOpenChange(null);
      s.suppress = true;
      window.setTimeout(() => { s.suppress = false; }, 80);
    }
    s.sx = null;
    s.lock = null;
  };

  const closeRow = () => {
    setX(0, true);
    if (openIdRef.current === inv.id) onOpenChange(null);
  };

  const badge = STATUS_BADGE[inv.status];

  return (
    <li ref={liRef} className={`inv ${selected ? 'selected' : ''}`} data-status={inv.status}>
      <div className="swipe-actions">
        <button type="button" style={{ background: '#2F6BFF' }} onClick={() => { closeRow(); buzz(12); onRemind(inv); }}>
          <Icon name="notifications_active" />
          Remind
        </button>
        <button type="button" style={{ background: '#0A0A0B' }} onClick={() => { closeRow(); buzz(12); onPaid(inv); }}>
          <Icon name="task_alt" />
          Paid
        </button>
      </div>

      <div
        ref={fgRef}
        className="fg"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onClickCapture={(e) => {
          const s = g.current;
          if (s.suppress) { e.preventDefault(); e.stopPropagation(); s.suppress = false; return; }
          if (s.cur < -4) { e.preventDefault(); e.stopPropagation(); closeRow(); }
        }}
      >
        <label className="chk">
          <input
            type="checkbox"
            className="w-5 h-5 accent-black"
            checked={selected}
            onChange={() => { buzz(5); onToggle(inv.id); }}
            aria-label={`Select ${inv.number}`}
          />
        </label>

        <button type="button" className="invbtn" onClick={() => onOpen(inv)}>
          <span className="flex justify-between gap-2 items-start">
            <span className="min-w-0">
              <span className="block t-cap text-text-muted font-semibold">{inv.number}</span>
              <span className="block t-title text-text-primary truncate">{inv.client}</span>
            </span>
            <span className="text-right shrink-0">
              <span className="block t-title font-semibold text-text-primary">{formatMoney(inv.amount)}</span>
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
      </div>
    </li>
  );
}
