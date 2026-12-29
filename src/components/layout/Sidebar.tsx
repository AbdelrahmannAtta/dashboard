"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
} from "lucide-react";
import { BOTTOM_NAV_ITEMS, PRIMARY_NAV_ITEMS } from "@/config/navigation";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useAuth } from "@/providers/AuthProvider";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const { t, dir } = useLanguage();
  const { user, logout } = useAuth();

  const isRouteActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "SA";

  const CollapseIcon =
    dir === "rtl"
      ? collapsed
        ? ChevronLeft
        : ChevronRight
      : collapsed
      ? ChevronRight
      : ChevronLeft;

  const renderNavContent = (isMobileDrawer = false) => {
    const isCollapsed = isMobileDrawer ? false : collapsed;

    return (
      <div className="flex h-full flex-col bg-[#111111] border-e border-[#222225]">
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-[#222225] px-4">
          <Link
            href="/dashboard"
            onClick={isMobileDrawer ? onCloseMobile : undefined}
            className="flex items-center gap-3 overflow-hidden"
          >
            <Image
              src="/logo.png"
              alt={t.common.appName}
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-xl object-cover"
              priority
            />
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold tracking-tight text-white">
                  {t.common.appName}
                </p>
                <p className="truncate text-[11px] font-medium text-[#D6A51F]">
                  {t.common.superAdmin}
                </p>
              </div>
            )}
          </Link>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label={t.common.close}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-[#1C1C20] hover:text-white lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Toggle sidebar"
              className="hidden h-7 w-7 items-center justify-center rounded-md border border-[#27272A] bg-[#151515] text-zinc-400 transition-colors hover:border-[#3A3A40] hover:text-white lg:flex cursor-pointer"
            >
              <CollapseIcon className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Main Navigation */}
        <TooltipProvider delayDuration={150}>
          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item.href, item.exact);
              const label = t.nav[item.key];

              const linkEl = (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={isMobileDrawer ? onCloseMobile : undefined}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150",
                    active
                      ? "bg-[#1A1812] text-[#E8B923] border border-[#D6A51F]/25"
                      : "text-[#A1A1AA] border border-transparent hover:bg-[#18181B] hover:text-white",
                    isCollapsed && "justify-center px-2"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      active
                        ? "text-[#E8B923]"
                        : "text-zinc-400 group-hover:text-zinc-200"
                    )}
                  />
                  {!isCollapsed && <span className="truncate">{label}</span>}
                </Link>
              );

              if (isCollapsed) {
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
                    <TooltipContent side={dir === "rtl" ? "left" : "right"}>
                      {label}
                    </TooltipContent>
                  </Tooltip>
                );
              }

              return linkEl;
            })}
          </nav>

          {/* Bottom Section: Settings, Admin Profile, Logout */}
          <div className="border-t border-[#222225] p-3 space-y-2">
            {BOTTOM_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item.href, item.exact);
              const label = t.nav[item.key];

              const linkEl = (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={isMobileDrawer ? onCloseMobile : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#1A1812] text-[#E8B923] border border-[#D6A51F]/25"
                      : "text-[#A1A1AA] border border-transparent hover:bg-[#18181B] hover:text-white",
                    isCollapsed && "justify-center px-2"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!isCollapsed && <span className="truncate">{label}</span>}
                </Link>
              );

              if (isCollapsed) {
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
                    <TooltipContent side={dir === "rtl" ? "left" : "right"}>
                      {label}
                    </TooltipContent>
                  </Tooltip>
                );
              }
              return linkEl;
            })}

            {/* Admin Profile Row */}
            <div
              className={cn(
                "flex items-center gap-3 rounded-xl border border-[#242427] bg-[#151515] p-2.5",
                isCollapsed && "justify-center p-2"
              )}
            >
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              {!isCollapsed && (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-white">
                    {user?.name || "Admin"}
                  </p>
                  <p className="truncate text-[11px] text-[#A1A1AA]">
                    {user?.email || ""}
                  </p>
                </div>
              )}
            </div>

            {/* Logout Button */}
            <button
              type="button"
              onClick={logout}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-zinc-400 transition-colors hover:bg-red-500/10 hover:text-red-400 cursor-pointer",
                isCollapsed && "justify-center px-2"
              )}
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!isCollapsed && <span>{t.nav.logout}</span>}
            </button>
          </div>
        </TooltipProvider>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 transition-all duration-200",
          collapsed ? "w-[74px]" : "w-64"
        )}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(false)}</div>
      </aside>

      {/* Mobile Drawer Backdrop + Panel */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {renderNavContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
