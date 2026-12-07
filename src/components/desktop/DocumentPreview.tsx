import { DETAIL } from '../../features/invoices/data';
import type { Invoice } from '../../types';
import { Icon } from '../Icon';

/** PDF-style invoice sheet for the desktop detail pane (line items as a table). */
export function DocumentPreview({ invoice, onAudit }: { invoice: Invoice; onAudit: () => void }) {
  const t = DETAIL.totals;
  return (
    <div className="bg-white rounded-xl shadow-md p-6 xl:p-10 flex flex-col gap-8">
      <div className="flex justify-between items-start gap-6">
        <div className="flex flex-col gap-1 max-w-sm">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded bg-text-primary text-white flex items-center justify-center font-bold text-[14px]">A</div>
            <span className="t-h2 text-text-primary tracking-tight">{DETAIL.issuer.name}</span>
          </div>
          <p className="t-cap text-text-muted leading-relaxed">
            {DETAIL.issuer.address.map((l, i) => (
              <span key={l}>{i > 0 && <br />}{l}</span>
            ))}
          </p>
        </div>
        <div className="flex flex-col items-end text-right gap-1 shrink-0">
          <span className="t-h2 tracking-tight uppercase text-text-primary">Invoice</span>
          <span className="t-title text-text-muted"># {invoice.number}</span>
          <span className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-secondary-container text-on-secondary-container t-meta uppercase tracking-wider font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            Awaiting Payment
          </span>
        </div>
      </div>

      <dl className="grid grid-cols-2 xl:grid-cols-4 gap-4 p-4 bg-surface-container-low rounded-lg">
        {DETAIL.meta.map((m) => (
          <div key={m.label}>
            <dt className="t-meta uppercase text-text-subtle tracking-wider">{m.label}</dt>
            <dd className="t-body font-medium text-text-primary mt-0.5">{m.value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-1">
        <span className="t-meta uppercase text-text-subtle tracking-wider">Billed To</span>
        <div className="t-title font-semibold text-text-primary">{invoice.client}</div>
        <p className="t-cap text-text-muted leading-relaxed max-w-sm">
          {DETAIL.billTo.address.map((l, i) => (
            <span key={l}>{i > 0 && <br />}{l}</span>
          ))}
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left t-cap">
          <thead>
            <tr className="bg-surface-container-low text-text-muted">
              <th className="py-2.5 px-3 t-meta uppercase tracking-wider rounded-l">Item &amp; Description</th>
              <th className="py-2.5 px-3 t-meta uppercase tracking-wider text-right">Qty</th>
              <th className="py-2.5 px-3 t-meta uppercase tracking-wider text-right">Rate</th>
              <th className="hidden xl:table-cell py-2.5 px-3 t-meta uppercase tracking-wider text-right">Tax Rate</th>
              <th className="py-2.5 px-3 t-meta uppercase tracking-wider text-right rounded-r">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container-low">
            {DETAIL.lines.map((l) => (
              <tr key={l.name} className="hover:bg-surface-container-low/40 transition-colors align-top">
                <td className="py-3 px-3">
                  <div className="t-body font-medium text-text-primary">{l.name}</div>
                  <div className="t-cap text-text-muted">{l.desc}</div>
                  <div className="xl:hidden t-cap text-text-subtle mt-0.5">{l.tax}</div>
                </td>
                <td className="py-3 px-3 text-right text-text-primary font-medium whitespace-nowrap">{l.qty}</td>
                <td className="py-3 px-3 text-right text-text-primary whitespace-nowrap">{l.rate}</td>
                <td className="hidden xl:table-cell py-3 px-3 text-right text-text-muted whitespace-nowrap">{l.tax}</td>
                <td className="py-3 px-3 text-right t-body font-semibold text-text-primary whitespace-nowrap">{l.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col xl:flex-row justify-between items-start gap-6">
        <div className="flex flex-col gap-3 max-w-sm">
          <div>
            <span className="t-meta uppercase text-text-subtle tracking-wider">Customer Notes</span>
            <p className="t-cap text-text-muted mt-1 leading-relaxed">{DETAIL.notes}</p>
          </div>
          <div className="p-3 rounded-lg bg-surface-container-low text-text-muted t-cap">
            <span className="block t-label text-text-primary">Payment Instructions</span>
            {DETAIL.payment.map((l, i) => (
              <span key={l}>{i > 0 && <br />}{l}</span>
            ))}
          </div>
        </div>

        <div className="w-full xl:w-72 flex flex-col gap-2 t-cap">
          <div className="flex justify-between py-1 text-text-muted"><span>Subtotal</span><span className="text-text-primary font-medium">{t.subtotal}</span></div>
          <div className="flex justify-between gap-3 py-1 text-text-muted"><span>{t.taxLabel}</span><span className="text-text-primary font-medium shrink-0">{t.tax}</span></div>
          <div className="flex justify-between py-1 text-text-muted"><span>Adjustment / Discount</span><span className="text-text-primary font-medium">{t.adjustment}</span></div>
          <div className="h-px bg-surface-container my-1" />
          <div className="flex justify-between py-1.5 t-title font-semibold text-text-primary"><span>Total</span><span>{t.total}</span></div>
          <div className="flex justify-between py-1 text-text-muted"><span>Payment Made</span><span className="text-text-primary">{t.paid}</span></div>
          <div className="flex justify-between p-2.5 rounded-lg bg-surface-container-low t-title font-semibold text-text-primary"><span>Amount Due</span><span>{t.due}</span></div>
        </div>
      </div>

      <div className="p-3 rounded-lg bg-surface-container-low/70 flex items-center justify-between gap-3 text-text-muted t-cap">
        <div className="flex items-center gap-2 min-w-0">
          <Icon name="mark_email_read" className="text-[16px] text-text-subtle" />
          <span className="truncate">
            Email sent to <strong className="text-text-primary font-medium">{DETAIL.emailedTo}</strong> on {DETAIL.emailedAt}
          </span>
        </div>
        <button type="button" onClick={onAudit} className="text-focus-ring font-medium hover:underline shrink-0">View Audit Trail</button>
      </div>
    </div>
  );
}
