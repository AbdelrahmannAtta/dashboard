"use client";

import React, { useEffect, useState } from "react";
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
  ArrowUpRight,
  BarChart2,
  QrCode,
  Search,
  TrendingDown,
  TrendingUp,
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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { useQrScanDetail, useQrScansAnalytics } from "@/hooks/useDashboard";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatDateTime, formatNumber } from "@/lib/utils";
import { getLocalizedText } from "@/types/company";
import type { ApiError } from "@/types/api";
import type {
  Paginated,
  QrScanDateRange,
  QrScanListItem,
  QrScanSort,
} from "@/types/dashboard";

interface QrScansDetailsProps {
  initialQrScans?: Paginated<QrScanListItem>;
  bundleLoading?: boolean;
  bundleError?: ApiError | null;
  onRetryBundle?: () => void;
}

export function QrScansDetails({
  initialQrScans,
  bundleLoading = false,
  bundleError = null,
  onRetryBundle,
}: QrScansDetailsProps) {
  const { t, locale } = useLanguage();
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState<QrScanSort>("most");
  const [period, setPeriod] = useState<QrScanDateRange>("30d");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed !== debouncedSearch) {
        setDebouncedSearch(trimmed);
        setPage(1);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  const [detailCompanyId, setDetailCompanyId] = useState<string | null>(null);
  const [detailPeriod, setDetailPeriod] = useState<QrScanDateRange>("30d");

  const isDefaultBundleQuery =
    !debouncedSearch && period === "30d" && sort === "most" && page === 1;

  const {
    data: filteredData,
    isLoading: filteredLoading,
    isError: filteredIsError,
    error: filteredError,
    refetch,
  } = useQrScansAnalytics(
    {
      search: debouncedSearch,
      period,
      sort,
      page,
      limit: isDefaultBundleQuery ? 10 : 20,
    },
    initialQrScans
  );

  const {
    data: detailData,
    isLoading: detailLoading,
    isError: detailIsError,
    error: detailError,
    refetch: refetchDetail,
  } = useQrScanDetail(detailCompanyId, detailPeriod);

  const activeData =
    isDefaultBundleQuery && initialQrScans ? initialQrScans : filteredData;
  const isLoading =
    (isDefaultBundleQuery && bundleLoading && !activeData) ||
    (!isDefaultBundleQuery && filteredLoading);
  const isError =
    (isDefaultBundleQuery && Boolean(bundleError) && !activeData) ||
    (!isDefaultBundleQuery && filteredIsError);
  const errorMsg = isDefaultBundleQuery
    ? bundleError?.message
    : (filteredError as ApiError | undefined)?.message;

  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";
  const items = activeData?.items ?? [];

  return (
    <>
      <Card id="qr-analytics" className="scroll-mt-20">
        <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <QrCode className="h-4 w-4 text-[#D6A51F]" />
              <CardTitle>{t.dashboard.qrAnalytics.title}</CardTitle>
            </div>
            <CardDescription className="mt-1">
              {t.dashboard.qrAnalytics.subtitle}
            </CardDescription>
          </div>

          {/* Search, Period (7d/30d/90d), Sort (most/least) */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={t.dashboard.qrAnalytics.searchPlaceholder}
                className="ps-8 text-xs"
              />
            </div>

            <Select
              value={period}
              onValueChange={(v) => {
                setPeriod(v as QrScanDateRange);
                setPage(1);
              }}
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

            <Select
              value={sort}
              onValueChange={(v) => {
                setSort(v as QrScanSort);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-[155px] text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="most">
                  {t.dashboard.qrAnalytics.sortScansDesc}
                </SelectItem>
                <SelectItem value="least">
                  {t.dashboard.qrAnalytics.sortScansAsc}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : isError ? (
            <ErrorState
              title={t.dashboard.qrAnalytics.error}
              message={errorMsg}
              onRetry={() => {
                if (isDefaultBundleQuery && onRetryBundle) {
                  onRetryBundle();
                } else {
                  refetch();
                }
              }}
            />
          ) : items.length === 0 ? (
            <EmptyState
              title={t.dashboard.qrAnalytics.empty}
              icon={<QrCode className="h-5 w-5" />}
            />
          ) : (
            <>
              <div className="overflow-hidden rounded-xl border border-[#242427]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t.dashboard.qrAnalytics.company}</TableHead>
                      <TableHead>{t.dashboard.qrAnalytics.branch}</TableHead>
                      <TableHead>{t.dashboard.qrAnalytics.totalScans}</TableHead>
                      <TableHead>{t.dashboard.qrAnalytics.trend}</TableHead>
                      <TableHead>{t.dashboard.qrAnalytics.lastScan}</TableHead>
                      <TableHead className="text-end">{t.common.actions}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item) => {
                      const companyLabel = getLocalizedText(
                        item.companyName,
                        locale
                      );
                      const branchLabel = getLocalizedText(item.branchName, locale);

                      return (
                        <TableRow key={item.companyId}>
                          <TableCell>
                            <Link
                              href={`/dashboard/companies/${item.companyId}`}
                              className="flex items-center gap-3 group"
                            >
                              <Avatar className="h-8 w-8">
                                <AvatarFallback>
                                  {companyLabel.slice(0, 2).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <span className="font-medium text-white group-hover:text-[#E8B923] transition-colors">
                                {companyLabel}
                              </span>
                            </Link>
                          </TableCell>
                          <TableCell className="text-zinc-400">
                            {branchLabel}
                          </TableCell>
                          <TableCell className="font-semibold text-white tabular-nums">
                            {formatNumber(item.totalQrScans, numberLocale)}
                          </TableCell>
                          <TableCell>
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-medium tabular-nums ${
                                item.scanGrowthPercent > 0
                                  ? "text-emerald-400"
                                  : item.scanGrowthPercent < 0
                                  ? "text-red-400"
                                  : "text-zinc-400"
                              }`}
                            >
                              {item.scanGrowthPercent >= 0 ? (
                                <TrendingUp className="h-3.5 w-3.5" />
                              ) : (
                                <TrendingDown className="h-3.5 w-3.5" />
                              )}
                              {item.scanGrowthPercent > 0
                                ? `+${item.scanGrowthPercent}%`
                                : `${item.scanGrowthPercent}%`}
                            </span>
                          </TableCell>
                          <TableCell className="text-xs text-zinc-400">
                            {formatDateTime(item.lastScanDate, numberLocale)}
                          </TableCell>
                          <TableCell className="text-end">
                            <div className="inline-flex items-center gap-1">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setDetailCompanyId(item.companyId);
                                  setDetailPeriod(period);
                                }}
                              >
                                <BarChart2 className="h-3.5 w-3.5 text-[#D6A51F]" />
                                <span className="hidden sm:inline">
                                  {t.common.details}
                                </span>
                              </Button>
                              <Button variant="ghost" size="sm" asChild>
                                <Link
                                  href={`/dashboard/companies/${item.companyId}`}
                                  aria-label={companyLabel}
                                >
                                  <ArrowUpRight className="h-3.5 w-3.5" />
                                </Link>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {activeData && activeData.totalPages > 1 && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400">
                  <span>
                    {t.common.pageOf
                      .replace("{page}", String(activeData.page))
                      .replace("{total}", String(activeData.totalPages))}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={activeData.page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      {t.common.previous}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={activeData.page >= activeData.totalPages}
                      onClick={() =>
                        setPage((p) => Math.min(activeData.totalPages, p + 1))
                      }
                    >
                      {t.common.next}
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Daily QR Scan Analytics Detail Dialog (`GET /company/overview/qr-scans/:companyId`) */}
      <Dialog
        open={Boolean(detailCompanyId)}
        onOpenChange={(open) => !open && setDetailCompanyId(null)}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <div className="flex flex-wrap items-center justify-between gap-3 pe-6">
              <div>
                <DialogTitle className="flex items-center gap-2">
                  <QrCode className="h-4 w-4 text-[#D6A51F]" />
                  <span>
                    {detailData
                      ? getLocalizedText(detailData.companyName, locale)
                      : t.dashboard.qrAnalytics.title}
                  </span>
                </DialogTitle>
                <DialogDescription className="mt-1">
                  {detailData
                    ? `${getLocalizedText(detailData.branchName, locale)} · ${formatNumber(
                        detailData.totalQrScans,
                        numberLocale
                      )} ${t.dashboard.qrAnalytics.totalScans}`
                    : t.common.loading}
                </DialogDescription>
              </div>

              <Select
                value={detailPeriod}
                onValueChange={(v) => setDetailPeriod(v as QrScanDateRange)}
              >
                <SelectTrigger className="w-[130px] text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">
                    {t.dashboard.qrAnalytics.range7d}
                  </SelectItem>
                  <SelectItem value="30d">
                    {t.dashboard.qrAnalytics.range30d}
                  </SelectItem>
                  <SelectItem value="90d">
                    {t.dashboard.qrAnalytics.range90d}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </DialogHeader>

          {detailLoading ? (
            <Skeleton className="h-64 w-full rounded-xl" />
          ) : detailIsError ? (
            <ErrorState
              message={(detailError as ApiError | undefined)?.message}
              onRetry={() => refetchDetail()}
            />
          ) : !detailData?.daily || detailData.daily.length === 0 ? (
            <EmptyState title={t.dashboard.qrAnalytics.empty} />
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="rounded-lg border border-[#242427] bg-[#111111] p-3">
                  <span className="text-zinc-400 block">
                    {t.dashboard.qrAnalytics.totalScans}
                  </span>
                  <span className="mt-1 block text-base font-bold text-white tabular-nums">
                    {formatNumber(detailData.totalQrScans, numberLocale)}
                  </span>
                </div>
                <div className="rounded-lg border border-[#242427] bg-[#111111] p-3">
                  <span className="text-zinc-400 block">
                    {t.dashboard.qrAnalytics.trend}
                  </span>
                  <span
                    className={`mt-1 block text-base font-bold tabular-nums ${
                      detailData.scanGrowthPercent >= 0
                        ? "text-emerald-400"
                        : "text-red-400"
                    }`}
                  >
                    {detailData.scanGrowthPercent > 0
                      ? `+${detailData.scanGrowthPercent}%`
                      : `${detailData.scanGrowthPercent}%`}
                  </span>
                </div>
                <div className="rounded-lg border border-[#242427] bg-[#111111] p-3">
                  <span className="text-zinc-400 block">
                    {t.dashboard.qrAnalytics.lastScan}
                  </span>
                  <span className="mt-1 block text-xs font-medium text-zinc-200">
                    {formatDateTime(detailData.lastScanDate, numberLocale)}
                  </span>
                </div>
              </div>

              <div className="h-[240px] w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={detailData.daily}
                    margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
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
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
