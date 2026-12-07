import { RefObject, useEffect, useRef } from 'react';
import { DETAIL, DETAIL_TABS, STATUS_BADGE } from '../features/invoices/data';
import { usePanelSwap } from '../hooks/usePanelSwap';
import { buzz, formatMoney, reduceMotion } from '../lib/motion';
import type { DetailTab } from '../features/invoices/store';
import type { Invoice } from '../types';
import { AuditPanel, FilesPanel, PaymentsPanel } from './DetailPanels';
import { Icon } from './Icon';

interface Props {
  sectionRef: RefObject<HTMLElement>;
  hidden: boolean;
  invoice: Invoice;
  tab: DetailTab;
  onTab: (t: DetailTab) => void;
  onBack: () => void;
}

export function DetailScreen({ sectionRef, hidden, invoice, tab, onTab, onBack }: Props) {
  const panelRef = usePanelSwap<HTMLDivElement>(tab);
  const tabsRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const badge = STATUS_BADGE[invoice.status];

  // Keep the active tab in view
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    tabsRef.current
      ?.querySelector<HTMLElement>('.tab.active')
      ?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
  }, [tab]);

  const t = DETAIL.totals;

  return (
    <section ref={sectionRef} hidden={hidden}>
      {/* Sticky sub-header */}
      <div
        className="sticky z-30 bg-white/95 backdrop-blur shadow-[0_1px_0_#E5E5E8] flex items-center gap-1 px-2"
        style={{ top: 'var(--sticky-top)', minHeight: 56, transition: 'top .35s var(--ease)' }}
      >
        <button type="button" onClick={onBack} className="tap flex items-center justify-center rounded-lg pressable" aria-label="Back to invoices">
          <Icon name="arrow_back" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="t-title font-semibold text-text-primary leading-tight">{invoice.number}</p>
          <p className="t-cap text-text-muted truncate">{invoice.client}</p>
        </div>
        <span className={`statusbadge uppercase tracking-wide mr-2 ${badge.className}`}>{badge.label}</span>
      </div>

      <div className="px-4 pt-4 flex flex-col gap-4" style={{ paddingBottom: 'calc(112px + var(--safe-b))' }}>
        {/* Amount cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <p className="t-meta uppercase text-text-subtle">Total Amount</p>
            <p className="t-h2 text-text-primary mt-1">{formatMoney(invoice.amount)}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <p className="t-meta uppercase text-text-subtle">Balance Due</p>
            <p className="t-h2 text-text-primary mt-1">{formatMoney(invoice.status === 'paid' ? 0 : invoice.amount)}</p>
          </div>
        </div>

        {/* Secondary actions */}
        <div className="grid grid-cols-4 gap-2">
          {[
            ['edit', 'Edit'],
            ['link', 'Share'],
            ['picture_as_pdf', 'PDF'],
            ['more_vert', 'More'],
          ].map(([icon, label]) => (
            <button key={label} type="button" className="act">
              <Icon name={icon} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Tabs */}
        <div ref={tabsRef} className="scroll-x flex gap-2 -mx-4 px-4" role="tablist" aria-label="Invoice sections">
          {DETAIL_TABS.map((x) => (
            <button
              key={x.key}
              type="button"
              role="tab"
              aria-selected={tab === x.key}
              className={`tab ${tab === x.key ? 'active' : ''}`}
              onClick={() => { if (tab !== x.key) { buzz(5); onTab(x.key); } }}
            >
              {x.label}
            </button>
          ))}
        </div>

        <div ref={panelRef} className="tabpanel">
          {tab === 'preview' && (
            <div className="bg-white rounded-xl shadow-md p-4 flex flex-col gap-6">
              {/* Issuer */}
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="h-8 w-8 shrink-0 rounded bg-text-primary text-white flex items-center justify-center font-bold">A</div>
                    <span className="t-h2 text-text-primary truncate">{DETAIL.issuer.name}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="t-h2 uppercase text-text-primary">Invoice</p>
                    <p className="t-cap text-text-muted"># {invoice.number}</p>
                  </div>
                </div>
                <p className="t-cap text-text-muted leading-relaxed">
                  {DETAIL.issuer.address.map((l, i) => (
                    <span key={l}>{i > 0 && <br />}{l}</span>
                  ))}
                </p>
                <span className="self-start inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-secondary-container text-on-secondary-container t-meta uppercase tracking-wider font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  Awaiting Payment
                </span>
              </div>

              {/* Meta grid */}
              <dl className="grid grid-cols-2 gap-4 p-4 bg-surface-container-low rounded-lg">
                {DETAIL.meta.map((m) => (
                  <div key={m.label}>
                    <dt className="t-meta uppercase text-text-subtle tracking-wider">{m.label}</dt>
                    <dd className="t-body font-medium text-text-primary mt-0.5 break-words">{m.value}</dd>
                  </div>
                ))}
              </dl>

              {/* Billed to */}
              <div>
                <p className="t-meta uppercase text-text-subtle tracking-wider">Billed To</p>
                <p className="t-title font-semibold text-text-primary mt-1">{invoice.client}</p>
                <p className="t-cap text-text-muted leading-relaxed mt-1">
                  {DETAIL.billTo.address.map((l, i) => (
                    <span key={l}>{i > 0 && <br />}{l}</span>
                  ))}
                </p>
              </div>

              {/* Line items as stacked cards */}
              <div>
                <p className="t-meta uppercase text-text-subtle tracking-wider mb-2">Items</p>
                <ul className="flex flex-col gap-2">
                  {DETAIL.lines.map((l) => (
                    <li key={l.name} className="p-3 rounded-lg bg-surface-container-low">
                      <div className="flex justify-between gap-3">
                        <p className="t-body font-medium text-text-primary">{l.name}</p>
                        <p className="t-body font-semibold text-text-primary shrink-0">{l.amount}</p>
                      </div>
                      <p className="t-cap text-text-muted mt-0.5">{l.desc}</p>
                      <p className="t-cap text-text-subtle mt-2">{l.qty} × {l.rate} • {l.tax}</p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Totals */}
              <div className="flex flex-col gap-2 t-cap">
                <div className="flex justify-between text-text-muted"><span>Subtotal</span><span className="text-text-primary font-medium">{t.subtotal}</span></div>
                <div className="flex justify-between gap-3 text-text-muted"><span>{t.taxLabel}</span><span className="text-text-primary font-medium shrink-0">{t.tax}</span></div>
                <div className="flex justify-between text-text-muted"><span>Adjustment / Discount</span><span className="text-text-primary font-medium">{t.adjustment}</span></div>
                <div className="h-px bg-surface-container" />
                <div className="flex justify-between t-title font-semibold text-text-primary"><span>Total</span><span>{t.total}</span></div>
                <div className="flex justify-between text-text-muted"><span>Payment Made</span><span className="text-text-primary">{t.paid}</span></div>
                <div className="flex justify-between p-3 rounded-lg bg-surface-container-low t-title font-semibold text-text-primary"><span>Amount Due</span><span>{t.due}</span></div>
              </div>

              {/* Notes */}
              <div className="flex flex-col gap-3">
                <div>
                  <p className="t-meta uppercase text-text-subtle tracking-wider">Customer Notes</p>
                  <p className="t-cap text-text-muted mt-1 leading-relaxed">{DETAIL.notes}</p>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low t-cap text-text-muted break-words">
                  <span className="block t-label text-text-primary mb-1">Payment Instructions</span>
                  {DETAIL.payment.map((l, i) => (
                    <span key={l}>{i > 0 && <br />}{l}</span>
                  ))}
                </div>
              </div>

              {/* Audit strip */}
              <div className="p-3 rounded-lg bg-surface-container-low/70 flex flex-col gap-1 t-cap text-text-muted">
                <div className="flex items-start gap-2">
                  <Icon name="mark_email_read" className="text-[18px] text-text-subtle mt-0.5" />
                  <span>
                    Email sent to <strong className="text-text-primary font-medium break-all">{DETAIL.emailedTo}</strong> on {DETAIL.emailedAt}
                  </span>
                </div>
                <button type="button" className="self-start min-h-[48px] px-1 text-focus-ring font-medium" onClick={() => onTab('audit')}>
                  View Audit Trail
                </button>
              </div>
            </div>
          )}

          {tab === 'payments' && <PaymentsPanel />}
          {tab === 'audit' && <AuditPanel />}
          {tab === 'files' && <FilesPanel />}
        </div>
      </div>
    </section>
  );
}
