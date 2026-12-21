"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { useQrScansAnalytics } from "@/hooks/useDashboard";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatDateTime, formatNumber } from "@/lib/utils";
import type { QrScanDateRange, QrScansParams } from "@/types/dashboard";

export function QrScansDetails() {
  const { t, locale } = useLanguage();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] =
    useState<QrScansParams["sortBy"]>("scans_desc");
  const [dateRange, setDateRange] = useState<QrScanDateRange>("30d");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error, refetch } = useQrScansAnalytics({
    search,
    sortBy,
    dateRange,
    page,
    pageSize: 6,
  });

  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";
  const pagination = data?.pagination;

  return (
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

        {/* Search, Date Range, Sort */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={t.dashboard.qrAnalytics.searchPlaceholder}
              className="ps-8 text-xs"
            />
          </div>

          <Select
            value={dateRange}
            onValueChange={(v) => {
              setDateRange(v as QrScanDateRange);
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
              <SelectItem value="all">{t.dashboard.qrAnalytics.rangeAll}</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={sortBy}
            onValueChange={(v) => {
              setSortBy(v as QrScansParams["sortBy"]);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[165px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="scans_desc">
                {t.dashboard.qrAnalytics.sortScansDesc}
              </SelectItem>
              <SelectItem value="scans_asc">
                {t.dashboard.qrAnalytics.sortScansAsc}
              </SelectItem>
              <SelectItem value="name_asc">
                {t.dashboard.qrAnalytics.sortNameAsc}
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
            message={error?.message}
            onRetry={() => refetch()}
          />
        ) : !data?.data || data.data.length === 0 ? (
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
                  {data.data.map((item) => (
                    <TableRow key={item.companyId}>
                      <TableCell>
                        <Link
                          href={`/dashboard/companies/${item.companyId}`}
                          className="flex items-center gap-3 group"
                        >
                          <Avatar className="h-8 w-8">
                            {item.companyLogo ? (
                              <AvatarImage
                                src={item.companyLogo}
                                alt={item.companyName}
                              />
                            ) : null}
                            <AvatarFallback>
                              {item.companyName.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-white group-hover:text-[#E8B923] transition-colors">
                            {item.companyName}
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell className="text-zinc-400">
                        {item.branchName || t.dashboard.qrAnalytics.singleLocation}
                      </TableCell>
                      <TableCell className="font-semibold text-white tabular-nums">
                        {formatNumber(item.totalScans, numberLocale)}
                      </TableCell>
                      <TableCell>
                        {typeof item.trendDelta === "number" ? (
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-medium tabular-nums ${
                              item.trendDelta >= 0
                                ? "text-emerald-400"
                                : "text-red-400"
                            }`}
                          >
                            {item.trendDelta >= 0 ? (
                              <TrendingUp className="h-3.5 w-3.5" />
                            ) : (
                              <TrendingDown className="h-3.5 w-3.5" />
                            )}
                            {item.trendDelta > 0
                              ? `+${item.trendDelta}%`
                              : `${item.trendDelta}%`}
                          </span>
                        ) : (
                          <span className="text-zinc-500">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-zinc-400">
                        {formatDateTime(item.lastScanAt, numberLocale)}
                      </TableCell>
                      <TableCell className="text-end">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/dashboard/companies/${item.companyId}`}>
                            <span>{t.common.details}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400">
                <span>
                  {t.common.pageOf
                    .replace("{page}", String(pagination.page))
                    .replace("{total}", String(pagination.totalPages))}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    {t.common.previous}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(pagination.totalPages, p + 1))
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
  );
}
