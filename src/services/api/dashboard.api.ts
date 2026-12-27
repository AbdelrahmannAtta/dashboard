import { API_ENDPOINTS, isMockMode } from "@/lib/constants";
import { dashboardMockService } from "@/mocks/dashboard.mock";
import { apiClient } from "./client";
import type {
  CompanyListItem,
  CompanyStatus,
  OverviewBundleResponse,
  OverviewRevenueResponse,
  OverviewStatsResponse,
  OverviewSubscriptionsResponse,
  Paginated,
  QrScanDetailResponse,
  QrScanListItem,
  QrScansParams,
  RevenueDateRange,
} from "@/types/dashboard";

export const dashboardApi = {
  async getOverviewBundle(signal?: AbortSignal): Promise<OverviewBundleResponse> {
    if (isMockMode()) {
      return dashboardMockService.getOverviewBundle();
    }
    return apiClient.get<OverviewBundleResponse>(
      API_ENDPOINTS.overview.bundle,
      undefined,
      { signal }
    );
  },

  async getStats(signal?: AbortSignal): Promise<OverviewStatsResponse> {
    if (isMockMode()) {
      return dashboardMockService.getStats();
    }
    return apiClient.get<OverviewStatsResponse>(
      API_ENDPOINTS.overview.stats,
      undefined,
      { signal }
    );
  },

  async getRevenue(
    period: RevenueDateRange = "6m",
    signal?: AbortSignal
  ): Promise<OverviewRevenueResponse> {
    if (isMockMode()) {
      return dashboardMockService.getRevenue(period);
    }
    return apiClient.get<OverviewRevenueResponse>(
      API_ENDPOINTS.overview.revenue,
      { period },
      { signal }
    );
  },

  async getSubscriptionStatus(
    signal?: AbortSignal
  ): Promise<OverviewSubscriptionsResponse> {
    if (isMockMode()) {
      return dashboardMockService.getSubscriptionStatus();
    }
    return apiClient.get<OverviewSubscriptionsResponse>(
      API_ENDPOINTS.overview.subscriptions,
      undefined,
      { signal }
    );
  },

  async getSubscriptionsByStatus(
    status: CompanyStatus,
    page = 1,
    limit = 20,
    signal?: AbortSignal
  ): Promise<Paginated<CompanyListItem>> {
    if (isMockMode()) {
      return dashboardMockService.getSubscriptionsByStatus(status, page, limit);
    }
    return apiClient.get<Paginated<CompanyListItem>>(
      API_ENDPOINTS.overview.subscriptionsByStatus(status),
      { page, limit },
      { signal }
    );
  },

  async getQrScans(
    params: QrScansParams = {},
    signal?: AbortSignal
  ): Promise<Paginated<QrScanListItem>> {
    if (isMockMode()) {
      return dashboardMockService.getQrScans(params);
    }
    return apiClient.get<Paginated<QrScanListItem>>(
      API_ENDPOINTS.overview.qrScans,
      {
        search: params.search || "",
        period: params.period || "30d",
        sort: params.sort || "most",
        page: params.page || 1,
        limit: params.limit || 20,
      },
      { signal }
    );
  },

  async getQrScanDetail(
    companyId: string,
    period: "7d" | "30d" | "90d" = "30d",
    signal?: AbortSignal
  ): Promise<QrScanDetailResponse> {
    if (isMockMode()) {
      return dashboardMockService.getQrScanDetail(companyId, period);
    }
    return apiClient.get<QrScanDetailResponse>(
      API_ENDPOINTS.overview.qrScanDetail(companyId),
      { period },
      { signal }
    );
  },

  async globalSearch(
    q: string,
    page = 1,
    limit = 20,
    signal?: AbortSignal
  ): Promise<Paginated<CompanyListItem>> {
    if (isMockMode()) {
      return dashboardMockService.globalSearch(q, page, limit);
    }
    return apiClient.get<Paginated<CompanyListItem>>(
      API_ENDPOINTS.search,
      { q, page, limit },
      { signal }
    );
  },
};
