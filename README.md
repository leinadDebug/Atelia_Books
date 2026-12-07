# Books · Invoices — responsive React + TypeScript

One app, two layouts: the **mobile experience below 1024px** and a **desktop split-pane from 1024px up**.
Both read and write a single shared store and reuse the same animation hooks, so filter, selection, the open
invoice, its tab and status changes survive resizing across the breakpoint.

## Run

```bash
npm install
npm run dev        # http://localhost:5173 (also on your LAN — open it on a phone)
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build
```

Requires Node 18+.

## Stack

Vite · React 18 · TypeScript (strict) · Tailwind CSS 3 (compiled locally, no CDN) · lucide-react (inline SVG icons) · Inter (self-hosted via `@fontsource-variable/inter`).

## Structure

```
src/
  App.tsx                    picks the layout: useIsDesktop() ? <DesktopApp/> : <MobileApp/>
  MobileApp.tsx              (< 1024px) screen transition, drawer, sheet, gestures
  DesktopApp.tsx             (>= 1024px) sidebar + top bar + command bar + list/detail split pane
  main.tsx                   entry (ToastProvider + App)
  index.css                  Tailwind layers, type-scale variables, component/motion CSS, desktop overrides
  types.ts                   Invoice, Status, Filter
  data/invoices.ts           sample data, filter metadata, nav, detail sample, tab labels
  store/
    invoiceStore.ts          THE shared store (useSyncExternalStore, no dependency): invoices, filter,
                             selection, activeId, activeNav, detailTab, stagger/count replay keys + actions
    useInvoiceActions.ts     actions that also toast (remind, markPaid + undo, bulkSend, refresh)
  lib/motion.ts              easing, reduced-motion-safe animate(), haptics, money format
  hooks/                     shared by both layouts
    useMediaQuery.ts         useIsDesktop (the 1024px switch)
    useStaggerIn.ts          staggered list entrance
    useBadgePop.ts           status badge bounce
    usePanelSwap.ts          fade/slide when a panel's key changes (tab / invoice)
    useSendEmail.ts          sending → sent flow
    useCountUp.ts · useRipple.ts
    mobile-only: useOverlay · useEdgeSwipe · usePullToRefresh · useHideOnScroll
  components/
    shared:   Icon · Toast · BulkBar · DetailPanels (payments / audit / files)
    mobile:   Header · Drawer · ViewSheet · ListScreen · InvoiceRow · DetailScreen · DetailBar
    desktop/: Sidebar · TopBar · CommandBar · DesktopList · DesktopRow · DetailPane · DocumentPreview · Menu
```

## Responsive behaviour

- **< 1024px** — original mobile UI (list ↔ detail screens, swipe rows, drawer, bottom sheet, pull-to-refresh).
- **1024–1279px** — split pane with an icon-only sidebar rail; Import/Export and the detail toolbar go icon-only.
- **≥ 1280px** — full labelled sidebar and full-width toolbar labels (Edit/Share/PDF labels return at 1536px).
- Desktop adds: independent scrolling panes, ↑/↓ to move through the list, ⌘/Ctrl+K to focus search,
  view dropdown, "More" menu (Send reminder / Mark as paid), refresh button (replaces pull-to-refresh),
  bulk bar centred on the content area.
- Resizing across 1024px swaps layouts live; the mobile layout cleans up its global side effects on unmount.

## Type scale

Sizes are CSS variables in `index.css` (`--fs-body`, `--fs-cap`, `--fs-title`, `--fs-label`, `--fs-meta`, `--fs-h2`, `--fs-ui`).
Mobile is compact (body 14px, caption 12px, title 15px, h2 ≈16–18px); the `@media (min-width:1024px)` block restores the
larger desktop sizes. Text inputs stay at 16px on mobile (`--fs-input`) so iOS Safari doesn't zoom on focus.

## Interactions

- Slide transition between list and detail; edge-swipe or browser back returns
- Draggable side drawer and bottom sheet (follow the finger, velocity-aware snap)
- Swipe an invoice row left for **Remind** / **Paid** (Paid has Undo)
- Multi-select with a bulk action bar; pull-to-refresh; stagger-in lists; count-up totals
- Header hide/show on scroll, ripples, haptic ticks (where supported)
- All motion is skipped when the OS "reduce motion" setting is on

## Notes

- Search fields are visual only (as before).
- Data is static sample data in `src/data/invoices.ts`; Send Email / Remind / Bulk Send only show a confirmation toast. Wire them to your API in `store/useInvoiceActions.ts`.
- The detail body (issuer, line items, totals) is one sample invoice shown for every row; header, amounts and status follow the selected invoice.
- Filter counts (124 / 14 / 4 / 8 / 98) are static server-style numbers; they don't recalculate when you mark an invoice paid.
