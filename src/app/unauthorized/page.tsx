"use client";

import React from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/i18n/LanguageProvider";

export default function UnauthorizedPage() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#090909] px-4">
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center p-8 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 text-red-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-semibold text-white">
            {t.auth.unauthorizedTitle}
          </h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            {t.auth.unauthorizedDesc}
          </p>
          <Button asChild className="mt-6">
            <Link href="/dashboard">{t.auth.backToDashboard}</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
