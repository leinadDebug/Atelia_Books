import {
  AlarmClock, ArrowLeft, Banknote, Bell, BellRing, Bookmark, Calculator, CalendarDays, ChartColumn,
  Check, ChevronDown, ChevronsUpDown, ChevronLeft, ChevronRight, CircleCheck, CircleDollarSign,
  CircleHelp, CirclePlus, Clock, CloudUpload, Download, Ellipsis, EllipsisVertical, Eye, FileDown,
  FileText, Folder, Forward, Landmark, LayoutDashboard, Link2, List, ListFilter, LoaderCircle, Lock,
  Mail, MailCheck, Menu, Package, Paperclip, Pencil, Plus, Printer, Receipt, ReceiptText, RefreshCw,
  Search, Send, Settings, Shield, ShieldCheck, Store, Undo2, Upload, Users, X,
  type LucideIcon,
} from 'lucide-react';

/**
 * Inline SVG icons (no icon-font download, no ligature-text flash on slow networks).
 * Keys keep the Material Symbols names used across the app.
 */
const ICONS: Record<string, LucideIcon> = {
  account_balance: Landmark,
  add: Plus,
  add_circle: CirclePlus,
  alarm: AlarmClock,
  analytics: ChartColumn,
  arrow_back: ArrowLeft,
  autorenew: RefreshCw,
  assignment_return: Undo2,
  attach_file: Paperclip,
  bookmark_border: Bookmark,
  calculate: Calculator,
  calendar_month: CalendarDays,
  calendar_today: CalendarDays,
  check: Check,
  check_circle: CircleCheck,
  cloud_upload: CloudUpload,
  chevron_left: ChevronLeft,
  chevron_right: ChevronRight,
  close: X,
  dashboard: LayoutDashboard,
  description: FileText,
  download: Download,
  edit: Pencil,
  expand_more: ChevronDown,
  filter_list: ListFilter,
  format_list_bulleted: List,
  forward_to_inbox: Forward,
  folder: Folder,
  group: Users,
  help: CircleHelp,
  help_outline: CircleHelp,
  inventory_2: Package,
  link: Link2,
  lock: Lock,
  mail: Mail,
  mark_email_read: MailCheck,
  menu: Menu,
  monetization_on: CircleDollarSign,
  more_horiz: Ellipsis,
  more_vert: EllipsisVertical,
  note_add: FileText,
  notifications: Bell,
  notifications_active: BellRing,
  payments: Banknote,
  picture_as_pdf: FileDown,
  print: Printer,
  progress_activity: LoaderCircle,
  receipt: Receipt,
  receipt_long: ReceiptText,
  refresh: RefreshCw,
  schedule: Clock,
  security: Shield,
  settings: Settings,
  search: Search,
  send: Send,
  store: Store,
  task_alt: CircleCheck,
  unfold_more: ChevronsUpDown,
  upload: Upload,
  verified_user: ShieldCheck,
  visibility: Eye,
};

interface Props {
  name: string;
  /** Size with `text-[20px]`; colour with a text colour class. Defaults to 24px. */
  className?: string;
}

export function Icon({ name, className = '' }: Props) {
  const Cmp = ICONS[name];
  if (!Cmp) return null;
  return <Cmp className={`icon ${className}`} strokeWidth={1.75} aria-hidden="true" focusable="false" />;
}
