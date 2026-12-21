"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { companiesApi } from "@/services/api/companies.api";
import { dashboardKeys } from "./useDashboard";
import type {
  CompanyActionPayload,
  CompanyFilters,
  CreateCompanyPayload,
  UpdateCompanyPayload,
} from "@/types/company";

export const companyKeys = {
  all: ["companies"] as const,
  lists: () => [...companyKeys.all, "list"] as const,
  list: (filters: CompanyFilters) => [...companyKeys.lists(), filters] as const,
  details: () => [...companyKeys.all, "detail"] as const,
  detail: (id: string) => [...companyKeys.details(), id] as const,
  activity: (id: string) => [...companyKeys.detail(id), "activity"] as const,
  payments: (id: string) => [...companyKeys.detail(id), "payments"] as const,
  branches: (id: string) => [...companyKeys.detail(id), "branches"] as const,
  menuPreview: (id: string) => [...companyKeys.detail(id), "menu-preview"] as const,
};

export function useCompanies(filters: CompanyFilters) {
  return useQuery({
    queryKey: companyKeys.list(filters),
    queryFn: ({ signal }) => companiesApi.getCompanies(filters, signal),
    placeholderData: (previousData) => previousData,
  });
}

export function useCreateCompany() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCompanyPayload) => companiesApi.createCompany(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: companyKeys.lists() });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

export function useUploadCompanyLogo() {
  return useMutation({
    mutationFn: (file: File) => companiesApi.uploadLogo(file),
  });
}

export function useUpdateCompany(companyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateCompanyPayload) =>
      companiesApi.updateCompany(companyId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: companyKeys.lists() });
      queryClient.invalidateQueries({ queryKey: companyKeys.detail(companyId) });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

export function useCompanyLifecycleMutations() {
  const queryClient = useQueryClient();

  const invalidateAll = (companyId: string) => {
    queryClient.invalidateQueries({ queryKey: companyKeys.lists() });
    queryClient.invalidateQueries({ queryKey: companyKeys.detail(companyId) });
    queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
  };

  const activate = useMutation({
    mutationFn: (companyId: string) => companiesApi.activateCompany(companyId),
    onSuccess: (_, companyId) => invalidateAll(companyId),
  });

  const suspend = useMutation({
    mutationFn: ({
      companyId,
      payload,
    }: {
      companyId: string;
      payload?: CompanyActionPayload;
    }) => companiesApi.suspendCompany(companyId, payload),
    onSuccess: (_, vars) => invalidateAll(vars.companyId),
  });

  const reactivate = useMutation({
    mutationFn: (companyId: string) => companiesApi.reactivateCompany(companyId),
    onSuccess: (_, companyId) => invalidateAll(companyId),
  });

  const archive = useMutation({
    mutationFn: ({
      companyId,
      payload,
    }: {
      companyId: string;
      payload?: CompanyActionPayload;
    }) => companiesApi.archiveCompany(companyId, payload),
    onSuccess: (_, vars) => invalidateAll(vars.companyId),
  });

  const restore = useMutation({
    mutationFn: (companyId: string) => companiesApi.restoreCompany(companyId),
    onSuccess: (_, companyId) => invalidateAll(companyId),
  });

  const requestSupportAccess = useMutation({
    mutationFn: (companyId: string) => companiesApi.requestSupportAccess(companyId),
    onSuccess: (_, companyId) => {
      queryClient.invalidateQueries({ queryKey: companyKeys.activity(companyId) });
    },
  });

  return {
    activate,
    suspend,
    reactivate,
    archive,
    restore,
    requestSupportAccess,
  };
}
