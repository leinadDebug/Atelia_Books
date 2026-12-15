export type Status = 'draft' | 'sent' | 'overdue' | 'paid';
export type Filter = 'all' | Status;
export type HintTone = 'info' | 'muted' | 'error' | 'subtle';

/** Fields shared by every document row (invoices, bills) in the list views. */
interface DocumentRow<S extends string> {
  id: string;
  number: string;
  amount: number;
  status: S;
  /** Secondary line, e.g. "Nov 12, 2024 • Due Dec 12" — rendered before the accent text */
  dateText: string;
  /** Optional emphasised tail (e.g. red "Due Nov 08") */
  accentText?: string;
  hint: string;
  hintTone: HintTone;
}

export interface Invoice extends DocumentRow<Status> {
  client: string;
  paidAmount?: number;
}

export type BillStatus = 'draft' | 'open' | 'approved' | 'overdue' | 'paid';
export type BillFilter = 'all' | BillStatus;
export interface Bill extends DocumentRow<BillStatus> {
  vendor: string;
}
