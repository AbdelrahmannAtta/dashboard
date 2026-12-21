"use client";

import React from "react";
import { FlaskConical } from "lucide-react";
import { isMockMode } from "@/lib/constants";
import { useLanguage } from "@/i18n/LanguageProvider";

export function DevModeBanner() {
  const { t } = useLanguage();
  if (!isMockMode()) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#D6A51F]/25 bg-[#D6A51F]/[0.06] px-3.5 py-2 text-xs text-zinc-300">
      <div className="flex items-center gap-2">
        <FlaskConical className="h-3.5 w-3.5 shrink-0 text-[#E8B923]" />
        <span className="font-semibold text-[#E8B923]">{t.common.devMockMode}</span>
        <span className="text-zinc-400">— {t.common.devMockModeDesc}</span>
      </div>
      <span className="font-mono text-[11px] text-zinc-400">
        NEXT_PUBLIC_API_MODE=mock
      </span>
    </div>
  );
}
