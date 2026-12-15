import { useEffect } from "react";
import { BulkBar } from "./components/BulkBar";
import { CommandBar } from "./components/desktop/CommandBar";
import { DesktopList } from "./components/desktop/DesktopList";
import { DetailPane } from "./components/desktop/DetailPane";
import { Sidebar } from "./components/desktop/Sidebar";
import { TopBar } from "./components/desktop/TopBar";
import { useToast } from "./components/Toast";
import { useRipple } from "./hooks/useRipple";
import { NewInvoiceScreen } from "./screens/invoices/new/NewInvoiceScreen";
import { NewBillScreen } from "./features/bills/new/NewBillScreen";
import { BillsScreen } from "./features/bills/BillsScreen";
import { DashboardScreen } from "./features/dashboard/DashboardScreen";
import { clearSelection, useInvoiceStore } from "./features/invoices/store";
import {
  clearSelection as clearBillSelection,
  useBillStore,
} from "./features/bills/store";
import { useInvoiceActions } from "./store/useInvoiceActions";
import { ItemsScreen } from "./features/items/ItemsScreen";
import { BankingScreen } from "./features/banking/BankingScreen";
import { CustomersScreen } from "./features/customers/CustomersScreen";
import { VendorsScreen } from "./features/vendors/VendorsScreen";
import { NewItemScreen } from "./features/items/NewItemScreen";
import { startEdit, getEditing } from "./features/items/store";
import { openNewItem, showItems } from "./features/invoices/store";
import { ExpensesScreen } from "./features/expenses/ExpensesScreen";
import { FinancialWorkspaceScreen } from "./features/workspaces/FinancialWorkspaceScreen";

/** Desktop layout (>= 1024px): sidebar + top bar + command bar over a list / detail split pane. State comes from the shared store. */
export default function DesktopApp() {
  const selectedCount = useInvoiceStore((s) => s.selected.size);
  const selectedBillCount = useBillStore((s) => s.selected.size);
  const screen = useInvoiceStore((s) => s.screen);
  const { bulkSend } = useInvoiceActions();
  const { setOffset, hide, toast } = useToast();

  useRipple();

  const totalSelected = screen === "bills" ? selectedBillCount : selectedCount;

  // Keep the toast clear of the bulk bar
  useEffect(
    () => setOffset(totalSelected > 0 ? 80 : 24),
    [totalSelected, setOffset],
  );
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && hide();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [hide]);

  const handleBulkApprove = () => {
    toast(`${selectedBillCount} bills queued for scheduled payment`);
    clearBillSelection();
  };

  const isFullScreenDoc = [
    "new-invoice",
    "new-bill",
    "dashboard",
    "items",
    "new-item",
    "banking",
    "customers",
    "vendors",
    "expenses",
    "workspace",
  ].includes(screen);

  return (
    <div className="h-screen overflow-hidden">
      <Sidebar />
      <div
        className="h-full flex flex-col"
        style={{ paddingLeft: "var(--sidebar-w)" }}
      >
        <TopBar />
        <main
          className={`flex-1 min-h-0 flex flex-col ${isFullScreenDoc ? "" : "px-6 pt-5 pb-6"}`}
        >
          {screen === "new-invoice" ?
            <NewInvoiceScreen />
          : screen === "new-bill" ?
            <NewBillScreen />
          : screen === "dashboard" ?
            <div className="flex-1 overflow-y-auto">
              <DashboardScreen />
            </div>
          : screen === "items" ?
            <div className="flex-1 overflow-y-auto">
              <ItemsScreen
                onNew={() => {
                  startEdit();
                  openNewItem();
                }}
                onEdit={(i) => {
                  startEdit(i);
                  openNewItem();
                }}
              />
            </div>
          : screen === "new-item" ?
            <div className="flex-1 overflow-y-auto">
              <NewItemScreen item={getEditing()} onDone={showItems} />
            </div>
          : screen === "vendors" ?
            <div className="flex-1 overflow-y-auto">
              <VendorsScreen />
            </div>
          : screen === "expenses" ?
            <div className="flex-1 overflow-y-auto">
              <ExpensesScreen />
            </div>
          : screen === "customers" ?
            <div className="flex-1 overflow-y-auto">
              <CustomersScreen />
            </div>
          : screen === "banking" ?
            <div className="flex-1 overflow-y-auto">
              <BankingScreen />
            </div>
          : screen === "bills" ?
            <BillsScreen />
          : screen === "workspace" ?
            <div className="flex-1 overflow-y-auto"><FinancialWorkspaceScreen /></div>
          : <>
              <CommandBar />
              <div className="flex-1 min-h-0 grid grid-cols-12 gap-4">
                <DesktopList />
                <DetailPane />
              </div>
            </>
          }
        </main>
      </div>
      <BulkBar
        count={screen === "bills" ? selectedBillCount : selectedCount}
        show={
          (screen === "invoices" && selectedCount > 0) ||
          (screen === "bills" && selectedBillCount > 0)
        }
        onClear={screen === "bills" ? clearBillSelection : clearSelection}
        onSend={screen === "bills" ? handleBulkApprove : bulkSend}
      />
    </div>
  );
}
