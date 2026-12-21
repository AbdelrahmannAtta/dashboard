"use client";

import React from "react";
import { Activity, UserCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { useCompanyActivity } from "@/hooks/useCompanyDetails";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatDateTime } from "@/lib/utils";

export function CompanyActivity({ companyId }: { companyId: string }) {
  const { t, locale } = useLanguage();
  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";
  const { data, isLoading, isError, error, refetch } =
    useCompanyActivity(companyId);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#D6A51F]" />
          <CardTitle>{t.companies.details.activity.title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState message={error?.message} onRetry={() => refetch()} />
        ) : !data || data.length === 0 ? (
          <EmptyState title={t.companies.details.activity.empty} />
        ) : (
          <div className="relative space-y-4 before:absolute before:start-4 before:top-2 before:bottom-2 before:w-px before:bg-[#242427]">
            {data.map((entry) => (
              <div key={entry.id} className="relative ps-10">
                <span className="absolute start-2.5 top-2 h-3 w-3 rounded-full border-2 border-[#D6A51F] bg-[#090909]" />
                <div className="rounded-xl border border-[#242427] bg-[#111111] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">
                      {entry.action}
                    </span>
                    <span className="text-xs text-zinc-400">
                      {formatDateTime(entry.timestamp, numberLocale)}
                    </span>
                  </div>
                  {entry.details && (
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                      {entry.details}
                    </p>
                  )}
                  <div className="mt-2 flex items-center gap-1.5 text-[11px] text-zinc-500">
                    <UserCheck className="h-3 w-3 text-[#D6A51F]" />
                    <span>
                      {t.companies.details.activity.responsibleAdmin}:{" "}
                      {entry.adminName} ({entry.adminId})
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
