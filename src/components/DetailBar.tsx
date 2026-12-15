import { useSendEmail } from '../hooks/useSendEmail';
import { openRecordPayment, useActiveInvoice } from '../features/invoices/store';
import { Icon } from './Icon';

/** Sticky primary actions for the detail screen. Slides up when the detail is shown. */
export function DetailBar({ visible, email }: { visible: boolean; email: string }) {
  const { phase, send, icon, label } = useSendEmail(email);
  const invoice = useActiveInvoice();

  return (
    <div
      className={`detail-bar fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur shadow-[0_-1px_0_#E5E5E8] px-4 pt-3 flex gap-2 ${visible ? 'visible' : ''}`}
      style={{ paddingBottom: 'calc(.75rem + var(--safe-b))' }}
      aria-hidden={!visible}
    >
      <button type="button" className="btn btn-primary flex-1" onClick={send} disabled={phase !== 'idle'} tabIndex={visible ? 0 : -1}>
        <Icon name={icon} className={`text-[20px] ${phase === 'sending' ? 'spin' : ''}`} />
        <span>{label}</span>
      </button>
      <button type="button" className="btn btn-ghost flex-1 !shadow-none border border-border-hairline" onClick={() => openRecordPayment(invoice.id)} tabIndex={visible ? 0 : -1}>
        <Icon name="payments" className="text-[20px]" />
        Record Payment
      </button>
    </div>
  );
}
