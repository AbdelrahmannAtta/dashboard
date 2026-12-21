"use client";

import React from "react";
import { Award } from "lucide-react";
import { PlaceholderModule } from "@/components/layout/PlaceholderModule";
import { useLanguage } from "@/i18n/LanguageProvider";

export default function LoyaltyPage() {
  const { t } = useLanguage();
  return (
    <PlaceholderModule
      title={t.placeholders.loyalty.title}
      description={t.placeholders.loyalty.description}
      notice={t.placeholders.loyalty.notice}
      icon={Award}
    />
  );
}
