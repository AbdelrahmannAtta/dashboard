"use client";

import { useQuery } from "@tanstack/react-query";
import { companiesApi } from "@/services/api/companies.api";
import { financeApi } from "@/services/api/finance.api";
import { branchesApi } from "@/services/api/branches.api";
import { companyKeys } from "./useCompanies";

export function useCompanyDetails(companyId: string) {
  return useQuery({
    queryKey: companyKeys.detail(companyId),
    queryFn: ({ signal }) => companiesApi.getCompanyById(companyId, signal),
    enabled: Boolean(companyId),
  });
}

export function useCompanyActivity(companyId: string, enabled = true) {
  return useQuery({
    queryKey: companyKeys.activity(companyId),
    queryFn: ({ signal }) => companiesApi.getActivity(companyId, signal),
    enabled: Boolean(companyId) && enabled,
  });
}

export function useCompanyPayments(companyId: string, enabled = true) {
  return useQuery({
    queryKey: companyKeys.payments(companyId),
    queryFn: ({ signal }) => financeApi.getCompanyPayments(companyId, signal),
    enabled: Boolean(companyId) && enabled,
  });
}

export function useCompanyBranches(companyId: string, enabled = true) {
  return useQuery({
    queryKey: companyKeys.branches(companyId),
    queryFn: ({ signal }) => branchesApi.getCompanyBranches(companyId, signal),
    enabled: Boolean(companyId) && enabled,
  });
}

export function useCompanyMenuPreview(companyId: string, enabled = false) {
  return useQuery({
    queryKey: companyKeys.menuPreview(companyId),
    queryFn: ({ signal }) => companiesApi.getMenuPreview(companyId, signal),
    enabled: Boolean(companyId) && enabled,
  });
}
