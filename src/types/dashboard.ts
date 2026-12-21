import type { PaginationParams } from "./api";

export interface DashboardOverview {
  totalCompanies: number;
  activeSubscriptions: number;
  monthlyRevenue: number;
  annualRevenue: number;
  expiringSubscriptions: number;
  totalQrScans: number;
  totalLoyaltyCustomers: number;
  currency: string;
  comparisons?: {
    totalCompaniesDelta?: number;
    activeSubscriptionsDelta?: number;
    monthlyRevenueDelta?: number;
    annualRevenueDelta?: number;
    totalQrScansDelta?: number;
    totalLoyaltyCustomersDelta?: number;
  };
}

export type RevenueDateRange = "6m" | "12m" | "ytd";

export interface MonthlyRevenuePoint {
  month: string;
  revenue: number;
}

export interface RevenueResponse {
  data: MonthlyRevenuePoint[];
  currency: string;
  range: RevenueDateRange;
}

export interface SubscriptionStatusSummary {
  active: number;
  trial: number;
  expired: number;
  suspended: number;
}

export type QrScanDateRange = "7d" | "30d" | "90d" | "all";

export interface QrScanItem {
  companyId: string;
  companyName: string;
  companyLogo: string | null;
  totalScans: number;
  branchName: string | null;
  trendDelta?: number;
  lastScanAt: string | null;
}

export interface QrScansParams extends PaginationParams {
  search?: string;
  sortBy?: "scans_desc" | "scans_asc" | "name_asc";
  dateRange?: QrScanDateRange;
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
