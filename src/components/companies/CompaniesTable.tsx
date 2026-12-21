"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Archive,
  Building2,
  Check,
  Copy,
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { CompanyActions } from "./CompanyActions";
import {
  CompanyActionModals,
  type CompanyModalAction,
} from "./CompanyActionModals";
import { useCompanies } from "@/hooks/useCompanies";
import { useSubscriptionPlans } from "@/hooks/useSubscriptions";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatDate, formatNumber } from "@/lib/utils";
import type { Company, CompanyFilters, CompanyStatus } from "@/types/company";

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
  const urlExpiringSoon = searchParams.get("expiringSoon") === "true";
  const urlArchived = searchParams.get("archived") === "true";
  const urlFrom = searchParams.get("registeredFrom") || "";
  const urlTo = searchParams.get("registeredTo") || "";
  const urlSort = (searchParams.get("sortBy") ||
    "createdAt_desc") as CompanyFilters["sortBy"];
  const urlPage = Math.max(1, Number(searchParams.get("page") || "1") || 1);

  const [draftSearch, setDraftSearch] = useState<string | null>(null);
  const searchInput = draftSearch ?? urlSearch;
  const [activeCompany, setActiveCompany] = useState<Company | null>(null);
  const [activeAction, setActiveAction] = useState<CompanyModalAction | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  // Debounce search input updates to URL
  useEffect(() => {
    if (draftSearch === null) return;
    const timer = setTimeout(() => {
      if (draftSearch.trim() !== urlSearch) {
        updateQueryParams({ search: draftSearch.trim() || null, page: 1 });
      }
      setDraftSearch(null);
    }, 280);
    return () => clearTimeout(timer);
  }, [draftSearch, urlSearch, updateQueryParams]);

  const filters: CompanyFilters = {
    search: urlSearch,
    status: urlStatus,
    plan: urlPlan,
    expiringSoon: urlExpiringSoon,
    archived: urlArchived,
    registeredFrom: urlFrom || undefined,
    registeredTo: urlTo || undefined,
    sortBy: urlSort,
    page: urlPage,
    pageSize: 10,
  };

  const { data, isLoading, isError, error, refetch } = useCompanies(filters);
  const { data: plans = [] } = useSubscriptionPlans();

  const companies = data?.data ?? [];
  const pagination = data?.pagination;

  const hasActiveFilters =
    Boolean(urlSearch) ||
    urlStatus !== "all" ||
    urlPlan !== "all" ||
    urlExpiringSoon ||
    Boolean(urlFrom) ||
    Boolean(urlTo);

  const resetAllFilters = () => {
    setDraftSearch(null);
    updateQueryParams({
      search: null,
      status: null,
      plan: null,
      expiringSoon: null,
      registeredFrom: null,
      registeredTo: null,
      page: 1,
    });
  };

  const triggerAction = (company: Company, action: CompanyModalAction) => {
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
            {pagination && (
              <Badge variant="secondary" className="tabular-nums">
                {t.companies.totalCount.replace(
                  "{count}",
                  formatNumber(pagination.totalItems, numberLocale)
                )}
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-[#A1A1AA]">{t.companies.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant={urlArchived ? "secondary" : "outline"}
            onClick={() =>
              updateQueryParams({ archived: !urlArchived, page: 1 })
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
            onClick={() => updateQueryParams({ archived: false, page: 1 })}
          >
            {t.companies.viewActiveList}
          </Button>
        </div>
      )}

      {/* Filters Card */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {/* Search */}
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
              onValueChange={(val) =>
                updateQueryParams({ status: val, page: 1 })
              }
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
                <SelectItem value="expired">{t.status.expired}</SelectItem>
                <SelectItem value="suspended">{t.status.suspended}</SelectItem>
              </SelectContent>
            </Select>

            {/* Plan Filter */}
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
                {plans.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Expiration Status */}
            <Select
              value={urlExpiringSoon ? "expiringSoon" : "all"}
              onValueChange={(val) =>
                updateQueryParams({
                  expiringSoon: val === "expiringSoon",
                  page: 1,
                })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder={t.companies.filters.expirationLabel} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {t.companies.filters.allExpirations}
                </SelectItem>
                <SelectItem value="expiringSoon">
                  {t.companies.filters.expiringSoonOnly}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Secondary filter row: Registration Dates, Sort, Reset */}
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
                      registeredFrom: e.target.value || null,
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
                      registeredTo: e.target.value || null,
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
                onValueChange={(val) =>
                  updateQueryParams({ sortBy: val, page: 1 })
                }
              >
                <SelectTrigger className="h-8 w-[180px] text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="createdAt_desc">
                    {t.companies.filters.sortNewest}
                  </SelectItem>
                  <SelectItem value="createdAt_asc">
                    {t.companies.filters.sortOldest}
                  </SelectItem>
                  <SelectItem value="name_asc">
                    {t.companies.filters.sortNameAsc}
                  </SelectItem>
                  <SelectItem value="expiration_asc">
                    {t.companies.filters.sortExpirationAsc}
                  </SelectItem>
                  <SelectItem value="scans_desc">
                    {t.companies.filters.sortScansDesc}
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

      {/* Content Area: Loading / Error / Empty / Table + Mobile Cards */}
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
          message={error?.message}
          onRetry={() => refetch()}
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
          {/* Desktop Table */}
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
                {companies.map((company) => (
                  <TableRow key={company.id}>
                    <TableCell>
                      <Avatar className="h-9 w-9">
                        {company.logo ? (
                          <AvatarImage src={company.logo} alt={company.name} />
                        ) : null}
                        <AvatarFallback>
                          {company.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </TableCell>
                    <TableCell className="font-medium text-white">
                      <Link
                        href={`/dashboard/companies/${company.id}`}
                        className="hover:text-[#E8B923] transition-colors"
                      >
                        {company.name}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="inline-flex items-center gap-1.5 rounded-md border border-[#27272A] bg-[#111111] px-2 py-1">
                        <code className="font-mono text-xs text-[#E8B923]">
                          {company.accessCode}
                        </code>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyCode(company.id, company.accessCode)
                          }
                          aria-label={t.companies.form.copyAccessCode}
                          className="rounded p-0.5 text-zinc-400 transition-colors hover:text-white cursor-pointer"
                        >
                          {copiedId === company.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </TableCell>
                    <TableCell className="text-zinc-400 text-xs whitespace-nowrap">
                      {company.phone || "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {company.subscriptionPlan}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <StatusBadge status={company.status} />
                        {company.isArchived && (
                          <StatusBadge status="archived" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-zinc-400 whitespace-nowrap">
                      {formatDate(company.subscriptionStartDate, numberLocale)}
                    </TableCell>
                    <TableCell className="text-xs text-zinc-300 whitespace-nowrap">
                      {formatDate(company.subscriptionEndDate, numberLocale)}
                    </TableCell>
                    <TableCell className="text-center tabular-nums">
                      {formatNumber(company.branchesCount, numberLocale)}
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
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Mobile Card Layout */}
          <div className="grid gap-3 md:hidden">
            {companies.map((company) => (
              <Card key={company.id}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/dashboard/companies/${company.id}`}
                      className="flex items-center gap-3 min-w-0"
                    >
                      <Avatar className="h-10 w-10 shrink-0">
                        {company.logo ? (
                          <AvatarImage src={company.logo} alt={company.name} />
                        ) : null}
                        <AvatarFallback>
                          {company.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-white">
                          {company.name}
                        </p>
                        <p className="truncate font-mono text-xs text-[#E8B923]">
                          {company.accessCode}
                        </p>
                      </div>
                    </Link>

                    <CompanyActions
                      company={company}
                      onTriggerAction={triggerAction}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={company.status} />
                    {company.isArchived && <StatusBadge status="archived" />}
                    <Badge variant="outline" className="text-xs">
                      {company.subscriptionPlan}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 border-t border-[#242427] pt-3 text-xs">
                    <div>
                      <span className="text-zinc-500 block">
                        {t.companies.table.expirationDate}
                      </span>
                      <span className="text-zinc-200">
                        {formatDate(company.subscriptionEndDate, numberLocale)}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">
                        {t.companies.table.branches}
                      </span>
                      <span className="text-zinc-200 tabular-nums">
                        {formatNumber(company.branchesCount, numberLocale)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {pagination && (
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400">
              <span>
                {t.common.showingResults
                  .replace(
                    "{from}",
                    String((pagination.page - 1) * pagination.pageSize + 1)
                  )
                  .replace(
                    "{to}",
                    String(
                      Math.min(
                        pagination.page * pagination.pageSize,
                        pagination.totalItems
                      )
                    )
                  )
                  .replace("{total}", String(pagination.totalItems))}
              </span>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() =>
                    updateQueryParams({ page: Math.max(1, pagination.page - 1) })
                  }
                >
                  {t.common.previous}
                </Button>
                <span className="px-2 text-zinc-300 tabular-nums">
                  {t.common.pageOf
                    .replace("{page}", String(pagination.page))
                    .replace("{total}", String(pagination.totalPages))}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    updateQueryParams({
                      page: Math.min(pagination.totalPages, pagination.page + 1),
                    })
                  }
                >
                  {t.common.next}
                </Button>
              </div>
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
    </div>
  );
}
