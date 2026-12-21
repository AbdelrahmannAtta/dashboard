import { API_ENDPOINTS, isMockMode } from "@/lib/constants";
import { companiesMockService } from "@/mocks/companies.mock";
import { apiClient } from "./client";
import type { CompanyPayment } from "@/types/company";

export const financeApi = {
  async getCompanyPayments(
    companyId: string,
    signal?: AbortSignal
  ): Promise<CompanyPayment[]> {
    if (isMockMode()) {
      return companiesMockService.getPayments(companyId);
    }
    return apiClient.get<CompanyPayment[]>(
      API_ENDPOINTS.companies.payments(companyId),
      undefined,
      { signal }
    );
  },
};
