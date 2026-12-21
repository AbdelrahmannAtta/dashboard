"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ChevronRight,
  FlaskConical,
  Globe,
  LogOut,
  Menu,
  Search,
  Settings,
  UserCheck,
} from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useAuth } from "@/providers/AuthProvider";
import { isMockMode } from "@/lib/constants";
import { useMarkNotificationRead, useNotifications } from "@/hooks/useDashboard";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { t, locale, toggleLocale, dir } = useLanguage();
  const { user, logout } = useAuth();
  const [quickSearch, setQuickSearch] = useState("");
  const { data: notifications = [] } = useNotifications();
  const markRead = useMarkNotificationRead();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getPageMeta = () => {
    if (pathname === "/dashboard") {
      return {
        title: t.dashboard.title,
        crumbs: [{ label: t.nav.overview, href: "/dashboard" }],
      };
    }
    if (pathname === "/dashboard/companies") {
      return {
        title: t.companies.title,
        crumbs: [
          { label: t.nav.overview, href: "/dashboard" },
          { label: t.nav.companies, href: "/dashboard/companies" },
        ],
      };
    }
    if (pathname === "/dashboard/companies/new") {
      return {
        title: t.companies.form.createTitle,
        crumbs: [
          { label: t.nav.overview, href: "/dashboard" },
          { label: t.nav.companies, href: "/dashboard/companies" },
          { label: t.nav.newCompany, href: "/dashboard/companies/new" },
        ],
      };
    }
    if (pathname.startsWith("/dashboard/companies/")) {
      return {
        title: t.nav.companyDetails,
        crumbs: [
          { label: t.nav.overview, href: "/dashboard" },
          { label: t.nav.companies, href: "/dashboard/companies" },
          { label: t.nav.companyDetails, href: pathname },
        ],
      };
    }
    if (pathname === "/dashboard/loyalty") {
      return {
        title: t.placeholders.loyalty.title,
        crumbs: [
          { label: t.nav.overview, href: "/dashboard" },
          { label: t.nav.loyalty, href: "/dashboard/loyalty" },
        ],
      };
    }
    if (pathname === "/dashboard/menu-design") {
      return {
        title: t.placeholders.menuDesign.title,
        crumbs: [
          { label: t.nav.overview, href: "/dashboard" },
          { label: t.nav.menuDesign, href: "/dashboard/menu-design" },
        ],
      };
    }
    if (pathname === "/dashboard/finance") {
      return {
        title: t.placeholders.finance.title,
        crumbs: [
          { label: t.nav.overview, href: "/dashboard" },
          { label: t.nav.finance, href: "/dashboard/finance" },
        ],
      };
    }
    if (pathname === "/dashboard/settings") {
      return {
        title: t.placeholders.settings.title,
        crumbs: [
          { label: t.nav.overview, href: "/dashboard" },
          { label: t.nav.settings, href: "/dashboard/settings" },
        ],
      };
    }
    return {
      title: t.dashboard.title,
      crumbs: [{ label: t.nav.overview, href: "/dashboard" }],
    };
  };

  const { title, crumbs } = getPageMeta();

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickSearch.trim();
    if (!trimmed) {
      router.push("/dashboard/companies");
      return;
    }
    router.push(`/dashboard/companies?search=${encodeURIComponent(trimmed)}`);
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "SA";

  const roleLabel =
    user?.role === "operations_admin"
      ? t.auth.roleOperationsAdmin
      : user?.role === "support_admin"
      ? t.auth.roleSupportAdmin
      : t.auth.roleSuperAdmin;

  return (
    <header className="sticky top-0 z-30 border-b border-[#222225] bg-[#090909]/95 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile drawer trigger + Breadcrumbs & Title */}
        <div className="flex min-w-0 items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={onOpenMobileMenu}
            className="lg:hidden shrink-0"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" />
          </Button>

          <div className="min-w-0">
            <nav
              aria-label="Breadcrumb"
              className="hidden sm:flex items-center gap-1 text-[11px] text-[#A1A1AA]"
            >
              {crumbs.map((crumb, idx) => (
                <React.Fragment key={crumb.href}>
                  {idx > 0 && (
                    <ChevronRight
                      className={`h-3 w-3 text-zinc-600 ${dir === "rtl" ? "rotate-180" : ""}`}
                    />
                  )}
                  <Link
                    href={crumb.href}
                    className={
                      idx === crumbs.length - 1
                        ? "text-zinc-300 font-medium truncate"
                        : "hover:text-white transition-colors truncate"
                    }
                  >
                    {crumb.label}
                  </Link>
                </React.Fragment>
              ))}
            </nav>
            <h1 className="truncate text-base sm:text-lg font-semibold tracking-tight text-white">
              {title}
            </h1>
          </div>
        </div>

        {/* Right: Quick Search, Mock Indicator, Language, Notifications, Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          <form
            onSubmit={handleQuickSearchSubmit}
            className="relative hidden md:block w-56 lg:w-64"
          >
            <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <Input
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder={t.companies.filters.searchPlaceholder}
              className="h-8.5 bg-[#111111] ps-8 text-xs"
            />
          </form>

          {isMockMode() && (
            <Badge
              variant="default"
              className="hidden xl:inline-flex gap-1.5 px-2.5 py-1 text-[11px]"
            >
              <FlaskConical className="h-3 w-3" />
              <span>Mock API</span>
            </Badge>
          )}

          {/* Language Toggle */}
          <Button
            variant="outline"
            size="sm"
            onClick={toggleLocale}
            className="h-8.5 gap-1.5 px-2.5 text-xs"
            title={t.common.language}
          >
            <Globe className="h-3.5 w-3.5 text-[#D6A51F]" />
            <span>{locale === "en" ? "العربية" : "EN"}</span>
          </Button>

          {/* Notifications Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="relative h-8.5 w-8.5"
                aria-label={t.nav.notifications}
              >
                <Bell className="h-4 w-4 text-zinc-300" />
                {unreadCount > 0 && (
                  <span className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D6A51F] px-1 text-[10px] font-bold text-[#090909]">
                    {unreadCount}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align={dir === "rtl" ? "start" : "end"} className="w-80">
              <DropdownMenuLabel className="flex items-center justify-between">
                <span>{t.nav.notifications}</span>
                {unreadCount > 0 && (
                  <span className="text-[11px] font-normal text-[#E8B923]">
                    {unreadCount}
                  </span>
                )}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {notifications.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs text-zinc-400">
                  {t.nav.noNotifications}
                </div>
              ) : (
                <div className="max-h-80 overflow-y-auto space-y-1">
                  {notifications.map((item) => (
                    <DropdownMenuItem
                      key={item.id}
                      onClick={() => {
                        if (!item.read) markRead.mutate(item.id);
                        if (item.href) router.push(item.href);
                      }}
                      className="flex flex-col items-start gap-1 p-2.5"
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white">
                          {item.title}
                        </span>
                        {!item.read && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-[#D6A51F]" />
                        )}
                      </div>
                      <p className="text-[11px] leading-snug text-zinc-400">
                        {item.description}
                      </p>
                      <span className="text-[10px] text-zinc-500">
                        {formatDateTime(item.createdAt, locale === "ar" ? "ar-EG" : "en-US")}
                      </span>
                    </DropdownMenuItem>
                  ))}
                </div>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Admin Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-2 rounded-lg border border-[#242427] bg-[#151515] px-2 py-1 text-start transition-colors hover:border-[#3A3A40] cursor-pointer"
              >
                <Avatar className="h-7 w-7">
                  <AvatarFallback className="text-[11px]">{initials}</AvatarFallback>
                </Avatar>
                <div className="hidden sm:block max-w-[130px]">
                  <p className="truncate text-xs font-medium text-white">
                    {user?.name || "Admin"}
                  </p>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align={dir === "rtl" ? "start" : "end"} className="w-60">
              <DropdownMenuLabel className="space-y-1">
                <p className="text-sm font-semibold text-white">{user?.name}</p>
                <p className="text-xs font-normal text-zinc-400 truncate">
                  {user?.email}
                </p>
                <Badge variant="default" className="mt-1 text-[10px]">
                  <UserCheck className="h-3 w-3" />
                  {roleLabel}
                </Badge>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/dashboard/settings">
                  <Settings className="h-4 w-4 text-zinc-400" />
                  <span>{t.nav.settings}</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={logout}
                className="text-red-400 focus:text-red-300"
              >
                <LogOut className="h-4 w-4" />
                <span>{t.nav.logout}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
