import type { PaginationParams } from "./api";
import type { SubscriptionHistoryItem } from "./subscription";

export type CompanyStatus = "active" | "trial" | "expired" | "suspended";

export interface Company {
  id: string;
  name: string;
  logo: string | null;
  accessCode: string;
  phone: string | null;
  status: CompanyStatus;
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
}

export interface CompanyDetail extends Company {
  address: string | null;
  country: string | null;
  city: string | null;
  description: string | null;
  publicMenuUrl: string | null;
  suspensionReason: string | null;
  archiveReason: string | null;
  subscriptionHistory: SubscriptionHistoryItem[];
}

export interface CompanyFilters extends PaginationParams {
  search?: string;
  status?: CompanyStatus | "all";
  plan?: string;
  expiringSoon?: boolean;
  archived?: boolean;
  registeredFrom?: string;
  registeredTo?: string;
  sortBy?:
    | "createdAt_desc"
    | "createdAt_asc"
    | "name_asc"
    | "name_desc"
    | "expiration_asc"
    | "scans_desc";
}

export interface CreateCompanyPayload {
  name: string;
  logo: string | null;
  phone: string;
  address?: string;
  country: string;
  city: string;
  description?: string;
  subscriptionPlanId: string;
  subscriptionStartDate: string;
  subscriptionDurationMonths: number;
  subscriptionEndDate: string;
  initialStatus: "active" | "trial";
  isFreeTrial: boolean;
}

export interface UpdateCompanyPayload {
  name?: string;
  logo?: string | null;
  phone?: string | null;
  address?: string | null;
  country?: string | null;
  city?: string | null;
  description?: string | null;
  branchManagementEnabled?: boolean;
}

export type CompanyActivityType =
  | "company_created"
  | "account_activated"
  | "account_suspended"
  | "account_reactivated"
  | "subscription_changed"
  | "subscription_extended"
  | "trial_created"
  | "support_access_used"
  | "company_archived"
  | "company_restored"
  | "company_updated";

export interface CompanyActivity {
  id: string;
  type: CompanyActivityType;
  action: string;
  timestamp: string;
  adminName: string;
  adminId: string;
  details: string | null;
}

export type PaymentStatus = "paid" | "pending" | "failed" | "refunded";

export interface CompanyPayment {
  id: string;
  paymentDate: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: PaymentStatus;
  invoiceReference: string;
}

export interface CompanyBranch {
  id: string;
  name: string;
  address: string;
  status: "active" | "inactive";
  qrScans: number;
}

export interface CompanyEmployee {
  id: string;
  name: string;
  role: string;
  branchName: string | null;
  status: "active" | "invited" | "disabled";
}

export interface CompanyBranchesResponse {
  enabled: boolean;
  branches: CompanyBranch[];
  employees: CompanyEmployee[];
}

export interface MenuPreviewResponse {
  available: boolean;
  url: string | null;
  reason?: string;
}

export interface SupportAccessResponse {
  granted: boolean;
  isSimulated: boolean;
  sessionId: string;
  adminId: string;
  companyId: string;
  grantedAt: string;
  expiresAt: string;
  portalUrl: string | null;
  notice: string;
}

export interface CompanyActionPayload {
  reason?: string;
}
