import { useRef } from "react";
import { Icon } from "../../components/Icon";
import { DesktopListPage } from "../../components/list/DesktopListPage";
import { useToast } from "../../components/Toast";
import { CustomerFilters } from "./CustomerFilters";
import { CustomerInspector } from "./CustomerInspector";
import { CustomerTable } from "./CustomerTable";
import { useActiveCustomer, useCustomerCounts } from "./store";

export function CustomersDesktop({ onNew }: { onNew: () => void }) {
  const { toast } = useToast();
  const search = useRef<HTMLInputElement>(null);
  const current = useActiveCustomer();
  const counts = useCustomerCounts();

  return (
    <DesktopListPage
      group="Sales"
      title="Customers"
      status={{ dotClassName: "bg-[#2e7d32]", label: `${counts.active} active` }}
      actions={
        <>
          <button
            type="button"
            className="btn btn-ghost whitespace-nowrap"
            onClick={() => toast("Import / export opened")}
          >
            <Icon name="swap_vert" className="text-[18px] text-text-muted" />
            Import / Export
          </button>
          <button
            type="button"
            className="btn btn-ghost whitespace-nowrap"
            onClick={() => toast("Statement run opened")}
          >
            <Icon name="calendar_month" className="text-[18px] text-text-muted" />
            Statement Run
          </button>
          <button
            type="button"
            className="btn btn-primary whitespace-nowrap"
            onClick={onNew}
          >
            <Icon name="add" className="text-[18px]" />
            New Customer
            <kbd className="ml-1 px-1.5 rounded bg-white/20 t-meta">N</kbd>
          </button>
        </>
      }
      filters={<CustomerFilters searchRef={search} />}
      searchRef={search}
      onNew={onNew}
      renderTable={(openInspector) => <CustomerTable onOpen={openInspector} />}
      renderInspector={(closeInspector) =>
        current && <CustomerInspector customer={current} onClose={closeInspector} />
      }
    />
  );
}
