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
      message?: string;
      code?: string;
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

    return {
      message:
        data?.message ||
        axiosError.message ||
        "An unexpected network error occurred.",
      code: data?.code || axiosError.code,
      statusCode,
      fieldErrors: data?.fieldErrors || data?.errors,
    };
  }

  if (typeof error === "object" && error !== null && "message" in error) {
    const typed = error as ApiError;
    return {
      message: typed.message,
      code: typed.code,
      statusCode: typed.statusCode,
      fieldErrors: typed.fieldErrors,
    };
  }

  return {
    message: "An unexpected error occurred.",
  };
}

const axiosInstance: AxiosInstance = axios.create({
  baseURL: APP_CONFIG.apiUrl,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true,
});

axiosInstance.interceptors.request.use((config) => {
  const isCompanyRoute = config.url?.startsWith("/company");
  const token = isCompanyRoute
    ? getCompanyAuthToken() || getApiAuthToken()
    : getApiAuthToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 && onUnauthorizedHandler) {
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

  async upload<T>(
    url: string,
    formData: FormData,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await axiosInstance.post<T>(url, formData, {
      ...config,
      headers: {
        "Content-Type": "multipart/form-data",
        ...config?.headers,
      },
    });
    return response.data;
  },
};
