import { useMemo } from 'react';
import { useToast } from '../components/Toast';
import { buzz } from '../lib/motion';
import type { Invoice } from '../types';
import { clearSelection, getState, replay, setStatus } from '../features/invoices/store';

/** Store actions that also surface a toast. Shared by the mobile and desktop layouts. */
export function useInvoiceActions() {
  const { toast } = useToast();
  return useMemo(
    () => ({
      remind: (inv: Invoice) => toast(`Reminder sent to ${inv.client}`),
      markPaid: (inv: Invoice) => {
        const prev = inv.status;
        setStatus(inv.id, 'paid');
        toast(`Marked ${inv.number} as paid`, () => setStatus(inv.id, prev));
      },
      bulkSend: () => {
        const n = getState().selected.size;
        buzz(12);
        toast(`Sent ${n} ${n === 1 ? 'invoice' : 'invoices'}`);
        clearSelection();
      },
      refresh: () => {
        replay();
        toast('Invoices up to date');
      },
    }),
    [toast],
  );
}
