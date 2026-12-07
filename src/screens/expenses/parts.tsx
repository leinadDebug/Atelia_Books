import type { Expense } from "../../data/expenses";
import { STATUS_LABEL } from "../../data/expenses";

// Shared with the Customers / Vendors screens
export { FilterMenu, SectionTitle, iconBtn, money } from "../../features/customers/parts";

const TONE: Record<Expense["status"], string> = {
  draft: "bg-surface-container text-text-muted",
  pending: "bg-[#fff4e0] text-[#8a5a00]",
  posted: "bg-[#e8f5e9] text-[#1b5e20]",
};
const DOT: Record<Expense["status"], string> = {
  draft: "bg-text-subtle",
  pending: "bg-[#c77d00]",
  posted: "bg-[#2e7d32]",
};

export function StatusPill({ e }: { e: Pick<Expense, "status"> }) {
  return (
    <span className={`inline-flex items-center gap-1.5 max-w-full px-2 py-0.5 rounded-full t-meta font-medium ${TONE[e.status]}`}>
      <i className={`w-1.5 h-1.5 rounded-full shrink-0 ${DOT[e.status]}`} />
      <span className="truncate">{STATUS_LABEL[e.status]}</span>
    </span>
  );
}
