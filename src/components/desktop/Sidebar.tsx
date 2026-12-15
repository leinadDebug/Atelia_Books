import { LOGO_URL, NAV } from "../../data/chrome";
import { showBills } from "../../features/bills/store";
import {
  setNav,
  showBanking,
  showCustomers,
  showVendors,
  showItems,
  showDashboard,
  showInvoices,
  useInvoiceStore,
  showExpenses,
  showWorkspace,
} from "../../features/invoices/store";

import { Icon } from "../Icon";

/** Icon rail at 1024–1279px, full labelled sidebar from 1280px. */
export function Sidebar() {
  const active = useInvoiceStore((s) => s.activeNav);

  return (
    <aside
      className="fixed left-0 top-0 h-screen z-50 bg-white flex flex-col shadow-[0_1px_8px_rgba(0,0,0,0.04)]"
      style={{ width: "var(--sidebar-w)" }}
      aria-label="Main navigation"
    >
      <div className="h-16 shrink-0 flex items-center justify-center xl:justify-start xl:px-4 gap-2">
        <img
          alt="Books logo"
          width={32}
          height={32}
          className="h-8 w-auto object-contain"
          src={LOGO_URL}
        />
        <span className="hidden xl:flex items-center gap-1">
          <span className="t-title text-text-primary tracking-tight">
            Books
          </span>
          <span className="t-meta px-1.5 py-0.5 rounded bg-surface-container-high uppercase">
            Enterprise
          </span>
        </span>
      </div>

      <nav className="flex-1 min-h-0 pane overflow-x-hidden px-2 py-2 flex flex-col gap-0.5">
        {NAV.map((section, i) => (
          <div key={section.heading ?? i} className="flex flex-col gap-0.5">
            {section.heading ?
              <>
                <p className="hidden xl:block t-meta uppercase tracking-wider text-text-subtle px-3 pt-4 pb-1">
                  {section.heading}
                </p>
                <hr className="xl:hidden my-2 border-border-hairline" />
              </>
            : i > 0 && <hr className="xl:hidden my-2 border-border-hairline" />}
            {section.items.map((item) => (
              <button
                key={item.label}
                type="button"
                title={item.label}
                aria-label={item.label}
                aria-current={active === item.label ? "page" : undefined}
                className={`navlink justify-center xl:justify-start ${active === item.label ? "active" : ""}`}
                onClick={() => {
                  setNav(item.label);
                  if (item.label === "Home") showDashboard();
                  else if (item.label === "Invoices") showInvoices();
                  else if (item.label === "Bills") showBills();
                  else if (item.label === "Items") showItems();
                  else if (item.label === "Banking") showBanking();
                  else if (item.label === "Customers") showCustomers();
                  else if (item.label === "Vendors") showVendors();
                  else if (item.label === "Expenses") showExpenses();
                  else showWorkspace(item.label);
                }}
              >
                <Icon name={item.icon} />
                <span className="hidden xl:inline truncate">{item.label}</span>
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className="shrink-0 p-2 flex flex-col gap-1">
        <div className="hidden xl:flex items-center justify-between px-3 min-h-[40px] bg-surface-container-low rounded-lg">
          <span className="flex items-center gap-2 t-cap font-medium text-text-primary">
            <Icon
              name="monetization_on"
              className="text-[18px] text-text-subtle"
            />
            USD ($)
          </span>
          <span className="t-meta px-1.5 py-0.5 rounded bg-surface-container-highest">
            Pro Plan
          </span>
        </div>
        <button
          type="button"
          title="Help & Support"
          aria-label="Help & Support"
          className="navlink justify-center xl:justify-start text-text-muted"
        >
          <Icon name="help" />
          <span className="hidden xl:inline">Help &amp; Support</span>
        </button>
      </div>
    </aside>
  );
}
