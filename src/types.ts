export type Status = 'draft' | 'sent' | 'overdue' | 'paid';
export type Filter = 'all' | Status;
export type HintTone = 'info' | 'muted' | 'error' | 'subtle';

export interface Invoice {
  id: string;
  number: string;
  client: string;
  amount: number;
  status: Status;
  /** e.g. "Nov 12, 2024 • Due Dec 12" — rendered before the accent text */
  dateText: string;
  /** Optional emphasised tail (e.g. red "Due Nov 08") */
  accentText?: string;
  hint: string;
  hintTone: HintTone;
}

export type BillStatus = 'draft' | 'open' | 'approved' | 'overdue' | 'paid';
export type BillFilter = 'all' | BillStatus;
export interface Bill {
  id: string;
  number: string;
  vendor: string;
  amount: number;
  status: BillStatus;
  /** Secondary line, e.g. "Nov 01, 2024 • Due Dec 01, 2024". */
  dateText: string;
  /** Optional emphasised trailing text appended to `dateText` (e.g. an overdue due date). */
  accentText?: string;
  hint: string;
  hintTone: HintTone;
}
