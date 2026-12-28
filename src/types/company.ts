import { APP_CONFIG } from "@/lib/constants";
import type { IsoDate, Localized, Paginated } from "./dashboard";

export type { Localized, Paginated } from "./dashboard";

export type CompanyStatus =
  | "active"
  | "trial"
  | "paused"
  | "suspended"
  | "expired";

export type PlanId = "starter" | "growth" | "enterprise" | string;

export type CompanySort =
  | "newest"
  | "oldest"
  | "name_asc"
  | "name_desc"
  | "ending_soon";

export type AccountType = "all" | "active" | "archived";
export type VenueTemplate = "classic" | "store";

export interface CompanyListItem {
  companyId: string;
  companyName: Localized;
  logo: string | null;
  accessCode: string;
  phone: string;
  email: string;
  plan: PlanId;
  subscriptionStatus: CompanyStatus;
  subscriptionStartsAt: IsoDate | null;
  subscriptionEndsAt: IsoDate | null;
  branchesCount: number;
  city: Localized;
  createdAt: IsoDate;
  enabled: boolean;
  isArchived: boolean;
}

export interface VenueBranch {
  branchId: string;
  name: Localized | string;
  address: Localized | string;
  phone: string;
  status: string;
  createdAt: IsoDate;
}

export interface SubscriptionExtension {
  id?: string;
  extensionDuration?: number;
  previousEndDate?: IsoDate | null;
  newEndDate?: IsoDate | null;
  reason?: string | null;
  actor?: string | null;
  createdAt?: IsoDate;
}

export interface CompanyDetails extends CompanyListItem {
  kind?: Localized;
  template?: VenueTemplate;
  address: Localized | string | null;
  monthlyPrice: number;
  currency: string;
  branches: VenueBranch[];
  updatedAt: IsoDate;
  extensions: SubscriptionExtension[];
}

export interface CompanyFilters {
  search?: string;
  status?: CompanyStatus | "all";
  plan?: PlanId | "all";
  accountType?: AccountType;
  archived?: boolean;
  expiringSoon?: boolean;
  createdFrom?: string;
  createdTo?: string;
  sort?: CompanySort;
  page?: number;
  limit?: number;
}

export interface CreateCompanyPayload {
  slug: string;
  name: Localized;
  kind: Localized;
  city: Localized;
  pin: string;
  template: VenueTemplate;
  logo?: string;
  phone?: string;
  email?: string;
  address?: Localized;
}

export interface UpdateCompanyPayload {
  name?: Localized;
  kind?: Localized;
  city?: Localized;
  address?: Localized;
  logo?: string;
  phone?: string;
  email?: string;
  enabled?: boolean;
  subscriptionStatus?: CompanyStatus;
  plan?: PlanId;
  subscriptionMonthlyPrice?: number;
  subscriptionCurrency?: string;
  subscriptionStartsAt?: IsoDate | null;
  subscriptionEndsAt?: IsoDate | null;
  template?: VenueTemplate;
  pin?: string;
  accessCode?: string;
}

export interface ChangeCompanySubscriptionPayload {
  plan: PlanId;
  subscriptionMonthlyPrice?: number;
  subscriptionCurrency?: string;
  subscriptionStartsAt?: IsoDate | null;
  subscriptionEndsAt?: IsoDate | null;
  subscriptionStatus?: CompanyStatus;
}

export interface ExtendSubscriptionPayload {
  extensionDuration?: number;
  newEndDate?: IsoDate;
  reason?: string;
}

export interface StartTrialPayload {
  trialDuration?: number;
  trialEndsAt?: IsoDate;
}

export interface MenuPreviewResponse {
  companyId: string;
  branchId: string;
  menuUrl: string | null;
  previewUrl?: string | null;
  available: boolean;
  reason?: string;
}

export interface SupportAccessRequestPayload {
  adminName: string;
}

export interface SupportAccessResponse {
  companyId: string;
  redirectUrl: string | null;
  token?: string;
  expiresAt: IsoDate | null;
  actor?: string;
  message?: string;
}

export interface CompanyAuditEntry {
  id: string;
  action: string;
  companyId: string;
  actor: string;
  details: Record<string, unknown> | string | null;
  createdAt: IsoDate;
}

export type PaginatedCompanies = Paginated<CompanyListItem>;
export type PaginatedAuditLogs = Paginated<CompanyAuditEntry>;

export function getLocalizedText(
  value: Localized | string | null | undefined,
  locale: "en" | "ar"
): string {
  if (!value) return "—";
  if (typeof value === "string") return value || "—";
  return (locale === "ar" ? value.ar || value.en : value.en || value.ar) || "—";
}

export function resolveCompanyLogoUrl(logo: string | null | undefined): string | null {
  if (!logo) return null;
  const trimmed = logo.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("data:")) {
    return trimmed;
  }
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    if (
      trimmed.startsWith("http://api.qrevo.net") ||
      trimmed.startsWith("http://qrevo.net")
    ) {
      return `https://${trimmed.slice("http://".length)}`;
    }
    return trimmed;
  }
  if (trimmed.startsWith("/uploads/")) {
    return `${APP_CONFIG.apiUrl}${trimmed}`;
  }
  if (trimmed.startsWith("/")) {
    const origin = APP_CONFIG.legacyMediaOrigin || APP_CONFIG.apiUrl;
    return `${origin}${trimmed}`;
  }
  return null;
}

export function isCompanyExpiringWithinDays(
  status: CompanyStatus | string,
  endsAt: IsoDate | null,
  days = 14
): boolean {
  if (status !== "active" && status !== "trial") return false;
  if (!endsAt) return false;
  const end = new Date(endsAt);
  if (Number.isNaN(end.getTime())) return false;
  const diffDays = (end.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
  return diffDays >= -1 && diffDays <= days;
}

// Kept for the /company/[companyId] representative portal view
export interface CompanyDetail {
  id: string;
  name: string;
  logo: string | null;
  accessCode: string;
  phone: string | null;
  status: "active" | "trial" | "expired" | "suspended";
  subscriptionPlan: string;
  subscriptionPlanId: string;
  subscriptionStartDate: string;
  subscriptionEndDate: string;
  totalQrScans: number;
  loyaltyCustomers: number;
  branchesCount: number;
  branchManagementEnabled: boolean;
  isArchived: boolean;
  createdAt: string;
  address: string | null;
  country: string | null;
  city: string | null;
  description: string | null;
  publicMenuUrl: string | null;
  suspensionReason: string | null;
  archiveReason: string | null;
}
