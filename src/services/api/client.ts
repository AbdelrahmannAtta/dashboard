import axios, { type AxiosError, type AxiosInstance, type AxiosRequestConfig } from "axios";
import { APP_CONFIG } from "@/lib/constants";
import type { ApiError } from "@/types/api";

let authToken: string | null = null;
let companyAuthToken: string | null = null;
let onUnauthorizedHandler: (() => void) | null = null;

export function setApiAuthToken(token: string | null) {
  authToken = token;
  if (typeof window !== "undefined") {
    try {
      if (token) {
        window.sessionStorage.setItem(APP_CONFIG.tokenStorageKey, token);
      } else {
        window.sessionStorage.removeItem(APP_CONFIG.tokenStorageKey);
      }
    } catch {
      // Ignore storage failures
    }
  }
}

export function getApiAuthToken(): string | null {
  if (authToken) return authToken;
  if (typeof window !== "undefined") {
    try {
      const stored = window.sessionStorage.getItem(APP_CONFIG.tokenStorageKey);
      if (stored) {
        authToken = stored;
        return stored;
      }
    } catch {
      return null;
    }
  }
  return null;
}

export function setCompanyAuthToken(token: string | null) {
  companyAuthToken = token;
  if (typeof window !== "undefined") {
    try {
      if (token) {
        window.sessionStorage.setItem(APP_CONFIG.companyTokenStorageKey, token);
      } else {
        window.sessionStorage.removeItem(APP_CONFIG.companyTokenStorageKey);
      }
    } catch {
      // Ignore storage failures
    }
  }
}

export function getCompanyAuthToken(): string | null {
  if (companyAuthToken) return companyAuthToken;
  if (typeof window !== "undefined") {
    try {
      const stored = window.sessionStorage.getItem(APP_CONFIG.companyTokenStorageKey);
      if (stored) {
        companyAuthToken = stored;
        return stored;
      }
    } catch {
      return null;
    }
  }
  return null;
}

export function registerUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorizedHandler = handler;
}

export function normalizeApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{
      message?: string | string[];
      error?: string;
      code?: string;
      statusCode?: number;
      fieldErrors?: Record<string, string>;
      errors?: Record<string, string>;
    }>;

    if (axiosError.code === "ERR_CANCELED") {
      return {
        message: "Request was cancelled.",
        code: "REQUEST_CANCELLED",
        statusCode: 0,
      };
    }

    const statusCode = axiosError.response?.status;
    const data = axiosError.response?.data;
    const rawMsg = data?.message;
    const message = Array.isArray(rawMsg)
      ? rawMsg.join(", ")
      : rawMsg || axiosError.message || "An unexpected network error occurred.";

    return {
      message,
      error: data?.error,
      code: data?.code || axiosError.code,
      statusCode: data?.statusCode ?? statusCode,
      fieldErrors: data?.fieldErrors || data?.errors,
    };
  }

  if (typeof error === "object" && error !== null && "message" in error) {
    const typed = error as ApiError;
    return {
      message: typed.message,
      error: typed.error,
      code: typed.code,
      statusCode: typed.statusCode,
      fieldErrors: typed.fieldErrors,
    };
  }

  return {
    message: "An unexpected error occurred.",
  };
}

/**
 * Centralized Axios client that routes QREVO Super Admin requests through our
 * Next.js server-side proxy (`/api/qrevo/*`) so `COMPANY_ADMIN_KEY` stays server-only.
 */
const axiosInstance: AxiosInstance = axios.create({
  baseURL: APP_CONFIG.proxyBaseUrl,
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

axiosInstance.interceptors.request.use((config) => {
  const isCompanyPortalAuth = config.url?.startsWith("/company/auth/");
  const token = isCompanyPortalAuth ? getCompanyAuthToken() : getApiAuthToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const url = error.config?.url || "";
    const isAdminKeyProxyCall =
      url.startsWith("/company/") && !url.startsWith("/company/auth/");

    // Do not clear admin UI session on backend x-company-key 401s — surface backend message in ErrorState
    if (error.response?.status === 401 && !isAdminKeyProxyCall && onUnauthorizedHandler) {
      setApiAuthToken(null);
      onUnauthorizedHandler();
    }
    return Promise.reject(normalizeApiError(error));
  }
);

export const apiClient = {
  async get<T>(
    url: string,
    params?: Record<string, unknown>,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await axiosInstance.get<T>(url, {
      ...config,
      params,
    });
    return response.data;
  },

  async post<T, D = unknown>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await axiosInstance.post<T>(url, data, config);
    return response.data;
  },

  async upload<T>(
    url: string,
    formData: FormData,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await axiosInstance.post<T>(url, formData, {
      ...config,
      headers: {
        ...config?.headers,
        "Content-Type": undefined,
      },
    });
    return response.data;
  },

  async patch<T, D = unknown>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await axiosInstance.patch<T>(url, data, config);
    return response.data;
  },

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await axiosInstance.delete<T>(url, config);
    return response.data;
  },
};
