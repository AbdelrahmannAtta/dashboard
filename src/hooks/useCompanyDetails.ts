"use client";

import { useQuery } from "@tanstack/react-query";
import { companiesApi } from "@/services/api/companies.api";
import { dashboardApi } from "@/services/api/dashboard.api";
import { companyKeys } from "./useCompanies";
import { dashboardKeys } from "./useDashboard";
import type { QrScanDateRange } from "@/types/dashboard";

export function useCompanyDetails(companyId: string) {
  return useQuery({
    queryKey: companyKeys.detail(companyId),
    queryFn: ({ signal }) => companiesApi.getCompanyById(companyId, signal),
    enabled: Boolean(companyId),
  });
}

export function useCompanyQrAnalytics(
  companyId: string,
  period: QrScanDateRange = "30d"
) {
  return useQuery({
    queryKey: dashboardKeys.qrScanDetail(companyId, period),
    queryFn: ({ signal }) => dashboardApi.getQrScanDetail(companyId, period, signal),
    enabled: Boolean(companyId),
  });
}
