import { useCallback, useEffect, useRef, useState } from 'react';
import { DETAIL, DETAIL_TABS, STATUS_BADGE } from '../../features/invoices/data';
import { usePanelSwap } from '../../hooks/usePanelSwap';
import { useSendEmail } from '../../hooks/useSendEmail';
import { buzz, formatMoney, reduceMotion } from '../../lib/motion';
import { openRecordPayment, setDetailTab, useActiveInvoice, useInvoiceStore } from '../../features/invoices/store';
import { useInvoiceActions } from '../../store/useInvoiceActions';
import { AuditPanel, FilesPanel, PaymentsPanel } from '../DetailPanels';
import { Icon } from '../Icon';
import { DocumentPreview } from './DocumentPreview';
import { MenuPanel, useDismiss } from '../ui/Popover';

/** Right pane: header card (amounts, actions, tabs) that stays put, with the tab content scrolling below it. */
export function DetailPane() {
  const invoice = useActiveInvoice();
  const tab = useInvoiceStore((s) => s.detailTab);
  const { remind, markPaid } = useInvoiceActions();
  const { phase, send, icon, label } = useSendEmail(DETAIL.emailedTo);
  const badge = STATUS_BADGE[invoice.status];

  // Animate the content when the invoice or tab changes
  const panelRef = usePanelSwap<HTMLDivElement>(`${invoice.id}:${tab}`);
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [invoice.id, tab]);

  const tabsRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    tabsRef.current
      ?.querySelector<HTMLElement>('.tab.active')
      ?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
  }, [tab]);

  const [more, setMore] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const closeMore = useCallback(() => setMore(false), []);
  useDismiss(more, closeMore, moreRef);

  return (
    <section className="lg:col-span-7 min-h-0 flex flex-col gap-4" aria-label={`Invoice ${invoice.number}`}>
      <div className="shrink-0 bg-white rounded-xl p-4 xl:p-6 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="flex items-center gap-3 min-w-0">
            <h2 className="t-h2 tracking-tight text-text-primary whitespace-nowrap">{invoice.number}</h2>
            <span className={`statusbadge uppercase tracking-wide ${badge.className}`}>{badge.label}</span>
            <span className="t-cap text-text-muted truncate">{invoice.client}</span>
          </div>
          <div className="flex items-baseline gap-6">
            <div className="flex flex-col text-right">
              <span className="t-meta uppercase text-text-subtle">Total Amount</span>
              <span className="t-title font-semibold text-text-primary tabular-nums">{formatMoney(invoice.amount)}</span>
            </div>
            <div className="flex flex-col text-right">
              <span className="t-meta uppercase text-text-subtle">Balance Due</span>
              <span className="t-title font-semibold text-text-primary tabular-nums">{formatMoney(Math.max(0, invoice.amount - (invoice.paidAmount ?? (invoice.status === 'paid' ? invoice.amount : 0))))}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button type="button" className="btn btn-soft 2xl:!px-3.5 !px-0 w-10 2xl:w-auto" aria-label="Edit" title="Edit">
              <Icon name="edit" className="text-[18px]" />
              <span className="hidden 2xl:inline">Edit</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={send} disabled={phase !== 'idle'}>
              <Icon name={icon} className={`text-[18px] ${phase === 'sending' ? 'spin' : ''}`} />
              <span>{label}</span>
            </button>
            <button type="button" className="btn btn-soft" onClick={() => openRecordPayment(invoice.id)}>
              <Icon name="payments" className="text-[18px]" />
              Record Payment
            </button>
            <button type="button" className="btn btn-soft !px-0 w-10 2xl:!px-3.5 2xl:w-auto" aria-label="Share link" title="Share link">
              <Icon name="link" className="text-[18px]" />
              <span className="hidden 2xl:inline">Share Link</span>
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" className="btn btn-soft text-text-muted !px-0 w-10 2xl:!px-3.5 2xl:w-auto" aria-label="Download PDF" title="Print / PDF">
              <Icon name="picture_as_pdf" className="text-[18px]" />
              <span className="hidden 2xl:inline">PDF</span>
            </button>
            <div ref={moreRef} className="relative">
              <button
                type="button"
                className="btn btn-soft !px-0 w-10"
                aria-haspopup="menu"
                aria-expanded={more}
                aria-label="More actions"
                onClick={() => setMore((o) => !o)}
              >
                <Icon name="more_vert" className="text-[20px]" />
              </button>
              {more && (
                <MenuPanel label="More actions" className="top-full right-0 mt-1.5 w-52">
                  <button
                    type="button"
                    role="menuitem"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-left text-text-muted hover:bg-surface-hover hover:text-text-primary transition-colors"
                    style={{ fontSize: 'var(--fs-ui)', fontWeight: 500 }}
                    onClick={() => { remind(invoice); setMore(false); }}
                  >
                    <Icon name="notifications_active" className="text-[18px]" />
                    Send reminder
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={invoice.status === 'paid'}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-left text-text-muted hover:bg-surface-hover hover:text-text-primary transition-colors disabled:opacity-40 disabled:pointer-events-none"
                    style={{ fontSize: 'var(--fs-ui)', fontWeight: 500 }}
                    onClick={() => { buzz(12); markPaid(invoice); setMore(false); }}
                  >
                    <Icon name="task_alt" className="text-[18px]" />
                    Mark as paid
                  </button>
                </MenuPanel>
              )}
            </div>
          </div>
        </div>

        <div ref={tabsRef} className="scroll-x flex items-center gap-1.5" role="tablist" aria-label="Invoice sections">
          {DETAIL_TABS.map((x) => (
            <button
              key={x.key}
              type="button"
              role="tab"
              aria-selected={tab === x.key}
              className={`tab ${tab === x.key ? 'active' : ''}`}
              onClick={() => { if (tab !== x.key) { buzz(5); setDetailTab(x.key); } }}
            >
              <span className="xl:hidden">{x.label}</span>
              <span className="hidden xl:inline">{x.desktopLabel}</span>
            </button>
          ))}
        </div>
      </div>

      <div ref={scrollRef} className="pane flex-1 min-h-0 -mr-2 pr-2 pb-2">
        <div ref={panelRef} className="tabpanel">
          {tab === 'preview' && <DocumentPreview invoice={invoice} onAudit={() => setDetailTab('audit')} />}
          {tab === 'payments' && <PaymentsPanel />}
          {tab === 'audit' && <AuditPanel />}
          {tab === 'files' && <FilesPanel />}
        </div>
      </div>
    </section>
  );
}
