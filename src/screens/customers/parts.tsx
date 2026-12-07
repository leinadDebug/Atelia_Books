import { Icon } from "../../components/Icon";
import { Menu } from "../../components/ui/Menu";
import { formatMoney } from "../../lib/motion";
import type { Customer } from "../../data/customers";

export const iconBtn =
  "min-h-11 min-w-11 lg:min-h-9 lg:min-w-9 inline-flex items-center justify-center rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-hover transition-colors";

/** Negative balances are customer credit. */
export const money = (n: number) =>
  n < 0 ? `-${formatMoney(-n)}` : formatMoney(n);

export function AgingPill({
  c,
  note = false,
}: {
  c: Customer;
  note?: boolean;
}) {
  return (
    <span className="inline-flex flex-col items-start gap-0.5 min-w-0 max-w-full">
      <span
        className={`inline-flex items-center gap-1.5 max-w-full px-2 py-0.5 rounded-full t-meta font-medium ${
          c.overdue ?
            "bg-error-container text-on-error-container"
          : "bg-surface-container-high text-text-primary"
        }`}
      >
        <i
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${c.overdue ? "bg-error" : "bg-text-primary"}`}
        />
        <span className="truncate">{c.aging}</span>
      </span>
      {note && c.agingNote && (
        <span className="t-meta text-text-muted">{c.agingNote}</span>
      )}
    </span>
  );
}

/** Dropdown that filters by one value; first entry is "All …" and maps to ''. */
export function FilterMenu({
  label,
  all,
  options,
  value,
  onChange,
}: {
  label: string;
  all: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Menu
      label={label}
      align="left"
      triggerClassName="btn btn-ghost whitespace-nowrap w-full justify-between"
      trigger={
        <>
          <span className="truncate">{value || all}</span>
          <Icon
            name="expand_more"
            className="text-[16px] text-text-muted shrink-0"
          />
        </>
      }
      items={[all, ...options].map((o, i) => ({
        label: o,
        checked: (i === 0 ? "" : o) === value,
        onSelect: () => onChange(i === 0 ? "" : o),
      }))}
    />
  );
}

export function SectionTitle({
  icon,
  children,
}: {
  icon: string;
  children: string;
}) {
  return (
    <div className="flex items-center gap-2 min-w-0">
      <Icon name={icon} className="text-[20px] text-text-muted" />
      <h2 className="t-title text-text-primary font-semibold truncate">
        {children}
      </h2>
    </div>
  );
}
