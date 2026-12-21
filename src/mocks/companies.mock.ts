import {
  initialMockCompanies,
  MOCK_ADMIN_USER,
  MOCK_PLANS,
  type MockCompanyStoreRecord,
} from "./data";
import type { PaginatedResponse, UploadResponse } from "@/types/api";
import type {
  Company,
  CompanyActionPayload,
  CompanyActivity,
  CompanyBranchesResponse,
  CompanyDetail,
  CompanyFilters,
  CompanyPayment,
  CreateCompanyPayload,
  MenuPreviewResponse,
  SupportAccessResponse,
  UpdateCompanyPayload,
} from "@/types/company";
import type {
  ChangePlanPayload,
  CreateTrialPayload,
  ExtendSubscriptionPayload,
} from "@/types/subscription";
import { addMonthsToIsoDate } from "@/lib/utils";

const sleep = (ms = 260) => new Promise((resolve) => setTimeout(resolve, ms));

const mockStore: MockCompanyStoreRecord[] = initialMockCompanies.map((rec) => ({
  company: {
    ...rec.company,
    subscriptionHistory: [...rec.company.subscriptionHistory],
  },
  activities: [...rec.activities],
  payments: [...rec.payments],
  branches: [...rec.branches],
  employees: [...rec.employees],
}));

export function getMockCompanyStore(): MockCompanyStoreRecord[] {
  return mockStore;
}

function generateUniqueAccessCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const segment = (len: number) =>
    Array.from({ length: len }, () =>
      alphabet[Math.floor(Math.random() * alphabet.length)]
    ).join("");

  let candidate = "";
  do {
    candidate = `QREVO-${segment(4)}-${segment(4)}`;
  } while (mockStore.some((r) => r.company.accessCode === candidate));

  return candidate;
}

/**
 * Checks whether an active or trial company expires within `days` from the reference date.
 */
export function isExpiringWithinDays(company: Company, days = 14): boolean {
  if (company.isArchived) return false;
  if (company.status !== "active" && company.status !== "trial") return false;
  const now = new Date();
  const end = new Date(company.subscriptionEndDate);
  if (Number.isNaN(end.getTime())) return false;
  const diffMs = end.getTime() - now.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  return diffDays >= -1 && diffDays <= days;
}

function findRecordOrThrow(companyId: string): MockCompanyStoreRecord {
  const record = mockStore.find((r) => r.company.id === companyId);
  if (!record) {
    throw {
      message: `Company "${companyId}" not found.`,
      statusCode: 404,
      code: "COMPANY_NOT_FOUND",
    };
  }
  return record;
}

function pushActivity(
  record: MockCompanyStoreRecord,
  type: CompanyActivity["type"],
  action: string,
  details: string | null
) {
  record.activities.unshift({
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    type,
    action,
    timestamp: new Date().toISOString(),
    adminName: MOCK_ADMIN_USER.name,
    adminId: MOCK_ADMIN_USER.id,
    details,
  });
}

function toSummary(detail: CompanyDetail): Company {
  return {
    id: detail.id,
    name: detail.name,
    logo: detail.logo,
    accessCode: detail.accessCode,
    phone: detail.phone,
    status: detail.status,
    subscriptionPlan: detail.subscriptionPlan,
    subscriptionPlanId: detail.subscriptionPlanId,
    subscriptionStartDate: detail.subscriptionStartDate,
    subscriptionEndDate: detail.subscriptionEndDate,
    totalQrScans: detail.totalQrScans,
    loyaltyCustomers: detail.loyaltyCustomers,
    branchesCount: detail.branchesCount,
    branchManagementEnabled: detail.branchManagementEnabled,
    isArchived: detail.isArchived,
    createdAt: detail.createdAt,
  };
}

