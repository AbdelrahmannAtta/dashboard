"use client";

import React, { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";
import { useRevenueChart } from "@/hooks/useDashboard";
import { useLanguage } from "@/i18n/LanguageProvider";
import { APP_CONFIG } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import type { ApiError } from "@/types/api";
import type { OverviewRevenueResponse, RevenueDateRange } from "@/types/dashboard";

interface RevenueChartProps {
  initialRevenue?: OverviewRevenueResponse;
  bundleLoading?: boolean;
  bundleError?: ApiError | null;
  onRetryBundle?: () => void;
}

export function RevenueChart({
  initialRevenue,
  bundleLoading = false,
  bundleError = null,
  onRetryBundle,
}: RevenueChartProps) {
  const { t, locale } = useLanguage();
  const [range, setRange] = useState<RevenueDateRange>("6m");
  const {
    data: periodData,
    isLoading: periodLoading,
    isError: periodIsError,
    error: periodError,
    refetch,
  } = useRevenueChart(range, initialRevenue);

  const activeData = range === "6m" && initialRevenue ? initialRevenue : periodData;
  const isLoading =
    (range === "6m" && bundleLoading && !activeData) ||
    (range !== "6m" && periodLoading);
  const isError =
    (range === "6m" && Boolean(bundleError) && !activeData) ||
    (range !== "6m" && periodIsError);
  const errorMsg =
    range === "6m"
      ? bundleError?.message
      : (periodError as ApiError | undefined)?.message;

  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";
  const currency = activeData?.currency || APP_CONFIG.defaultCurrency;
  const points = activeData?.points ?? [];

  const ranges: { id: RevenueDateRange; label: string }[] = [
    { id: "6m", label: t.dashboard.revenueChart.range6m },
    { id: "12m", label: t.dashboard.revenueChart.range12m },
    { id: "ytd", label: t.dashboard.revenueChart.rangeYtd },
  ];

  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>{t.dashboard.revenueChart.title}</CardTitle>
          <CardDescription className="mt-1">
            {t.dashboard.revenueChart.subtitle}
          </CardDescription>
        </div>

        <div className="inline-flex rounded-lg border border-[#242427] bg-[#111111] p-1 self-start sm:self-auto">
          {ranges.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRange(item.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                range === item.id
                  ? "bg-[#1E1B12] text-[#E8B923] border border-[#D6A51F]/30"
                  : "text-zinc-400 hover:text-white border border-transparent"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="space-y-3 pt-2">
            <Skeleton className="h-[270px] w-full rounded-xl" />
          </div>
        ) : isError ? (
          <ErrorState
            title={t.dashboard.revenueChart.error}
            message={errorMsg}
            onRetry={() => {
              if (range === "6m" && onRetryBundle) {
                onRetryBundle();
              } else {
                refetch();
              }
            }}
          />
        ) : points.length === 0 ? (
          <EmptyState
            title={t.dashboard.revenueChart.empty}
            icon={<BarChart3 className="h-5 w-5" />}
          />
        ) : (
          <div className="h-[290px] w-full pt-2" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={points}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="goldRevenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D6A51F" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#D6A51F" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="#222225"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  stroke="#71717A"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#71717A"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val: number) =>
                    val >= 1000
                      ? `${currency} ${(val / 1000).toFixed(0)}k`
                      : `${currency} ${val}`
                  }
                />
                <Tooltip
                  cursor={{ stroke: "#D6A51F", strokeWidth: 1, strokeDasharray: "4 4" }}
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0]?.payload as {
                      totalRevenue?: number;
                      currency?: string;
                    };
                    const value = Number(row?.totalRevenue ?? payload[0]?.value ?? 0);
                    const ptCurrency = row?.currency || currency;
                    return (
                      <div className="rounded-xl border border-[#2A2A2E] bg-[#111111] px-3.5 py-2.5 shadow-xl">
                        <p className="text-xs font-medium text-zinc-400">{label}</p>
                        <p className="mt-1 text-sm font-semibold text-[#E8B923] tabular-nums">
                          {formatCurrency(value, ptCurrency, numberLocale)}
                        </p>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="totalRevenue"
                  stroke="#D6A51F"
                  strokeWidth={2}
                  fill="url(#goldRevenueFill)"
                  activeDot={{
                    r: 5,
                    fill: "#E8B923",
                    stroke: "#090909",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
