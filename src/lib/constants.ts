export type ApiMode = "mock" | "real";

export const APP_CONFIG = {
  appName: process.env.NEXT_PUBLIC_APP_NAME || "QREVO",
  apiUrl: (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1").replace(
    /\/+$/,
    ""
  ),
  apiMode: (process.env.NEXT_PUBLIC_API_MODE === "real" ? "real" : "mock") as ApiMode,
  defaultPageSize: 10,
  tokenStorageKey: "qrmenu_admin_token",
  companyTokenStorageKey: "qrmenu_company_token",
} as const;

export function isMockMode(): boolean {
  return APP_CONFIG.apiMode === "mock";
}

/**
 * Centralized backend endpoint definitions.
 * Adjust these paths to match your backend API documentation when switching to real mode.
 */
export const API_ENDPOINTS = {
  auth: {
    session: "/admin/auth/session",
    logout: "/admin/auth/logout",
    companyAccessCode: "/company/auth/access-code",
    companySession: "/company/auth/session",
    companyLogout: "/company/auth/logout",
  },
  dashboard: {
    overview: "/admin/dashboard/overview",
    revenue: "/admin/dashboard/revenue",
    qrScans: "/admin/dashboard/qr-scans",
    subscriptionStatus: "/admin/dashboard/subscription-status",
    expiringSubscriptions: "/admin/dashboard/expiring-subscriptions",
    loyaltyCustomers: "/admin/dashboard/loyalty-customers",
    notifications: "/admin/dashboard/notifications",
  },
  companies: {
    list: "/admin/companies",
    create: "/admin/companies",
    uploadLogo: "/admin/uploads/company-logo",
    detail: (id: string) => `/admin/companies/${id}`,
    update: (id: string) => `/admin/companies/${id}`,
    activate: (id: string) => `/admin/companies/${id}/activate`,
    suspend: (id: string) => `/admin/companies/${id}/suspend`,
    reactivate: (id: string) => `/admin/companies/${id}/reactivate`,
    changePlan: (id: string) => `/admin/companies/${id}/change-plan`,
    extendSubscription: (id: string) => `/admin/companies/${id}/extend-subscription`,
    trial: (id: string) => `/admin/companies/${id}/trial`,
    archive: (id: string) => `/admin/companies/${id}/archive`,
    restore: (id: string) => `/admin/companies/${id}/restore`,
    activity: (id: string) => `/admin/companies/${id}/activity`,
    payments: (id: string) => `/admin/companies/${id}/payments`,
    branches: (id: string) => `/admin/companies/${id}/branches`,
    menuPreview: (id: string) => `/admin/companies/${id}/menu-preview`,
    supportAccess: (id: string) => `/admin/companies/${id}/support-access`,
  },
  subscriptions: {
    plans: "/admin/subscriptions/plans",
  },
} as const;
