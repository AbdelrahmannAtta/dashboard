import { MOCK_ADMIN_USER } from "./data";
import { getMockCompanyStore } from "./companies.mock";
import type {
  AccessCodeLoginPayload,
  AccessCodeLoginResponse,
  AuthSession,
  CompanyAuthSession,
  DevAdminSessionResponse,
} from "@/types/auth";

let mockAdminSignedIn = true;
let mockCompanySessionId: string | null = null;

const sleep = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

export const authMockService = {
  async getSession(): Promise<AuthSession> {
    await sleep(140);
    if (!mockAdminSignedIn) {
      return {
        authenticated: false,
        user: null,
        expiresAt: null,
        isSimulated: true,
      };
    }
    return {
      authenticated: true,
      user: MOCK_ADMIN_USER,
      expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
      isSimulated: true,
    };
  },

  async enterDevSession(): Promise<DevAdminSessionResponse> {
    await sleep(180);
    mockAdminSignedIn = true;
    return {
      accessToken: "dev-mock-session-token",
      user: MOCK_ADMIN_USER,
      expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
    };
  },

  async logout(): Promise<void> {
    await sleep(120);
    mockAdminSignedIn = false;
  },

  async loginWithAccessCode(
    payload: AccessCodeLoginPayload
  ): Promise<AccessCodeLoginResponse> {
    await sleep(280);
    const normalized = payload.accessCode.trim().toUpperCase();
    if (!normalized) {
      throw {
        message: "Access code is required.",
        statusCode: 400,
      };
    }

    const record = getMockCompanyStore().find(
      (r) => r.company.accessCode.toUpperCase() === normalized
    );

    if (!record) {
      throw {
        message: "Invalid access code. Please verify the code issued by your platform administrator.",
        statusCode: 401,
        code: "INVALID_ACCESS_CODE",
      };
    }

    if (record.company.isArchived) {
      throw {
        message: "This company account is archived and cannot sign in.",
        statusCode: 403,
        code: "COMPANY_ARCHIVED",
      };
    }

    if (record.company.status === "suspended") {
      throw {
        message: "This company account is currently suspended. Contact platform support.",
        statusCode: 403,
        code: "COMPANY_SUSPENDED",
      };
    }

    mockCompanySessionId = record.company.id;

    return {
      accessToken: `dev-company-token-${record.company.id}`,
      company: {
        ...record.company,
        subscriptionHistory: [...record.company.subscriptionHistory],
      },
      expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
      isSimulated: true,
    };
  },

  async getCompanySession(): Promise<CompanyAuthSession> {
    await sleep(120);
    if (!mockCompanySessionId) {
      return {
        authenticated: false,
        company: null,
        expiresAt: null,
        isSimulated: true,
      };
    }

    const record = getMockCompanyStore().find(
      (r) => r.company.id === mockCompanySessionId
    );
    if (!record || record.company.isArchived) {
      mockCompanySessionId = null;
      return {
        authenticated: false,
        company: null,
        expiresAt: null,
        isSimulated: true,
      };
    }

    return {
      authenticated: true,
      company: {
        ...record.company,
        subscriptionHistory: [...record.company.subscriptionHistory],
      },
      expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
      isSimulated: true,
    };
  },

  async logoutCompany(): Promise<void> {
    await sleep(120);
    mockCompanySessionId = null;
  },
};
