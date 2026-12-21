import { API_ENDPOINTS, isMockMode } from "@/lib/constants";
import { companiesMockService } from "@/mocks/companies.mock";
import { apiClient } from "./client";
import type { PaginatedResponse, UploadResponse } from "@/types/api";
import type {
  Company,
  CompanyActionPayload,
  CompanyActivity,
  CompanyDetail,
  CompanyFilters,
  CreateCompanyPayload,
  MenuPreviewResponse,
  SupportAccessResponse,
  UpdateCompanyPayload,
} from "@/types/company";

export const companiesApi = {
  async getCompanies(
    filters: CompanyFilters = {},
    signal?: AbortSignal
  ): Promise<PaginatedResponse<Company>> {
    if (isMockMode()) {
      return companiesMockService.getCompanies(filters);
    }
    return apiClient.get<PaginatedResponse<Company>>(
      API_ENDPOINTS.companies.list,
      filters as Record<string, unknown>,
      { signal }
    );
  },

  async getCompanyById(companyId: string, signal?: AbortSignal): Promise<CompanyDetail> {
    if (isMockMode()) {
      return companiesMockService.getCompanyById(companyId);
    }
    return apiClient.get<CompanyDetail>(
      API_ENDPOINTS.companies.detail(companyId),
      undefined,
      { signal }
    );
  },

  async uploadLogo(file: File): Promise<UploadResponse> {
    if (isMockMode()) {
      return companiesMockService.uploadLogo(file);
    }
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.upload<UploadResponse>(API_ENDPOINTS.companies.uploadLogo, formData);
  },

  async createCompany(payload: CreateCompanyPayload): Promise<CompanyDetail> {
    if (isMockMode()) {
      return companiesMockService.createCompany(payload);
    }
    return apiClient.post<CompanyDetail, CreateCompanyPayload>(
      API_ENDPOINTS.companies.create,
      payload
    );
  },

  async updateCompany(
    companyId: string,
    payload: UpdateCompanyPayload
  ): Promise<CompanyDetail> {
    if (isMockMode()) {
      return companiesMockService.updateCompany(companyId, payload);
    }
    return apiClient.patch<CompanyDetail, UpdateCompanyPayload>(
      API_ENDPOINTS.companies.update(companyId),
      payload
    );
  },

  async activateCompany(companyId: string): Promise<CompanyDetail> {
    if (isMockMode()) {
      return companiesMockService.activateCompany(companyId);
    }
    return apiClient.post<CompanyDetail>(API_ENDPOINTS.companies.activate(companyId));
  },

  async suspendCompany(
    companyId: string,
    payload?: CompanyActionPayload
  ): Promise<CompanyDetail> {
    if (isMockMode()) {
      return companiesMockService.suspendCompany(companyId, payload);
    }
    return apiClient.post<CompanyDetail, CompanyActionPayload | undefined>(
      API_ENDPOINTS.companies.suspend(companyId),
      payload
    );
  },

  async reactivateCompany(companyId: string): Promise<CompanyDetail> {
    if (isMockMode()) {
      return companiesMockService.reactivateCompany(companyId);
    }
    return apiClient.post<CompanyDetail>(API_ENDPOINTS.companies.reactivate(companyId));
  },

  async archiveCompany(
    companyId: string,
    payload?: CompanyActionPayload
  ): Promise<CompanyDetail> {
    if (isMockMode()) {
      return companiesMockService.archiveCompany(companyId, payload);
    }
    return apiClient.post<CompanyDetail, CompanyActionPayload | undefined>(
      API_ENDPOINTS.companies.archive(companyId),
      payload
    );
  },

  async restoreCompany(companyId: string): Promise<CompanyDetail> {
    if (isMockMode()) {
      return companiesMockService.restoreCompany(companyId);
    }
    return apiClient.post<CompanyDetail>(API_ENDPOINTS.companies.restore(companyId));
  },

  async getActivity(companyId: string, signal?: AbortSignal): Promise<CompanyActivity[]> {
    if (isMockMode()) {
      return companiesMockService.getActivity(companyId);
    }
    return apiClient.get<CompanyActivity[]>(
      API_ENDPOINTS.companies.activity(companyId),
      undefined,
      { signal }
    );
  },

  async getMenuPreview(
    companyId: string,
    signal?: AbortSignal
  ): Promise<MenuPreviewResponse> {
    if (isMockMode()) {
      return companiesMockService.getMenuPreview(companyId);
    }
    return apiClient.get<MenuPreviewResponse>(
      API_ENDPOINTS.companies.menuPreview(companyId),
      undefined,
      { signal }
    );
  },

  async requestSupportAccess(companyId: string): Promise<SupportAccessResponse> {
    if (isMockMode()) {
      return companiesMockService.requestSupportAccess(companyId);
    }
    return apiClient.post<SupportAccessResponse>(
      API_ENDPOINTS.companies.supportAccess(companyId)
    );
  },
};
