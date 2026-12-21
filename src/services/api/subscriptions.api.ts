import { API_ENDPOINTS, isMockMode } from "@/lib/constants";
import { companiesMockService } from "@/mocks/companies.mock";
import { subscriptionsMockService } from "@/mocks/subscriptions.mock";
import { apiClient } from "./client";
import type { CompanyDetail } from "@/types/company";
import type {
  ChangePlanPayload,
  CreateTrialPayload,
  ExtendSubscriptionPayload,
  SubscriptionPlan,
} from "@/types/subscription";

export const subscriptionsApi = {
  async getPlans(signal?: AbortSignal): Promise<SubscriptionPlan[]> {
    if (isMockMode()) {
      return subscriptionsMockService.getPlans();
    }
    return apiClient.get<SubscriptionPlan[]>(
      API_ENDPOINTS.subscriptions.plans,
      undefined,
      { signal }
    );
  },

  async changePlan(
    companyId: string,
    payload: ChangePlanPayload
  ): Promise<CompanyDetail> {
    if (isMockMode()) {
      return companiesMockService.changePlan(companyId, payload);
    }
    return apiClient.post<CompanyDetail, ChangePlanPayload>(
      API_ENDPOINTS.companies.changePlan(companyId),
      payload
    );
  },

  async extendSubscription(
    companyId: string,
    payload: ExtendSubscriptionPayload
  ): Promise<CompanyDetail> {
    if (isMockMode()) {
      return companiesMockService.extendSubscription(companyId, payload);
    }
    return apiClient.post<CompanyDetail, ExtendSubscriptionPayload>(
      API_ENDPOINTS.companies.extendSubscription(companyId),
      payload
    );
  },

  async createTrial(
    companyId: string,
    payload: CreateTrialPayload
  ): Promise<CompanyDetail> {
    if (isMockMode()) {
      return companiesMockService.createTrial(companyId, payload);
    }
    return apiClient.post<CompanyDetail, CreateTrialPayload>(
      API_ENDPOINTS.companies.trial(companyId),
      payload
    );
  },
};
