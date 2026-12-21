import { API_ENDPOINTS, isMockMode } from "@/lib/constants";
import { dashboardMockService } from "@/mocks/dashboard.mock";
import { apiClient } from "./client";
import type { PaginatedResponse } from "@/types/api";
import type {
  DashboardOverview,
  NotificationItem,
  QrScanItem,
  QrScansParams,
  RevenueDateRange,
  RevenueResponse,
  SubscriptionStatusSummary,
} from "@/types/dashboard";

export const dashboardApi = {
  async getOverview(signal?: AbortSignal): Promise<DashboardOverview> {
    if (isMockMode()) {
      return dashboardMockService.getOverview();
    }
    return apiClient.get<DashboardOverview>(
      API_ENDPOINTS.dashboard.overview,
      undefined,
      { signal }
    );
  },

  async getRevenue(
    range: RevenueDateRange = "12m",
    signal?: AbortSignal
  ): Promise<RevenueResponse> {
    if (isMockMode()) {
      return dashboardMockService.getRevenue(range);
    }
    return apiClient.get<RevenueResponse>(
      API_ENDPOINTS.dashboard.revenue,
      { range },
      { signal }
    );
  },

  async getSubscriptionStatus(signal?: AbortSignal): Promise<SubscriptionStatusSummary> {
    if (isMockMode()) {
      return dashboardMockService.getSubscriptionStatus();
    }
    return apiClient.get<SubscriptionStatusSummary>(
      API_ENDPOINTS.dashboard.subscriptionStatus,
      undefined,
      { signal }
    );
  },

  async getQrScans(
    params: QrScansParams = {},
    signal?: AbortSignal
  ): Promise<PaginatedResponse<QrScanItem>> {
    if (isMockMode()) {
      return dashboardMockService.getQrScans(params);
    }
    return apiClient.get<PaginatedResponse<QrScanItem>>(
      API_ENDPOINTS.dashboard.qrScans,
      params as Record<string, unknown>,
      { signal }
    );
  },

  async getNotifications(signal?: AbortSignal): Promise<NotificationItem[]> {
    if (isMockMode()) {
      return dashboardMockService.getNotifications();
    }
    return apiClient.get<NotificationItem[]>(
      API_ENDPOINTS.dashboard.notifications,
      undefined,
      { signal }
    );
  },

  async markNotificationRead(id: string): Promise<void> {
    if (isMockMode()) {
      return dashboardMockService.markNotificationRead(id);
    }
    await apiClient.patch<void>(`${API_ENDPOINTS.dashboard.notifications}/${id}/read`);
  },
};
