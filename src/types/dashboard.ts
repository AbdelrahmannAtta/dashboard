export type Localized = {
  ar: string;
  en: string;
};

export type Trend = "up" | "down" | "flat";
export type Currency = string;
export type IsoDate = string;

export type CountStat = {
  value: number;
  previousValue: number;
  changePercent: number;
  trend: Trend;
};

export type MoneyStat = CountStat & {
  currency: Currency;
};

export type Paginated<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type CompanyStatus = "active" | "trial" | "expired" | "suspended";

export type CompanyListItem = {
  companyId: string;
  companyName: Localized;
  branchId: string;
  branchName: Localized;
  city: Localized;
  status: CompanyStatus;
  enabled: boolean;
  subscriptionEndsAt: IsoDate | null;
  createdAt: IsoDate;
};

export interface OverviewStatsResponse {
  totalCompanies: CountStat;
  activeSubscriptions: CountStat;
  monthlyRevenue: MoneyStat;
  annualRevenue: MoneyStat;
  expiringSoon: CountStat;
  totalQrScans: CountStat;
  loyaltyCustomers: CountStat;
  generatedAt: IsoDate;
}

export type RevenueDateRange = "6m" | "12m" | "ytd";

export interface OverviewRevenuePoint {
  month: string;
  totalRevenue: number;
  currency: Currency;
}

export interface OverviewRevenueResponse {
  period: RevenueDateRange;
  currency: Currency;
  points: OverviewRevenuePoint[];
}

export interface OverviewSubscriptionsResponse {
  counts: {
    active: number;
    trial: number;
    expired: number;
    suspended: number;
  };
  total: number;
}

export type QrScanDateRange = "7d" | "30d" | "90d";
export type QrScanSort = "most" | "least";

export interface QrScanListItem {
  companyId: string;
  companyName: Localized;
  branchId: string;
  branchName: Localized;
  totalQrScans: number;
  scanGrowthPercent: number;
  lastScanDate: IsoDate | null;
}

export interface QrScanDailyPoint {
  date: string;
  scans: number;
}

export interface QrScanDetailResponse {
  companyId: string;
  companyName: Localized;
  branchId: string;
  branchName: Localized;
  totalQrScans: number;
  scanGrowthPercent: number;
  lastScanDate: IsoDate | null;
  period: QrScanDateRange;
  daily: QrScanDailyPoint[];
}

export interface QrScansParams {
  search?: string;
  period?: QrScanDateRange;
  sort?: QrScanSort;
  page?: number;
  limit?: number;
}

export interface OverviewBundleResponse {
  stats: OverviewStatsResponse;
  revenue: OverviewRevenueResponse;
  subscriptions: OverviewSubscriptionsResponse;
  qrScans: Paginated<QrScanListItem>;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  type: "warning" | "info" | "success" | "danger";
  createdAt: string;
  read: boolean;
  href?: string;
}