export const companiesMockService = {
  async getCompanies(filters: CompanyFilters = {}): Promise<PaginatedResponse<Company>> {
    await sleep(240);
    const {
      search = "",
      status = "all",
      plan = "all",
      expiringSoon = false,
      archived = false,
      registeredFrom,
      registeredTo,
      sortBy = "createdAt_desc",
      page = 1,
      pageSize = 10,
    } = filters;

    let items = mockStore
      .map((r) => r.company)
      .filter((c) => (archived ? c.isArchived : !c.isArchived));

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.accessCode.toLowerCase().includes(q) ||
          (c.city && c.city.toLowerCase().includes(q))
      );
    }

    if (status && status !== "all") {
      items = items.filter((c) => c.status === status);
    }

    if (plan && plan !== "all") {
      items = items.filter(
        (c) =>
          c.subscriptionPlanId === plan ||
          c.subscriptionPlan.toLowerCase() === plan.toLowerCase()
      );
    }

    if (expiringSoon) {
      items = items.filter((c) => isExpiringWithinDays(c, 14));
    }

    if (registeredFrom) {
      const fromTs = new Date(registeredFrom).getTime();
      if (!Number.isNaN(fromTs)) {
        items = items.filter((c) => new Date(c.createdAt).getTime() >= fromTs);
      }
    }

    if (registeredTo) {
      const toTs = new Date(registeredTo).getTime() + 86400000;
      if (!Number.isNaN(toTs)) {
        items = items.filter((c) => new Date(c.createdAt).getTime() <= toTs);
      }
    }

    items.sort((a, b) => {
      switch (sortBy) {
        case "createdAt_asc":
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case "name_asc":
          return a.name.localeCompare(b.name);
        case "name_desc":
          return b.name.localeCompare(a.name);
        case "expiration_asc":
          return (
            new Date(a.subscriptionEndDate).getTime() -
            new Date(b.subscriptionEndDate).getTime()
          );
        case "scans_desc":
          return b.totalQrScans - a.totalQrScans;
        case "createdAt_desc":
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    const totalItems = items.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * pageSize;

    return {
      data: items.slice(start, start + pageSize).map(toSummary),
      pagination: {
        page: safePage,
        pageSize,
        totalItems,
        totalPages,
      },
    };
  },

  async getCompanyById(companyId: string): Promise<CompanyDetail> {
    await sleep(220);
    const record = findRecordOrThrow(companyId);
    return {
      ...record.company,
      subscriptionHistory: [...record.company.subscriptionHistory],
    };
  },

  async uploadLogo(file: File): Promise<UploadResponse> {
    await sleep(450);
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(file);
    });

    return {
      url: dataUrl,
      fileKey: `mock-uploads/logos/${Date.now()}-${file.name}`,
      uploadedAt: new Date().toISOString(),
      isSimulated: true,
    };
  },

  async createCompany(payload: CreateCompanyPayload): Promise<CompanyDetail> {
    await sleep(340);
    const duplicate = mockStore.some(
      (r) => r.company.name.toLowerCase() === payload.name.trim().toLowerCase()
    );
    if (duplicate) {
      throw {
        message: "A company with this name already exists.",
        statusCode: 409,
        fieldErrors: {
          name: "This company name is already registered.",
        },
      };
    }

    const plan = MOCK_PLANS.find((p) => p.id === payload.subscriptionPlanId) ?? MOCK_PLANS[0];
    const nowIso = new Date().toISOString();
    const id = `cmp_${String(mockStore.length + 1).padStart(3, "0")}`;
    const resolvedStatus = payload.isFreeTrial ? "trial" : payload.initialStatus;
    const accessCode = generateUniqueAccessCode();

    const newCompany: CompanyDetail = {
      id,
      name: payload.name,
      logo: payload.logo,
      accessCode,
      phone: payload.phone,
      status: resolvedStatus,
      subscriptionPlan: plan.name,
      subscriptionPlanId: plan.id,
      subscriptionStartDate: payload.subscriptionStartDate,
      subscriptionEndDate: payload.subscriptionEndDate,
      totalQrScans: 0,
      loyaltyCustomers: 0,
      branchesCount: 1,
      branchManagementEnabled: plan.id !== "starter",
      isArchived: false,
      createdAt: nowIso,
      address: payload.address || null,
      country: payload.country,
      city: payload.city,
      description: payload.description || null,
      publicMenuUrl: `https://menu.example.com/${payload.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")}`,
      suspensionReason: null,
      archiveReason: null,
      subscriptionHistory: [
        {
          id: `sub_${Date.now()}`,
          planName: payload.isFreeTrial ? `${plan.name} (Trial)` : plan.name,
          status: resolvedStatus,
          startDate: payload.subscriptionStartDate,
          endDate: payload.subscriptionEndDate,
          changedBy: MOCK_ADMIN_USER.name,
          changedAt: nowIso,
          notes: payload.isFreeTrial
            ? "Initial free trial onboarding"
            : `Initial ${payload.subscriptionDurationMonths}-month subscription`,
        },
      ],
    };

    const record: MockCompanyStoreRecord = {
      company: newCompany,
      activities: [
        {
          id: `act_${Date.now()}`,
          type: "company_created",
          action: "Company Created",
          timestamp: nowIso,
          adminName: MOCK_ADMIN_USER.name,
          adminId: MOCK_ADMIN_USER.id,
          details: `Created with ${plan.name} (${resolvedStatus}). Access code issued.`,
        },
      ],
      payments:
        resolvedStatus === "active"
          ? [
              {
                id: `pay_${Date.now()}`,
                paymentDate: payload.subscriptionStartDate,
                amount:
                  payload.subscriptionDurationMonths >= 12
                    ? plan.annualPrice
                    : plan.monthlyPrice * payload.subscriptionDurationMonths,
                currency: plan.currency,
                paymentMethod: "Platform Invoice",
                status: "paid",
                invoiceReference: `INV-${Date.now().toString().slice(-6)}`,
              },
            ]
          : [],
      branches:
        plan.id !== "starter"
          ? [
              {
                id: `br_${Date.now()}`,
                name: `${payload.city} Main Branch`,
                address: payload.address || `${payload.city}, ${payload.country}`,
                status: "active",
                qrScans: 0,
              },
            ]
          : [],
      employees: [],
    };

    mockStore.unshift(record);
    return { ...newCompany };
  },

  async updateCompany(companyId: string, payload: UpdateCompanyPayload): Promise<CompanyDetail> {
    await sleep(260);
    const record = findRecordOrThrow(companyId);
    record.company = {
      ...record.company,
      ...payload,
    };
    pushActivity(record, "company_updated", "Company Updated", "Company profile details updated.");
    return { ...record.company };
  },

  async activateCompany(companyId: string): Promise<CompanyDetail> {
    await sleep(240);
    const record = findRecordOrThrow(companyId);
    record.company.status = "active";
    record.company.suspensionReason = null;
    pushActivity(record, "account_activated", "Account Activated", "Company account activated.");
    return { ...record.company };
  },

  async suspendCompany(
    companyId: string,
    payload?: CompanyActionPayload
  ): Promise<CompanyDetail> {
    await sleep(240);
    const record = findRecordOrThrow(companyId);
    record.company.status = "suspended";
    record.company.suspensionReason = payload?.reason?.trim() || null;
    pushActivity(
      record,
      "account_suspended",
      "Account Suspended",
      payload?.reason?.trim() || "Temporarily suspended by administrator."
    );
    return { ...record.company };
  },

  async reactivateCompany(companyId: string): Promise<CompanyDetail> {
    await sleep(240);
    const record = findRecordOrThrow(companyId);
    record.company.status = "active";
    record.company.suspensionReason = null;
    pushActivity(
      record,
      "account_reactivated",
      "Account Reactivated",
      "Company account reactivated."
    );
    return { ...record.company };
  },

  async changePlan(companyId: string, payload: ChangePlanPayload): Promise<CompanyDetail> {
    await sleep(260);
    const record = findRecordOrThrow(companyId);
    const plan = MOCK_PLANS.find((p) => p.id === payload.planId);
    if (!plan) {
      throw { message: "Selected subscription plan does not exist.", statusCode: 400 };
    }

    const previousPlan = record.company.subscriptionPlan;
    record.company.subscriptionPlan = plan.name;
    record.company.subscriptionPlanId = plan.id;
    record.company.branchManagementEnabled = plan.id !== "starter";
    record.company.subscriptionHistory.unshift({
      id: `sub_${Date.now()}`,
      planName: plan.name,
      status: record.company.status,
      startDate: record.company.subscriptionStartDate,
      endDate: record.company.subscriptionEndDate,
      changedBy: MOCK_ADMIN_USER.name,
      changedAt: new Date().toISOString(),
      notes: payload.notes || `Changed from ${previousPlan} to ${plan.name}`,
    });

    pushActivity(
      record,
      "subscription_changed",
      "Subscription Changed",
      `Plan changed from ${previousPlan} to ${plan.name}.${payload.notes ? ` (${payload.notes})` : ""}`
    );
    return { ...record.company };
  },

  async extendSubscription(
    companyId: string,
    payload: ExtendSubscriptionPayload
  ): Promise<CompanyDetail> {
    await sleep(260);
    const record = findRecordOrThrow(companyId);
    const nextEnd =
      payload.newExpirationDate ||
      addMonthsToIsoDate(
        record.company.subscriptionEndDate,
        payload.extensionMonths ?? 1
      );

    if (new Date(nextEnd) <= new Date(record.company.subscriptionEndDate)) {
      throw {
        message: "New expiration date must be after the current expiration date.",
        statusCode: 422,
      };
    }

    const prevEnd = record.company.subscriptionEndDate;
    record.company.subscriptionEndDate = nextEnd;
    if (record.company.status === "expired") {
      record.company.status = "active";
    }
    record.company.subscriptionHistory.unshift({
      id: `sub_${Date.now()}`,
      planName: record.company.subscriptionPlan,
      status: record.company.status,
      startDate: record.company.subscriptionStartDate,
      endDate: nextEnd,
      changedBy: MOCK_ADMIN_USER.name,
      changedAt: new Date().toISOString(),
      notes: payload.reason || `Extended expiration from ${prevEnd} to ${nextEnd}`,
    });

    pushActivity(
      record,
      "subscription_extended",
      "Subscription Extended",
      `Expiration extended from ${prevEnd} to ${nextEnd}.${payload.reason ? ` Reason: ${payload.reason}` : ""}`
    );
    return { ...record.company };
  },

  async createTrial(companyId: string, payload: CreateTrialPayload): Promise<CompanyDetail> {
    await sleep(260);
    const record = findRecordOrThrow(companyId);
    record.company.status = "trial";
    record.company.subscriptionStartDate = payload.startDate;
    record.company.subscriptionEndDate = payload.expirationDate;
    record.company.subscriptionHistory.unshift({
      id: `sub_${Date.now()}`,
      planName: `${record.company.subscriptionPlan} (Trial)`,
      status: "trial",
      startDate: payload.startDate,
      endDate: payload.expirationDate,
      changedBy: MOCK_ADMIN_USER.name,
      changedAt: new Date().toISOString(),
      notes: payload.notes || `${payload.durationDays}-day free trial`,
    });

    pushActivity(
      record,
      "trial_created",
      "Trial Created",
      `${payload.durationDays}-day trial (${payload.startDate} → ${payload.expirationDate}).`
    );
    return { ...record.company };
  },

  async archiveCompany(
    companyId: string,
    payload?: CompanyActionPayload
  ): Promise<CompanyDetail> {
    await sleep(240);
    const record = findRecordOrThrow(companyId);
    record.company.isArchived = true;
    record.company.archiveReason = payload?.reason?.trim() || null;
    pushActivity(
      record,
      "company_archived",
      "Company Archived",
      payload?.reason?.trim() || "Moved to archive; historical data preserved."
    );
    return { ...record.company };
  },

  async restoreCompany(companyId: string): Promise<CompanyDetail> {
    await sleep(240);
    const record = findRecordOrThrow(companyId);
    record.company.isArchived = false;
    record.company.archiveReason = null;
    pushActivity(
      record,
      "company_restored",
      "Company Restored",
      "Restored from archive back into active directory."
    );
    return { ...record.company };
  },

  async getActivity(companyId: string): Promise<CompanyActivity[]> {
    await sleep(180);
    const record = findRecordOrThrow(companyId);
    return [...record.activities];
  },

  async getPayments(companyId: string): Promise<CompanyPayment[]> {
    await sleep(180);
    const record = findRecordOrThrow(companyId);
    return [...record.payments];
  },

  async getBranches(companyId: string): Promise<CompanyBranchesResponse> {
    await sleep(180);
    const record = findRecordOrThrow(companyId);
    return {
      enabled: record.company.branchManagementEnabled,
      branches: [...record.branches],
      employees: [...record.employees],
    };
  },

  async getMenuPreview(companyId: string): Promise<MenuPreviewResponse> {
    await sleep(180);
    const record = findRecordOrThrow(companyId);
    if (!record.company.publicMenuUrl) {
      return {
        available: false,
        url: null,
        reason: "Public menu URL has not been provisioned for this company yet.",
      };
    }
    return {
      available: true,
      url: record.company.publicMenuUrl,
    };
  },

  async requestSupportAccess(companyId: string): Promise<SupportAccessResponse> {
    await sleep(280);
    const record = findRecordOrThrow(companyId);
    const now = new Date();
    const expires = new Date(now.getTime() + 30 * 60 * 1000);
    const sessionId = `sup_sim_${Date.now().toString(36)}`;

    pushActivity(
      record,
      "support_access_used",
      "Support Access Used",
      `Simulated dev support session ${sessionId} initiated by ${MOCK_ADMIN_USER.id}.`
    );

    return {
      granted: true,
      isSimulated: true,
      sessionId,
      adminId: MOCK_ADMIN_USER.id,
      companyId: record.company.id,
      grantedAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      portalUrl: null,
      notice:
        "Development simulation only. Real backend authorization and temporary signed token issuance are required in production.",
    };
  },
};
