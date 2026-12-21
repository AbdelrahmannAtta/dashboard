import { API_ENDPOINTS, isMockMode } from "@/lib/constants";
import { authMockService } from "@/mocks/auth.mock";
import { apiClient, setApiAuthToken, setCompanyAuthToken } from "./client";
import type {
  AccessCodeLoginPayload,
  AccessCodeLoginResponse,
  AuthSession,
  CompanyAuthSession,
  DevAdminSessionResponse,
} from "@/types/auth";

export const authApi = {
  async getSession(signal?: AbortSignal): Promise<AuthSession> {
    if (isMockMode()) {
      return authMockService.getSession();
    }
    return apiClient.get<AuthSession>(API_ENDPOINTS.auth.session, undefined, { signal });
  },

  async enterDevSession(): Promise<DevAdminSessionResponse> {
    if (!isMockMode()) {
      throw {
        message: "Development session entry is disabled in real API mode.",
        statusCode: 403,
      };
    }
    const res = await authMockService.enterDevSession();
    setApiAuthToken(res.accessToken);
    return res;
  },

  async logout(): Promise<void> {
    try {
      if (isMockMode()) {
        await authMockService.logout();
      } else {
        await apiClient.post<void>(API_ENDPOINTS.auth.logout);
      }
    } finally {
      setApiAuthToken(null);
    }
  },

  async loginWithAccessCode(
    payload: AccessCodeLoginPayload
  ): Promise<AccessCodeLoginResponse> {
    if (isMockMode()) {
      const res = await authMockService.loginWithAccessCode(payload);
      setCompanyAuthToken(res.accessToken);
      return res;
    }
    const res = await apiClient.post<
      AccessCodeLoginResponse,
      AccessCodeLoginPayload
    >(API_ENDPOINTS.auth.companyAccessCode, payload);
    setCompanyAuthToken(res.accessToken);
    return res;
  },

  async getCompanySession(signal?: AbortSignal): Promise<CompanyAuthSession> {
    if (isMockMode()) {
      return authMockService.getCompanySession();
    }
    return apiClient.get<CompanyAuthSession>(
      API_ENDPOINTS.auth.companySession,
      undefined,
      { signal }
    );
  },

  async logoutCompany(): Promise<void> {
    try {
      if (isMockMode()) {
        await authMockService.logoutCompany();
      } else {
        await apiClient.post<void>(API_ENDPOINTS.auth.companyLogout);
      }
    } finally {
      setCompanyAuthToken(null);
    }
  },
};
