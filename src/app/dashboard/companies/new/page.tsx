import React, { Suspense } from "react";
import { CompanyForm } from "@/components/companies/CompanyForm";
import { Skeleton } from "@/components/ui/skeleton";

export default function NewCompanyPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      }
    >
      <CompanyForm />
    </Suspense>
  );
}
