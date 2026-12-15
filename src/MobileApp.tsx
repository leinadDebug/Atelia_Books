import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { BulkBar } from "./components/BulkBar";
import { DetailBar } from "./components/DetailBar";
import { DetailScreen } from "./components/DetailScreen";
import { Drawer } from "./components/Drawer";
import { Header } from "./components/Header";
import { Icon } from "./components/Icon";
import { ListScreen } from "./components/ListScreen";
import { useToast } from "./components/Toast";
import { ViewSheet } from "./components/ViewSheet";
import { useEdgeSwipe } from "./hooks/useEdgeSwipe";
import { useHideOnScroll } from "./hooks/useHideOnScroll";
import { useOverlay } from "./hooks/useOverlay";
import { usePullToRefresh } from "./hooks/usePullToRefresh";
import { useRipple } from "./hooks/useRipple";
import { NewInvoiceScreen } from "./screens/invoices/new/NewInvoiceScreen";
import { NewBillScreen } from "./features/bills/new/NewBillScreen";
import { BillsScreen } from "./features/bills/BillsScreen";
import { DashboardScreen } from "./features/dashboard/DashboardScreen";
import { ItemsScreen } from "./features/items/ItemsScreen";
import { BankingScreen } from "./features/banking/BankingScreen";
import { CustomersScreen } from "./features/customers/CustomersScreen";
import { VendorsScreen } from "./features/vendors/VendorsScreen";
import { NewItemScreen } from "./features/items/NewItemScreen";
import { startEdit, getEditing } from "./features/items/store";
import { showBills } from "./features/bills/store";
import { animate, buzz } from "./lib/motion";
import {
  clearSelection,
  openNewItem,
  setActive,
  setDetailTab,
  setFilter,
  showBanking,
  showCustomers,
  showVendors,
  showDashboard,
  showInvoices,
  showItems,
  showWorkspace,
  toggleAll,
  toggleSelected,
  useActiveInvoice,
  useInvoiceStore,
  useVisibleInvoices,
  showExpenses,
} from "./features/invoices/store";
import { useInvoiceActions } from "./store/useInvoiceActions";
import type { Invoice } from "./types";
import { ExpensesScreen } from "./features/expenses/ExpensesScreen";
import { FinancialWorkspaceScreen } from "./features/workspaces/FinancialWorkspaceScreen";

type Screen = "list" | "detail";

