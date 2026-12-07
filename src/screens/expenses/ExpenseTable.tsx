import { useEffect, useRef } from "react";
import { Icon } from "../../components/Icon";
import { Menu } from "../../components/ui/Menu";
import { useToast } from "../../components/Toast";
import {
  removeExpenses, selectExpense, setAllChecked, setStatus, toggleChecked,
  useExpenseStore, useVisibleExpenses,
} from "../../store/expenseStore";
import { StatusPill, iconBtn, money } from "./parts";

export function ExpenseTable({ onOpen }: { onOpen: () => void }) {
  const { toast } = useToast();
  const rows = useVisibleExpenses();
  const selected = useExpenseStore((s) => s.selected);
  const checked = useExpenseStore((s) => s.checked);

  const allOn = rows.length > 0 && rows.every((e) => checked.has(e.id));
  const someOn = !allOn && rows.some((e) => checked.has(e.id));
  const master = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (master.current) master.current.indeterminate = someOn;
  }, [someOn]);

  return (
    <>
      <div className="overflow-x-auto border-t border-border-hairline">
        <table className="w-full min-w-[820px] text-left t-cap">
          <thead className="bg-surface-container-low text-text-subtle uppercase tracking-wider t-meta">
            <tr>
              <th className="py-2.5 pl-4 lg:pl-8 pr-2 w-10">
                <input ref={master} type="checkbox" aria-label="Select all expenses" checked={allOn}
                  onChange={(e) => setAllChecked(rows.map((x) => x.id), e.target.checked)}
                  className="w-4 h-4 accent-[#0A0A0B] cursor-pointer" />
              </th>
              <th className="py-2.5 px-3 font-medium">Expense</th>
              <th className="py-2.5 px-3 font-medium">Date</th>
              <th className="py-2.5 px-3 font-medium">Account &amp; source</th>
              <th className="py-2.5 px-3 font-medium text-right">Amount</th>
              <th className="py-2.5 px-3 font-medium">Status</th>
              <th className="py-2.5 pl-3 pr-4 lg:pr-8 w-28"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="text-text-primary divide-y divide-border-hairline">
            {rows.map((e) => (
              <tr key={e.id} onClick={() => { selectExpense(e.id); onOpen(); }}
                className={`cursor-pointer transition-colors ${selected === e.id ? "bg-surface-hover" : "hover:bg-surface-hover/40"}`}>
                <td className="py-3 pl-4 lg:pl-8 pr-2" onClick={(ev) => ev.stopPropagation()}>
                  <input type="checkbox" aria-label={`Select ${e.id}`} checked={checked.has(e.id)}
                    onChange={() => toggleChecked(e.id)} className="w-4 h-4 accent-[#0A0A0B] cursor-pointer" />
                </td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center t-meta font-bold shrink-0">{e.initials}</span>
                    <span className="min-w-0">
                      <span className="block t-label">{e.vendor}</span>
                      <span className="block t-meta text-text-subtle">{e.id} · {e.mode === "mileage" ? "Mileage" : e.reference ?? "No reference"}</span>
                    </span>
                  </div>
                </td>
                <td className="py-3 px-3 whitespace-nowrap">{e.date}</td>
                <td className="py-3 px-3">
                  <div className="font-medium">{e.category}</div>
                  <div className="text-text-muted">{e.paidThrough}</div>
                </td>
                <td className="py-3 px-3 text-right">
                  <div className="t-label font-semibold tabular-nums">{money(e.amount)}</div>
                  {e.billable && <div className="t-meta text-text-subtle">Billable</div>}
                </td>
                <td className="py-3 px-3"><StatusPill e={e} /></td>
                <td className="py-2 pl-3 pr-4 lg:pr-8" onClick={(ev) => ev.stopPropagation()}>
                  <div className="flex justify-end gap-0.5">
                    <button type="button" title="Attach receipt" aria-label={`Attach receipt to ${e.id}`} className={iconBtn}
                      onClick={() => toast(`Receipt picker · ${e.id}`)}>
                      <Icon name="cloud_upload" className="text-[18px]" />
                    </button>
                    <Menu
                      label={`Options for ${e.id}`}
                      triggerClassName={iconBtn}
                      trigger={<Icon name="more_vert" className="text-[18px]" />}
                      items={[
                        { label: "Edit expense", icon: "edit", onSelect: () => toast(`Edit · ${e.id}`) },
                        ...(e.status !== "posted"
                          ? [{ label: e.status === "pending" ? "Approve & post" : "Post expense", icon: "check_circle", onSelect: () => { setStatus([e.id], "posted"); toast(`Posted · ${e.id}`); } }]
                          : []),
                        { label: "Duplicate", icon: "content_copy", onSelect: () => toast(`Duplicated · ${e.id}`) },
                        { label: "Delete", icon: "delete", divider: true, danger: true, onSelect: () => { removeExpenses([e.id]); toast(`${e.id} deleted`); } },
                      ]}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {rows.length === 0 && (
        <div className="py-14 px-6 text-center border-t border-border-hairline">
          <span className="mx-auto w-11 h-11 rounded-full bg-surface-container flex items-center justify-center text-text-muted">
            <Icon name="search" className="text-[20px]" />
          </span>
          <p className="mt-3 t-label">No expenses match</p>
          <p className="t-cap text-text-muted">Try another view or clear the filters.</p>
        </div>
      )}

      <div className="px-4 sm:px-6 lg:px-8 py-3 bg-surface-container-low border-t border-border-hairline t-cap text-text-muted">
        Showing <b className="text-text-primary">{rows.length}</b> expense{rows.length === 1 ? "" : "s"}
      </div>
    </>
  );
}
