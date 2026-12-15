import { useEffect, useRef, useState } from 'react';
import { AVATAR_URL } from '../data/chrome';
import { animate } from '../lib/motion';
import { Icon } from './Icon';
import { OrganizationSwitcher } from './OrganizationSwitcher';

export function Header({ onMenu, menuOpen }: { onMenu: () => void; menuOpen: boolean }) {
  const [searching, setSearching] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!searching || !barRef.current) return;
    animate(barRef.current, [{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 220 });
    inputRef.current?.focus();
  }, [searching]);

  const closeSearch = () => {
    const el = barRef.current;
    if (!el) return setSearching(false);
    animate(el, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-10px)' }], { duration: 160 }).finished.then(() =>
      setSearching(false),
    );
  };

  return (
    <header
      id="appHeader"
      className="fixed top-0 inset-x-0 z-40 bg-white/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"
      style={{ height: 'var(--header-h)' }}
    >
      <div className="h-full flex items-center gap-1 px-2">
        <button
          type="button"
          onClick={onMenu}
          className="tap flex items-center justify-center rounded-lg text-text-primary pressable"
          aria-label="Open menu"
          aria-controls="drawer"
          aria-expanded={menuOpen}
        >
          <Icon name="menu" />
        </button>

        <div className="min-w-0 flex-1">
          <OrganizationSwitcher compact />
        </div>

        <button
          type="button"
          onClick={() => setSearching(true)}
          className="tap flex items-center justify-center rounded-lg text-text-muted pressable"
          aria-label="Search"
        >
          <Icon name="search" />
        </button>

        <button type="button" className="tap relative flex items-center justify-center rounded-lg text-text-muted pressable" aria-label="Notifications">
          <Icon name="notifications" />
          <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-text-primary ring-2 ring-white" />
        </button>

        <div className="relative">
          <button type="button" onClick={() => setProfileOpen((open) => !open)} className="tap flex items-center justify-center rounded-full pressable" aria-label="Profile: Sarah Jenkins" aria-expanded={profileOpen} aria-haspopup="dialog">
            <img alt="" width={32} height={32} className="w-8 h-8 rounded-full object-cover" src={AVATAR_URL} />
          </button>
          {profileOpen && <section role="dialog" aria-label="User profile" className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-border-hairline bg-white p-4 shadow-xl">
            <div className="flex items-center gap-3"><img alt="" width={40} height={40} className="h-10 w-10 rounded-full object-cover" src={AVATAR_URL} /><div className="min-w-0"><p className="truncate t-label font-semibold text-text-primary">Sarah Jenkins</p><p className="truncate t-meta text-text-muted">sarah.jenkins@acme.example</p></div></div>
            <p className="mt-3 border-t border-border-hairline pt-3 t-cap text-text-primary">Controller · Organization owner</p>
            <button type="button" className="mt-3 min-h-10 w-full rounded-lg bg-surface-container-low t-cap text-text-primary" onClick={() => setProfileOpen(false)}>Close profile</button>
          </section>}
        </div>
      </div>

      {searching && (
        <div ref={barRef} className="absolute inset-0 bg-white flex items-center gap-1 px-2">
          <button type="button" onClick={closeSearch} className="tap flex items-center justify-center rounded-lg pressable" aria-label="Close search">
            <Icon name="arrow_back" />
          </button>
          <input
            ref={inputRef}
            type="search"
            inputMode="search"
            enterKeyHint="search"
            className="flex-1 min-h-[48px] bg-surface-container-low rounded-lg px-4 outline-none field text-text-primary placeholder:text-text-subtle focus:ring-2 focus:ring-focus-ring/30"
            placeholder="Search transactions, contacts, invoices"
          />
        </div>
      )}
    </header>
  );
}
