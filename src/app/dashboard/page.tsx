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
import { useOverviewBundle } from "@/hooks/useDashboard";
import { useLanguage } from "@/i18n/LanguageProvider";
import { APP_CONFIG } from "@/lib/constants";
import { formatCurrency, formatNumber } from "@/lib/utils";
import type { ApiError } from "@/types/api";

export default function DashboardOverviewPage() {
  const { t, locale } = useLanguage();
  const { data: bundle, isLoading, isError, error, refetch } =
    useOverviewBundle();

  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";
  const stats = bundle?.stats;
  const apiErr = isError ? ((error as ApiError | undefined) ?? { message: t.common.unavailable }) : null;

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

      {/* Seven Statistics Cards from `GET /company/overview` */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <StatsCardSkeleton key={i} />
          ))}
        </div>
      ) : apiErr ? (
        <ErrorState
          message={apiErr.message}
          onRetry={() => refetch()}
        />
      ) : stats ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title={t.dashboard.cards.totalCompanies}
            value={formatNumber(stats.totalCompanies.value, numberLocale)}
            previousValueFormatted={formatNumber(
              stats.totalCompanies.previousValue,
              numberLocale
            )}
            icon={Building2}
            changePercent={stats.totalCompanies.changePercent}
            trend={stats.totalCompanies.trend}
            accentTone="gold"
          />
          <StatsCard
            title={t.dashboard.cards.activeSubscriptions}
            value={formatNumber(stats.activeSubscriptions.value, numberLocale)}
            previousValueFormatted={formatNumber(
              stats.activeSubscriptions.previousValue,
              numberLocale
            )}
            icon={CheckCircle2}
            changePercent={stats.activeSubscriptions.changePercent}
            trend={stats.activeSubscriptions.trend}
            accentTone="emerald"
          />
          <StatsCard
            title={t.dashboard.cards.monthlyRevenue}
            value={formatCurrency(
              stats.monthlyRevenue.value,
              stats.monthlyRevenue.currency || APP_CONFIG.defaultCurrency,
              numberLocale
            )}
            previousValueFormatted={formatCurrency(
              stats.monthlyRevenue.previousValue,
              stats.monthlyRevenue.currency || APP_CONFIG.defaultCurrency,
              numberLocale
            )}
            icon={DollarSign}
            changePercent={stats.monthlyRevenue.changePercent}
            trend={stats.monthlyRevenue.trend}
            accentTone="gold"
          />
          <StatsCard
            title={t.dashboard.cards.annualRevenue}
            value={formatCurrency(
              stats.annualRevenue.value,
              stats.annualRevenue.currency || APP_CONFIG.defaultCurrency,
              numberLocale
            )}
            previousValueFormatted={formatCurrency(
              stats.annualRevenue.previousValue,
              stats.annualRevenue.currency || APP_CONFIG.defaultCurrency,
              numberLocale
            )}
            icon={TrendingUp}
            changePercent={stats.annualRevenue.changePercent}
            trend={stats.annualRevenue.trend}
            accentTone="gold"
          />
          <StatsCard
            title={t.dashboard.cards.expiringSoon}
            value={formatNumber(stats.expiringSoon.value, numberLocale)}
            previousValueFormatted={formatNumber(
              stats.expiringSoon.previousValue,
              numberLocale
            )}
            icon={CalendarClock}
            changePercent={stats.expiringSoon.changePercent}
            trend={stats.expiringSoon.trend}
            href="/dashboard/companies?expiringSoon=true"
            actionHint={t.dashboard.cards.viewExpiring}
            accentTone="orange"
          />
          <StatsCard
            title={t.dashboard.cards.totalQrScans}
            value={formatNumber(stats.totalQrScans.value, numberLocale)}
            previousValueFormatted={formatNumber(
              stats.totalQrScans.previousValue,
              numberLocale
            )}
            icon={QrCode}
            changePercent={stats.totalQrScans.changePercent}
            trend={stats.totalQrScans.trend}
            onClick={scrollToQrAnalytics}
            actionHint={t.dashboard.cards.viewQrAnalytics}
            accentTone="blue"
          />
          <StatsCard
            title={t.dashboard.cards.loyaltyCustomers}
            value={formatNumber(stats.loyaltyCustomers.value, numberLocale)}
            previousValueFormatted={formatNumber(
              stats.loyaltyCustomers.previousValue,
              numberLocale
            )}
            icon={Users}
            changePercent={stats.loyaltyCustomers.changePercent}
            trend={stats.loyaltyCustomers.trend}
            accentTone="default"
          />
        </div>
      ) : null}

      {/* Monthly Revenue Growth Chart + Subscription Status Breakdown */}
      <div className="grid gap-6 lg:grid-cols-3">
        <RevenueChart
          initialRevenue={bundle?.revenue}
          bundleLoading={isLoading}
          bundleError={apiErr}
          onRetryBundle={() => refetch()}
        />
        <SubscriptionStatus
          subscriptions={bundle?.subscriptions}
          isLoading={isLoading}
          error={apiErr}
          onRetry={() => refetch()}
        />
      </div>

      {/* Detailed QR Scan Analytics */}
      <QrScansDetails
        initialQrScans={bundle?.qrScans}
        bundleLoading={isLoading}
        bundleError={apiErr}
        onRetryBundle={() => refetch()}
      />
    </div>
  );
}
