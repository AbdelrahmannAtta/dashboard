"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  CalendarClock,
  ExternalLink,
  GitBranch,
  Globe,
  LogOut,
  QrCode,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/i18n/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDate, formatNumber, isValidExternalUrl } from "@/lib/utils";

export function CompanyPortalClient({ companyId }: { companyId: string }) {
  const router = useRouter();
  const { t, locale, toggleLocale } = useLanguage();
  const { companySession, isLoading, isCompanyAuthenticated, logoutCompany } =
    useAuth();

  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";

  useEffect(() => {
    if (!isLoading && !isCompanyAuthenticated) {
      router.replace("/login");
    } else if (
      !isLoading &&
      isCompanyAuthenticated &&
      companySession &&
      companySession.id !== companyId
    ) {
      router.replace("/unauthorized");
    }
  }, [isLoading, isCompanyAuthenticated, companySession, companyId, router]);

  if (
    isLoading ||
    !isCompanyAuthenticated ||
    !companySession ||
    companySession.id !== companyId
  ) {
    return (
      <div className="min-h-screen bg-[#090909] p-6">
        <div className="mx-auto max-w-5xl space-y-6">
          <Skeleton className="h-14 w-full rounded-xl" />
          <div className="grid gap-4 sm:grid-cols-3">
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </div>
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  const hasValidMenuUrl = isValidExternalUrl(companySession.publicMenuUrl);

  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <header className="border-b border-[#222225] bg-[#111111]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar className="h-9 w-9 shrink-0">
              {companySession.logo ? (
                <AvatarImage src={companySession.logo} alt={companySession.name} />
              ) : null}
              <AvatarFallback>
                {companySession.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-semibold text-white">
                  {companySession.name}
                </p>
                <StatusBadge status={companySession.status} />
              </div>
              <p className="truncate text-[11px] text-[#D6A51F]">
                {t.companyPortal.badge}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={toggleLocale}>
              <Globe className="h-3.5 w-3.5 text-[#D6A51F]" />
              <span>{locale === "en" ? "العربية" : "EN"}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={logoutCompany}
              className="text-red-400 hover:bg-red-500/10 hover:text-red-300"
            >
              <LogOut className="h-4 w-4" />
              <span>{t.companyPortal.signOut}</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            {t.companyPortal.welcomeTitle.replace("{name}", companySession.name)}
          </h1>
          <p className="text-sm text-[#A1A1AA]">{t.companyPortal.subtitle}</p>
        </div>

        {companySession.status === "expired" && (
          <div className="flex items-center gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">
            <ShieldAlert className="h-4 w-4 shrink-0 text-red-400" />
            <span>{t.companyPortal.expiredNotice}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs text-[#A1A1AA]">
                  {t.dashboard.cards.totalQrScans}
                </p>
                <p className="mt-1 text-2xl font-bold tabular-nums">
                  {formatNumber(companySession.totalQrScans, numberLocale)}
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
                <p className="mt-1 text-2xl font-bold tabular-nums">
                  {formatNumber(companySession.loyaltyCustomers, numberLocale)}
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
                <p className="mt-1 text-2xl font-bold tabular-nums">
                  {formatNumber(companySession.branchesCount, numberLocale)}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                <GitBranch className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-[#D6A51F]" />
                <span>{t.companyPortal.subscriptionCardTitle}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                <span className="text-zinc-400">{t.companies.table.plan}</span>
                <Badge variant="default">{companySession.subscriptionPlan}</Badge>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                <span className="text-zinc-400">{t.companies.table.status}</span>
                <StatusBadge status={companySession.status} />
              </div>
              <div className="flex justify-between gap-4 border-b border-[#202024] pb-2.5">
                <span className="text-zinc-400">{t.companies.table.startDate}</span>
                <span>
                  {formatDate(companySession.subscriptionStartDate, numberLocale)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-400">
                  {t.companies.table.expirationDate}
                </span>
                <span className="font-medium text-[#E8B923]">
                  {formatDate(companySession.subscriptionEndDate, numberLocale)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#D6A51F]" />
                <span>{t.companyPortal.menuCardTitle}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs leading-relaxed text-[#A1A1AA]">
                {t.companyPortal.displayOnlyNotice}
              </p>
              {hasValidMenuUrl && companySession.publicMenuUrl ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#242427] bg-[#111111] p-3.5">
                  <span className="truncate font-mono text-xs text-zinc-300">
                    {companySession.publicMenuUrl}
                  </span>
                  <Button size="sm" asChild>
                    <a
                      href={companySession.publicMenuUrl}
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
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
