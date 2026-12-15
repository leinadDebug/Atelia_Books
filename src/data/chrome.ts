export interface NavItem { label: string; icon: string }
export interface NavSection { heading?: string; items: NavItem[] }

export const NAV: NavSection[] = [
  { items: [
    { label: 'Home', icon: 'dashboard' },
    { label: 'Items', icon: 'inventory_2' },
    { label: 'Banking', icon: 'account_balance' },
  ] },
  { heading: 'Sales', items: [
    { label: 'Customers', icon: 'group' },
    { label: 'Invoices', icon: 'receipt_long' },
    { label: 'Sales Orders', icon: 'shopping_bag' },
    { label: 'Payments Received', icon: 'payments' },
    { label: 'Credit Notes', icon: 'assignment_return' },
  ] },
  { heading: 'Purchases', items: [
    { label: 'Vendors', icon: 'store' },
    { label: 'Expenses', icon: 'receipt' },
    { label: 'Bills', icon: 'description' },
  ] },
  { items: [
    { label: 'Time Tracking', icon: 'schedule' },
    { label: 'Approvals', icon: 'fact_check' },
    { label: 'Journal Entries', icon: 'menu_book' },
    { label: 'Accountant', icon: 'calculate' },
    { label: 'Reports', icon: 'analytics' },
    { label: 'Documents', icon: 'folder' },
  ] },
];

export const AVATAR_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBdKr6SDxovWCXADP9Pl8Z7VqLJznex_vYy1Cnkz-77IFy8U8iAAVyiQ8Cq8OJNgZFqfL9b5qMqRnFZvWWALsQB-Ud9_MIiMY4bsuINBFDBsIWA7W3p4LmzjK4iaGvS2ctk7z-8_fF7VWjyCqLnDYpqJ9r-daaNCKuyQyiVBq8YQMEbugsZXMenqUjTFKm2_xHKF_XO45OEWMMHfqoVQXmUWXrLhP87lW_jiZFiKh-U';
export const LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrAplnbYhNeoFX4JosN-RlYdmnLxnsUYaMuOFm0GA0vjogD-tLOdWgAdWTlb3FxQnJDkP0zGhRw9EQJ-S44oHqeiSXWeheZ6GTd22FonIbsx6YXuCBFVccA5EmS8uu7NJ3Do1aqBRnabuw5AxGvDLxFw3d5gAOJgJDPNz-J5ApdH01E1NpuD7h0Olff1oxzk7leT1WriwDWKDz-ZHcu1HQRQC2yB16F-iVL_Gn07tXAx';
