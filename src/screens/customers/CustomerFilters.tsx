import type { RefObject } from "react";
import { Icon } from "../../components/Icon";
import { Seg } from "../../components/Seg";
import { useToast } from "../../components/Toast";
import {
  AGING_OPTIONS,
  TAB_LABELS,
  TAB_ORDER,
  TERMS,
  type CustomerTab,
} from "../../data/customers";
import {
  clearChecked,
  setAging,
  setSearch,
  setTab,
  setTerms,
  useCustomerCounts,
  useCustomerStore,
} from "../../store/customerStore";
import { FilterMenu, SectionTitle } from "./parts";

/** Top section of the directory card: view tabs, search, filters and the bulk bar (same spacing as the Items catalog). */
export function CustomerFilters({
  searchRef,
}: {
  searchRef: RefObject<HTMLInputElement>;
}) {
  const { toast } = useToast();
  const counts = useCustomerCounts();
  const tab = useCustomerStore((s) => s.tab);
  const search = useCustomerStore((s) => s.search);
  const terms = useCustomerStore((s) => s.terms);
  const aging = useCustomerStore((s) => s.aging);
  const checked = useCustomerStore((s) => s.checked);
  const activeFilters = [terms, aging].filter(Boolean).length;

  return (
    <section className="p-4 sm:p-6 lg:p-8 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border-hairline/70">
        <SectionTitle icon="groups">Directory</SectionTitle>
        <Seg<CustomerTab>
          label="Customer view"
          value={tab}
          onChange={setTab}
          options={TAB_ORDER.map((t) => ({
            id: t,
            label: `${TAB_LABELS[t]} ${counts[t]}`,
          }))}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
        <label className="md:col-span-6 flex items-center gap-2 min-h-11 lg:min-h-10 px-3 rounded-lg bg-surface-container-low focus-within:bg-white focus-within:ring-2 focus-within:ring-focus-ring/30 transition-all">
          <Icon name="search" className="text-[18px] text-text-subtle" />
          <input
            ref={searchRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            type="search"
            placeholder="Search name, contact, email or ID"
            className="flex-1 min-w-0 bg-transparent outline-none field placeholder:text-text-subtle"
          />
          <kbd className="hidden lg:inline t-meta text-text-subtle bg-surface-container px-1.5 py-0.5 rounded font-mono">
            ⌘K
          </kbd>
        </label>
        <div className="md:col-span-6 grid grid-cols-2 gap-2">
          <FilterMenu
            label="Payment terms"
            all="All terms"
            options={TERMS}
            value={terms}
            onChange={setTerms}
          />
          <FilterMenu
            label="Aging"
            all="All statuses"
            options={AGING_OPTIONS}
            value={aging}
            onChange={setAging}
          />
        </div>
      </div>

      {activeFilters > 0 && (
        <button
          type="button"
          onClick={() => {
            setTerms("");
            setAging("");
          }}
          className="pop self-start t-cap text-text-muted hover:text-text-primary inline-flex items-center gap-1 min-h-8"
        >
          <Icon name="close" className="text-[14px]" />
          Clear {activeFilters} filter{activeFilters > 1 ? "s" : ""}
        </button>
      )}

      {/* Bulk bar */}
      <div className="fold" data-open={checked.size > 0}>
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-lg bg-inverse-surface text-white">
            <span className="t-label">{checked.size} selected</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  toast(
                    `Statements queued · ${checked.size} customer${checked.size > 1 ? "s" : ""}`,
                  )
                }
                className="min-h-10 lg:min-h-8 px-3 rounded-md bg-white text-text-primary t-label"
              >
                Send statements
              </button>
              <button
                type="button"
                onClick={clearChecked}
                className="min-h-10 lg:min-h-8 px-3 rounded-md text-white/80 hover:text-white t-cap transition-colors"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
