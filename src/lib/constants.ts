export type ApiMode = "mock" | "real";

export const APP_CONFIG = {
  appName: process.env.NEXT_PUBLIC_APP_NAME || "QREVO",
  /**
   * Browser-side proxy base URL.
   * Requests go through Next.js Route Handler `/api/qrevo/*` which attaches
   * the server-only `COMPANY_ADMIN_KEY` (`x-company-key`) and forwards to `QREVO_API_URL`.
   */
  proxyBaseUrl: "/api/qrevo",
  apiMode: (process.env.NEXT_PUBLIC_API_MODE === "mock" &&
    process.env.NODE_ENV !== "production"
    ? "mock"
    : "real") as ApiMode,
  defaultCurrency: "EGP",
  defaultPageSize: 20,
  defaultAdminActor: "Ziad",
  publicStorefrontOrigin: "https://qrevo-system.vercel.app",
  tokenStorageKey: "qrmenu_admin_token",
  companyTokenStorageKey: "qrmenu_company_token",
} as const;

export function isMockMode(): boolean {
  return APP_CONFIG.apiMode === "mock";
}

/**
 * Centralized QREVO Backend endpoint definitions (forwarded via `/api/qrevo`).
 */
export const API_ENDPOINTS = {
  auth: {
    session: "/admin/auth/session",
    logout: "/admin/auth/logout",
    companyAccessCode: "/company/auth/access-code",
    companySession: "/company/auth/session",
    companyLogout: "/company/auth/logout",
  },
  overview: {
    bundle: "/company/overview",
    stats: "/company/overview/stats",
    revenue: "/company/overview/revenue",
    subscriptions: "/company/overview/subscriptions",
    subscriptionsByStatus: (status: string) =>
      `/company/overview/subscriptions/${encodeURIComponent(status)}`,
    qrScans: "/company/overview/qr-scans",
    qrScanDetail: (companyId: string) =>
      `/company/overview/qr-scans/${encodeURIComponent(companyId)}`,
  },
  search: "/company/search",
  subscriptionPlans: "/company/subscription-plans",
  auditLogs: "/company/audit-logs",
  venues: {
    list: "/company/venues",
    search: "/company/venues/search",
    create: "/company/venues",
    detail: (companyId: string) => `/company/venues/${encodeURIComponent(companyId)}`,
    update: (companyId: string) => `/company/venues/${encodeURIComponent(companyId)}`,
    activate: (companyId: string) =>
      `/company/venues/${encodeURIComponent(companyId)}/activate`,
    pause: (companyId: string) =>
      `/company/venues/${encodeURIComponent(companyId)}/pause`,
    changeSubscription: (companyId: string) =>
      `/company/venues/${encodeURIComponent(companyId)}/subscription`,
    extendSubscription: (companyId: string) =>
      `/company/venues/${encodeURIComponent(companyId)}/subscription/extend`,
    startTrial: (companyId: string) =>
      `/company/venues/${encodeURIComponent(companyId)}/subscription/trial`,
    menuPreview: (companyId: string) =>
      `/company/venues/${encodeURIComponent(companyId)}/menu-preview`,
    supportAccess: (companyId: string) =>
      `/company/venues/${encodeURIComponent(companyId)}/support-access`,
    archive: (companyId: string) =>
      `/company/venues/${encodeURIComponent(companyId)}/archive`,
    restore: (companyId: string) =>
      `/company/venues/${encodeURIComponent(companyId)}/restore`,
  },
} as const;
