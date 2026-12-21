import React, { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Skeleton } from "@/components/ui/skeleton";

function LayoutFallback() {
  return (
    <div className="min-h-screen bg-[#090909] p-6">
      <Skeleton className="h-12 w-full mb-6" />
      <Skeleton className="h-96 w-full rounded-xl" />
    </div>
  );
}

export default function DashboardRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<LayoutFallback />}>
      <DashboardLayout>{children}</DashboardLayout>
    </Suspense>
  );
}