/** Mobile layout (< 1024px): list ↔ detail screens with drawer, sheet and gestures. State comes from the shared store. */
export default function MobileApp() {
  const { hide: hideToast, setOffset } = useToast();

  /* ---------- shared state (same store as the desktop layout) ---------- */
  const filter = useInvoiceStore((s) => s.filter);
  const selected = useInvoiceStore((s) => s.selected);
  const activeNav = useInvoiceStore((s) => s.activeNav);
  const appScreen = useInvoiceStore((s) => s.screen);
  const onInvoices = appScreen === "invoices";
  const onInvoicesRef = useRef(onInvoices);
  onInvoicesRef.current = onInvoices;

  // Screens that carry the header + drawer; the new-* forms are full-screen
  const hasChrome =
    appScreen === "invoices" ||
    appScreen === "dashboard" ||
    appScreen === "bills" ||
    appScreen === "items" ||
    appScreen === "banking" ||
    appScreen === "customers" ||
    appScreen === "vendors" ||
    appScreen === "expenses" ||
    appScreen === "workspace";
  const fullScreenForm =
    appScreen === "new-invoice" ||
    appScreen === "new-bill" ||
    appScreen === "new-item" ||
    appScreen === "new-expense";

  // Leaving the invoices workspace resets the list/detail state so returning always starts on the list
  useEffect(() => {
    if (appScreen !== "invoices") {
      setScreen("list");
      setShowList(true);
      setShowDetail(false);
    }
  }, [appScreen]);
  const detailTab = useInvoiceStore((s) => s.detailTab);
  const staggerKey = useInvoiceStore((s) => s.staggerKey);
  const countKey = useInvoiceStore((s) => s.countKey);
  const visible = useVisibleInvoices();
  const activeInvoice = useActiveInvoice();
  const { remind, markPaid, bulkSend, refresh } = useInvoiceActions();

  /* ---------- screen state (both screens stay mounted during a transition) ---------- */
  const [screen, setScreen] = useState<Screen>("list");
  const [showList, setShowList] = useState(true);
  const [showDetail, setShowDetail] = useState(false);
  const screenRef = useRef<Screen>("list");
  screenRef.current = screen;
  const busy = useRef(false);
  const listY = useRef(0);
  const listRef = useRef<HTMLElement>(null);
  const detailRef = useRef<HTMLElement>(null);
  const ptrRef = useRef<HTMLDivElement>(null);

  const drawer = useOverlay("x");
  const sheet = useOverlay("y");

  /* ---------- list ↔ detail transition ---------- */
  const go = useCallback((to: Screen) => {
    const forward = to === "detail";
    if (busy.current || screenRef.current === to) return;
    const list = listRef.current;
    const detail = detailRef.current;
    if (!list || !detail) return;
    busy.current = true;

    const from = forward ? list : detail;
    const target = forward ? detail : list;
    const y = window.scrollY;
    if (forward) listY.current = y;
    const newY = forward ? 0 : listY.current;

    document.documentElement.classList.remove("hdr-hidden");
    flushSync(() => {
      if (forward) setShowDetail(true);
      else setShowList(true);
      setScreen(to);
    });

    // Pin the outgoing screen where it visually is, then slide both
    from.style.cssText = `position:absolute;left:0;right:0;top:calc(var(--header-h) - ${y}px + ${newY}px);z-index:${forward ? 1 : 2};background:#F7F7F8`;
    target.style.cssText = `position:relative;z-index:${forward ? 2 : 1};background:#F7F7F8`;
    window.scrollTo(0, newY);

    const targetKf: Keyframe[] =
      forward ?
        [{ transform: "translateX(100%)" }, { transform: "none" }]
      : [
          { transform: "translateX(-24%)", opacity: 0.6 },
          { transform: "none", opacity: 1 },
        ];
    const fromKf: Keyframe[] =
      forward ?
        [
          { transform: "none", opacity: 1 },
          { transform: "translateX(-24%)", opacity: 0.6 },
        ]
      : [{ transform: "none" }, { transform: "translateX(100%)" }];

    Promise.all([
      animate(target, targetKf, { duration: 380 }).finished,
      animate(from, fromKf, { duration: 380 }).finished,
    ])
      .catch(() => undefined)
      .then(() => {
        flushSync(() => {
          if (forward) setShowList(false);
          else setShowDetail(false);
        });
        from.style.cssText = "";
        target.style.cssText = "";
        busy.current = false;
      });
  }, []);

  const openInvoice = useCallback(
    (inv: Invoice) => {
      buzz(6);
      setActive(inv.id);
      history.pushState({ v: "detail" }, "");
      go("detail");
    },
    [go],
  );
  const back = useCallback(() => {
    if (history.state && history.state.v === "detail") history.back();
    else go("list");
  }, [go]);

  useEffect(() => {
    const onPop = () => {
      if (screenRef.current === "detail") go("list");
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [go]);

  /* ---------- gestures & global behaviours ---------- */
  const isBusy = useCallback(() => busy.current, []);
  useHideOnScroll(isBusy);
  useRipple();

  useEdgeSwipe({
    enabled: () =>
      onInvoicesRef.current && !busy.current && !sheet.open && !drawer.open,
    onDrag: (dx) => {
      if (screenRef.current === "list") drawer.dragTo(-drawer.size() + dx);
    },
    onEnd: (dx, v) => {
      if (screenRef.current === "detail") {
        if (dx > 90 || v > 0.6) history.back();
      } else {
        drawer.setOpen(dx > drawer.size() * 0.35 || v > 0.5);
      }
    },
    onCancel: () => {
      if (screenRef.current === "list") drawer.setOpen(false);
    },
  });

  usePullToRefresh({
    targetRef: listRef,
    indicatorRef: ptrRef,
    enabled: () =>
      onInvoicesRef.current &&
      !busy.current &&
      !drawer.open &&
      !sheet.open &&
      screenRef.current === "list",
    onRefresh: refresh,
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        drawer.setOpen(false);
        sheet.setOpen(false);
        hideToast();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawer, sheet, hideToast]);

  // Leaving the mobile layout (resize past 1024px) must not leave global side-effects behind
  useEffect(
    () => () => {
      document.documentElement.classList.remove("hdr-hidden");
      document.body.style.overflow = "";
    },
    [],
  );

  // Keep the toast clear of whichever bottom bar is showing
  const bulkShown = selected.size > 0 && screen === "list" && onInvoices;
  useEffect(
    () =>
      setOffset(
        fullScreenForm ? 88
        : screen === "detail" ? 96
        : bulkShown ? 80
        : 24,
      ),
    [screen, bulkShown, setOffset, fullScreenForm],
  );

  return (
    <>
      {hasChrome && (
        <Header onMenu={() => drawer.setOpen(true)} menuOpen={drawer.open} />
      )}

      <Drawer
        overlay={drawer}
        active={activeNav}
        onNavigate={(label) => {
          if (label === "Home") showDashboard();
          else if (label === "Invoices") showInvoices();
          else if (label === "Bills") showBills();
          else if (label === "Items") showItems();
          else if (label === "Banking") showBanking();
          else if (label === "Customers") showCustomers();
          else if (label === "Expenses") showExpenses();
          else if (label === "Vendors") showVendors();
          else showWorkspace(label);
          window.scrollTo(0, 0);
          window.setTimeout(() => drawer.setOpen(false), 120);
        }}
      />

      <div ref={ptrRef} className="ptr" aria-hidden="true">
        <Icon name="refresh" />
      </div>

      <main
        style={{
          paddingTop: hasChrome ? "var(--header-h)" : 0,
          position: "relative",
          overflowX: "clip",
        }}
      >
        {appScreen === "new-invoice" ?
          <NewInvoiceScreen />
        : appScreen === "new-bill" ?
          <NewBillScreen />
        : appScreen === "dashboard" ?
          <DashboardScreen />
        : appScreen === "bills" ?
          <BillsScreen mobile />
        : appScreen === "items" ?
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
        : appScreen === "vendors" ?
          <VendorsScreen mobile />
        : appScreen === "customers" ?
          <CustomersScreen mobile />
        : appScreen === "banking" ?
          <BankingScreen />
        : appScreen === "expenses" ?
          <ExpensesScreen mobile />
        : appScreen === "workspace" ?
          <FinancialWorkspaceScreen />
        : appScreen === "new-item" ?
          <NewItemScreen item={getEditing()} onDone={showItems} />
        : <>
            <ListScreen
              sectionRef={listRef}
              hidden={!showList}
              invoices={visible}
              filter={filter}
              onFilter={setFilter}
              onOpenSheet={() => sheet.setOpen(true)}
              selected={selected}
              onToggle={toggleSelected}
              onToggleAll={toggleAll}
              onOpenInvoice={openInvoice}
              onRemind={remind}
              onPaid={markPaid}
              staggerKey={staggerKey}
              countKey={countKey}
            />
            <DetailScreen
              sectionRef={detailRef}
              hidden={!showDetail}
              invoice={activeInvoice}
              tab={detailTab}
              onTab={setDetailTab}
              onBack={back}
            />
          </>
        }
      </main>

      <DetailBar
        visible={onInvoices && screen === "detail"}
        email="billing@stripe.com"
      />
      <BulkBar
        count={selected.size}
        show={bulkShown}
        onClear={clearSelection}
        onSend={bulkSend}
      />
      <ViewSheet overlay={sheet} filter={filter} onSelect={setFilter} />
    </>
  );
}
