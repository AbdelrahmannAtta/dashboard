import type {
  CompanyListItem,
  CompanyStatus,
  OverviewBundleResponse,
  OverviewRevenueResponse,
  OverviewStatsResponse,
  OverviewSubscriptionsResponse,
  Paginated,
  QrScanDetailResponse,
  QrScanListItem,
  QrScansParams,
  RevenueDateRange,
} from "@/types/dashboard";

const sleep = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms));

export const dashboardMockService = {
  async getStats(): Promise<OverviewStatsResponse> {
    await sleep();
    return {
      totalCompanies: { value: 0, previousValue: 0, changePercent: 0, trend: "flat" },
      activeSubscriptions: { value: 0, previousValue: 0, changePercent: 0, trend: "flat" },
      monthlyRevenue: { value: 0, previousValue: 0, changePercent: 0, trend: "flat", currency: "EGP" },
      annualRevenue: { value: 0, previousValue: 0, changePercent: 0, trend: "flat", currency: "EGP" },
      expiringSoon: { value: 0, previousValue: 0, changePercent: 0, trend: "flat" },
      totalQrScans: { value: 0, previousValue: 0, changePercent: 0, trend: "flat" },
      loyaltyCustomers: { value: 0, previousValue: 0, changePercent: 0, trend: "flat" },
      generatedAt: new Date().toISOString(),
    };
  },

  async getRevenue(period: RevenueDateRange = "6m"): Promise<OverviewRevenueResponse> {
    await sleep();
    return { period, currency: "EGP", points: [] };
  },

  async getSubscriptionStatus(): Promise<OverviewSubscriptionsResponse> {
    await sleep();
    return { counts: { active: 0, trial: 0, expired: 0, suspended: 0 }, total: 0 };
  },

  async getSubscriptionsByStatus(
    status: CompanyStatus,
    page = 1,
    limit = 20
  ): Promise<Paginated<CompanyListItem>> {
    void status;
    await sleep();
    return { items: [], page, limit, total: 0, totalPages: 0 };
  },

  async getQrScans(params: QrScansParams = {}): Promise<Paginated<QrScanListItem>> {
    await sleep();
    return {
      items: [],
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      total: 0,
      totalPages: 0,
    };
  },

  async getQrScanDetail(
    companyId: string,
    period: "7d" | "30d" | "90d" = "30d"
  ): Promise<QrScanDetailResponse> {
    await sleep();
    return {
      companyId,
      companyName: { ar: companyId, en: companyId },
      branchId: companyId,
      branchName: { ar: companyId, en: companyId },
      totalQrScans: 0,
      scanGrowthPercent: 0,
      lastScanDate: null,
      period,
      daily: [],
    };
  },

  async globalSearch(
    q: string,
    page = 1,
    limit = 20
  ): Promise<Paginated<CompanyListItem>> {
    void q;
    await sleep();
    return { items: [], page, limit, total: 0, totalPages: 0 };
  },

  async getOverviewBundle(): Promise<OverviewBundleResponse> {
    const [stats, revenue, subscriptions, qrScans] = await Promise.all([
      this.getStats(),
      this.getRevenue("6m"),
      this.getSubscriptionStatus(),
      this.getQrScans({ period: "30d", sort: "most", page: 1, limit: 10 }),
    ]);
    return { stats, revenue, subscriptions, qrScans };
  },
};
