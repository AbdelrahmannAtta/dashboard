"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { companiesApi } from "@/services/api/companies.api";
import { dashboardKeys } from "./useDashboard";
import type {
  ChangeCompanySubscriptionPayload,
  CompanyFilters,
  CreateCompanyPayload,
  ExtendSubscriptionPayload,
  StartTrialPayload,
  SupportAccessRequestPayload,
  UpdateCompanyPayload,
} from "@/types/company";

export const companyKeys = {
  all: ["companies"] as const,
  plans: () => [...companyKeys.all, "plans"] as const,
  lists: () => [...companyKeys.all, "list"] as const,
  list: (filters: CompanyFilters) => [...companyKeys.lists(), filters] as const,
  search: (q: string, filters: CompanyFilters) =>
    [...companyKeys.all, "search", q, filters] as const,
  details: () => [...companyKeys.all, "detail"] as const,
  detail: (companyId: string) => [...companyKeys.details(), companyId] as const,
  auditLogs: (params: { companyId?: string; page?: number; limit?: number }) =>
    [...companyKeys.all, "audit-logs", params] as const,
};

export function useSubscriptionPlans() {
  return useQuery({
    queryKey: companyKeys.plans(),
    queryFn: ({ signal }) => companiesApi.getSubscriptionPlans(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCompanies(filters: CompanyFilters, enabled = true) {
  return useQuery({
    queryKey: companyKeys.list(filters),
    queryFn: ({ signal }) => companiesApi.getCompanies(filters, signal),
    enabled,
    placeholderData: (previousData) => previousData,
  });
}

export function useSearchCompanies(
  q: string,
  filters: CompanyFilters = {},
  enabled = true
) {
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 20;
  return useQuery({
    queryKey: companyKeys.search(q, { ...filters, page, limit }),
    queryFn: ({ signal }) =>
      companiesApi.searchCompanies(q, page, limit, filters, signal),
    enabled,
    placeholderData: (previousData) => previousData,
  });
}

export function useAuditLogs(
  params: { companyId?: string; page?: number; limit?: number } = {},
  enabled = true
) {
  return useQuery({
    queryKey: companyKeys.auditLogs(params),
    queryFn: ({ signal }) => companiesApi.getAuditLogs(params, signal),
    enabled,
    placeholderData: (previousData) => previousData,
  });
}

export function useCreateCompany() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCompanyPayload) => companiesApi.createCompany(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: companyKeys.all });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

export function useUpdateCompany(companyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateCompanyPayload) =>
      companiesApi.updateCompany(companyId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: companyKeys.all });
      queryClient.invalidateQueries({ queryKey: companyKeys.detail(companyId) });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

export function useCompanyActionMutations() {
  const queryClient = useQueryClient();

  const invalidateAfterAction = (companyId: string) => {
    queryClient.invalidateQueries({ queryKey: companyKeys.all });
    queryClient.invalidateQueries({ queryKey: companyKeys.detail(companyId) });
    queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
  };

  const activate = useMutation({
    mutationFn: (companyId: string) => companiesApi.activateCompany(companyId),
    onSuccess: (_, companyId) => invalidateAfterAction(companyId),
  });

  const pause = useMutation({
    mutationFn: (companyId: string) => companiesApi.pauseCompany(companyId),
    onSuccess: (_, companyId) => invalidateAfterAction(companyId),
  });

  const changeSubscription = useMutation({
    mutationFn: ({
      companyId,
      payload,
    }: {
      companyId: string;
      payload: ChangeCompanySubscriptionPayload;
    }) => companiesApi.changeSubscriptionPlan(companyId, payload),
    onSuccess: (_, vars) => invalidateAfterAction(vars.companyId),
  });

  const extendSubscription = useMutation({
    mutationFn: ({
      companyId,
      payload,
    }: {
      companyId: string;
      payload: ExtendSubscriptionPayload;
    }) => companiesApi.extendSubscription(companyId, payload),
    onSuccess: (_, vars) => invalidateAfterAction(vars.companyId),
  });

  const startTrial = useMutation({
    mutationFn: ({
      companyId,
      payload,
    }: {
      companyId: string;
      payload: StartTrialPayload;
    }) => companiesApi.startTrial(companyId, payload),
    onSuccess: (_, vars) => invalidateAfterAction(vars.companyId),
  });

  const archive = useMutation({
    mutationFn: (companyId: string) => companiesApi.archiveCompany(companyId),
    onSuccess: (_, companyId) => invalidateAfterAction(companyId),
  });

  const restore = useMutation({
    mutationFn: (companyId: string) => companiesApi.restoreCompany(companyId),
    onSuccess: (_, companyId) => invalidateAfterAction(companyId),
  });

  const supportAccess = useMutation({
    mutationFn: ({
      companyId,
      payload,
    }: {
      companyId: string;
      payload?: SupportAccessRequestPayload;
    }) => companiesApi.requestSupportAccess(companyId, payload),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({
        queryKey: companyKeys.auditLogs({ companyId: vars.companyId }),
      });
      queryClient.invalidateQueries({ queryKey: companyKeys.all });
    },
  });

  return {
    activate,
    pause,
    changeSubscription,
    extendSubscription,
    startTrial,
    archive,
    restore,
    supportAccess,
  };
}

export function useUploadCompanyLogo() {
  return useMutation({
    mutationFn: (file: File) => companiesApi.uploadLogo(file),
  });
}
