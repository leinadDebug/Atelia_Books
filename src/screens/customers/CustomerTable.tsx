import { useEffect, useRef } from "react";
import { Icon } from "../../components/Icon";
import { Menu } from "../../components/ui/Menu";
import { useToast } from "../../components/Toast";
import {
  selectCustomer,
  setAllChecked,
  toggleChecked,
  useCustomerStore,
  useVisibleCustomers,
} from "../../store/customerStore";
import { AgingPill, iconBtn, money } from "./parts";

export function CustomerTable({ onOpen }: { onOpen: () => void }) {
  const { toast } = useToast();
  const rows = useVisibleCustomers();
  const selected = useCustomerStore((s) => s.selected);
  const checked = useCustomerStore((s) => s.checked);

  const allOn = rows.length > 0 && rows.every((c) => checked.has(c.id));
  const someOn = !allOn && rows.some((c) => checked.has(c.id));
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
                <input
                  ref={master}
                  type="checkbox"
                  aria-label="Select all customers"
                  checked={allOn}
                  onChange={(e) =>
                    setAllChecked(
                      rows.map((c) => c.id),
                      e.target.checked,
                    )
                  }
                  className="w-4 h-4 accent-[#0A0A0B] cursor-pointer"
                />
              </th>
              <th className="py-2.5 px-3 font-medium">Customer</th>
              <th className="py-2.5 px-3 font-medium">Primary contact</th>
              <th className="py-2.5 px-3 font-medium">Terms &amp; limit</th>
              <th className="py-2.5 px-3 font-medium text-right">Balance</th>
              <th className="py-2.5 px-3 font-medium">Aging</th>
              <th className="py-2.5 px-3 font-medium hidden 2xl:table-cell">
                Portal
              </th>
              <th className="py-2.5 pl-3 pr-4 lg:pr-8 w-28">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="text-text-primary divide-y divide-border-hairline">
            {rows.map((c) => (
              <tr
                key={c.id}
                onClick={() => {
                  selectCustomer(c.id);
                  onOpen();
                }}
                className={`cursor-pointer transition-colors ${selected === c.id ? "bg-surface-hover" : "hover:bg-surface-hover/40"}`}
              >
                <td
                  className="py-3 pl-4 lg:pl-8 pr-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="checkbox"
                    aria-label={`Select ${c.name}`}
                    checked={checked.has(c.id)}
                    onChange={() => toggleChecked(c.id)}
                    className="w-4 h-4 accent-[#0A0A0B] cursor-pointer"
                  />
                </td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center t-meta font-bold shrink-0">
                      {c.initials}
                    </span>
                    <span className="min-w-0">
                      <span className="block t-label">{c.name}</span>
                      <span className="block t-meta text-text-subtle">
                        {c.id} · {c.sector}
                      </span>
                    </span>
                  </div>
                </td>
                <td className="py-3 px-3">
                  <div className="font-medium">{c.contact}</div>
                  <div className="text-text-subtle">{c.email}</div>
                </td>
                <td className="py-3 px-3">
                  <div className="font-medium">{c.terms}</div>
                  <div className="text-text-muted">
                    {c.limit > 0 ? `${money(c.limit)} limit` : "Standard terms"}
                  </div>
                </td>
                <td className="py-3 px-3 text-right">
                  <div className="t-label font-semibold tabular-nums">
                    {money(c.balance)}
                  </div>
                  {c.balance < 0 && (
                    <div className="t-meta text-text-subtle">
                      Credit balance
                    </div>
                  )}
                </td>
                <td className="py-3 px-3">
                  <AgingPill c={c} note />
                </td>
                <td className="py-3 px-3 hidden 2xl:table-cell">
                  <span className="px-2 py-0.5 rounded-full bg-surface-container t-meta">
                    {c.portal}
                  </span>
                </td>
                <td
                  className="py-2 pl-3 pr-4 lg:pr-8"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex justify-end gap-0.5">
                    <button
                      type="button"
                      title="Create invoice"
                      aria-label={`Create invoice for ${c.name}`}
                      className={iconBtn}
                      onClick={() => toast(`New invoice · ${c.name}`)}
                    >
                      <Icon name="receipt_long" className="text-[18px]" />
                    </button>
                    <button
                      type="button"
                      title="Record payment"
                      aria-label={`Record payment for ${c.name}`}
                      className={iconBtn}
                      onClick={() => toast(`Record payment · ${c.name}`)}
                    >
                      <Icon name="payments" className="text-[18px]" />
                    </button>
                    <Menu
                      label={`Options for ${c.name}`}
                      triggerClassName={iconBtn}
                      trigger={
                        <Icon name="more_vert" className="text-[18px]" />
                      }
                      items={[
                        {
                          label: "Edit customer",
                          icon: "edit",
                          onSelect: () => toast(`Edit · ${c.name}`),
                        },
                        {
                          label: "Send statement",
                          icon: "mark_email_read",
                          onSelect: () => toast(`Statement sent · ${c.name}`),
                        },
                        ...(c.overdue ?
                          [
                            {
                              label: "Send payment reminder",
                              icon: "notifications_active",
                              onSelect: () =>
                                toast(`Reminder sent · ${c.contact}`),
                            },
                          ]
                        : []),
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
          <p className="mt-3 t-label">No customers match</p>
          <p className="t-cap text-text-muted">
            Try another view or reset the filters.
          </p>
        </div>
      )}

      <div className="px-4 sm:px-6 lg:px-8 py-3 bg-surface-container-low border-t border-border-hairline t-cap text-text-muted">
        Showing <b className="text-text-primary">{rows.length}</b> customer
        {rows.length === 1 ? "" : "s"}
      </div>
    </>
  );
}
