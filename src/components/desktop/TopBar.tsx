import { useCallback, useEffect, useRef, useState } from 'react';
import { AVATAR_URL } from '../../data/chrome';
import { openNewBill } from '../../features/bills/store';
import { openNewInvoice, openNewSalesOrder } from '../../features/invoices/store';
import { Icon } from '../Icon';
import { OrganizationSwitcher } from '../OrganizationSwitcher';
import { MenuPanel, useDismiss } from '../ui/Popover';

export function TopBar() {
  const searchRef = useRef<HTMLInputElement>(null);
  const [newMenu, setNewMenu] = useState(false);
  const newMenuRef = useRef<HTMLDivElement>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const closeNewMenu = useCallback(() => setNewMenu(false), []);
  const closeProfile = useCallback(() => setProfileOpen(false), []);
  useDismiss(newMenu, closeNewMenu, newMenuRef);
  useDismiss(profileOpen, closeProfile, profileRef);

  // ⌘K / Ctrl+K focuses global search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className="h-16 shrink-0 bg-white/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] flex items-center justify-between gap-4 px-6 relative z-40">
      <div className="flex items-center gap-4 min-w-0">
        <OrganizationSwitcher />

        <div className="relative w-72 xl:w-80 min-w-0">
          <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-text-subtle pointer-events-none" />
          <input
            ref={searchRef}
            type="search"
            className="field w-full bg-surface-container-low text-text-primary placeholder:text-text-subtle pl-9 pr-3 py-2 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-focus-ring/20 transition-all"
            placeholder="Search invoices, contacts (⌘K)"
            aria-label="Search"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div ref={newMenuRef} className="relative">
          <button
            type="button"
            className="btn btn-primary !min-h-[36px]"
            onClick={() => setNewMenu((v) => !v)}
            aria-expanded={newMenu}
            aria-haspopup="menu"
          >
            <Icon name="add" className="text-[18px]" />
            New
            <Icon name="expand_more" className={`text-[16px] transition-transform ${newMenu ? 'rotate-180' : ''}`} />
          </button>
          {newMenu && (
            <MenuPanel label="Create new document" className="right-0 top-full mt-1.5 w-48">
              <button
                type="button"
                className="w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-surface-hover t-cap text-text-primary"
                onClick={() => { setNewMenu(false); openNewInvoice(); }}
              >
                <Icon name="receipt_long" className="text-[18px] text-text-subtle" />
                New Invoice
              </button>
              <button type="button" className="w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-surface-hover t-cap text-text-primary" onClick={() => { setNewMenu(false); openNewSalesOrder(); }}>
                <Icon name="shopping_bag" className="text-[18px] text-text-subtle" />
                New Order
              </button>
              <button
                type="button"
                className="w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-surface-hover t-cap text-text-primary"
                onClick={() => { setNewMenu(false); openNewBill(); }}
              >
                <Icon name="description" className="text-[18px] text-text-subtle" />
                New Bill
              </button>
            </MenuPanel>
          )}
        </div>
        <button type="button" className="tap relative flex items-center justify-center rounded-lg text-text-muted pressable" aria-label="Notifications">
          <Icon name="notifications" className="text-[20px]" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-text-primary ring-2 ring-white" />
        </button>
        <button type="button" className="tap flex items-center justify-center rounded-lg text-text-muted pressable" aria-label="Settings">
          <Icon name="settings" className="text-[20px]" />
        </button>
        <div ref={profileRef} className="relative">
          <button type="button" onClick={() => setProfileOpen((open) => !open)} className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg pressable text-left" aria-label="Profile: Sarah Jenkins" aria-expanded={profileOpen} aria-haspopup="dialog">
            <img alt="" width={32} height={32} className="w-8 h-8 rounded-full object-cover" src={AVATAR_URL} />
            <span className="hidden xl:flex flex-col">
              <span className="t-label text-text-primary leading-tight">Sarah Jenkins</span>
              <span className="t-meta text-text-muted">Controller</span>
            </span>
          </button>
          {profileOpen && <MenuPanel label="User profile" className="right-0 top-full mt-2 w-72">
            <div className="flex items-center gap-3 px-3 py-3">
              <img alt="" width={40} height={40} className="h-10 w-10 rounded-full object-cover" src={AVATAR_URL} />
              <div className="min-w-0"><p className="truncate t-label font-semibold text-text-primary">Sarah Jenkins</p><p className="truncate t-meta text-text-muted">sarah.jenkins@acme.example</p></div>
            </div>
            <div className="border-t border-border-hairline px-3 py-3">
              <p className="t-meta uppercase tracking-wide text-text-subtle">Role</p><p className="mt-1 t-cap text-text-primary">Controller · Organization owner</p>
            </div>
            <button type="button" className="w-full rounded-lg px-3 py-2 text-left t-cap text-text-primary hover:bg-surface-hover" onClick={() => setProfileOpen(false)}>Close profile</button>
          </MenuPanel>}
        </div>
      </div>
    </header>
  );
}
