import { API_ENDPOINTS, isMockMode } from "@/lib/constants";
import { companiesMockService } from "@/mocks/companies.mock";
import { apiClient } from "./client";
import type { CompanyBranchesResponse } from "@/types/company";

export const branchesApi = {
  async getCompanyBranches(
    companyId: string,
    signal?: AbortSignal
  ): Promise<CompanyBranchesResponse> {
    if (isMockMode()) {
      return companiesMockService.getBranches(companyId);
    }
    return apiClient.get<CompanyBranchesResponse>(
      API_ENDPOINTS.companies.branches(companyId),
      undefined,
      { signal }
    );
  },
};
