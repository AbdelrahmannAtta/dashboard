import React, { Suspense } from "react";
import { CompaniesTable } from "@/components/companies/CompaniesTable";
import { Skeleton } from "@/components/ui/skeleton";

export default function CompaniesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      }
    >
      <CompaniesTable />
    </Suspense>
  );
}
