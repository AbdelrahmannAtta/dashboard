"use client";

import React from "react";
import { CalendarPlus, Clock, CreditCard, History } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatDate, formatDateTime } from "@/lib/utils";
import type { CompanyDetail } from "@/types/company";
import type { CompanyModalAction } from "./CompanyActionModals";

interface CompanySubscriptionProps {
  company: CompanyDetail;
  onAction: (action: CompanyModalAction) => void;
}

export function CompanySubscription({
  company,
  onAction,
}: CompanySubscriptionProps) {
  const { t, locale } = useLanguage();
  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";

  return (
    <div className="space-y-6">
      {/* Current Subscription Plan Card */}
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>{t.companies.details.subscription.currentPlan}</CardTitle>
            <CardDescription className="mt-1">
              {company.name} — {company.subscriptionPlan}
            </CardDescription>
          </div>

          {!company.isArchived && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onAction("change-plan")}
              >
                <CreditCard className="h-4 w-4 text-[#D6A51F]" />
                <span>{t.companies.actions.changePlan}</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onAction("extend")}
              >
                <CalendarPlus className="h-4 w-4 text-[#D6A51F]" />
                <span>{t.companies.actions.extendSubscription}</span>
              </Button>
              <Button size="sm" onClick={() => onAction("trial")}>
                <Clock className="h-4 w-4" />
                <span>{t.companies.actions.startTrial}</span>
              </Button>
            </div>
          )}
        </CardHeader>

        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#242427] bg-[#111111] p-4">
              <span className="text-xs text-zinc-400">
                {t.companies.table.plan}
              </span>
              <p className="mt-1 text-base font-semibold text-white">
                {company.subscriptionPlan}
              </p>
            </div>

            <div className="rounded-xl border border-[#242427] bg-[#111111] p-4">
              <span className="text-xs text-zinc-400">
                {t.companies.table.status}
              </span>
              <div className="mt-1.5">
                <StatusBadge status={company.status} />
              </div>
            </div>

            <div className="rounded-xl border border-[#242427] bg-[#111111] p-4">
              <span className="text-xs text-zinc-400">
                {t.companies.table.startDate}
              </span>
              <p className="mt-1 text-base font-semibold text-white">
                {formatDate(company.subscriptionStartDate, numberLocale)}
              </p>
            </div>

            <div className="rounded-xl border border-[#242427] bg-[#111111] p-4">
              <span className="text-xs text-zinc-400">
                {t.companies.table.expirationDate}
              </span>
              <p className="mt-1 text-base font-semibold text-[#E8B923]">
                {formatDate(company.subscriptionEndDate, numberLocale)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Subscription History */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#D6A51F]" />
            <CardTitle>{t.companies.details.subscription.historyTitle}</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {company.subscriptionHistory.length === 0 ? (
            <EmptyState title={t.companies.details.subscription.noHistory} />
          ) : (
            <div className="space-y-3">
              {company.subscriptionHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-2 rounded-xl border border-[#242427] bg-[#111111] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">
                        {item.planName}
                      </span>
                      <span className="text-xs text-zinc-400">
                        ({formatDate(item.startDate, numberLocale)} →{" "}
                        {formatDate(item.endDate, numberLocale)})
                      </span>
                    </div>
                    {item.notes && (
                      <p className="text-xs text-zinc-400">{item.notes}</p>
                    )}
                  </div>
                  <div className="text-xs text-zinc-500 sm:text-end">
                    <p>
                      {t.companies.details.subscription.changedBy}: {item.changedBy}
                    </p>
                    <p>{formatDateTime(item.changedAt, numberLocale)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
