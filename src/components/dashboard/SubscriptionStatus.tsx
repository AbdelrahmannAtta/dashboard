"use client";

import React from "react";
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
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { useSubscriptionStatusSummary } from "@/hooks/useDashboard";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatNumber } from "@/lib/utils";
import type { CompanyStatus } from "@/types/company";

export function SubscriptionStatus() {
  const { t, locale } = useLanguage();
  const { data, isLoading, isError, error, refetch } =
    useSubscriptionStatusSummary();

  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";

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
      count: data?.active ?? 0,
      icon: CheckCircle2,
      badgeClass: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400",
      dotClass: "bg-emerald-400",
    },
    {
      status: "trial",
      label: t.status.trial,
      count: data?.trial ?? 0,
      icon: Clock,
      badgeClass: "border-blue-500/25 bg-blue-500/10 text-blue-400",
      dotClass: "bg-blue-400",
    },
    {
      status: "expired",
      label: t.status.expired,
      count: data?.expired ?? 0,
      icon: AlertCircle,
      badgeClass: "border-red-500/25 bg-red-500/10 text-red-400",
      dotClass: "bg-red-400",
    },
    {
      status: "suspended",
      label: t.status.suspended,
      count: data?.suspended ?? 0,
      icon: PauseCircle,
      badgeClass: "border-orange-500/25 bg-orange-500/10 text-orange-400",
      dotClass: "bg-orange-400",
    },
  ];

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>{t.dashboard.subscriptionStatus.title}</CardTitle>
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
        ) : isError ? (
          <ErrorState
            message={error?.message}
            onRetry={() => refetch()}
          />
        ) : (
          <div className="grid gap-3">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.status}
                  href={`/dashboard/companies?status=${item.status}`}
                  className="group flex items-center justify-between rounded-xl border border-[#242427] bg-[#111111] px-4 py-3.5 transition-colors hover:border-[#D6A51F]/40 hover:bg-[#18181B]"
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
                </Link>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
