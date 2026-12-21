"use client";

import React from "react";
import type { LucideIcon } from "lucide-react";
import { Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/i18n/LanguageProvider";

interface PlaceholderModuleProps {
  title: string;
  description: string;
  notice: string;
  icon: LucideIcon;
}

export function PlaceholderModule({
  title,
  description,
  notice,
  icon: Icon,
}: PlaceholderModuleProps) {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-white">
          {title}
        </h2>
        <p className="mt-1 text-sm text-[#A1A1AA]">{description}</p>
      </div>

      <Card className="border-dashed border-[#2A2A2E] bg-[#131315]">
        <CardContent className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D6A51F]/30 bg-[#D6A51F]/10 text-[#E8B923]">
            <Icon className="h-7 w-7" />
          </div>

          <Badge variant="default" className="mb-4 gap-1.5 px-3 py-1">
            <Clock className="h-3.5 w-3.5" />
            <span>{t.common.comingSoon}</span>
          </Badge>

          <h3 className="text-lg font-semibold text-white">{title}</h3>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#A1A1AA]">
            {notice}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
