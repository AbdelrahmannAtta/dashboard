"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  PauseCircle,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useSubscriptionsByStatus } from "@/hooks/useDashboard";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatDate, formatNumber } from "@/lib/utils";
import { getLocalizedText } from "@/types/company";
import type { ApiError } from "@/types/api";
import type {
  CompanyStatus,
  OverviewSubscriptionsResponse,
} from "@/types/dashboard";

interface SubscriptionStatusProps {
  subscriptions?: OverviewSubscriptionsResponse;
  isLoading?: boolean;
  error?: ApiError | null;
  onRetry?: () => void;
}

export function SubscriptionStatus({
  subscriptions,
  isLoading = false,
  error = null,
  onRetry,
}: SubscriptionStatusProps) {
  const { t, locale } = useLanguage();
  const [selectedStatus, setSelectedStatus] = useState<CompanyStatus | null>(null);
  const [page, setPage] = useState(1);

  const {
    data: drilldownData,
    isLoading: drilldownLoading,
    isError: drilldownIsError,
    error: drilldownError,
    refetch: refetchDrilldown,
  } = useSubscriptionsByStatus(selectedStatus, page, 20);

  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";
  const counts = subscriptions?.counts;

  const items: {
    status: CompanyStatus;
    label: string;
    count: number;
    icon: React.ComponentType<{ className?: string }>;
    badgeClass: string;
    dotClass: string;
  }[] = [
    {
      status: "active",
      label: t.status.active,
      count: counts?.active ?? 0,
      icon: CheckCircle2,
      badgeClass: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400",
      dotClass: "bg-emerald-400",
    },
    {
      status: "trial",
      label: t.status.trial,
      count: counts?.trial ?? 0,
      icon: Clock,
      badgeClass: "border-blue-500/25 bg-blue-500/10 text-blue-400",
      dotClass: "bg-blue-400",
    },
    {
      status: "expired",
      label: t.status.expired,
      count: counts?.expired ?? 0,
      icon: AlertCircle,
      badgeClass: "border-red-500/25 bg-red-500/10 text-red-400",
      dotClass: "bg-red-400",
    },
    {
      status: "suspended",
      label: t.status.suspended,
      count: counts?.suspended ?? 0,
      icon: PauseCircle,
      badgeClass: "border-orange-500/25 bg-orange-500/10 text-orange-400",
      dotClass: "bg-orange-400",
    },
  ];

  return (
    <>
      <Card className="flex flex-col">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle>{t.dashboard.subscriptionStatus.title}</CardTitle>
            {typeof subscriptions?.total === "number" && (
              <span className="text-xs font-medium text-zinc-400 tabular-nums">
                {formatNumber(subscriptions.total, numberLocale)}{" "}
                {t.dashboard.subscriptionStatus.companiesCount}
              </span>
            )}
          </div>
          <CardDescription>
            {t.dashboard.subscriptionStatus.subtitle}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex-1">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          ) : error ? (
            <ErrorState message={error.message} onRetry={onRetry} />
          ) : (
            <div className="grid gap-3">
              {items.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.status}
                    type="button"
                    onClick={() => {
                      setSelectedStatus(item.status);
                      setPage(1);
                    }}
                    className="group flex w-full items-center justify-between rounded-xl border border-[#242427] bg-[#111111] px-4 py-3.5 text-start transition-colors hover:border-[#D6A51F]/40 hover:bg-[#18181B] cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-lg border ${item.badgeClass}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`h-2 w-2 rounded-full ${item.dotClass}`} />
                          <span className="text-sm font-medium text-white">
                            {item.label}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-500 group-hover:text-zinc-400">
                          {t.dashboard.subscriptionStatus.filterByStatus}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div className="text-end">
                        <span className="text-lg font-bold text-white tabular-nums">
                          {formatNumber(item.count, numberLocale)}
                        </span>
                        <p className="text-[11px] text-zinc-500">
                          {t.dashboard.subscriptionStatus.companiesCount}
                        </p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-colors group-hover:text-[#E8B923]" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Subscription Status Drilldown Dialog (`GET /company/overview/subscriptions/:status`) */}
      <Dialog
        open={Boolean(selectedStatus)}
        onOpenChange={(open) => !open && setSelectedStatus(null)}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <div className="flex flex-wrap items-center justify-between gap-2 pe-6">
              <div className="flex items-center gap-2.5">
                <DialogTitle>{t.dashboard.subscriptionStatus.title}</DialogTitle>
                {selectedStatus && <StatusBadge status={selectedStatus} />}
              </div>
              {selectedStatus && (
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/dashboard/companies?status=${selectedStatus}`}>
                    <span>{t.companies.title}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              )}
            </div>
            <DialogDescription>
              {drilldownData
                ? `${formatNumber(drilldownData.total, numberLocale)} ${t.dashboard.subscriptionStatus.companiesCount}`
                : ""}
            </DialogDescription>
          </DialogHeader>

          {drilldownLoading ? (
            <div className="space-y-2.5 py-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : drilldownIsError ? (
            <ErrorState
              message={(drilldownError as ApiError | undefined)?.message}
              onRetry={() => refetchDrilldown()}
            />
          ) : !drilldownData?.items || drilldownData.items.length === 0 ? (
            <EmptyState title={t.companies.table.emptyTitle} />
          ) : (
            <div className="space-y-4">
              <div className="max-h-96 space-y-2 overflow-y-auto pe-1">
                {drilldownData.items.map((company) => (
                  <Link
                    key={company.companyId}
                    href={`/dashboard/companies/${company.companyId}`}
                    onClick={() => setSelectedStatus(null)}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#242427] bg-[#111111] p-3.5 transition-colors hover:border-[#D6A51F]/40 hover:bg-[#18181B]"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate text-sm font-semibold text-white">
                        {getLocalizedText(company.companyName, locale)}
                      </p>
                      <p className="truncate text-xs text-zinc-400">
                        {getLocalizedText(company.city, locale)} ·{" "}
                        <span className="font-mono text-zinc-500">
                          {company.companyId}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-end text-xs">
                        <StatusBadge status={company.status} />
                        <p className="mt-1 text-[11px] text-zinc-500">
                          {formatDate(company.subscriptionEndsAt, numberLocale)}
                        </p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-zinc-500" />
                    </div>
                  </Link>
                ))}
              </div>

              {drilldownData.totalPages > 1 && (
                <div className="flex items-center justify-between text-xs text-zinc-400 pt-2 border-t border-[#242427]">
                  <span>
                    {t.common.pageOf
                      .replace("{page}", String(drilldownData.page))
                      .replace("{total}", String(drilldownData.totalPages))}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={drilldownData.page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      {t.common.previous}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={drilldownData.page >= drilldownData.totalPages}
                      onClick={() =>
                        setPage((p) => Math.min(drilldownData.totalPages, p + 1))
                      }
                    >
                      {t.common.next}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
