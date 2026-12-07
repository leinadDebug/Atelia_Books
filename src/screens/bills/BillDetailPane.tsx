import { useCallback, useEffect, useRef, useState } from 'react';
import { BILL_DETAIL, BILL_DETAIL_TABS, BILL_STATUS_BADGE } from '../../data/bills';
import { usePanelSwap } from '../../hooks/usePanelSwap';
import { buzz, formatMoney, reduceMotion } from '../../lib/motion';
import { setDetailTab, setStatus, useActiveBill, useBillStore } from '../../store/billStore';
import { useToast } from '../../components/Toast';
import { Icon } from '../../components/Icon';
import { MenuPanel, useDismiss } from '../../components/desktop/Menu';
import { BillDocumentPreview } from './BillDocumentPreview';

export function BillDetailPane() {
  const bill = useActiveBill();
  const tab = useBillStore((s) => s.detailTab);
  const { toast } = useToast();
  const badge = BILL_STATUS_BADGE[bill.status];

  // Animate content when bill or tab changes
  const panelRef = usePanelSwap<HTMLDivElement>(`${bill.id}:${tab}`);
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [bill.id, tab]);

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

  const handleApprove = () => {
    buzz(10);
    setStatus(bill.id, 'approved');
    toast(`Bill ${bill.number} marked as Approved`);
  };

  const handleMarkPaid = () => {
    buzz(10);
    setStatus(bill.id, 'paid');
    toast(`Payment recorded for ${bill.number}`);
  };

  return (
    <section className="lg:col-span-7 min-h-0 flex flex-col gap-4" aria-label={`Bill ${bill.number}`}>
      {/* Top Header Card */}
      <div className="shrink-0 bg-white rounded-xl p-4 xl:p-6 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="flex items-center gap-3 min-w-0">
            <h2 className="t-h2 tracking-tight text-text-primary whitespace-nowrap">{bill.number}</h2>
            <span className={`statusbadge uppercase tracking-wide ${badge.className}`}>{badge.label}</span>
            <span className="t-cap text-text-muted truncate">{bill.vendor}</span>
          </div>
          <div className="flex items-baseline gap-6">
            <div className="flex flex-col text-right">
              <span className="t-meta uppercase text-text-subtle">Total Amount</span>
              <span className="t-title font-semibold text-text-primary tabular-nums">{formatMoney(bill.amount)}</span>
            </div>
            <div className="flex flex-col text-right">
              <span className="t-meta uppercase text-text-subtle">Balance Due</span>
              <span className="t-title font-semibold text-error tabular-nums">
                {bill.status === 'paid' ? '$0.00' : formatMoney(bill.amount)}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-hairline">
          <div className="flex items-center gap-2">
            {bill.status !== 'approved' && bill.status !== 'paid' ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleApprove}
              >
                <Icon name="check_circle" className="text-[18px]" />
                Approve Bill
              </button>
            ) : bill.status !== 'paid' ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleMarkPaid}
              >
                <Icon name="payments" className="text-[18px]" />
                Record Payment
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-high text-on-surface t-cap font-medium">
                <Icon name="verified" className="text-[18px] text-emerald-600" />
                Settled &amp; Reconciled
              </span>
            )}

            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => toast(`Payment scheduled for ${bill.vendor}`)}
            >
              <Icon name="event" className="text-[18px] text-text-subtle" />
              <span className="hidden xl:inline">Schedule Payment</span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              className="btn btn-ghost"
              aria-label="Download PDF"
              onClick={() => toast(`Downloaded ${bill.number}.pdf`)}
            >
              <Icon name="picture_as_pdf" className="text-[18px] text-text-subtle" />
              <span className="hidden 2xl:inline">PDF</span>
            </button>
            <div ref={moreRef} className="relative">
              <button
                type="button"
                aria-label="More actions"
                aria-expanded={more}
                className="btn btn-ghost !px-0 w-9"
                onClick={() => setMore((m) => !m)}
              >
                <Icon name="more_vert" className="text-[18px]" />
              </button>
              {more && (
                <MenuPanel label="Bill actions" className="right-0 top-full mt-1.5 w-52">
                  <button
                    type="button"
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-surface-hover t-cap text-text-primary"
                    onClick={() => { setMore(false); toast('Printing bill document...'); }}
                  >
                    <Icon name="print" className="text-[18px] text-text-subtle" />
                    Print
                  </button>
                  <button
                    type="button"
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-surface-hover t-cap text-text-primary"
                    onClick={() => { setMore(false); toast('Vendor contact details opened'); }}
                  >
                    <Icon name="store" className="text-[18px] text-text-subtle" />
                    Vendor Profile
                  </button>
                  <button
                    type="button"
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-surface-hover t-cap text-error"
                    onClick={() => {
                      setMore(false);
                      setStatus(bill.id, 'draft');
                      toast(`Bill ${bill.number} marked as void`);
                    }}
                  >
                    <Icon name="cancel" className="text-[18px]" />
                    Void Bill
                  </button>
                </MenuPanel>
              )}
            </div>
          </div>
        </div>

        {/* Tabs Bar */}
        <div ref={tabsRef} className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 -mb-1">
          {BILL_DETAIL_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              className={`tab shrink-0 ${tab === t.key ? 'active' : ''}`}
              onClick={() => { buzz(5); setDetailTab(t.key); }}
            >
              <span className="hidden xl:inline">{t.desktopLabel}</span>
              <span className="xl:hidden">{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content Panel */}
      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto pr-1">
        <div ref={panelRef}>
          {tab === 'preview' && (
            <BillDocumentPreview bill={bill} onAudit={() => setDetailTab('audit')} />
          )}
          {tab === 'payments' && (
            <div className="bg-white rounded-xl shadow-sm p-8 text-center flex flex-col items-center">
              <Icon name="payments" className="text-text-subtle text-[40px]" />
              <p className="t-title text-text-primary mt-3 font-semibold">
                {bill.status === 'paid' ? 'Paid in Full' : 'No payments executed yet'}
              </p>
              <p className="t-cap text-text-muted mt-1 max-w-sm">
                {bill.status === 'paid'
                  ? `Full settlement of ${formatMoney(bill.amount)} was executed via Corporate ACH Direct Debit.`
                  : 'Automated ACH scheduled for payment upon manager sign-off.'}
              </p>
            </div>
          )}
          {tab === 'audit' && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="t-title font-semibold text-text-primary mb-4">Audit Trail &amp; Approvals</h3>
              <ul className="flex flex-col gap-4 t-cap text-text-muted">
                {BILL_DETAIL.audit.map((a) => (
                  <li key={a.title} className="flex items-start gap-3 pb-3 border-b border-border-hairline last:border-none">
                    <Icon name="check_circle" className="text-emerald-600 text-[18px] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-text-primary font-medium">{a.title}</p>
                      <p className="t-meta text-text-subtle mt-0.5">{a.when}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {tab === 'files' && (
            <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col gap-3">
              <h3 className="t-title font-semibold text-text-primary mb-1">Attached Documents</h3>
              {BILL_DETAIL.attachments.map((f) => (
                <button
                  key={f}
                  type="button"
                  className="w-full min-h-[52px] flex items-center justify-between px-4 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors text-left"
                  onClick={() => toast(`Opened attachment ${f}`)}
                >
                  <div className="flex items-center gap-3">
                    <Icon name="picture_as_pdf" className="text-error text-[20px]" />
                    <span className="t-body font-medium text-text-primary truncate">{f}</span>
                  </div>
                  <Icon name="download" className="text-text-subtle text-[18px]" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
