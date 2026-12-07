import { BILL_DETAIL } from '../../data/bills';
import type { Bill } from '../../types';
import { formatMoney } from '../../lib/motion';

export function BillDocumentPreview({ bill, onAudit }: { bill: Bill; onAudit: () => void }) {
  const t = BILL_DETAIL.totals;
  return (
    <div className="bg-white rounded-xl shadow-md p-6 xl:p-10 flex flex-col gap-8">
      {/* Header */}
      <div className="flex justify-between items-start gap-6">
        <div className="flex flex-col gap-1 max-w-sm">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded bg-secondary text-white flex items-center justify-center font-bold text-[14px]">
              {bill.vendor.charAt(0)}
            </div>
            <span className="t-h2 text-text-primary tracking-tight">{bill.vendor}</span>
          </div>
          <p className="t-cap text-text-muted leading-relaxed">
            {BILL_DETAIL.issuer.address.map((l, i) => (
              <span key={l}>{i > 0 && <br />}{l}</span>
            ))}
          </p>
        </div>
        <div className="flex flex-col items-end text-right gap-1 shrink-0">
          <span className="t-h2 tracking-tight uppercase text-text-primary">Vendor Bill</span>
          <span className="t-title text-text-muted"># {bill.number}</span>
          <span className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-high text-on-surface t-meta uppercase tracking-wider font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            {bill.status === 'paid' ? 'Paid in Full' : bill.status === 'approved' ? 'Approved for Payment' : 'Pending Approval'}
          </span>
        </div>
      </div>

      {/* Meta grid */}
      <dl className="grid grid-cols-2 xl:grid-cols-4 gap-4 p-4 bg-surface-container-low rounded-lg">
        {BILL_DETAIL.meta.map((m) => (
          <div key={m.label}>
            <dt className="t-meta uppercase text-text-subtle tracking-wider">{m.label}</dt>
            <dd className="t-body font-medium text-text-primary mt-0.5">{m.value}</dd>
          </div>
        ))}
      </dl>

      {/* Bill To */}
      <div className="flex flex-col gap-1">
        <span className="t-meta uppercase text-text-subtle tracking-wider">Bill To (Organization)</span>
        <div className="t-title font-semibold text-text-primary">{BILL_DETAIL.billTo.name}</div>
        <p className="t-cap text-text-muted leading-relaxed max-w-sm">
          {BILL_DETAIL.billTo.address.map((l, i) => (
            <span key={l}>{i > 0 && <br />}{l}</span>
          ))}
        </p>
      </div>

      {/* Line items table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left t-cap">
          <thead>
            <tr className="bg-surface-container-low text-text-muted">
              <th className="py-2.5 px-3 t-meta uppercase tracking-wider rounded-l">Expense Item &amp; Description</th>
              <th className="py-2.5 px-3 t-meta uppercase tracking-wider text-right">Qty</th>
              <th className="py-2.5 px-3 t-meta uppercase tracking-wider text-right">Rate</th>
              <th className="hidden xl:table-cell py-2.5 px-3 t-meta uppercase tracking-wider text-right">Tax</th>
              <th className="py-2.5 px-3 t-meta uppercase tracking-wider text-right rounded-r">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-hairline">
            {BILL_DETAIL.lines.map((l) => (
              <tr key={l.name}>
                <td className="py-3 px-3">
                  <span className="block font-medium text-text-primary">{l.name}</span>
                  <span className="block text-text-muted t-meta mt-0.5">{l.desc}</span>
                </td>
                <td className="py-3 px-3 text-right text-text-primary tabular-nums">{l.qty}</td>
                <td className="py-3 px-3 text-right text-text-primary tabular-nums">{l.rate}</td>
                <td className="hidden xl:table-cell py-3 px-3 text-right text-text-muted">{l.tax}</td>
                <td className="py-3 px-3 text-right font-medium text-text-primary tabular-nums">{l.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pt-4 border-t border-border-hairline">
        <div className="flex flex-col gap-2 max-w-md">
          <span className="t-meta uppercase text-text-subtle tracking-wider">Internal Notes &amp; Payment Routing</span>
          <p className="t-cap text-text-muted leading-relaxed">{BILL_DETAIL.notes}</p>
          <div className="mt-2 flex flex-col gap-1 t-meta text-text-subtle font-mono">
            {BILL_DETAIL.payment.map((p) => (
              <span key={p}>{p}</span>
            ))}
          </div>
        </div>

        <div className="w-full sm:w-72 flex flex-col gap-2 t-cap">
          <div className="flex justify-between text-text-muted">
            <span>Subtotal</span>
            <span className="tabular-nums text-text-primary">{formatMoney(bill.amount)}</span>
          </div>
          <div className="flex justify-between text-text-muted">
            <span>Tax</span>
            <span className="tabular-nums text-text-primary">$0.00</span>
          </div>
          <div className="h-px bg-border-hairline my-1" />
          <div className="flex justify-between t-title font-semibold text-text-primary">
            <span>Total Bill</span>
            <span className="tabular-nums">{formatMoney(bill.amount)}</span>
          </div>
          <div className="flex justify-between text-text-muted">
            <span>Paid to Date</span>
            <span className="tabular-nums text-text-muted">{bill.status === 'paid' ? formatMoney(bill.amount) : '$0.00'}</span>
          </div>
          <div className="flex justify-between t-title font-semibold text-text-primary pt-1 border-t border-border-hairline">
            <span>Balance Due</span>
            <span className="tabular-nums text-error">{bill.status === 'paid' ? '$0.00' : formatMoney(bill.amount)}</span>
          </div>
        </div>
      </div>

      {/* Footer banner */}
      <div className="p-3 bg-surface-container-low rounded-lg flex items-center justify-between text-text-muted t-cap">
        <span>Vendor tax invoice verified against purchase order</span>
        <button type="button" onClick={onAudit} className="text-text-primary font-medium hover:underline">
          View approval history →
        </button>
      </div>
    </div>
  );
}
