import { useEffect, useState } from "react";
import { Icon } from "../../components/Icon";
import { Menu, type MenuItem } from "../../components/ui/Menu";
import { useToast } from "../../components/Toast";
import { ACCOUNTS } from "../../data/banking";
import { AutomationPanel } from "./AutomationPanel";
import { ConnectedAccounts } from "./ConnectedAccounts";
import { TreasuryOverview } from "./TreasuryOverview";

const ADD_OPTIONS = [
  {
    icon: "account_balance",
    title: "Bank account",
    desc: "Link securely and sync transactions automatically",
  },
  {
    icon: "credit_card",
    title: "Credit card",
    desc: "Track card spending and statements",
  },
  {
    icon: "payments",
    title: "PayPal or payment gateway",
    desc: "Import payouts from Stripe, PayPal and others",
  },
  {
    icon: "edit_square",
    title: "Manual account",
    desc: "Enter balances yourself, no live feed",
  },
];

/** Phone-only bottom sheet: big tap rows with a one-line description each. */
function AddAccountSheet({
  open,
  onClose,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (title: string) => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div className="lg:hidden">
      <div
        className={`fixed inset-0 z-[60] bg-black/40 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Add account"
        aria-hidden={!open}
        className={`fixed inset-x-0 bottom-0 z-[61] bg-white rounded-t-2xl shadow-2xl transition-transform duration-300 ease-out ${open ? "translate-y-0" : "translate-y-full"}`}
        style={{ paddingBottom: "calc(.75rem + var(--safe-b))" }}
      >
        <div
          className="mx-auto mt-2 h-1 w-10 rounded-full bg-border-hairline"
          aria-hidden="true"
        />
        <div className="flex items-center justify-between px-4 pt-3 pb-1">
          <h2 className="t-title font-semibold text-text-primary">
            Add account
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="tap flex items-center justify-center rounded-lg pressable -mr-2"
            aria-label="Close"
            tabIndex={open ? 0 : -1}
          >
            <Icon name="close" />
          </button>
        </div>
        <ul className="px-2 pb-1">
          {ADD_OPTIONS.map((o) => (
            <li key={o.title}>
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                onClick={() => onPick(o.title)}
                className="w-full min-h-[64px] flex items-center gap-3 px-2 rounded-xl text-left pressable"
              >
                <span className="w-10 h-10 rounded-xl bg-surface-container-low flex items-center justify-center shrink-0">
                  <Icon
                    name={o.icon}
                    className="text-[20px] text-text-primary"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block t-label text-text-primary">
                    {o.title}
                  </span>
                  <span className="block t-cap text-text-muted">{o.desc}</span>
                </span>
                <Icon name="chevron_right" className="text-text-subtle" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * Banking: Treasury overview, connected accounts, automation. One responsive screen:
 * phones get the invoice-style title card + action row, desktop gets the Items-style header bar.
 */
export function BankingScreen() {
  const { toast } = useToast();
  const [sheet, setSheet] = useState(false);
  const say = (m: string) => () => toast(m);

  const addItems: MenuItem[] = [
    {
      label: "Add Bank Account",
      icon: "account_balance",
      onSelect: say("Add bank account opened"),
    },
    {
      label: "Add Credit Card Account",
      icon: "credit_card",
      onSelect: say("Add credit card opened"),
    },
    {
      label: "Add PayPal / Gateway",
      icon: "payments",
      onSelect: say("Add gateway opened"),
    },
    {
      label: "Add Manually",
      icon: "edit_square",
      divider: true,
      onSelect: say("Manual account form opened"),
    },
  ];
  const moreItems: MenuItem[] = [
    {
      label: "Bulk Action Feeds",
      icon: "checklist",
      onSelect: say("Bulk feed actions opened"),
    },
    {
      label: "Currency Settings",
      icon: "currency_exchange",
      onSelect: say("Currency settings opened"),
    },
    {
      label: "Export Roster (CSV)",
      icon: "download",
      onSelect: say("Exporting accounts…"),
    },
  ];

  return (
    <div>
      {/* Phones */}
      <section className="lg:hidden px-4 pt-4">
        <div className="w-full min-h-[48px] flex items-center gap-2 px-4 rounded-xl bg-white shadow-sm">
          <span className="t-h2 text-text-primary truncate">Banking</span>
          <span className="t-meta px-2 py-0.5 rounded-full bg-surface-container">
            {ACCOUNTS.length}
          </span>
        </div>
        <div className="flex items-center gap-2 mt-3">
          <button
            type="button"
            className="btn btn-primary flex-1"
            onClick={() => setSheet(true)}
          >
            <Icon name="add" className="text-[20px]" />
            Add Account
          </button>
          <button
            type="button"
            className="btn btn-ghost flex-1"
            onClick={say("Reconciliation opened")}
          >
            <Icon name="rule" className="text-[20px] text-text-subtle" />
            Reconcile
          </button>
          <Menu
            label="More actions"
            triggerClassName="btn btn-ghost w-12 !px-0"
            trigger={<Icon name="more_horiz" className="text-[20px]" />}
            items={[
              {
                label: "Import Statement",
                icon: "file_upload",
                onSelect: say("Import statement opened"),
              },
              ...moreItems,
            ]}
          />
        </div>
      </section>

      {/* Desktop */}
      <div className="hidden lg:block sticky top-0 z-30 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
        <div className="max-w-[2024px] mx-auto px-6 py-3 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 t-cap text-text-muted">
              <span>Banking</span>
              <span>/</span>
              <span className="text-text-primary font-medium">
                Account Management &amp; Feeds
              </span>
            </div>
            <h1 className="t-h2 text-text-primary tracking-tight mt-1">
              Bank &amp; Credit Card Accounts
            </h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Menu
              label="Add account"
              align="right"
              triggerClassName="btn btn-primary"
              trigger={
                <>
                  <Icon name="add" className="text-[18px]" />
                  Add Account
                  <Icon name="expand_more" className="text-[16px]" />
                </>
              }
              items={addItems}
            />
            <button
              type="button"
              className="btn btn-ghost whitespace-nowrap"
              onClick={say("Import statement opened")}
            >
              <Icon
                name="file_upload"
                className="text-[18px] text-text-muted"
              />
              Import Statement
            </button>
            <button
              type="button"
              className="btn btn-ghost whitespace-nowrap"
              onClick={say("Reconciliation opened")}
            >
              <Icon name="rule" className="text-[18px] text-text-muted" />
              Reconcile
            </button>
            <Menu
              label="More actions"
              align="right"
              triggerClassName="btn btn-ghost !px-0 w-10"
              trigger={<Icon name="more_horiz" className="text-[18px]" />}
              items={moreItems}
            />
          </div>
        </div>
      </div>

      <AddAccountSheet
        open={sheet}
        onClose={() => setSheet(false)}
        onPick={(t) => {
          setSheet(false);
          toast(`${t} · setup opened`);
        }}
      />

      <div
        className="max-w-[2024px] mx-auto px-4 lg:px-6 pt-4 lg:pt-6 flex flex-col gap-4 lg:gap-6"
        style={{ paddingBottom: "calc(2rem + var(--safe-b))" }}
      >
        <TreasuryOverview />
        <ConnectedAccounts />
        <AutomationPanel />
      </div>
    </div>
  );
}
