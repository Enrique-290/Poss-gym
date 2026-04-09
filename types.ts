export type MemberStatus = 'active' | 'inactive';
export type PaymentMethod = 'efectivo' | 'tarjeta' | 'transferencia' | 'otro';
export type MembershipStatus = 'activa' | 'vencida' | 'próxima a vencer';

export interface MembershipPlan {
  id: string;
  name: string;
  durationInDays: number;
  price: number;
  description?: string;
  color?: string;
}

export interface MemberMembership {
  id: string;
  planId: string;
  memberId: string;
  memberName: string;
  planName: string;
  startDate: string;
  endDate: string;
  price: number;
  status: MembershipStatus;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: MemberStatus;
  lastCheckIn: string;
  joinDate: string;
  avatar: string;
  notes?: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  cost?: number;
  category: string;
  stock: number;
  minStock: number;
  description?: string;
  image: string;
}

export interface SaleItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  type: 'product' | 'plan';
}

export interface Sale {
  id: string;
  items: SaleItem[];
  total: number;
  date: string;
  memberId: string | null;
  memberName: string; // Snapshot of member name at time of sale
  paymentMethod: PaymentMethod;
  sessionId: string | null;
}

export type CashStatus = 'open' | 'closed';

export interface CashSession {
  id: string;
  openingDate: string;
  closingDate?: string;
  initialAmount: number;
  totalSales: number;
  salesByMethod: Record<PaymentMethod, number>;
  status: CashStatus;
  salesCount: number;
}

export interface BusinessSettings {
  name: string;
  slogan?: string;
  phone: string;
  email: string;
  address: string;
  currency: string;
  alias?: string;
  logo?: string; // Base64 string
}

export interface ThemeSettings {
  primaryColor: string;
  secondaryColor: string;
  darkMode: boolean;
}

export interface TicketSettings {
  footerMessage: string;
  showLogo: boolean;
  showAddress: boolean;
  showPhone: boolean;
}

export interface AppSettings {
  business: BusinessSettings;
  theme: ThemeSettings;
  ticket: TicketSettings;
}

export interface DashboardMetrics {
  periodTotal: number;
  periodCount: number;
  overallTotal: number;
  totalClients: number;
  totalProducts: number;
  activeMemberships: number;
  lowStockCount: number;
  outOfStockCount: number;
}

export interface PaymentSummary {
  method: PaymentMethod;
  amount: number;
  percentage: number;
}

export interface DashboardAlert {
  type: 'error' | 'warning' | 'info';
  message: string;
  icon: any;
  color: string;
  bg: string;
}

export interface BackupMeta {
  version: string;
  createdAt: string;
  app: string;
}

export interface BackupData {
  meta: BackupMeta;
  members: Member[];
  memberships: MemberMembership[];
  plans: MembershipPlan[];
  products: Product[];
  categories: Category[];
  sales: Sale[];
  cashSessions: CashSession[];
  settings: AppSettings;
}

export interface ImportValidationResult {
  isValid: boolean;
  error?: string;
  data?: BackupData;
}
