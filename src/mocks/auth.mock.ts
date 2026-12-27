import { MOCK_ADMIN_USER } from "./data";
import type {
  AccessCodeLoginPayload,
  AccessCodeLoginResponse,
  AuthSession,
  CompanyAuthSession,
  DevAdminSessionResponse,
} from "@/types/auth";

let mockAdminSignedIn = true;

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
    void payload;
    throw {
      message: "Company portal login requires backend configuration.",
      statusCode: 501,
    };
  },

  async getCompanySession(): Promise<CompanyAuthSession> {
    return {
      authenticated: false,
      company: null,
      expiresAt: null,
      isSimulated: true,
    };
  },

  async logoutCompany(): Promise<void> {
    await sleep(100);
  },
};
