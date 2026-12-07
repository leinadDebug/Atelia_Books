import DesktopApp from './DesktopApp';
import { useIsDesktop } from './hooks/useMediaQuery';
import MobileApp from './MobileApp';

/**
 * One responsive app: the mobile experience below 1024px, the desktop split-pane from 1024px up.
 * Home is the invoices workspace. Creating an invoice (`screen === 'new-invoice'`) is a separate
 * screen, opened from New Invoice, and is not the homepage.
 * Both layouts read/write the same store (src/features/invoices/store.ts), so filter, selection, the open
 * invoice, its tab, and the create-invoice screen survive a resize across the breakpoint.
 */
export default function App() {
  return useIsDesktop() ? <DesktopApp /> : <MobileApp />;
}
