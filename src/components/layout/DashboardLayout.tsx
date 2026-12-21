"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { useAuth } from "@/providers/AuthProvider";
import { Skeleton } from "@/components/ui/skeleton";
import { DevModeBanner } from "@/components/ui/DevModeBanner";
import type { AdminPermission } from "@/types/auth";

interface DashboardLayoutProps {
  children: React.ReactNode;
  requiredPermission?: AdminPermission;
}

export function DashboardLayout({
  children,
  requiredPermission = "dashboard:read",
}: DashboardLayoutProps) {
  const router = useRouter();
  const { isLoading, isAuthenticated, hasPermission } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    } else if (!isLoading && isAuthenticated && !hasPermission(requiredPermission)) {
      router.replace("/unauthorized");
    }
  }, [isLoading, isAuthenticated, hasPermission, requiredPermission, router]);

  if (isLoading || !isAuthenticated || !hasPermission(requiredPermission)) {
    return (
      <div className="min-h-screen bg-[#090909] p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-9 w-48" />
            <Skeleton className="h-9 w-36" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </div>
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-[#090909] text-white">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1440px] space-y-6">
            <DevModeBanner />
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
