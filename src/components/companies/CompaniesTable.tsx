"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Archive,
  Building2,
  Check,
  Copy,
  History,
  Plus,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { CompanyActions, type CompanyModalAction } from "./CompanyActions";
import { CompanyActionModals } from "./CompanyActionModals";
import {
  useAuditLogs,
  useCompanies,
  useSearchCompanies,
  useSubscriptionPlans,
} from "@/hooks/useCompanies";
import { useLanguage } from "@/i18n/LanguageProvider";
import { APP_CONFIG } from "@/lib/constants";
import { formatDate, formatDateTime, formatNumber } from "@/lib/utils";
import {
  getLocalizedText,
  resolveCompanyLogoUrl,
  type AccountType,
  type CompanyFilters,
  type CompanyListItem,
  type CompanySort,
  type CompanyStatus,
} from "@/types/company";
import type { ApiError } from "@/types/api";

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

export function CompaniesTable() {
  const { t, locale } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";

  // Read URL query parameters
  const urlSearch = searchParams.get("search") || "";
  const urlStatus = (searchParams.get("status") || "all") as CompanyStatus | "all";
  const urlPlan = searchParams.get("plan") || "all";
  const urlAccountType = (searchParams.get("accountType") ||
    "all") as AccountType;
  const urlArchived = searchParams.get("archived") === "true";
  const urlExpiringSoon = searchParams.get("expiringSoon") === "true";
  const urlFrom = searchParams.get("createdFrom") || "";
  const urlTo = searchParams.get("createdTo") || "";
  const urlSort = (searchParams.get("sort") ||
    (urlExpiringSoon ? "ending_soon" : "newest")) as CompanySort;
  const urlPage = Math.max(1, Number(searchParams.get("page") || "1") || 1);

  const [draftSearch, setDraftSearch] = useState<string | null>(null);
  const searchInput = draftSearch ?? urlSearch;
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeCompany, setActiveCompany] = useState<CompanyListItem | null>(
    null
  );
  const [activeAction, setActiveAction] = useState<CompanyModalAction | null>(
    null
  );
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [auditPage, setAuditPage] = useState(1);

  const updateQueryParams = useCallback(
    (updates: Record<string, string | boolean | number | null | undefined>) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, val]) => {
        if (
          val === undefined ||
          val === null ||
          val === "" ||
          val === "all" ||
          val === false
        ) {
          next.delete(key);
        } else {
          next.set(key, String(val));
        }
      });
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // Debounce search input -> resets page to 1
  useEffect(() => {
    if (draftSearch === null) return;
    const timer = setTimeout(() => {
      if (draftSearch.trim() !== urlSearch) {
        updateQueryParams({ search: draftSearch.trim() || null, page: 1 });
      }
      setDraftSearch(null);
    }, 350);
    return () => clearTimeout(timer);
  }, [draftSearch, urlSearch, updateQueryParams]);

  const isSearchMode = Boolean(urlSearch.trim());

  const filters: CompanyFilters = {
    status: urlStatus,
    plan: urlPlan,
    accountType: urlArchived ? "archived" : urlAccountType,
    archived: urlArchived,
    createdFrom: urlFrom ? new Date(`${urlFrom}T00:00:00.000Z`).toISOString() : undefined,
    createdTo: urlTo ? new Date(`${urlTo}T23:59:59.999Z`).toISOString() : undefined,
    sort: urlSort,
    page: urlPage,
    limit: APP_CONFIG.defaultPageSize,
  };

  // Initial load: GET /company/subscription-plans & GET /company/venues?page=1&limit=20&sort=newest
  const { data: plans = [] } = useSubscriptionPlans();
  const activePlans = useMemo(
    () => plans.filter((p) => p.status === "active"),
    [plans]
  );

  const planNameById = useMemo(() => {
    const map = new Map<string, string>();
    plans.forEach((p) => map.set(p.planId, getLocalizedText(p.name, locale)));
    return map;
  }, [plans, locale]);

  const {
    data: venuesData,
    isLoading: venuesLoading,
    isError: venuesIsError,
    error: venuesError,
    refetch: refetchVenues,
  } = useCompanies(filters, !isSearchMode);

  // Search: GET /company/venues/search?q={query}&page=1&limit=20 (+ active filters)
  const {
    data: searchData,
    isLoading: searchLoading,
    isError: searchIsError,
    error: searchError,
    refetch: refetchSearch,
  } = useSearchCompanies(urlSearch.trim(), filters, isSearchMode);

  const {
    data: auditData,
    isLoading: auditLoading,
    isError: auditIsError,
    error: auditError,
    refetch: refetchAudit,
  } = useAuditLogs(
    { page: auditPage, limit: APP_CONFIG.defaultPageSize },
    auditModalOpen
  );

  const activeData = isSearchMode ? searchData : venuesData;
  const companies = activeData?.items ?? [];
  const total = activeData?.total ?? 0;
  const currentPage = activeData?.page ?? urlPage;
  const limit = activeData?.limit ?? APP_CONFIG.defaultPageSize;
  const totalPages = activeData?.totalPages ?? 0;

  const isLoading = isSearchMode ? searchLoading : venuesLoading;
  const isError = isSearchMode ? searchIsError : venuesIsError;
  const activeError = (isSearchMode ? searchError : venuesError) as
    | ApiError
    | undefined;

  const hasActiveFilters =
    Boolean(urlSearch) ||
    urlStatus !== "all" ||
    urlPlan !== "all" ||
    urlAccountType !== "all" ||
    Boolean(urlFrom) ||
    Boolean(urlTo) ||
    urlExpiringSoon;

  const resetAllFilters = () => {
    setDraftSearch(null);
    updateQueryParams({
      search: null,
      status: null,
      plan: null,
      accountType: null,
      expiringSoon: null,
      createdFrom: null,
      createdTo: null,
      sort: null,
      page: 1,
    });
  };

  const handleCopyCode = async (companyId: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(companyId);
      toast.success(t.companies.form.accessCodeCopied);
      setTimeout(() => {
        setCopiedId((prev) => (prev === companyId ? null : prev));
      }, 2000);
    } catch {
      toast.error("Failed to copy access code.");
    }
  };

  const triggerAction = (company: CompanyListItem, action: CompanyModalAction) => {
    setActiveCompany(company);
    setActiveAction(action);
  };

  return (
    <div className="space-y-5">
      {/* Top Header Strip */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-semibold tracking-tight text-white">
              {t.companies.title}
            </h2>
            <Badge variant="secondary" className="tabular-nums">
              {t.companies.totalCount.replace(
                "{count}",
                formatNumber(total, numberLocale)
              )}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-[#A1A1AA]">{t.companies.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            onClick={() => {
              setAuditPage(1);
              setAuditModalOpen(true);
            }}
          >
            <History className="h-4 w-4 text-[#D6A51F]" />
            <span>{locale === "ar" ? "سجل التدقيق" : "Audit Logs"}</span>
          </Button>

          <Button
            variant={urlArchived ? "secondary" : "outline"}
            onClick={() =>
              updateQueryParams({
                archived: !urlArchived,
                accountType: !urlArchived ? "archived" : null,
                page: 1,
              })
            }
          >
            {urlArchived ? (
              <>
                <RotateCcw className="h-4 w-4" />
                <span>{t.companies.viewActiveList}</span>
              </>
            ) : (
              <>
                <Archive className="h-4 w-4" />
                <span>{t.companies.viewArchived}</span>
              </>
            )}
          </Button>

          <Button asChild>
            <Link href="/dashboard/companies/new">
              <Plus className="h-4 w-4" />
              <span>{t.companies.addNewCompany}</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Archived Banner */}
      {urlArchived && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-700/60 bg-[#151515] px-4 py-3 text-xs text-zinc-300">
          <div className="flex items-center gap-2">
            <Archive className="h-4 w-4 text-[#D6A51F]" />
            <span>{t.companies.archivedBanner}</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              updateQueryParams({
                archived: false,
                accountType: null,
                page: 1,
              })
            }
          >
            {t.companies.viewActiveList}
          </Button>
        </div>
      )}

      {/* Filters Card */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {/* Debounced Server-Side Search */}
            <div className="relative sm:col-span-2">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <Input
                value={searchInput}
                onChange={(e) => setDraftSearch(e.target.value)}
                placeholder={t.companies.filters.searchPlaceholder}
                className="ps-9"
              />
            </div>

            {/* Status Filter */}
            <Select
              value={urlStatus}
              onValueChange={(val) => updateQueryParams({ status: val, page: 1 })}
            >
              <SelectTrigger>
                <SelectValue placeholder={t.companies.filters.statusLabel} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {t.companies.filters.statusLabel}: {t.common.all}
                </SelectItem>
                <SelectItem value="active">{t.status.active}</SelectItem>
                <SelectItem value="trial">{t.status.trial}</SelectItem>
                <SelectItem value="paused">{t.status.paused}</SelectItem>
                <SelectItem value="suspended">{t.status.suspended}</SelectItem>
                <SelectItem value="expired">{t.status.expired}</SelectItem>
              </SelectContent>
            </Select>

            {/* Plan Filter (from GET /company/subscription-plans) */}
            <Select
              value={urlPlan}
              onValueChange={(val) => updateQueryParams({ plan: val, page: 1 })}
            >
              <SelectTrigger>
                <SelectValue placeholder={t.companies.filters.planLabel} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {t.companies.filters.planLabel}: {t.common.all}
                </SelectItem>
                {activePlans.map((p) => (
                  <SelectItem key={p.planId} value={p.planId}>
                    {getLocalizedText(p.name, locale)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Account Type Filter */}
            <Select
              value={urlArchived ? "archived" : urlAccountType}
              onValueChange={(val) =>
                updateQueryParams({
                  accountType: val,
                  archived: val === "archived",
                  page: 1,
                })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {locale === "ar" ? "الحسابات: الكل" : "Accounts: All"}
                </SelectItem>
                <SelectItem value="active">
                  {locale === "ar" ? "نشطة فقط" : "Active Only"}
                </SelectItem>
                <SelectItem value="archived">
                  {locale === "ar" ? "مؤرشفة فقط" : "Archived Only"}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Secondary Filter Row: Registration Date Range, Sort, Reset */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-zinc-400">
                  {t.companies.filters.registeredFrom}:
                </span>
                <Input
                  type="date"
                  value={urlFrom}
                  onChange={(e) =>
                    updateQueryParams({
                      createdFrom: e.target.value || null,
                      page: 1,
                    })
                  }
                  className="h-8 w-auto text-xs"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-xs text-zinc-400">
                  {t.companies.filters.registeredTo}:
                </span>
                <Input
                  type="date"
                  value={urlTo}
                  onChange={(e) =>
                    updateQueryParams({
                      createdTo: e.target.value || null,
                      page: 1,
                    })
                  }
                  className="h-8 w-auto text-xs"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Select
                value={urlSort}
                onValueChange={(val) => updateQueryParams({ sort: val, page: 1 })}
              >
                <SelectTrigger className="h-8 w-[190px] text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">
                    {t.companies.filters.sortNewest}
                  </SelectItem>
                  <SelectItem value="oldest">
                    {t.companies.filters.sortOldest}
                  </SelectItem>
                  <SelectItem value="name_asc">
                    {t.companies.filters.sortNameAsc}
                  </SelectItem>
                  <SelectItem value="name_desc">
                    {locale === "ar" ? "الاسم (ي–أ)" : "Name (Z–A)"}
                  </SelectItem>
                  <SelectItem value="ending_soon">
                    {t.companies.filters.sortExpirationAsc}
                  </SelectItem>
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetAllFilters}
                  className="h-8 text-xs text-zinc-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{t.common.resetFilters}</span>
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content Area: Loading / Error / Empty / Table */}
      {isLoading ? (
        <Card>
          <CardContent className="p-4 space-y-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-14 w-full rounded-lg" />
            ))}
          </CardContent>
        </Card>
      ) : isError ? (
        <ErrorState
          title={t.companies.table.errorTitle}
          message={activeError?.message}
          onRetry={() => (isSearchMode ? refetchSearch() : refetchVenues())}
        />
      ) : companies.length === 0 ? (
        <EmptyState
          title={t.companies.table.emptyTitle}
          description={t.companies.table.emptyDesc}
          icon={<Building2 className="h-5 w-5" />}
          action={
            hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={resetAllFilters}>
                {t.common.resetFilters}
              </Button>
            ) : (
              <Button size="sm" asChild>
                <Link href="/dashboard/companies/new">
                  <Plus className="h-4 w-4" />
                  {t.companies.addNewCompany}
                </Link>
              </Button>
            )
          }
        />
      ) : (
        <>
          {/* Desktop Table — 11 Columns */}
          <Card className="hidden md:block overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.companies.table.logo}</TableHead>
                  <TableHead>{t.companies.table.name}</TableHead>
                  <TableHead>{t.companies.table.accessCode}</TableHead>
                  <TableHead>{t.companies.table.phone}</TableHead>
                  <TableHead>{t.companies.table.plan}</TableHead>
                  <TableHead>{t.companies.table.status}</TableHead>
                  <TableHead>{t.companies.table.startDate}</TableHead>
                  <TableHead>{t.companies.table.expirationDate}</TableHead>
                  <TableHead>{t.companies.table.branches}</TableHead>
                  <TableHead>{t.companies.table.registrationDate}</TableHead>
                  <TableHead className="text-end">
                    {t.companies.table.actions}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companies.map((company) => {
                  const displayName = getLocalizedText(company.companyName, locale);
                  const displayCity = getLocalizedText(company.city, locale);
                  const logoSrc = resolveCompanyLogoUrl(company.logo);
                  const planLabel =
                    planNameById.get(company.plan) || company.plan || "—";

                  return (
                    <TableRow key={company.companyId}>
                      <TableCell>
                        <Avatar className="h-9 w-9">
                          {logoSrc ? (
                            <AvatarImage src={logoSrc} alt={displayName} />
                          ) : null}
                          <AvatarFallback>
                            {displayName.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`/dashboard/companies/${company.companyId}`}
                          className="group block"
                        >
                          <p className="font-medium text-white group-hover:text-[#E8B923] transition-colors">
                            {displayName}
                          </p>
                          <p className="text-xs text-zinc-400">
                            {displayCity} ·{" "}
                            <span className="font-mono text-zinc-500">
                              {company.companyId}
                            </span>
                          </p>
                        </Link>
                      </TableCell>
                      <TableCell>
                        {company.accessCode ? (
                          <div className="inline-flex items-center gap-1.5 rounded-md border border-[#27272A] bg-[#111111] px-2 py-1">
                            <code className="font-mono text-xs text-[#E8B923]">
                              {company.accessCode}
                            </code>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyCode(
                                  company.companyId,
                                  company.accessCode
                                )
                              }
                              aria-label={t.companies.form.copyAccessCode}
                              className="rounded p-0.5 text-zinc-400 transition-colors hover:text-white cursor-pointer"
                            >
                              {copiedId === company.companyId ? (
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-zinc-500">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-zinc-300 text-xs whitespace-nowrap">
                        {company.phone || "—"}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {planLabel}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <StatusBadge status={company.subscriptionStatus} />
                          {company.isArchived && (
                            <StatusBadge status="archived" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-zinc-400 whitespace-nowrap">
                        {formatDate(company.subscriptionStartsAt, numberLocale)}
                      </TableCell>
                      <TableCell className="text-xs text-zinc-300 whitespace-nowrap">
                        {formatDate(company.subscriptionEndsAt, numberLocale)}
                      </TableCell>
                      <TableCell className="text-center tabular-nums">
                        {formatNumber(company.branchesCount ?? 0, numberLocale)}
                      </TableCell>
                      <TableCell className="text-xs text-zinc-400 whitespace-nowrap">
                        {formatDate(company.createdAt, numberLocale)}
                      </TableCell>
                      <TableCell className="text-end">
                        <CompanyActions
                          company={company}
                          onTriggerAction={triggerAction}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>

          {/* Mobile Card Layout */}
          <div className="grid gap-3 md:hidden">
            {companies.map((company) => {
              const displayName = getLocalizedText(company.companyName, locale);
              const logoSrc = resolveCompanyLogoUrl(company.logo);
              const planLabel =
                planNameById.get(company.plan) || company.plan || "—";

              return (
                <Card key={company.companyId}>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        href={`/dashboard/companies/${company.companyId}`}
                        className="flex items-center gap-3 min-w-0"
                      >
                        <Avatar className="h-10 w-10 shrink-0">
                          {logoSrc ? (
                            <AvatarImage src={logoSrc} alt={displayName} />
                          ) : null}
                          <AvatarFallback>
                            {displayName.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-white">
                            {displayName}
                          </p>
                          <p className="truncate font-mono text-xs text-[#E8B923]">
                            {company.accessCode || company.companyId}
                          </p>
                        </div>
                      </Link>

                      <CompanyActions
                        company={company}
                        onTriggerAction={triggerAction}
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={company.subscriptionStatus} />
                      {company.isArchived && <StatusBadge status="archived" />}
                      <Badge variant="outline" className="text-xs">
                        {planLabel}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-2 border-t border-[#242427] pt-3 text-xs">
                      <div>
                        <span className="text-zinc-500 block">
                          {t.companies.table.expirationDate}
                        </span>
                        <span className="text-zinc-200">
                          {formatDate(company.subscriptionEndsAt, numberLocale)}
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block">
                          {t.companies.table.branches}
                        </span>
                        <span className="text-zinc-200 tabular-nums">
                          {formatNumber(company.branchesCount ?? 0, numberLocale)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Pagination */}
          {total > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400">
              <span>
                {t.common.showingResults
                  .replace("{from}", String((currentPage - 1) * limit + 1))
                  .replace("{to}", String(Math.min(currentPage * limit, total)))
                  .replace("{total}", String(total))}
              </span>

              {totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage <= 1}
                    onClick={() =>
                      updateQueryParams({ page: Math.max(1, currentPage - 1) })
                    }
                  >
                    {t.common.previous}
                  </Button>
                  <span className="px-2 text-zinc-300 tabular-nums">
                    {t.common.pageOf
                      .replace("{page}", String(currentPage))
                      .replace("{total}", String(totalPages))}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage >= totalPages}
                    onClick={() =>
                      updateQueryParams({
                        page: Math.min(totalPages, currentPage + 1),
                      })
                    }
                  >
                    {t.common.next}
                  </Button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Action Modals */}
      <CompanyActionModals
        company={activeCompany}
        action={activeAction}
        onClose={() => {
          setActiveAction(null);
          setActiveCompany(null);
        }}
      />

      {/* Platform Audit Logs Dialog (`GET /company/audit-logs`) */}
      <Dialog open={auditModalOpen} onOpenChange={setAuditModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#D6A51F]" />
              <span>{t.companies.details.activity.title}</span>
            </DialogTitle>
            <DialogDescription>
              {auditData
                ? `${formatNumber(auditData.total, numberLocale)} records`
                : ""}
            </DialogDescription>
          </DialogHeader>

          {auditLoading ? (
            <div className="space-y-2.5">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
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
              <div className="max-h-96 space-y-2.5 overflow-y-auto pe-1">
                {auditData.items.map((entry) => {
                  const formattedDetails = formatAuditDetails(entry.details);
                  return (
                    <div
                      key={entry.id}
                      className="rounded-xl border border-[#242427] bg-[#111111] p-3.5 text-xs space-y-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-[#E8B923]">
                          {entry.action}
                        </span>
                        <span className="text-zinc-400">
                          {formatDateTime(entry.createdAt, numberLocale)}
                        </span>
                      </div>
                      <div className="text-zinc-300">
                        <span>{entry.companyId}</span> ·{" "}
                        <span className="text-zinc-400">{entry.actor}</span>
                      </div>
                      {formattedDetails && (
                        <p className="text-[11px] text-zinc-400 break-all">
                          {formattedDetails}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {auditData.totalPages > 1 && (
                <div className="flex items-center justify-between text-xs text-zinc-400 pt-2 border-t border-[#242427]">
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
        </DialogContent>
      </Dialog>
    </div>
  );
}
