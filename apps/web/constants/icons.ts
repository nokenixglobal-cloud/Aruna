//======================================================
// apps/web/constants/icons.ts
//======================================================


import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Building2,
  Building,
  Users,
  Users2,
  User,
  Package,
  PackageCheck,
  Boxes,
  ShoppingCart,
  ShoppingBag,
  Wallet,
  DollarSign,
  CreditCard,
  Receipt,
  ReceiptText,
  ClipboardList,
  ClipboardCheck,
  Factory,
  Workflow,
  Calculator,
  Truck,
  Clock,
  Calendar,
  BarChart3,
  PieChart,
  LineChart,
  Settings,
  Cog,
  FileText,
  FileSignature,
  ShieldCheck,
  Shield,
  Rocket,
  Pill,
  HeartPulse,
  Utensils,
  GraduationCap,
  Sprout,
  Home,
  Store,
  Warehouse,
  MapPinned,
  Bell,
  MessageCircle,
  ShoppingBasket,
  Archive,
  Layers,
  Briefcase,
  Landmark,
  HandCoins,
  BadgeDollarSign,
  Wrench,
  Headset,
  Folder,
  FolderTree,
  Database,
  Server,
  Globe,
  Monitor,
  Cpu,
  HardDrive,
  Lock,
  Key,
  Search,
  Filter,
  Eye,
  EyeOff,
  Plus,
  Minus,
  Pencil,
  Trash2,
  Check,
  X,
  ChevronRight,
  ChevronDown,


  // ====================================================
  // ADDITIONAL ICONS
  // ====================================================

  Accessibility,
  Activity,
  AlarmClock,
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  Ambulance,
  Anchor,
  Aperture,
  AppWindow,
  Apple,
  Badge,
  BadgeCheck,
  BadgeInfo,
  Banknote,
  Barcode,
  Battery,
  BatteryCharging,
  Book,
  BookOpen,
  Bookmark,
  BriefcaseBusiness,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  Camera,
  Car,
  ChartBar,
  ChartCandlestick,
  ChartNoAxesColumn,
  ChartNoAxesCombined,
  ChartPie,
  CheckCircle,
  CheckCircle2,
  CircleDollarSign,
  CircleHelp,
  CircleUser,
  Clipboard,
  ClipboardCopy,
  ClipboardPen,
  ClipboardX,
  Cloud,
  CloudDownload,
  CloudUpload,
  Code,
  Code2,
  Coins,
  Command,
  Contact,
  ContactRound,
  Container,
  Copy,
  DatabaseBackup,
  Edit,
  File,
  FileArchive,
  FileBarChart,
  FileCheck,
  FileChartColumn,
  FileClock,
  FileCode,
  FileCog,
  FileDown,
  FileImage,
  FileInput,
  FileKey,
  FileLock,
  FileOutput,
  FilePlus,
  FileSpreadsheet,
  FileStack,
  FileUp,
  FileWarning,
  FileX,
  FolderArchive,
  FolderCheck,
  FolderClock,
  FolderOpen,
  FolderPlus,
  FolderSearch,
  FolderX,
  Gauge,
  Gift,
  GitBranch,
  GitCommit,
  GitMerge,
  GitPullRequest,
  Globe2,
  Heart,
  Hospital,
  Image,
  Info,
  KeyRound,
  Laptop,
  LaptopMinimal,
  Link,
  Link2,
  List,
  ListChecks,
  ListFilter,
  ListTodo,
  LoaderCircle,
  LogIn,
  LogOut,
  Mail,
  MailCheck,
  MailOpen,
  MailPlus,
  MailWarning,
  Map,
  MapPin,
  Menu,
  MessageSquare,
  MessageSquareText,
  MessagesSquare,
  MonitorCheck,
  MonitorCog,
  MonitorDot,
  Moon,
  MoreHorizontal,
  MoreVertical,
  Network,
  Newspaper,
  Notebook,
  NotebookTabs,
  PackageOpen,
  PackagePlus,
  PackageSearch,
  PanelLeft,
  PanelRight,
  Paperclip,
  Pause,
  PauseCircle,
  Pen,
  PenLine,
  Percent,
  Phone,
  PhoneCall,
  PhoneIncoming,
  PhoneOutgoing,
  Play,
  PlayCircle,
  Printer,
  QrCode,
  RefreshCcw,
  RefreshCw,
  Repeat,
  Reply,
  RotateCcw,
  Save,
  ScanBarcode,
  ScanLine,
  Send,
  SendHorizontal,
  Share,
  Share2,
  ShieldAlert,
  ShieldPlus,
  ShieldX,
  Signal,
  SlidersHorizontal,
  Smartphone,
  SmartphoneNfc,
  SortAsc,
  SortDesc,
  Sparkles,
  SquareCheck,
  SquarePen,
  Star,
  Stethoscope,
  Sun,
  Tag,
  Tags,
  Target,
  ThumbsDown,
  ThumbsUp,
  Ticket,
  Timer,
  ToggleLeft,
  ToggleRight,
  Train,
  TrendingDown,
  TrendingUp,
  UserCheck,
  UserCog,
  UserPlus,
  UserRound,
  UserRoundCheck,
  UserRoundPlus,
  UserRoundX,
  UserSearch,
  UserX,
  Video,
  Volume2,
  Wifi,
  WifiOff,
  XCircle,
  XOctagon,
  XSquare,
  Zap,
} from "lucide-react";


