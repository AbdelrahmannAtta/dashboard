import { API_ENDPOINTS, isMockMode } from "@/lib/constants";
import { authMockService } from "@/mocks/auth.mock";
import { MOCK_ADMIN_USER } from "@/mocks/data";
import { apiClient, setApiAuthToken, setCompanyAuthToken } from "./client";
import type {
  AccessCodeLoginPayload,
  AccessCodeLoginResponse,
  AuthSession,
  CompanyAuthSession,
  DevAdminSessionResponse,
} from "@/types/auth";

const ADMIN_SIGNED_OUT_KEY = "qrevo_admin_signed_out";

export const authApi = {
  async getSession(signal?: AbortSignal): Promise<AuthSession> {
    if (isMockMode()) {
      return authMockService.getSession();
    }
    void signal;
    // In real mode, backend authorization is enforced server-side per request
    // via Next.js Route Handler `/api/qrevo/*` using `x-company-key: COMPANY_ADMIN_KEY`.
    const signedOut =
      typeof window !== "undefined" &&
      window.sessionStorage.getItem(ADMIN_SIGNED_OUT_KEY) === "1";

    if (signedOut) {
      return {
        authenticated: false,
        user: null,
        expiresAt: null,
        isSimulated: false,
      };
    }

    return {
      authenticated: true,
      user: {
        ...MOCK_ADMIN_USER,
        name: "QREVO Super Admin",
        email: "Server Key Auth (x-company-key)",
      },
      expiresAt: null,
      isSimulated: false,
    };
  },

  async enterDevSession(): Promise<DevAdminSessionResponse> {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(ADMIN_SIGNED_OUT_KEY);
    }
    if (isMockMode()) {
      const res = await authMockService.enterDevSession();
      setApiAuthToken(res.accessToken);
      return res;
    }
    return {
      accessToken: "server-key-proxy-session",
      user: {
        ...MOCK_ADMIN_USER,
        name: "QREVO Super Admin",
        email: "Server Key Auth (x-company-key)",
      },
      expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
    };
  },

  async logout(): Promise<void> {
    try {
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(ADMIN_SIGNED_OUT_KEY, "1");
      }
      if (isMockMode()) {
        await authMockService.logout();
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
    void signal;
    return {
      authenticated: false,
      company: null,
      expiresAt: null,
      isSimulated: false,
    };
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
