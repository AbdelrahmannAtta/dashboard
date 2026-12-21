"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Check,
  Copy,
  ExternalLink,
  GitBranch,
  Globe,
  KeyRound,
  MapPin,
  Phone,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { CompanyActions } from "./CompanyActions";
import {
  CompanyActionModals,
  type CompanyModalAction,
} from "./CompanyActionModals";
import { CompanySubscription } from "./CompanySubscription";
import { CompanyActivity } from "./CompanyActivity";
import { CompanyPayments } from "./CompanyPayments";
import { CompanyBranches } from "./CompanyBranches";
import { useCompanyDetails } from "@/hooks/useCompanyDetails";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatDate, formatNumber, isValidExternalUrl } from "@/lib/utils";

export function CompanyDetails({ companyId }: { companyId: string }) {
  const { t, locale, dir } = useLanguage();
  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";

  const { data: company, isLoading, isError, error, refetch } =
    useCompanyDetails(companyId);

  const [modalAction, setModalAction] = useState<CompanyModalAction | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const handleCopyAccessCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      toast.success(t.companies.form.accessCodeCopied);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      toast.error("Failed to copy access code.");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (isError) {
    const isNotFound = error && (error as { statusCode?: number }).statusCode === 404;
    if (isNotFound) {
      return (
        <EmptyState
          title={t.companies.details.notFoundTitle}
          description={t.companies.details.notFoundDesc}
          icon={<Building2 className="h-5 w-5" />}
          action={
            <Button variant="outline" asChild>
              <Link href="/dashboard/companies">
                {t.companies.details.backToCompanies}
              </Link>
            </Button>
          }
        />
      );
    }
    return <ErrorState message={error?.message} onRetry={() => refetch()} />;
  }

  if (!company) return null;

  const hasValidMenuUrl = isValidExternalUrl(company.publicMenuUrl);

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <Button variant="ghost" size="sm" asChild className="-ms-2">
          <Link href="/dashboard/companies">
            <ArrowLeft className={`h-4 w-4 ${dir === "rtl" ? "rotate-180" : ""}`} />
            <span>{t.companies.details.backToCompanies}</span>
          </Link>
        </Button>
      </div>

      {/* Company Profile Header Card */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4 min-w-0">
            <Avatar className="h-14 w-14 shrink-0 rounded-xl">
              {company.logo ? (
                <AvatarImage src={company.logo} alt={company.name} />
              ) : null}
              <AvatarFallback className="text-base">
                {company.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-xl font-semibold text-white">
                  {company.name}
                </h2>
                <StatusBadge status={company.status} />
                {company.isArchived && <StatusBadge status="archived" />}
              </div>
              <p className="text-xs text-[#A1A1AA]">
                {company.description || company.subscriptionPlan}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#D6A51F]/30 bg-[#D6A51F]/10 px-2 py-0.5 font-mono text-[#E8B923]">
                  <KeyRound className="h-3 w-3" />
                  {company.accessCode}
                </span>
                {company.phone && (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-zinc-500" />
                    {company.phone}
                  </span>
                )}
                {(company.city || company.country) && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                    {[company.city, company.country].filter(Boolean).join(", ")}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!company.isArchived && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setModalAction("preview-menu")}
                >
                  <ExternalLink className="h-4 w-4 text-[#D6A51F]" />
                  <span>{t.companies.actions.previewMenu}</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setModalAction("support-access")}
                >
                  <ShieldCheck className="h-4 w-4 text-[#D6A51F]" />
                  <span>{t.companies.actions.supportAccess}</span>
                </Button>
              </>
            )}
            <CompanyActions
              company={company}
              hideViewDetails
              onTriggerAction={(_, action) => setModalAction(action)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Reason Notices if Suspended or Archived */}
      {company.status === "suspended" && company.suspensionReason && (
        <div className="flex items-start gap-2.5 rounded-xl border border-orange-500/30 bg-orange-500/10 px-4 py-3 text-xs text-orange-200">
          <ShieldAlert className="h-4 w-4 shrink-0 text-orange-400 mt-0.5" />
          <div>
            <span className="font-semibold">
              {t.companies.details.overview.suspensionReason}:{" "}
            </span>
            <span>{company.suspensionReason}</span>
          </div>
        </div>
      )}

      {company.isArchived && company.archiveReason && (
        <div className="flex items-start gap-2.5 rounded-xl border border-zinc-700 bg-[#151515] px-4 py-3 text-xs text-zinc-300">
          <ShieldAlert className="h-4 w-4 shrink-0 text-zinc-400 mt-0.5" />
          <div>
            <span className="font-semibold">
              {t.companies.details.overview.archiveReason}:{" "}
            </span>
            <span>{company.archiveReason}</span>
          </div>
        </div>
      )}

      {/* Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">
            {t.companies.details.tabs.overview}
          </TabsTrigger>
          <TabsTrigger value="subscription">
            {t.companies.details.tabs.subscription}
          </TabsTrigger>
          <TabsTrigger value="activity">
            {t.companies.details.tabs.activity}
          </TabsTrigger>
          <TabsTrigger value="payments">
            {t.companies.details.tabs.payments}
          </TabsTrigger>
          {company.branchManagementEnabled && (
            <TabsTrigger value="branches">
              {t.companies.details.tabs.branches}
            </TabsTrigger>
          )}
        </TabsList>

        {/* Tab 1: Overview */}
        <TabsContent value="overview" className="space-y-6">
          {/* Engagement Metrics */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs text-[#A1A1AA]">
                    {t.dashboard.cards.totalQrScans}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-white tabular-nums">
                    {formatNumber(company.totalQrScans, numberLocale)}
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/25 bg-blue-500/10 text-blue-400">
                  <QrCode className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs text-[#A1A1AA]">
                    {t.dashboard.cards.loyaltyCustomers}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-white tabular-nums">
                    {formatNumber(company.loyaltyCustomers, numberLocale)}
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D6A51F]/30 bg-[#D6A51F]/10 text-[#E8B923]">
                  <Users className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs text-[#A1A1AA]">
                    {t.companies.table.branches}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-white tabular-nums">
                    {formatNumber(company.branchesCount, numberLocale)}
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                  <GitBranch className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Contact & Access Code Info */}
            <Card>
              <CardHeader>
                <CardTitle>{t.companies.details.overview.contactInfo}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="rounded-xl border border-[#D6A51F]/30 bg-[#1A1812] p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#E8B923]">
                      <KeyRound className="h-3.5 w-3.5" />
                      <span>{t.companies.details.overview.accessCodeLabel}</span>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 px-2.5 text-xs"
                      onClick={() => handleCopyAccessCode(company.accessCode)}
                    >
                      {copiedCode ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {copiedCode ? t.common.copied : t.common.copy}
                      </span>
                    </Button>
                  </div>
                  <code className="block font-mono text-base font-bold tracking-wider text-white select-all">
                    {company.accessCode}
                  </code>
                  <p className="text-[11px] text-zinc-400">
                    {t.companies.details.overview.accessCodeHelp}
                  </p>
                </div>

                <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                  <span className="text-zinc-400">{t.companies.table.phone}</span>
                  <span className="text-white">{company.phone || "—"}</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                  <span className="text-zinc-400">{t.companies.form.address}</span>
                  <span className="text-white text-end">
                    {[company.address, company.city, company.country]
                      .filter(Boolean)
                      .join(", ") || "—"}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-zinc-400">
                    {t.companies.table.registrationDate}
                  </span>
                  <span className="text-white">
                    {formatDate(company.createdAt, numberLocale)}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Subscription Summary & Public Menu */}
            <Card>
              <CardHeader>
                <CardTitle>
                  {t.companies.details.overview.subscriptionSummary}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                  <span className="text-zinc-400">{t.companies.table.plan}</span>
                  <Badge variant="default">{company.subscriptionPlan}</Badge>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                  <span className="text-zinc-400">{t.companies.table.status}</span>
                  <StatusBadge status={company.status} />
                </div>
                <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                  <span className="text-zinc-400">
                    {t.companies.table.startDate}
                  </span>
                  <span className="text-white">
                    {formatDate(company.subscriptionStartDate, numberLocale)}
                  </span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                  <span className="text-zinc-400">
                    {t.companies.table.expirationDate}
                  </span>
                  <span className="text-[#E8B923] font-medium">
                    {formatDate(company.subscriptionEndDate, numberLocale)}
                  </span>
                </div>

                <div className="rounded-xl border border-[#242427] bg-[#111111] p-3.5 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                    <Globe className="h-3.5 w-3.5 text-[#D6A51F]" />
                    <span>{t.companies.details.overview.publicMenu}</span>
                  </div>
                  {hasValidMenuUrl && company.publicMenuUrl ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-xs text-zinc-400">
                        {company.publicMenuUrl}
                      </span>
                      <Button variant="outline" size="sm" asChild>
                        <a
                          href={company.publicMenuUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {t.companies.details.overview.openPublicMenu}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </Button>
                    </div>
                  ) : (
                    <p className="text-xs text-zinc-500">
                      {t.companies.details.overview.menuUnavailable}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab 2: Subscription */}
        <TabsContent value="subscription">
          <CompanySubscription
            company={company}
            onAction={(action) => setModalAction(action)}
          />
        </TabsContent>

        {/* Tab 3: Activity Log */}
        <TabsContent value="activity">
          <CompanyActivity companyId={company.id} />
        </TabsContent>

        {/* Tab 4: Payments */}
        <TabsContent value="payments">
          <CompanyPayments companyId={company.id} />
        </TabsContent>

        {/* Tab 5: Branches & Employees (Conditional) */}
        {company.branchManagementEnabled && (
          <TabsContent value="branches">
            <CompanyBranches companyId={company.id} />
          </TabsContent>
        )}
      </Tabs>

      <CompanyActionModals
        company={company}
        action={modalAction}
        onClose={() => setModalAction(null)}
      />
    </div>
  );
}
