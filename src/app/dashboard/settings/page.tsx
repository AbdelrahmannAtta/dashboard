"use client";

import React from "react";
import { Globe, Server, Settings } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { APP_CONFIG, isMockMode } from "@/lib/constants";
import { useLanguage } from "@/i18n/LanguageProvider";

export default function SettingsPage() {
  const { t, locale, setLocale } = useLanguage();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-white">
          {t.placeholders.settings.title}
        </h2>
        <p className="mt-1 text-sm text-[#A1A1AA]">
          {t.placeholders.settings.description}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-[#D6A51F]" />
              <CardTitle>{t.placeholders.settings.apiConfigTitle}</CardTitle>
            </div>
            <CardDescription>{t.placeholders.settings.switchInstructions}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-lg border border-[#242427] bg-[#111111] px-4 py-3">
              <span className="text-zinc-400">
                {t.placeholders.settings.currentMode}
              </span>
              <Badge variant={isMockMode() ? "default" : "success"}>
                {isMockMode() ? t.common.devMockMode : t.common.realApiMode}
              </Badge>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-lg border border-[#242427] bg-[#111111] px-4 py-3">
              <span className="text-zinc-400">
                {t.placeholders.settings.apiBaseUrl}
              </span>
              <span className="font-mono text-xs text-zinc-200 truncate">
                {APP_CONFIG.proxyBaseUrl} → server BACKEND_API_URL
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-[#D6A51F]" />
              <CardTitle>{t.common.language}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <Button
              variant={locale === "en" ? "default" : "outline"}
              onClick={() => setLocale("en")}
            >
              {t.common.english} (LTR)
            </Button>
            <Button
              variant={locale === "ar" ? "default" : "outline"}
              onClick={() => setLocale("ar")}
            >
              {t.common.arabic} (RTL)
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex items-center gap-3 p-5 text-xs text-zinc-400">
          <Settings className="h-4 w-4 text-zinc-500 shrink-0" />
          <span>{t.common.simulatedNotice}</span>
        </CardContent>
      </Card>
    </div>
  );
}
