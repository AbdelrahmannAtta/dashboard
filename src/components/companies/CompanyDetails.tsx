"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowLeft,
  Building2,
  CalendarPlus,
  Check,
  Clock,
  Copy,
  CreditCard,
  ExternalLink,
  GitBranch,
  History,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  QrCode,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { CompanyActions, type CompanyModalAction } from "./CompanyActions";
import { CompanyActionModals } from "./CompanyActionModals";
import { useAuditLogs, useSubscriptionPlans } from "@/hooks/useCompanies";
import { useCompanyDetails, useCompanyQrAnalytics } from "@/hooks/useCompanyDetails";
import { useLanguage } from "@/i18n/LanguageProvider";
import { APP_CONFIG } from "@/lib/constants";
import { formatCurrency, formatDate, formatDateTime, formatNumber } from "@/lib/utils";
import { getLocalizedText, resolveCompanyLogoUrl } from "@/types/company";
import type { ApiError } from "@/types/api";
import type { QrScanDateRange } from "@/types/dashboard";

function formatAuditDetails(
  details: Record<string, unknown> | string | null
): string | null {
  if (!details) return null;
  if (typeof details === "string") return details;
  try {
    return Object.entries(details)
      .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`)
      .join(" · ");
  } catch {
    return null;
  }
}

export function CompanyDetails({ companyId }: { companyId: string }) {
  const { t, locale, dir } = useLanguage();
  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";

  const {
    data: company,
    isLoading,
    isError,
    error,
    refetch,
  } = useCompanyDetails(companyId);

  const { data: plans = [] } = useSubscriptionPlans();

  const [auditPage, setAuditPage] = useState(1);
  const {
    data: auditData,
    isLoading: auditLoading,
    isError: auditIsError,
    error: auditError,
    refetch: refetchAudit,
  } = useAuditLogs({ companyId, page: auditPage, limit: 20 });

  const [qrPeriod, setQrPeriod] = useState<QrScanDateRange>("30d");
  const {
    data: qrData,
    isLoading: qrLoading,
    isError: qrIsError,
    error: qrError,
    refetch: refetchQr,
  } = useCompanyQrAnalytics(companyId, qrPeriod);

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
    const apiErr = error as ApiError | undefined;
    if (apiErr?.statusCode === 404) {
      return (
        <EmptyState
          title={t.companies.details.notFoundTitle}
          description={apiErr.message || t.companies.details.notFoundDesc}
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
    return <ErrorState message={apiErr?.message} onRetry={() => refetch()} />;
  }

  if (!company) return null;

  const displayName = getLocalizedText(company.companyName, locale);
  const displayCity = getLocalizedText(company.city, locale);
  const displayAddress = getLocalizedText(company.address, locale);
  const logoSrc = resolveCompanyLogoUrl(company.logo);
  const matchedPlan = plans.find((p) => p.planId === company.plan);
  const planLabel = matchedPlan
    ? getLocalizedText(matchedPlan.name, locale)
    : company.plan;

  return (
    <div className="space-y-6">
      <div>
        <Button variant="ghost" size="sm" asChild className="-ms-2">
          <Link href="/dashboard/companies">
            <ArrowLeft className={`h-4 w-4 ${dir === "rtl" ? "rotate-180" : ""}`} />
            <span>{t.companies.details.backToCompanies}</span>
          </Link>
        </Button>
      </div>

      {/* Header Card */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4 min-w-0">
            <Avatar className="h-14 w-14 shrink-0 rounded-xl">
              {logoSrc ? <AvatarImage src={logoSrc} alt={displayName} /> : null}
              <AvatarFallback className="text-base">
                {displayName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-xl font-semibold text-white">
                  {displayName}
                </h2>
                <StatusBadge status={company.subscriptionStatus} />
                {company.isArchived && <StatusBadge status="archived" />}
                {!company.enabled && (
                  <Badge variant="secondary">{t.status.disabled}</Badge>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                <span className="font-mono text-[#E8B923]">{company.companyId}</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                  {displayCity}
                </span>
                {company.phone && (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-zinc-500" />
                    {company.phone}
                  </span>
                )}
                {company.email && (
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5 text-zinc-500" />
                    {company.email}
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

      {/* Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">
            {t.companies.details.tabs.overview}
          </TabsTrigger>
          <TabsTrigger value="subscription">
            {t.companies.details.tabs.subscription}
          </TabsTrigger>
          <TabsTrigger value="branches">
            {t.companies.details.tabs.branches}
          </TabsTrigger>
          <TabsTrigger value="activity">
            {t.companies.details.tabs.activity}
          </TabsTrigger>
          <TabsTrigger value="qr">
            {t.dashboard.qrAnalytics.title}
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Overview */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Company Info & Access Code */}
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
                    {company.accessCode && (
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
                        <span>{copiedCode ? t.common.copied : t.common.copy}</span>
                      </Button>
                    )}
                  </div>
                  <code className="block font-mono text-base font-bold tracking-wider text-white select-all">
                    {company.accessCode || "—"}
                  </code>
                  <p className="text-[11px] text-zinc-400">
                    {t.companies.details.overview.accessCodeHelp}
                  </p>
                </div>

                <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                  <span className="text-zinc-400">Company ID</span>
                  <span className="font-mono text-white">{company.companyId}</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                  <span className="text-zinc-400">{t.companies.table.phone}</span>
                  <span className="text-white">{company.phone || "—"}</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                  <span className="text-zinc-400">Email</span>
                  <span className="text-white">{company.email || "—"}</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                  <span className="text-zinc-400">
                    {locale === "ar" ? "المدينة" : "City"}
                  </span>
                  <span className="text-white">{displayCity}</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                  <span className="text-zinc-400">{t.companies.form.address}</span>
                  <span className="text-white text-end">{displayAddress}</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                  <span className="text-zinc-400">
                    {t.companies.table.registrationDate}
                  </span>
                  <span className="text-white">
                    {formatDateTime(company.createdAt, numberLocale)}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-zinc-400">
                    {locale === "ar" ? "آخر تحديث" : "Last Updated"}
                  </span>
                  <span className="text-white">
                    {formatDateTime(company.updatedAt, numberLocale)}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Subscription Summary */}
            <Card>
              <CardHeader>
                <CardTitle>
                  {t.companies.details.overview.subscriptionSummary}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                  <span className="text-zinc-400">{t.companies.table.plan}</span>
                  <Badge variant="default">{planLabel}</Badge>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                  <span className="text-zinc-400">{t.companies.table.status}</span>
                  <StatusBadge status={company.subscriptionStatus} />
                </div>
                <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                  <span className="text-zinc-400">
                    {locale === "ar" ? "السعر الشهري" : "Monthly Price"}
                  </span>
                  <span className="font-semibold text-[#E8B923] tabular-nums">
                    {formatCurrency(
                      company.monthlyPrice ?? 0,
                      company.currency || APP_CONFIG.defaultCurrency,
                      numberLocale
                    )}
                  </span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                  <span className="text-zinc-400">
                    {locale === "ar" ? "مفعل / مؤرشف" : "Enabled / Archived"}
                  </span>
                  <span className="text-white">
                    {company.enabled ? t.common.yes : t.common.no} /{" "}
                    {company.isArchived ? t.common.yes : t.common.no}
                  </span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                  <span className="text-zinc-400">
                    {t.companies.table.startDate}
                  </span>
                  <span className="text-white">
                    {formatDate(company.subscriptionStartsAt, numberLocale)}
                  </span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                  <span className="text-zinc-400">
                    {t.companies.table.expirationDate}
                  </span>
                  <span className="text-white">
                    {formatDate(company.subscriptionEndsAt, numberLocale)}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-zinc-400">
                    {t.companies.table.branches}
                  </span>
                  <span className="text-white tabular-nums">
                    {formatNumber(company.branchesCount ?? 0, numberLocale)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab 2: Subscription & Extensions */}
        <TabsContent value="subscription" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>{t.companies.details.subscription.currentPlan}</CardTitle>
                <CardDescription className="mt-1">
                  {displayName} — {planLabel}
                </CardDescription>
              </div>
              {!company.isArchived && (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setModalAction("change-plan")}
                  >
                    <CreditCard className="h-4 w-4 text-[#D6A51F]" />
                    <span>{t.companies.actions.changePlan}</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setModalAction("extend")}
                  >
                    <CalendarPlus className="h-4 w-4 text-[#D6A51F]" />
                    <span>{t.companies.actions.extendSubscription}</span>
                  </Button>
                  <Button size="sm" onClick={() => setModalAction("trial")}>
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
                    {planLabel}
                  </p>
                </div>
                <div className="rounded-xl border border-[#242427] bg-[#111111] p-4">
                  <span className="text-xs text-zinc-400">
                    {t.companies.table.status}
                  </span>
                  <div className="mt-1.5">
                    <StatusBadge status={company.subscriptionStatus} />
                  </div>
                </div>
                <div className="rounded-xl border border-[#242427] bg-[#111111] p-4">
                  <span className="text-xs text-zinc-400">
                    {locale === "ar" ? "السعر الشهري" : "Monthly Price"}
                  </span>
                  <p className="mt-1 text-base font-semibold text-[#E8B923] tabular-nums">
                    {formatCurrency(
                      company.monthlyPrice ?? 0,
                      company.currency || APP_CONFIG.defaultCurrency,
                      numberLocale
                    )}
                  </p>
                </div>
                <div className="rounded-xl border border-[#242427] bg-[#111111] p-4">
                  <span className="text-xs text-zinc-400">
                    {t.companies.table.expirationDate}
                  </span>
                  <p className="mt-1 text-base font-semibold text-white">
                    {formatDate(company.subscriptionEndsAt, numberLocale)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-[#D6A51F]" />
                <CardTitle>
                  {locale === "ar" ? "تمديدات الاشتراك" : "Subscription Extensions"}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {!company.extensions || company.extensions.length === 0 ? (
                <EmptyState title={t.companies.details.subscription.noHistory} />
              ) : (
                <div className="space-y-3">
                  {company.extensions.map((ext, idx) => (
                    <div
                      key={ext.id || idx}
                      className="flex flex-col gap-2 rounded-xl border border-[#242427] bg-[#111111] p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1 text-xs">
                        <p className="font-semibold text-white">
                          {ext.extensionDuration
                            ? `+${ext.extensionDuration} days`
                            : formatDate(ext.newEndDate, numberLocale)}
                        </p>
                        {ext.reason && (
                          <p className="text-zinc-400">{ext.reason}</p>
                        )}
                      </div>
                      <div className="text-xs text-zinc-400 sm:text-end">
                        {ext.newEndDate && (
                          <p>→ {formatDate(ext.newEndDate, numberLocale)}</p>
                        )}
                        {ext.createdAt && (
                          <p className="text-zinc-500">
                            {formatDateTime(ext.createdAt, numberLocale)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Branches */}
        <TabsContent value="branches">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-[#D6A51F]" />
                <CardTitle>{t.companies.details.branches.branchesList}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {!company.branches || company.branches.length === 0 ? (
                <EmptyState title={t.companies.details.branches.noBranches} />
              ) : (
                <div className="overflow-hidden rounded-xl border border-[#242427]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>
                          {t.companies.details.branches.branchName}
                        </TableHead>
                        <TableHead>
                          {t.companies.details.branches.branchAddress}
                        </TableHead>
                        <TableHead>{t.companies.table.phone}</TableHead>
                        <TableHead>
                          {t.companies.details.branches.branchStatus}
                        </TableHead>
                        <TableHead>
                          {t.companies.table.registrationDate}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {company.branches.map((branch) => (
                        <TableRow key={branch.branchId}>
                          <TableCell className="font-mono text-xs text-zinc-400">
                            {branch.branchId}
                          </TableCell>
                          <TableCell className="font-medium text-white">
                            {getLocalizedText(branch.name, locale)}
                          </TableCell>
                          <TableCell className="text-xs text-zinc-400">
                            {getLocalizedText(branch.address, locale)}
                          </TableCell>
                          <TableCell className="text-xs text-zinc-300">
                            {branch.phone || "—"}
                          </TableCell>
                          <TableCell>
                            <StatusBadge
                              status={
                                branch.status === "active"
                                  ? "active"
                                  : "inactive"
                              }
                            />
                          </TableCell>
                          <TableCell className="text-xs text-zinc-400">
                            {formatDate(branch.createdAt, numberLocale)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 4: Audit Logs (`GET /company/audit-logs?companyId=...`) */}
        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-[#D6A51F]" />
                <CardTitle>{t.companies.details.activity.title}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {auditLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-xl" />
                  ))}
                </div>
              ) : auditIsError ? (
                <ErrorState
                  message={(auditError as ApiError | undefined)?.message}
                  onRetry={() => refetchAudit()}
                />
              ) : !auditData?.items || auditData.items.length === 0 ? (
                <EmptyState title={t.companies.details.activity.empty} />
              ) : (
                <div className="space-y-4">
                  <div className="relative space-y-4 before:absolute before:start-4 before:top-2 before:bottom-2 before:w-px before:bg-[#242427]">
                    {auditData.items.map((entry) => {
                      const formattedDetails = formatAuditDetails(entry.details);
                      return (
                        <div key={entry.id} className="relative ps-10">
                          <span className="absolute start-2.5 top-2 h-3 w-3 rounded-full border-2 border-[#D6A51F] bg-[#090909]" />
                          <div className="rounded-xl border border-[#242427] bg-[#111111] p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-sm font-semibold text-white">
                                {entry.action}
                              </span>
                              <span className="text-xs text-zinc-400">
                                {formatDateTime(entry.createdAt, numberLocale)}
                              </span>
                            </div>
                            {formattedDetails && (
                              <p className="mt-1.5 text-xs leading-relaxed text-zinc-300 break-all">
                                {formattedDetails}
                              </p>
                            )}
                            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-zinc-500">
                              <UserCheck className="h-3 w-3 text-[#D6A51F]" />
                              <span>
                                {t.companies.details.activity.responsibleAdmin}:{" "}
                                {entry.actor}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {auditData.totalPages > 1 && (
                    <div className="flex items-center justify-between text-xs text-zinc-400 pt-2">
                      <span>
                        {t.common.pageOf
                          .replace("{page}", String(auditData.page))
                          .replace("{total}", String(auditData.totalPages))}
                      </span>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={auditData.page <= 1}
                          onClick={() => setAuditPage((p) => Math.max(1, p - 1))}
                        >
                          {t.common.previous}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={auditData.page >= auditData.totalPages}
                          onClick={() =>
                            setAuditPage((p) =>
                              Math.min(auditData.totalPages, p + 1)
                            )
                          }
                        >
                          {t.common.next}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 5: QR Scan Analytics */}
        <TabsContent value="qr">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <QrCode className="h-4 w-4 text-[#D6A51F]" />
                  <CardTitle>{t.dashboard.qrAnalytics.title}</CardTitle>
                </div>
                <CardDescription className="mt-1">
                  {t.dashboard.qrAnalytics.subtitle}
                </CardDescription>
              </div>

              <Select
                value={qrPeriod}
                onValueChange={(v) => setQrPeriod(v as QrScanDateRange)}
              >
                <SelectTrigger className="w-[140px] text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">{t.dashboard.qrAnalytics.range7d}</SelectItem>
                  <SelectItem value="30d">{t.dashboard.qrAnalytics.range30d}</SelectItem>
                  <SelectItem value="90d">{t.dashboard.qrAnalytics.range90d}</SelectItem>
                </SelectContent>
              </Select>
            </CardHeader>

            <CardContent>
              {qrLoading ? (
                <Skeleton className="h-64 w-full rounded-xl" />
              ) : qrIsError ? (
                <ErrorState
                  message={(qrError as ApiError | undefined)?.message}
                  onRetry={() => refetchQr()}
                />
              ) : !qrData ? (
                <EmptyState title={t.dashboard.qrAnalytics.empty} />
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-[#242427] bg-[#111111] p-4">
                      <span className="text-xs text-zinc-400">
                        {t.dashboard.qrAnalytics.totalScans}
                      </span>
                      <p className="mt-1 text-xl font-bold text-white tabular-nums">
                        {formatNumber(qrData.totalQrScans, numberLocale)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#242427] bg-[#111111] p-4">
                      <span className="text-xs text-zinc-400">
                        {t.dashboard.qrAnalytics.trend}
                      </span>
                      <p
                        className={`mt-1 inline-flex items-center gap-1.5 text-xl font-bold tabular-nums ${
                          qrData.scanGrowthPercent >= 0
                            ? "text-emerald-400"
                            : "text-red-400"
                        }`}
                      >
                        {qrData.scanGrowthPercent >= 0 ? (
                          <TrendingUp className="h-4 w-4" />
                        ) : (
                          <TrendingDown className="h-4 w-4" />
                        )}
                        {qrData.scanGrowthPercent > 0
                          ? `+${qrData.scanGrowthPercent}%`
                          : `${qrData.scanGrowthPercent}%`}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#242427] bg-[#111111] p-4">
                      <span className="text-xs text-zinc-400">
                        {t.dashboard.qrAnalytics.lastScan}
                      </span>
                      <p className="mt-1 text-sm font-medium text-zinc-200">
                        {formatDateTime(qrData.lastScanDate, numberLocale)}
                      </p>
                    </div>
                  </div>

                  {qrData.daily.length === 0 ? (
                    <EmptyState title={t.dashboard.qrAnalytics.empty} />
                  ) : (
                    <div className="h-[260px] w-full pt-2" dir="ltr">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={qrData.daily}
                          margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                        >
                          <CartesianGrid
                            stroke="#222225"
                            strokeDasharray="3 3"
                            vertical={false}
                          />
                          <XAxis
                            dataKey="date"
                            stroke="#71717A"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(d: string) => d.slice(5)}
                          />
                          <YAxis
                            stroke="#71717A"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                            allowDecimals={false}
                          />
                          <RechartsTooltip
                            cursor={{ fill: "rgba(214,165,31,0.08)" }}
                            content={({ active, payload, label }) => {
                              if (!active || !payload?.length) return null;
                              return (
                                <div className="rounded-lg border border-[#2A2A2E] bg-[#111111] px-3 py-2 text-xs shadow-lg">
                                  <p className="text-zinc-400">{label}</p>
                                  <p className="mt-0.5 font-semibold text-[#E8B923] tabular-nums">
                                    {formatNumber(
                                      Number(payload[0]?.value ?? 0),
                                      numberLocale
                                    )}{" "}
                                    scans
                                  </p>
                                </div>
                              );
                            }}
                          />
                          <Bar dataKey="scans" fill="#D6A51F" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <CompanyActionModals
        company={company}
        action={modalAction}
        onClose={() => setModalAction(null)}
      />
    </div>
  );
}
