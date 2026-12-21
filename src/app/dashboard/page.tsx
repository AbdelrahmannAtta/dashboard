"use client";

import React from "react";
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  DollarSign,
  QrCode,
  TrendingUp,
  Users,
} from "lucide-react";
import { StatsCard, StatsCardSkeleton } from "@/components/dashboard/StatsCard";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { SubscriptionStatus } from "@/components/dashboard/SubscriptionStatus";
import { QrScansDetails } from "@/components/dashboard/QrScansDetails";
import { ErrorState } from "@/components/ui/ErrorState";
import { useDashboardOverview } from "@/hooks/useDashboard";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatCurrency, formatNumber } from "@/lib/utils";

export default function DashboardOverviewPage() {
  const { t, locale } = useLanguage();
  const { data, isLoading, isError, error, refetch } = useDashboardOverview();

  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";
  const currency = data?.currency || "USD";

  const scrollToQrAnalytics = () => {
    const el = document.getElementById("qr-analytics");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <p className="text-sm text-[#A1A1AA]">{t.dashboard.subtitle}</p>
      </div>

      {/* Seven Statistics Cards */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <StatsCardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          message={error?.message}
          onRetry={() => refetch()}
        />
      ) : data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title={t.dashboard.cards.totalCompanies}
            value={formatNumber(data.totalCompanies, numberLocale)}
            icon={Building2}
            delta={data.comparisons?.totalCompaniesDelta}
            accentTone="gold"
          />
          <StatsCard
            title={t.dashboard.cards.activeSubscriptions}
            value={formatNumber(data.activeSubscriptions, numberLocale)}
            icon={CheckCircle2}
            delta={data.comparisons?.activeSubscriptionsDelta}
            accentTone="emerald"
          />
          <StatsCard
            title={t.dashboard.cards.monthlyRevenue}
            value={formatCurrency(data.monthlyRevenue, currency, numberLocale)}
            icon={DollarSign}
            delta={data.comparisons?.monthlyRevenueDelta}
            accentTone="gold"
          />
          <StatsCard
            title={t.dashboard.cards.annualRevenue}
            value={formatCurrency(data.annualRevenue, currency, numberLocale)}
            icon={TrendingUp}
            delta={data.comparisons?.annualRevenueDelta}
            accentTone="gold"
          />
          <StatsCard
            title={t.dashboard.cards.expiringSoon}
            value={formatNumber(data.expiringSubscriptions, numberLocale)}
            icon={CalendarClock}
            href="/dashboard/companies?expiringSoon=true"
            actionHint={t.dashboard.cards.viewExpiring}
            accentTone="orange"
          />
          <StatsCard
            title={t.dashboard.cards.totalQrScans}
            value={formatNumber(data.totalQrScans, numberLocale)}
            icon={QrCode}
            delta={data.comparisons?.totalQrScansDelta}
            onClick={scrollToQrAnalytics}
            actionHint={t.dashboard.cards.viewQrAnalytics}
            accentTone="blue"
          />
          <StatsCard
            title={t.dashboard.cards.loyaltyCustomers}
            value={formatNumber(data.totalLoyaltyCustomers, numberLocale)}
            icon={Users}
            delta={data.comparisons?.totalLoyaltyCustomersDelta}
            accentTone="default"
          />
        </div>
      ) : null}

      {/* Monthly Revenue Growth Chart + Subscription Status Breakdown */}
      <div className="grid gap-6 lg:grid-cols-3">
        <RevenueChart />
        <SubscriptionStatus />
      </div>

      {/* Detailed QR Scan Analytics */}
      <QrScansDetails />
    </div>
  );
}
