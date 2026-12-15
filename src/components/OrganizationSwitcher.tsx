import { useMemo, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./Icon";
import { MenuPanel, useDismiss } from "./ui/Popover";
import {
  createOrganization,
  joinOrganization,
  selectOrganization,
  useWorkspace,
  validateInvite,
} from "../features/organizations/store";

type SetupMode = "create" | "join";

export function OrganizationSwitcher({ compact = false }: { compact?: boolean }) {
  const organizations = useWorkspace((state) => state.organizations);
  const activeId = useWorkspace((state) => state.activeOrganizationId);
  const active = organizations.find((organization) => organization.id === activeId) ?? organizations[0];
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<SetupMode | null>(null);
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const closeMenu = () => setOpen(false);
  useDismiss(open, closeMenu, menuRef);
  const inviteMatch = useMemo(() => validateInvite(inviteCode), [inviteCode]);

  const showSetup = (nextMode: SetupMode) => {
    setError("");
    setNotice("");
    setInviteCode("");
    setOpen(false);
    setMode(nextMode);
  };

  const submitCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const result = createOrganization({
      name: String(data.get("company") ?? ""),
      industry: String(data.get("industry") ?? ""),
      country: String(data.get("country") ?? ""),
      currency: String(data.get("currency") ?? "USD ($)"),
    });
    if (!result.ok) return setError(result.message);
    setMode(null);
    setNotice(`${result.organization.name} is now the active demo workspace.`);
    window.setTimeout(() => setNotice(""), 4200);
  };

  const submitJoin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = joinOrganization(inviteCode);
    if (!result.ok) return setError(result.message);
    setMode(null);
    setNotice(`Joined ${result.organization.name} as ${result.role} in this demo.`);
    window.setTimeout(() => setNotice(""), 4200);
  };

  return (
    <div className="relative min-w-0" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={`flex min-w-0 items-center gap-2 rounded-lg px-2 py-1.5 text-left pressable ${compact ? "w-full" : ""}`}
        aria-label={`Switch organization. Active: ${active.name}`}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="flex min-w-0 flex-col">
          <span className="flex min-w-0 items-center gap-1">
            <span className="t-label truncate text-text-primary">{active.name}</span>
            <Icon name="expand_more" className="shrink-0 text-[18px] text-text-subtle" />
          </span>
          <span className="t-meta truncate text-text-muted">ID: {active.id}</span>
        </span>
      </button>

      {open && (
        <MenuPanel label="Organization switcher" className={`top-full mt-1.5 w-72 ${compact ? "left-0" : "left-0"}`}>
          <p className="px-3 py-2 t-meta uppercase tracking-wide text-text-subtle">Your demo workspaces</p>
          <div className="max-h-52 overflow-y-auto">
            {organizations.map((organization) => (
              <button
                key={organization.id}
                type="button"
                role="menuitemradio"
                aria-checked={organization.id === active.id}
                className="flex min-h-12 w-full items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-surface-hover"
                onClick={() => { selectOrganization(organization.id); setOpen(false); }}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate t-label text-text-primary">{organization.name}</span>
                  <span className="block t-meta text-text-muted">{organization.id} · {organization.role}</span>
                </span>
                {organization.id === active.id && <Icon name="check" className="text-[18px] text-text-primary" />}
              </button>
            ))}
          </div>
          <div className="my-1 border-t border-border-hairline" />
          <button type="button" role="menuitem" className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-left t-cap text-text-primary hover:bg-surface-hover" onClick={() => showSetup("create")}>
            <Icon name="add" className="text-[18px]" /> Create organization
          </button>
          <button type="button" role="menuitem" className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-left t-cap text-text-primary hover:bg-surface-hover" onClick={() => showSetup("join")}>
            <Icon name="group_add" className="text-[18px]" /> Join with invite code
          </button>
          <p className="mx-2 mb-2 mt-1 rounded-lg bg-surface-container-low px-3 py-2 t-meta leading-relaxed text-text-muted">
            Demo only: workspaces and sample records are stored in this browser, not protected or isolated by a server.
          </p>
        </MenuPanel>
      )}

      {mode && createPortal(
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setMode(null); }}>
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="org-setup-title"
            className="max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl border border-border-hairline bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-6"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="t-meta uppercase tracking-widest text-text-subtle">Workspace setup · local demo</p>
                <h2 id="org-setup-title" className="mt-1 t-h2 text-text-primary">
                  {mode === "create" ? "Create an organization" : "Join an organization"}
                </h2>
                <p className="mt-2 t-cap leading-relaxed text-text-muted">
                  This preview stores organization setup in your browser. It does not create a secure account, invite, or isolated tenant.
                </p>
              </div>
              <button type="button" aria-label="Close organization setup" className="tap flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-text-muted hover:bg-surface-hover" onClick={() => setMode(null)}>
                <Icon name="close" className="text-[20px]" />
              </button>
            </div>

            {mode === "create" ? (
              <form className="flex flex-col gap-4" onSubmit={submitCreate}>
                <label className="flex flex-col gap-1.5 t-cap font-medium text-text-muted">
                  Legal company name *
                  <input autoFocus required name="company" maxLength={100} placeholder="e.g. Acme Corp US" className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary outline-none focus:ring-2 focus:ring-focus-ring/30" />
                </label>
                <label className="flex flex-col gap-1.5 t-cap font-medium text-text-muted">
                  Industry
                  <select name="industry" defaultValue="Software & Technology" className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary outline-none focus:ring-2 focus:ring-focus-ring/30">
                    <option>Software &amp; Technology</option><option>Professional Services</option><option>Retail &amp; E-commerce</option><option>Manufacturing</option><option>Other</option>
                  </select>
                </label>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5 t-cap font-medium text-text-muted">
                    Country
                    <select name="country" defaultValue="United States" className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary outline-none focus:ring-2 focus:ring-focus-ring/30">
                      <option>United States</option><option>Canada</option><option>United Kingdom</option><option>Australia</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5 t-cap font-medium text-text-muted">
                    Base currency
                    <select name="currency" defaultValue="USD ($)" className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary outline-none focus:ring-2 focus:ring-focus-ring/30">
                      <option>USD ($)</option><option>CAD ($)</option><option>GBP (£)</option><option>EUR (€)</option><option>AUD ($)</option>
                    </select>
                  </label>
                </div>
                {error && <p role="alert" className="t-cap text-error">{error}</p>}
                <button type="submit" className="btn btn-primary w-full">Create demo organization</button>
              </form>
            ) : (
              <form className="flex flex-col gap-4" onSubmit={submitJoin}>
                <label className="flex flex-col gap-1.5 t-cap font-medium text-text-muted">
                  Invite code
                  <input autoFocus required value={inviteCode} onChange={(event) => { setInviteCode(event.target.value.toUpperCase().slice(0, 12)); setError(""); }} placeholder="ACME-9942" autoComplete="off" className="field min-h-11 rounded-lg bg-surface-container-low px-3 font-mono uppercase text-text-primary outline-none focus:ring-2 focus:ring-focus-ring/30" />
                </label>
                {inviteCode.trim() && (inviteMatch ? (
                  <div className="rounded-xl border border-border-hairline bg-surface-container-low p-4" aria-live="polite">
                    <p className="t-meta uppercase tracking-wide text-text-subtle">Invitation found in this demo</p>
                    <p className="mt-1 t-label text-text-primary">{inviteMatch.organization.name}</p>
                    <p className="mt-1 t-cap text-text-muted">Role: {inviteMatch.invite.role}</p>
                  </div>
                ) : (
                  <p className="t-cap text-text-muted" aria-live="polite">Try the sample code <strong className="font-mono text-text-primary">ACME-9942</strong>.</p>
                ))}
                {error && <p role="alert" className="t-cap text-error">{error}</p>}
                <button type="submit" className="btn btn-primary w-full">Join demo organization</button>
              </form>
            )}
          </section>
        </div>,
        document.body,
      )}

      {notice && <div role="status" className="fixed bottom-5 left-1/2 z-[90] -translate-x-1/2 rounded-full bg-inverse-surface px-4 py-3 t-cap text-white shadow-xl">{notice}</div>}
    </div>
  );
}