/* =====================================================
   MASTER ICON REGISTRY
===================================================== */


export const ICONS: Record<string, LucideIcon> = {


  /* DASHBOARD */
  dashboard: LayoutDashboard,


  /* COMPANY */
  building: Building,
  building2: Building2,
  home: Home,
  store: Store,
  warehouse: Warehouse,
  landmark: Landmark,


  /* USER */
  user: User,
  users: Users,
  users2: Users2,


  /* PRODUCT */
  package: Package,
  "package-check": PackageCheck,
  boxes: Boxes,
  archive: Archive,


  /* SALES */
  "shopping-cart": ShoppingCart,
  "shopping-bag": ShoppingBag,
  "shopping-basket": ShoppingBasket,


  /* FINANCE */
  wallet: Wallet,
  "dollar-sign": DollarSign,
  "credit-card": CreditCard,
  calculator: Calculator,
  "badge-dollar-sign": BadgeDollarSign,
  "hand-coins": HandCoins,


  /* DOCUMENT */
  receipt: Receipt,
  "receipt-text": ReceiptText,
  "file-text": FileText,
  "file-signature": FileSignature,


  /* WORKFLOW */
  workflow: Workflow,
  "clipboard-list": ClipboardList,
  "clipboard-check": ClipboardCheck,


  /* PRODUCTION */
  factory: Factory,
  wrench: Wrench,


  /* LOGISTIC */
  truck: Truck,
  "map-pin": MapPinned,


  /* REPORT */
  "bar-chart": BarChart3,
  "pie-chart": PieChart,
  "line-chart": LineChart,


  /* TIME */
  clock: Clock,
  calendar: Calendar,


  /* SETTING */
  settings: Settings,
  cog: Cog,


  /* SECURITY */
  shield: Shield,
  "shield-check": ShieldCheck,
  lock: Lock,
  key: Key,


  /* SUPPORT */
  headset: Headset,
  bell: Bell,
  chat: MessageCircle,


  /* INDUSTRY */
  pill: Pill,
  "heart-pulse": HeartPulse,
  utensils: Utensils,
  "graduation-cap": GraduationCap,
  sprout: Sprout,


  /* SYSTEM */
  database: Database,
  server: Server,
  globe: Globe,
  monitor: Monitor,
  cpu: Cpu,
  "hard-drive": HardDrive,


  /* FOLDER */
  folder: Folder,
  "folder-tree": FolderTree,


  /* UI */
  rocket: Rocket,
  layers: Layers,
  briefcase: Briefcase,


  /* ACTION */
  plus: Plus,
  minus: Minus,
  pencil: Pencil,
  trash: Trash2,
  check: Check,
  close: X,
  search: Search,
  filter: Filter,
  eye: Eye,
  "eye-off": EyeOff,
  "chevron-right": ChevronRight,
  "chevron-down": ChevronDown,


  /* ====================================================
     ADDITIONAL - GENERAL
  ==================================================== */
  accessibility: Accessibility,
  activity: Activity,
  "alarm-clock": AlarmClock,
  "alert-circle": AlertCircle,
  "alert-octagon": AlertOctagon,
  "alert-triangle": AlertTriangle,
  ambulance: Ambulance,
  anchor: Anchor,
  aperture: Aperture,
  "app-window": AppWindow,
  apple: Apple,

  badge: Badge,
  "badge-check": BadgeCheck,
  "badge-info": BadgeInfo,
  banknote: Banknote,
  barcode: Barcode,
  battery: Battery,
  "battery-charging": BatteryCharging,


  /* BOOK / KNOWLEDGE */
  book: Book,
  "book-open": BookOpen,
  bookmark: Bookmark,
  newspaper: Newspaper,
  notebook: Notebook,
  "notebook-tabs": NotebookTabs,


  /* BUSINESS */
  "briefcase-business": BriefcaseBusiness,
  contact: Contact,
  "contact-round": ContactRound,
  gift: Gift,
  target: Target,
  ticket: Ticket,


  /* CALENDAR */
  "calendar-check": CalendarCheck,
  "calendar-clock": CalendarClock,
  "calendar-days": CalendarDays,
  "calendar-range": CalendarRange,


  /* COMMUNICATION */
  mail: Mail,
  "mail-check": MailCheck,
  "mail-open": MailOpen,
  "mail-plus": MailPlus,
  "mail-warning": MailWarning,
  "message-square": MessageSquare,
  "message-square-text": MessageSquareText,
  "messages-square": MessagesSquare,
  phone: Phone,
  "phone-call": PhoneCall,
  "phone-incoming": PhoneIncoming,
  "phone-outgoing": PhoneOutgoing,
  reply: Reply,
  send: Send,
  "send-horizontal": SendHorizontal,


  /* CHART / ANALYTICS */
  "chart-bar": ChartBar,
  "chart-candlestick": ChartCandlestick,
  "chart-column": ChartNoAxesColumn,
  "chart-combined": ChartNoAxesCombined,
  "chart-pie": ChartPie,
  gauge: Gauge,
  percent: Percent,
  "trending-up": TrendingUp,
  "trending-down": TrendingDown,


  /* CHECK / STATUS */
  "check-circle": CheckCircle,
  "check-circle-2": CheckCircle2,
  "circle-dollar-sign": CircleDollarSign,
  "circle-help": CircleHelp,
  "circle-user": CircleUser,
  info: Info,
  "x-circle": XCircle,
  "x-octagon": XOctagon,
  "x-square": XSquare,


  /* CLIPBOARD */
  clipboard: Clipboard,
  "clipboard-copy": ClipboardCopy,
  "clipboard-pen": ClipboardPen,
  "clipboard-x": ClipboardX,


  /* CLOUD / INFRASTRUCTURE */
  cloud: Cloud,
  "cloud-download": CloudDownload,
  "cloud-upload": CloudUpload,
  "database-backup": DatabaseBackup,
  network: Network,
  signal: Signal,
  wifi: Wifi,
  "wifi-off": WifiOff,


  /* CODE / DEVELOPMENT */
  code: Code,
  "code-2": Code2,
  command: Command,
  "git-branch": GitBranch,
  "git-commit": GitCommit,
  "git-merge": GitMerge,
  "git-pull-request": GitPullRequest,


  /* FINANCE ADDITIONAL */
  coins: Coins,


  /* DOCUMENT ADDITIONAL */
  file: File,
  "file-archive": FileArchive,
  "file-bar-chart": FileBarChart,
  "file-check": FileCheck,
  "file-chart-column": FileChartColumn,
  "file-clock": FileClock,
  "file-code": FileCode,
  "file-cog": FileCog,
  "file-down": FileDown,
  "file-image": FileImage,
  "file-input": FileInput,
  "file-key": FileKey,
  "file-lock": FileLock,
  "file-output": FileOutput,
  "file-plus": FilePlus,
  "file-spreadsheet": FileSpreadsheet,
  "file-stack": FileStack,
  "file-up": FileUp,
  "file-warning": FileWarning,
  "file-x": FileX,


  /* FOLDER ADDITIONAL */
  "folder-archive": FolderArchive,
  "folder-check": FolderCheck,
  "folder-clock": FolderClock,
  "folder-open": FolderOpen,
  "folder-plus": FolderPlus,
  "folder-search": FolderSearch,
  "folder-x": FolderX,


  /* HARDWARE */
  laptop: Laptop,
  "laptop-minimal": LaptopMinimal,
  "monitor-check": MonitorCheck,
  "monitor-cog": MonitorCog,
  "monitor-dot": MonitorDot,
  smartphone: Smartphone,
  "smartphone-nfc": SmartphoneNfc,


  /* HEALTHCARE */
  heart: Heart,
  hospital: Hospital,
  stethoscope: Stethoscope,


  /* IMAGE / MEDIA */
  camera: Camera,
  image: Image,
  video: Video,
  "volume-2": Volume2,


  /* INVENTORY / WAREHOUSE */
  "package-open": PackageOpen,
  "package-plus": PackagePlus,
  "package-search": PackageSearch,
  container: Container,
  "scan-barcode": ScanBarcode,
  "scan-line": ScanLine,


  /* LOCATION / MAP */
  map: Map,
  "map-pin-location": MapPin,
  "globe-2": Globe2,


  /* LOGIN / ACCESS */
  "log-in": LogIn,
  "log-out": LogOut,
  "key-round": KeyRound,


  /* LIST / TASK */
  list: List,
  "list-checks": ListChecks,
  "list-filter": ListFilter,
  "list-todo": ListTodo,


  /* MENU / PANEL */
  menu: Menu,
  "more-horizontal": MoreHorizontal,
  "more-vertical": MoreVertical,
  "panel-left": PanelLeft,
  "panel-right": PanelRight,


  /* PACKAGE / DELIVERY */
  paperclip: Paperclip,
  printer: Printer,
  train: Train,
  car: Car,


  /* PRODUCT / SALES */
  "qr-code": QrCode,
  tag: Tag,
  tags: Tags,


  /* PROJECT / PROCESS */
  "refresh-ccw": RefreshCcw,
  "refresh-cw": RefreshCw,
  repeat: Repeat,
  "rotate-ccw": RotateCcw,
  save: Save,
  "sliders-horizontal": SlidersHorizontal,


  /* SECURITY ADDITIONAL */
  "shield-alert": ShieldAlert,
  "shield-plus": ShieldPlus,
  "shield-x": ShieldX,


  /* SOCIAL / USER ADDITIONAL */
  "user-check": UserCheck,
  "user-cog": UserCog,
  "user-plus": UserPlus,
  "user-round": UserRound,
  "user-round-check": UserRoundCheck,
  "user-round-plus": UserRoundPlus,
  "user-round-x": UserRoundX,
  "user-search": UserSearch,
  "user-x": UserX,


  /* UI / INTERACTION */
  copy: Copy,
  edit: Edit,
  link: Link,
  "link-2": Link2,
  pen: Pen,
  "pen-line": PenLine,
  share: Share,
  "share-2": Share2,
  "sort-asc": SortAsc,
  "sort-desc": SortDesc,
  "square-check": SquareCheck,
  "square-pen": SquarePen,


  /* SYSTEM */
  loader: LoaderCircle,
  pause: Pause,
  "pause-circle": PauseCircle,
  play: Play,
  "play-circle": PlayCircle,
  sparkles: Sparkles,
  star: Star,
  timer: Timer,
  zap: Zap,


  /* THEME */
  moon: Moon,
  sun: Sun,


  /* FEEDBACK */
  "thumbs-up": ThumbsUp,
  "thumbs-down": ThumbsDown,


  /* TOGGLE */
  "toggle-left": ToggleLeft,
  "toggle-right": ToggleRight,

};


/* =====================================================
   HELPER
===================================================== */


export function getIcon(
  name?: string | null,
): LucideIcon | undefined {


  if (!name) return undefined;


  return ICONS[name];


}


/* =====================================================
   OPTIONS
   Untuk dropdown pilih icon di Admin
===================================================== */


export const ICON_OPTIONS =
  Object.entries(ICONS)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, Icon]) => ({
      value: key,
      label: key,
      icon: Icon,
    }));

