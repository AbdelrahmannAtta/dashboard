import React, { Suspense } from "react";
import { CompanyPortalClient } from "@/components/companies/CompanyPortalClient";
import { Skeleton } from "@/components/ui/skeleton";

async function CompanyPortalLoader({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  return <CompanyPortalClient companyId={companyId} />;
}

export default function CompanyPortalPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#090909] p-6">
          <Skeleton className="h-14 w-full rounded-xl mb-6" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      }
    >
      <CompanyPortalLoader params={params} />
    </Suspense>
  );
}
