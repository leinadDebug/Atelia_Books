import { useEffect, useRef, useState } from "react";
import { Icon } from "../../components/Icon";
import { useToast } from "../../components/Toast";
import { CustomerFilters } from "./CustomerFilters";
import { CustomerInspector } from "./CustomerInspector";
import { CustomerTable } from "./CustomerTable";
import {
  useActiveCustomer,
  useCustomerCounts,
} from "../../store/customerStore";

export function CustomersDesktop({ onNew }: { onNew: () => void }) {
  const { toast } = useToast();
  const search = useRef<HTMLInputElement>(null);
  const [inspector, setInspector] = useState(true);
  const current = useActiveCustomer();
  const counts = useCustomerCounts();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search.current?.focus();
        return;
      }
      const t = e.target as HTMLElement;
      if (
        e.key.toLowerCase() === "n" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)
      ) {
        e.preventDefault();
        onNew();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onNew]);

  return (
    <div className="bg-surface min-h-full">
      <div className="sticky top-0 z-30 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
        <div className="max-w-[2024px] mx-auto px-4 lg:px-6 py-3 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 t-cap text-text-muted">
              <span>Sales</span>
              <span>/</span>
              <span className="text-text-primary font-medium">Customers</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <h1 className="t-h2 text-text-primary tracking-tight">
                Customers
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-surface-container-low text-text-muted t-cap">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2e7d32]" />
                {counts.active} active
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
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
              <Icon
                name="calendar_month"
                className="text-[18px] text-text-muted"
              />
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
          </div>
        </div>
      </div>

      <div className="max-w-[2024px] mx-auto px-4 lg:px-6 py-4 lg:py-6 flex flex-col gap-4 pb-10">
        <div className="flex gap-6 items-start">
          <div className="flex-1 min-w-0 rounded-2xl bg-white shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-border-hairline overflow-hidden">
            <CustomerFilters searchRef={search} />
            <CustomerTable onOpen={() => setInspector(true)} />
          </div>
          {inspector && current && (
            <CustomerInspector
              customer={current}
              onClose={() => setInspector(false)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
