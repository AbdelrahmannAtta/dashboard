"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { dashboardApi } from "@/services/api/dashboard.api";
import type { QrScansParams, RevenueDateRange } from "@/types/dashboard";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  overview: () => [...dashboardKeys.all, "overview"] as const,
  revenue: (range: RevenueDateRange) => [...dashboardKeys.all, "revenue", range] as const,
  subscriptionStatus: () => [...dashboardKeys.all, "subscription-status"] as const,
  qrScans: (params: QrScansParams) => [...dashboardKeys.all, "qr-scans", params] as const,
  notifications: () => [...dashboardKeys.all, "notifications"] as const,
};

export function useDashboardOverview() {
  return useQuery({
    queryKey: dashboardKeys.overview(),
    queryFn: ({ signal }) => dashboardApi.getOverview(signal),
  });
}

export function useRevenueChart(range: RevenueDateRange) {
  return useQuery({
    queryKey: dashboardKeys.revenue(range),
    queryFn: ({ signal }) => dashboardApi.getRevenue(range, signal),
  });
}

export function useSubscriptionStatusSummary() {
  return useQuery({
    queryKey: dashboardKeys.subscriptionStatus(),
    queryFn: ({ signal }) => dashboardApi.getSubscriptionStatus(signal),
  });
}

export function useQrScansAnalytics(params: QrScansParams) {
  return useQuery({
    queryKey: dashboardKeys.qrScans(params),
    queryFn: ({ signal }) => dashboardApi.getQrScans(params, signal),
    placeholderData: (previousData) => previousData,
  });
}

export function useNotifications() {
  return useQuery({
    queryKey: dashboardKeys.notifications(),
    queryFn: ({ signal }) => dashboardApi.getNotifications(signal),
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => dashboardApi.markNotificationRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.notifications() });
    },
  });
}
