import { useRef } from "react";
import { Icon } from "../../components/Icon";
import { DesktopListPage } from "../../components/list/DesktopListPage";
import { useToast } from "../../components/Toast";
import { useActiveVendor, useVendorCounts } from "./store";
import { VendorFilters } from "./VendorFilters";
import { VendorInspector } from "./VendorInspector";
import { VendorTable } from "./VendorTable";

export function VendorsDesktop({ onNew }: { onNew: () => void }) {
  const { toast } = useToast();
  const search = useRef<HTMLInputElement>(null);
  const current = useActiveVendor();
  const counts = useVendorCounts();

  return (
    <DesktopListPage
      group="Purchases"
      title="Vendors"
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
            onClick={() => toast("Payment run opened")}
          >
            <Icon name="payments" className="text-[18px] text-text-muted" />
            Payment Run
          </button>
          <button
            type="button"
            className="btn btn-primary whitespace-nowrap"
            onClick={onNew}
          >
            <Icon name="add" className="text-[18px]" />
            New Vendor
            <kbd className="ml-1 px-1.5 rounded bg-white/20 t-meta">N</kbd>
          </button>
        </>
      }
      filters={<VendorFilters searchRef={search} />}
      searchRef={search}
      onNew={onNew}
      inspectorMinWidth={1536}
      renderTable={(openInspector, inspectorOpen) => (
        <VendorTable onOpen={openInspector} inspectorOpen={inspectorOpen} />
      )}
      renderInspector={(closeInspector) =>
        current && <VendorInspector vendor={current} onClose={closeInspector} />
      }
    />
  );
}
