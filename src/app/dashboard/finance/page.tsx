"use client";

import React from "react";
import { Wallet } from "lucide-react";
import { PlaceholderModule } from "@/components/layout/PlaceholderModule";
import { useLanguage } from "@/i18n/LanguageProvider";

export default function FinancePage() {
  const { t } = useLanguage();
  return (
    <PlaceholderModule
      title={t.placeholders.finance.title}
      description={t.placeholders.finance.description}
      notice={t.placeholders.finance.notice}
      icon={Wallet}
    />
  );
}
