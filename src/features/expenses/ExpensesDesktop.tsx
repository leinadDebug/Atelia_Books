import { useCallback, useRef } from "react";
import { Icon } from "../../components/Icon";
import { DesktopListPage } from "../../components/list/DesktopListPage";
import { useToast } from "../../components/Toast";
import type { Mode } from "./data";
import { useActiveExpense, useExpenseCounts } from "./store";
import { ExpenseFilters } from "./ExpenseFilters";
import { ExpenseInspector } from "./ExpenseInspector";
import { ExpenseTable } from "./ExpenseTable";

export function ExpensesDesktop({ onNew }: { onNew: (mode?: Mode) => void }) {
  const { toast } = useToast();
  const search = useRef<HTMLInputElement>(null);
  const current = useActiveExpense();
  const counts = useExpenseCounts();
  const newExpense = useCallback(() => onNew(), [onNew]);

  return (
    <DesktopListPage
      group="Purchases"
      title="Expenses"
      status={{ dotClassName: "bg-[#c77d00]", label: `${counts.pending} awaiting approval` }}
      actions={
        <>
          <button type="button" className="btn btn-ghost whitespace-nowrap" onClick={() => toast("Import / export opened")}>
            <Icon name="swap_vert" className="text-[18px] text-text-muted" />
            Import / Export
          </button>
          <button type="button" className="btn btn-ghost whitespace-nowrap" onClick={() => onNew("mileage")}>
            <Icon name="directions_car" className="text-[18px] text-text-muted" />
            Record Mileage
          </button>
          <button type="button" className="btn btn-primary whitespace-nowrap" onClick={newExpense}>
            <Icon name="add" className="text-[18px]" />
            Record Expense
            <kbd className="ml-1 px-1.5 rounded bg-white/20 t-meta">N</kbd>
          </button>
        </>
      }
      filters={<ExpenseFilters searchRef={search} />}
      searchRef={search}
      onNew={newExpense}
      inspectorMinWidth={1280}
      renderTable={(openInspector) => <ExpenseTable onOpen={openInspector} />}
      renderInspector={(closeInspector) =>
        current && <ExpenseInspector expense={current} onClose={closeInspector} />
      }
    />
  );
}
