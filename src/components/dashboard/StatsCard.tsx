"use client";

import React from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatNumber } from "@/lib/utils";
import { useLanguage } from "@/i18n/LanguageProvider";
import type { Trend } from "@/types/dashboard";

interface StatsCardProps {
  title: string;
  value: string;
  previousValueFormatted?: string;
  icon: LucideIcon;
  changePercent?: number;
  trend?: Trend;
  href?: string;
  onClick?: () => void;
  actionHint?: string;
  accentTone?: "gold" | "emerald" | "blue" | "orange" | "default";
}

export function StatsCard({
  title,
  value,
  previousValueFormatted,
  icon: Icon,
  changePercent,
  trend,
  href,
  onClick,
  actionHint,
  accentTone = "default",
}: StatsCardProps) {
  const { t, locale } = useLanguage();
  const isInteractive = Boolean(href || onClick);
  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";

  const iconToneClasses = {
    gold: "border-[#D6A51F]/30 bg-[#D6A51F]/10 text-[#E8B923]",
    emerald: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400",
    blue: "border-blue-500/25 bg-blue-500/10 text-blue-400",
    orange: "border-orange-500/25 bg-orange-500/10 text-orange-400",
    default: "border-[#2A2A2E] bg-[#1A1A1D] text-zinc-300",
  }[accentTone];

  const trendColor =
    trend === "up"
      ? "text-emerald-400"
      : trend === "down"
      ? "text-red-400"
      : "text-zinc-400";

  const TrendIcon =
    trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;

  const formattedChange =
    typeof changePercent === "number"
      ? `${changePercent > 0 ? "+" : ""}${formatNumber(changePercent, numberLocale)}%`
      : null;

  const inner = (
    <Card
      className={cn(
        "h-full transition-colors duration-150",
        isInteractive &&
          "cursor-pointer hover:border-[#D6A51F]/45 hover:bg-[#18181B]"
      )}
    >
      <CardContent className="flex h-full flex-col justify-between p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p className="truncate text-xs font-medium uppercase tracking-wider text-[#A1A1AA]">
              {title}
            </p>
            <p className="text-2xl font-bold tracking-tight text-white tabular-nums">
              {value}
            </p>
            {previousValueFormatted && (
              <p className="text-[11px] text-zinc-500 tabular-nums">
                {locale === "ar" ? "السابق:" : "Prev:"} {previousValueFormatted}
              </p>
            )}
          </div>
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
              iconToneClasses
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 text-xs">
          {formattedChange !== null && trend ? (
            <span
              className={cn(
                "inline-flex items-center gap-1 font-medium tabular-nums",
                trendColor
              )}
            >
              <TrendIcon className="h-3.5 w-3.5" />
              <span>
                {formattedChange} {t.dashboard.cards.vsLastPeriod}
              </span>
            </span>
          ) : (
            <span className="text-zinc-500">{actionHint || ""}</span>
          )}

          {isInteractive && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#E8B923] shrink-0">
              {actionHint}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full focus:outline-none">
        {inner}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="block h-full w-full text-start focus:outline-none"
      >
        {inner}
      </button>
    );
  }

  return inner;
}

export function StatsCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-5 space-y-4">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-7 w-24" />
          </div>
          <Skeleton className="h-10 w-10 rounded-xl" />
        </div>
        <Skeleton className="h-3.5 w-32" />
      </CardContent>
    </Card>
  );
}
