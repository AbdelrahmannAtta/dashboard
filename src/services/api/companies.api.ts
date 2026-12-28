import { API_ENDPOINTS, APP_CONFIG } from "@/lib/constants";
import { apiClient } from "./client";
import type {
  ChangeCompanySubscriptionPayload,
  CompanyDetails,
  CompanyFilters,
  CreateCompanyPayload,
  ExtendSubscriptionPayload,
  MenuPreviewResponse,
  PaginatedAuditLogs,
  PaginatedCompanies,
  StartTrialPayload,
  SupportAccessRequestPayload,
  SupportAccessResponse,
  UpdateCompanyPayload,
} from "@/types/company";
import type {
  SubscriptionPlan,
  SubscriptionPlansResponse,
} from "@/types/subscription";

const adminAuditHeader = {
  "x-company-admin": APP_CONFIG.defaultAdminActor,
};

export const companiesApi = {
  async getSubscriptionPlans(signal?: AbortSignal): Promise<SubscriptionPlan[]> {
    const res = await apiClient.get<SubscriptionPlansResponse>(
      API_ENDPOINTS.subscriptionPlans,
      undefined,
      { signal }
    );
    return res.items ?? [];
  },

  async getCompanies(
    filters: CompanyFilters = {},
    signal?: AbortSignal
  ): Promise<PaginatedCompanies> {
    const params: Record<string, unknown> = {
      page: filters.page ?? 1,
      limit: filters.limit ?? APP_CONFIG.defaultPageSize,
      sort: filters.sort ?? "newest",
    };

    if (filters.status && filters.status !== "all") {
      params.status = filters.status;
    }
    if (filters.plan && filters.plan !== "all") {
      params.plan = filters.plan;
    }
    if (filters.archived) {
      params.archived = true;
    } else if (filters.accountType && filters.accountType !== "all") {
      params.accountType = filters.accountType;
    }
    if (filters.createdFrom) {
      params.createdFrom = filters.createdFrom;
    }
    if (filters.createdTo) {
      params.createdTo = filters.createdTo;
    }

    return apiClient.get<PaginatedCompanies>(API_ENDPOINTS.venues.list, params, {
      signal,
    });
  },

  async searchCompanies(
    q: string,
    page = 1,
    limit: number = APP_CONFIG.defaultPageSize,
    filters: Omit<CompanyFilters, "search" | "page" | "limit"> = {},
    signal?: AbortSignal
  ): Promise<PaginatedCompanies> {
    const params: Record<string, unknown> = { q, page, limit };
    if (filters.status && filters.status !== "all") {
      params.status = filters.status;
    }
    if (filters.plan && filters.plan !== "all") {
      params.plan = filters.plan;
    }
    if (filters.archived) {
      params.archived = true;
    } else if (filters.accountType && filters.accountType !== "all") {
      params.accountType = filters.accountType;
    }
    if (filters.createdFrom) params.createdFrom = filters.createdFrom;
    if (filters.createdTo) params.createdTo = filters.createdTo;
    if (filters.sort) params.sort = filters.sort;

    return apiClient.get<PaginatedCompanies>(
      API_ENDPOINTS.venues.search,
      params,
      { signal }
    );
  },

  async getCompanyById(
    companyId: string,
    signal?: AbortSignal
  ): Promise<CompanyDetails> {
    return apiClient.get<CompanyDetails>(
      API_ENDPOINTS.venues.detail(companyId),
      undefined,
      { signal }
    );
  },

  async createCompany(payload: CreateCompanyPayload): Promise<CompanyDetails> {
    return apiClient.post<CompanyDetails, CreateCompanyPayload>(
      API_ENDPOINTS.venues.create,
      payload,
      { headers: adminAuditHeader }
    );
  },

  async updateCompany(
    companyId: string,
    payload: UpdateCompanyPayload
  ): Promise<CompanyDetails> {
    return apiClient.patch<CompanyDetails, UpdateCompanyPayload>(
      API_ENDPOINTS.venues.update(companyId),
      payload,
      { headers: adminAuditHeader }
    );
  },

  async activateCompany(companyId: string): Promise<CompanyDetails> {
    return apiClient.post<CompanyDetails>(
      API_ENDPOINTS.venues.activate(companyId),
      undefined,
      { headers: adminAuditHeader }
    );
  },

  async pauseCompany(companyId: string): Promise<CompanyDetails> {
    return apiClient.post<CompanyDetails>(
      API_ENDPOINTS.venues.pause(companyId),
      undefined,
      { headers: adminAuditHeader }
    );
  },

  async changeSubscriptionPlan(
    companyId: string,
    payload: ChangeCompanySubscriptionPayload
  ): Promise<CompanyDetails> {
    return apiClient.patch<CompanyDetails, ChangeCompanySubscriptionPayload>(
      API_ENDPOINTS.venues.changeSubscription(companyId),
      payload,
      { headers: adminAuditHeader }
    );
  },

  async extendSubscription(
    companyId: string,
    payload: ExtendSubscriptionPayload
  ): Promise<CompanyDetails> {
    return apiClient.post<CompanyDetails, ExtendSubscriptionPayload>(
      API_ENDPOINTS.venues.extendSubscription(companyId),
      payload,
      { headers: adminAuditHeader }
    );
  },

  async startTrial(
    companyId: string,
    payload: StartTrialPayload
  ): Promise<CompanyDetails> {
    return apiClient.post<CompanyDetails, StartTrialPayload>(
      API_ENDPOINTS.venues.startTrial(companyId),
      payload,
      { headers: adminAuditHeader }
    );
  },

  async getMenuPreview(
    companyId: string,
    signal?: AbortSignal
  ): Promise<MenuPreviewResponse> {
    return apiClient.get<MenuPreviewResponse>(
      API_ENDPOINTS.venues.menuPreview(companyId),
      undefined,
      { signal }
    );
  },

  async requestSupportAccess(
    companyId: string,
    payload: SupportAccessRequestPayload = {
      adminName: APP_CONFIG.defaultAdminActor,
    }
  ): Promise<SupportAccessResponse> {
    return apiClient.post<SupportAccessResponse, SupportAccessRequestPayload>(
      API_ENDPOINTS.venues.supportAccess(companyId),
      payload,
      { headers: adminAuditHeader }
    );
  },

  async archiveCompany(companyId: string): Promise<CompanyDetails> {
    return apiClient.post<CompanyDetails>(
      API_ENDPOINTS.venues.archive(companyId),
      undefined,
      { headers: adminAuditHeader }
    );
  },

  async restoreCompany(companyId: string): Promise<CompanyDetails> {
    return apiClient.post<CompanyDetails>(
      API_ENDPOINTS.venues.restore(companyId),
      undefined,
      { headers: adminAuditHeader }
    );
  },

  async getAuditLogs(
    params: { companyId?: string; page?: number; limit?: number } = {},
    signal?: AbortSignal
  ): Promise<PaginatedAuditLogs> {
    const query: Record<string, unknown> = {
      page: params.page ?? 1,
      limit: params.limit ?? APP_CONFIG.defaultPageSize,
    };
    if (params.companyId) {
      query.companyId = params.companyId;
    }
    return apiClient.get<PaginatedAuditLogs>(API_ENDPOINTS.auditLogs, query, {
      signal,
    });
  },

  async uploadLogo(file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append("file", file);
    const data = await apiClient.upload<{
      url?: string;
      path?: string;
      imageUrl?: string;
      fileUrl?: string;
    }>(API_ENDPOINTS.uploads, formData);
    const url = data.url || data.imageUrl || data.fileUrl || data.path || "";
    if (!url) {
      throw new Error("Backend upload response did not return an image URL.");
    }
    return { url };
  },
};
