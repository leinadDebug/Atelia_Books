import { DETAIL } from '../features/invoices/data';
import { Icon } from './Icon';

/* Tab panels that are identical on mobile and desktop. */

export function PaymentsPanel() {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 text-center">
      <Icon name="payments" className="text-text-subtle text-[36px]" />
      <p className="t-title text-text-primary mt-2">No payments yet</p>
      <p className="t-cap text-text-muted mt-1">Record a payment to see it here.</p>
    </div>
  );
}

export function AuditPanel() {
  return (
    <div className="bg-white rounded-xl shadow-sm p-4">
      <ul className="flex flex-col gap-4 t-cap text-text-muted">
        {DETAIL.audit.map((a) => (
          <li key={a.title}>
            <p className="text-text-primary font-medium">{a.title}</p>
            <p>{a.when}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FilesPanel() {
  return (
    <div className="bg-white rounded-xl shadow-sm p-4">
      {DETAIL.attachments.map((f) => (
        <button key={f} type="button" className="w-full min-h-[48px] flex items-center gap-3 px-3 rounded-lg bg-surface-container-low pressable text-left">
          <Icon name="attach_file" className="text-text-muted" />
          <span className="t-body text-text-primary truncate">{f}</span>
        </button>
      ))}
    </div>
  );
}
