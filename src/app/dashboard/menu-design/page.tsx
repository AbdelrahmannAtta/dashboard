"use client";

import React from "react";
import { Palette } from "lucide-react";
import { PlaceholderModule } from "@/components/layout/PlaceholderModule";
import { useLanguage } from "@/i18n/LanguageProvider";

export default function MenuDesignPage() {
  const { t } = useLanguage();
  return (
    <PlaceholderModule
      title={t.placeholders.menuDesign.title}
      description={t.placeholders.menuDesign.description}
      notice={t.placeholders.menuDesign.notice}
      icon={Palette}
    />
  );
}
