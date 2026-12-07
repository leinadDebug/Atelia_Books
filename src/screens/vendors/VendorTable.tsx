import { useEffect, useRef } from 'react';
import { Icon } from '../../components/Icon';
import { Menu } from '../../components/ui/Menu';
import { useToast } from '../../components/Toast';
import { selectVendor, setAllChecked, toggleChecked, useVendorStore, useVisibleVendors } from '../../store/vendorStore';
import { AgingPill, iconBtn, money } from './parts';

/** `inspectorOpen` hides the secondary columns at ≥1536px, where the wide detail pane sits beside the table. */
export function VendorTable({ onOpen, inspectorOpen }: { onOpen: () => void; inspectorOpen: boolean }) {
  const { toast } = useToast();
  const rows = useVisibleVendors();
  const selected = useVendorStore((s) => s.selected);
  const checked = useVendorStore((s) => s.checked);

  const allOn = rows.length > 0 && rows.every((v) => checked.has(v.id));
  const someOn = !allOn && rows.some((v) => checked.has(v.id));
  const master = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (master.current) master.current.indeterminate = someOn;
  }, [someOn]);

  const extra = inspectorOpen ? 'hidden lg:table-cell 2xl:hidden' : '';

  return (
    <>
      <div className="overflow-x-auto border-t border-border-hairline">
        <table className="w-full min-w-[640px] text-left t-cap">
          <thead className="bg-surface-container-low text-text-subtle uppercase tracking-wider t-meta">
            <tr>
              <th className="py-2.5 pl-4 lg:pl-8 pr-2 w-10">
                <input
                  ref={master}
                  type="checkbox"
                  aria-label="Select all vendors"
                  checked={allOn}
                  onChange={(e) => setAllChecked(rows.map((v) => v.id), e.target.checked)}
                  className="w-4 h-4 accent-[#0A0A0B] cursor-pointer"
                />
              </th>
              <th className="py-2.5 px-3 font-medium">Vendor</th>
              <th className={`py-2.5 px-3 font-medium ${extra}`}>Primary contact</th>
              <th className={`py-2.5 px-3 font-medium ${extra}`}>Terms &amp; payout</th>
              <th className="py-2.5 px-3 font-medium text-right">Balance</th>
              <th className="py-2.5 px-3 font-medium">Status</th>
              <th className="py-2.5 pl-3 pr-4 lg:pr-8 w-28"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="text-text-primary divide-y divide-border-hairline">
            {rows.map((v) => (
              <tr
                key={v.id}
                onClick={() => { selectVendor(v.id); onOpen(); }}
                className={`cursor-pointer transition-colors ${selected === v.id ? 'bg-surface-hover' : 'hover:bg-surface-hover/40'} ${v.active ? '' : 'opacity-60'}`}
              >
                <td className="py-3 pl-4 lg:pl-8 pr-2" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    aria-label={`Select ${v.name}`}
                    checked={checked.has(v.id)}
                    onChange={() => toggleChecked(v.id)}
                    className="w-4 h-4 accent-[#0A0A0B] cursor-pointer"
                  />
                </td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center t-meta font-bold shrink-0">{v.initials}</span>
                    <span className="min-w-0">
                      <span className="block t-label">{v.name}</span>
                      <span className="block t-meta text-text-subtle">{v.id} · {v.category}</span>
                    </span>
                  </div>
                </td>
                <td className={`py-3 px-3 ${extra}`}>
                  <div className="font-medium">{v.contact}</div>
                  <div className="text-text-subtle">{v.email}</div>
                </td>
                <td className={`py-3 px-3 ${extra}`}>
                  <div className="font-medium">{v.terms}</div>
                  <div className="text-text-muted">{v.payout}</div>
                </td>
                <td className="py-3 px-3 text-right">
                  <div className="t-label font-semibold tabular-nums">{money(v.balance)}</div>
                  {v.balance < 0 && <div className="t-meta text-text-subtle">Vendor credit</div>}
                </td>
                <td className="py-3 px-3"><AgingPill v={v} note /></td>
                <td className="py-2 pl-3 pr-4 lg:pr-8" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-end gap-0.5">
                    <button type="button" title="Create bill" aria-label={`Create bill for ${v.name}`} className={iconBtn} onClick={() => toast(`New bill · ${v.name}`)}>
                      <Icon name="receipt_long" className="text-[18px]" />
                    </button>
                    <button type="button" title="Pay vendor" aria-label={`Pay ${v.name}`} className={iconBtn} onClick={() => toast(`Pay vendor · ${v.name}`)}>
                      <Icon name="payments" className="text-[18px]" />
                    </button>
                    <Menu
                      label={`Options for ${v.name}`}
                      triggerClassName={iconBtn}
                      trigger={<Icon name="more_vert" className="text-[18px]" />}
                      items={[
                        { label: 'Edit vendor', icon: 'edit', onSelect: () => toast(`Edit · ${v.name}`) },
                        { label: 'Request statement', icon: 'mark_email_read', onSelect: () => toast(`Statement requested · ${v.name}`) },
                        { label: v.active ? 'Mark inactive' : 'Mark active', icon: 'block', divider: true, danger: v.active, onSelect: () => toast(`${v.name} marked ${v.active ? 'inactive' : 'active'}`) },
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
          <p className="mt-3 t-label">No vendors match</p>
          <p className="t-cap text-text-muted">Try another view or clear the filters.</p>
        </div>
      )}

      <div className="px-4 sm:px-6 lg:px-8 py-3 bg-surface-container-low border-t border-border-hairline t-cap text-text-muted">
        Showing <b className="text-text-primary">{rows.length}</b> vendor{rows.length === 1 ? '' : 's'}
      </div>
    </>
  );
}
