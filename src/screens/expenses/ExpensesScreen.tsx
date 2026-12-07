import { useCallback, useState } from "react";
import type { Mode } from "../../data/expenses";
import { addExpense, type NewExpense } from "../../store/expenseStore";
import { ExpensesDesktop } from "./ExpensesDesktop";
import { ExpensesMobile } from "./ExpensesMobile";
import { NewExpenseScreen } from "./NewExpenseScreen";

/** List ↔ full-page record form (same pattern as Bills / Items / Customers / Vendors). `mobile` swaps in the phone list ↔ detail layout. */
export function ExpensesScreen({ mobile = false }: { mobile?: boolean }) {
  const [creating, setCreating] = useState<Mode | null>(null);
  const [openKey, setOpenKey] = useState(0);
  const onNew = useCallback((m: Mode = "single") => setCreating(m), []);
  const onClose = useCallback(() => setCreating(null), []);

  const save = (records: NewExpense[], kind: "post" | "draft" | "another") => {
    const made = records.map(addExpense);
    if (kind === "another") return; // stay on the form for the next entry
    // leave via history so the pushed "new-expense" entry is consumed
    if (history.state?.v === "new-expense") history.back();
    setCreating(null);
    // Phones: show the result instead of just a toast (wait for the Back navigation to settle first)
    if (mobile && made.length === 1)
      window.setTimeout(() => setOpenKey((k) => k + 1), 250);
  };

  if (creating)
    return (
      <NewExpenseScreen
        initialMode={creating}
        onClose={onClose}
        onSave={save}
      />
    );
  return mobile ?
      <ExpensesMobile onNew={onNew} openKey={openKey} />
    : <ExpensesDesktop onNew={onNew} />;
}
