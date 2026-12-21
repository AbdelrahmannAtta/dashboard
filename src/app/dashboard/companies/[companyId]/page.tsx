import React, { Suspense } from "react";
import { CompanyDetails } from "@/components/companies/CompanyDetails";
import { Skeleton } from "@/components/ui/skeleton";

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;

  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      }
    >
      <CompanyDetails companyId={companyId} />
    </Suspense>
  );
}
