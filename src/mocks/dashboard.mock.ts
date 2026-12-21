import { MOCK_NOTIFICATIONS, MOCK_REVENUE_12M } from "./data";
import { getMockCompanyStore, isExpiringWithinDays } from "./companies.mock";
import type { PaginatedResponse } from "@/types/api";
import type {
  DashboardOverview,
  NotificationItem,
  QrScanItem,
  QrScansParams,
  RevenueDateRange,
  RevenueResponse,
  SubscriptionStatusSummary,
} from "@/types/dashboard";

const sleep = (ms = 240) => new Promise((resolve) => setTimeout(resolve, ms));

let notificationsStore: NotificationItem[] = MOCK_NOTIFICATIONS.map((n) => ({ ...n }));

export const dashboardMockService = {
  async getOverview(): Promise<DashboardOverview> {
    await sleep(240);
    const activeDirectory = getMockCompanyStore().filter((r) => !r.company.isArchived);
    const totalCompanies = activeDirectory.length;
    const activeSubscriptions = activeDirectory.filter(
      (r) => r.company.status === "active"
    ).length;
    const expiringSubscriptions = activeDirectory.filter((r) =>
      isExpiringWithinDays(r.company, 14)
    ).length;
    const totalQrScans = activeDirectory.reduce(
      (sum, r) => sum + r.company.totalQrScans,
      0
    );
    const totalLoyaltyCustomers = activeDirectory.reduce(
      (sum, r) => sum + r.company.loyaltyCustomers,
      0
    );

    const monthlyRevenue = MOCK_REVENUE_12M[MOCK_REVENUE_12M.length - 1]?.revenue ?? 0;
    const annualRevenue = MOCK_REVENUE_12M.reduce((sum, pt) => sum + pt.revenue, 0);

    return {
      totalCompanies,
      activeSubscriptions,
      monthlyRevenue,
      annualRevenue,
      expiringSubscriptions,
      totalQrScans,
      totalLoyaltyCustomers,
      currency: "USD",
      comparisons: {
        totalCompaniesDelta: 8.3,
        activeSubscriptionsDelta: 6.1,
        monthlyRevenueDelta: 7.9,
        annualRevenueDelta: 19.4,
        totalQrScansDelta: 14.2,
        totalLoyaltyCustomersDelta: 11.7,
      },
    };
  },

  async getRevenue(range: RevenueDateRange = "12m"): Promise<RevenueResponse> {
    await sleep(220);
    const sliceCount = range === "6m" ? 6 : 12;
    const data = MOCK_REVENUE_12M.slice(-sliceCount);
    return {
      data,
      currency: "USD",
      range,
    };
  },

  async getSubscriptionStatus(): Promise<SubscriptionStatusSummary> {
    await sleep(180);
    const activeDirectory = getMockCompanyStore().filter((r) => !r.company.isArchived);
    return {
      active: activeDirectory.filter((r) => r.company.status === "active").length,
      trial: activeDirectory.filter((r) => r.company.status === "trial").length,
      expired: activeDirectory.filter((r) => r.company.status === "expired").length,
      suspended: activeDirectory.filter((r) => r.company.status === "suspended").length,
    };
  },

  async getQrScans(params: QrScansParams = {}): Promise<PaginatedResponse<QrScanItem>> {
    await sleep(220);
    const {
      search = "",
      sortBy = "scans_desc",
      dateRange = "30d",
      page = 1,
      pageSize = 6,
    } = params;

    const rangeFactor =
      dateRange === "7d" ? 0.25 : dateRange === "30d" ? 0.65 : dateRange === "90d" ? 0.9 : 1;

    let items: QrScanItem[] = getMockCompanyStore()
      .filter((r) => !r.company.isArchived)
      .map((r, idx) => {
        const primaryBranch = r.branches[0]?.name ?? null;
        return {
          companyId: r.company.id,
          companyName: r.company.name,
          companyLogo: r.company.logo,
          totalScans: Math.round(r.company.totalQrScans * rangeFactor),
          branchName: primaryBranch,
          trendDelta: idx % 3 === 0 ? 12.4 : idx % 3 === 1 ? 5.8 : -2.1,
          lastScanAt: "2026-12-20T21:10:00Z",
        };
      });

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter((item) => item.companyName.toLowerCase().includes(q));
    }

    items.sort((a, b) => {
      if (sortBy === "scans_asc") return a.totalScans - b.totalScans;
      if (sortBy === "name_asc") return a.companyName.localeCompare(b.companyName);
      return b.totalScans - a.totalScans;
    });

    const totalItems = items.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * pageSize;

    return {
      data: items.slice(start, start + pageSize),
      pagination: {
        page: safePage,
        pageSize,
        totalItems,
        totalPages,
      },
    };
  },

  async getNotifications(): Promise<NotificationItem[]> {
    await sleep(140);
    return notificationsStore.map((n) => ({ ...n }));
  },

  async markNotificationRead(id: string): Promise<void> {
    await sleep(100);
    notificationsStore = notificationsStore.map((n) =>
      n.id === id ? { ...n, read: true } : n
    );
  },
};
