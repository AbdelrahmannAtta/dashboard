"use client";

import React from "react";
import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/LanguageProvider";

export default function DashboardNotFound() {
  const { t } = useLanguage();

  return (
    <div className="py-12">
      <EmptyState
        title="Page Not Found"
        description="The requested dashboard route does not exist."
        icon={<FileQuestion className="h-5 w-5" />}
        action={
          <Button asChild>
            <Link href="/dashboard">{t.auth.backToDashboard}</Link>
          </Button>
        }
      />
    </div>
  );
}
