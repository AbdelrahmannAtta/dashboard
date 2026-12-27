"use client";

import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "@/services/api/dashboard.api";
import type {
  CompanyStatus,
  OverviewRevenueResponse,
  Paginated,
  QrScanDateRange,
  QrScanListItem,
  QrScansParams,
  RevenueDateRange,
} from "@/types/dashboard";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  bundle: () => [...dashboardKeys.all, "bundle"] as const,
  stats: () => [...dashboardKeys.all, "stats"] as const,
  revenue: (period: RevenueDateRange) =>
    [...dashboardKeys.all, "revenue", period] as const,
  subscriptionStatus: () =>
    [...dashboardKeys.all, "subscription-status"] as const,
  subscriptionsByStatus: (status: CompanyStatus, page: number, limit: number) =>
    [...dashboardKeys.all, "subscriptions-by-status", status, page, limit] as const,
  qrScans: (params: QrScansParams) =>
    [...dashboardKeys.all, "qr-scans", params] as const,
  qrScanDetail: (companyId: string, period: QrScanDateRange) =>
    [...dashboardKeys.all, "qr-scan-detail", companyId, period] as const,
  search: (q: string, page: number, limit: number) =>
    [...dashboardKeys.all, "search", q, page, limit] as const,
};

/**
 * Initial Overview load using `GET /company/overview` (loads stats, 6m revenue, subscriptions, 30d qrScans in one request).
 */
export function useOverviewBundle() {
  return useQuery({
    queryKey: dashboardKeys.bundle(),
    queryFn: ({ signal }) => dashboardApi.getOverviewBundle(signal),
  });
}

/**
 * Only fetches `/company/overview/revenue` when the user switches away from the default `6m` bundle period.
 */
export function useRevenueChart(
  period: RevenueDateRange,
  initialSixMonthData?: OverviewRevenueResponse
) {
  return useQuery({
    queryKey: dashboardKeys.revenue(period),
    queryFn: ({ signal }) => dashboardApi.getRevenue(period, signal),
    initialData:
      period === "6m" && initialSixMonthData ? initialSixMonthData : undefined,
    enabled: period !== "6m",
  });
}

export function useSubscriptionsByStatus(
  status: CompanyStatus | null,
  page = 1,
  limit = 20
) {
  return useQuery({
    queryKey: dashboardKeys.subscriptionsByStatus(status || "active", page, limit),
    queryFn: ({ signal }) =>
      dashboardApi.getSubscriptionsByStatus(status as CompanyStatus, page, limit, signal),
    enabled: Boolean(status),
    placeholderData: (prev) => prev,
  });
}

/**
 * Only fetches `/company/overview/qr-scans` when the user changes search, period, sort, or page
 * away from the default bundle (`period=30d`, `sort=most`, `page=1`, empty search).
 */
export function useQrScansAnalytics(
  params: QrScansParams,
  initialDefaultData?: Paginated<QrScanListItem>
) {
  const isDefaultBundleQuery =
    !params.search &&
    (params.period ?? "30d") === "30d" &&
    (params.sort ?? "most") === "most" &&
    (params.page ?? 1) === 1;

  return useQuery({
    queryKey: dashboardKeys.qrScans(params),
    queryFn: ({ signal }) => dashboardApi.getQrScans(params, signal),
    initialData:
      isDefaultBundleQuery && initialDefaultData ? initialDefaultData : undefined,
    enabled: !isDefaultBundleQuery,
    placeholderData: (previousData) => previousData,
  });
}

export function useQrScanDetail(
  companyId: string | null,
  period: QrScanDateRange = "30d"
) {
  return useQuery({
    queryKey: dashboardKeys.qrScanDetail(companyId || "", period),
    queryFn: ({ signal }) =>
      dashboardApi.getQrScanDetail(companyId as string, period, signal),
    enabled: Boolean(companyId),
  });
}

export function useGlobalSearch(q: string, page = 1, limit = 20, enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.search(q, page, limit),
    queryFn: ({ signal }) => dashboardApi.globalSearch(q, page, limit, signal),
    enabled,
    placeholderData: (prev) => prev,
  });
}
