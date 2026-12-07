import { LOGO_URL, NAV } from '../data/invoices';
import { Overlay, usePanelDrag } from '../hooks/useOverlay';
import { Icon } from './Icon';

interface Props {
  overlay: Overlay;
  active: string;
  onNavigate: (label: string) => void;
}

export function Drawer({ overlay, active, onNavigate }: Props) {
  usePanelDrag(overlay, 'x');
  const { open, setOpen, panelRef, scrimRef } = overlay;

  return (
    <>
      <div
        ref={scrimRef}
        className={`overlay-scrim fixed inset-0 bg-black/40 z-40 ${open ? 'open' : ''}`}
        onClick={() => setOpen(false)}
      />
      <div
        ref={panelRef}
        id="drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Main navigation"
        className={`drawer-panel fixed top-0 left-0 bottom-0 w-[84%] max-w-[320px] bg-white z-50 flex flex-col ${open ? 'open' : ''}`}
      >
        <div className="h-16 px-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <img alt="Books logo" width={32} height={32} className="h-8 w-auto object-contain" src={LOGO_URL} />
            <span className="t-title text-text-primary tracking-tight">Books</span>
            <span className="t-meta px-1.5 py-0.5 rounded bg-surface-container-high uppercase">Enterprise</span>
          </div>
          <button type="button" onClick={() => setOpen(false)} className="tap flex items-center justify-center rounded-lg pressable" aria-label="Close menu">
            <Icon name="close" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5">
          {NAV.map((section, i) => (
            <div key={section.heading ?? i} className={section.heading ? '' : i > 0 ? 'pt-2' : ''}>
              {section.heading && (
                <p className="t-meta uppercase tracking-wider text-text-subtle px-3 pt-4 pb-1">{section.heading}</p>
              )}
              {section.items.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  aria-current={active === item.label ? 'page' : undefined}
                  className={`navlink ${active === item.label ? 'active' : ''}`}
                  onClick={() => onNavigate(item.label)}
                >
                  <Icon name={item.icon} />
                  {item.label}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="p-2 shrink-0" style={{ paddingBottom: 'calc(.5rem + var(--safe-b))' }}>
          <div className="flex items-center justify-between px-3 min-h-[48px] bg-surface-container-low rounded-lg">
            <span className="flex items-center gap-2 t-cap font-medium text-text-primary">
              <Icon name="monetization_on" className="text-[18px] text-text-subtle" />
              USD ($)
            </span>
            <span className="t-meta px-1.5 py-0.5 rounded bg-surface-container-highest">Pro Plan</span>
          </div>
          <button type="button" className="navlink mt-1">
            <Icon name="help" />
            Help &amp; Support
          </button>
        </div>
      </div>
    </>
  );
}
