"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  FlaskConical,
  Globe,
  KeyRound,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/i18n/LanguageProvider";
import { isMockMode } from "@/lib/constants";
import type { ApiError } from "@/types/api";

const SAMPLE_MOCK_CODES = [
  { name: "Saffron & Cedar Dining", code: "QREVO-SC01-9482" },
  { name: "Kuro Espresso Roasters", code: "QREVO-KE02-3819" },
  { name: "Osteria Aurelia", code: "QREVO-OA03-6150" },
];

export default function LoginPage() {
  const { t, locale, toggleLocale } = useLanguage();
  const { loginWithAccessCode, enterDevSession } = useAuth();
  const [accessCode, setAccessCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmed = accessCode.trim();
    if (!trimmed) {
      setErrorMsg(t.auth.invalidAccessCode);
      return;
    }
    setSubmitting(true);
    try {
      await loginWithAccessCode(trimmed);
    } catch (err) {
      const apiErr = err as ApiError;
      const msg = apiErr.message || t.auth.invalidAccessCode;
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDevBypass = async () => {
    setSubmitting(true);
    try {
      await enterDevSession();
    } catch (err) {
      const apiErr = err as ApiError;
      toast.error(apiErr.message || t.common.unavailable);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#090909] px-4 py-12">
      <div className="absolute end-6 top-6">
        <Button variant="outline" size="sm" onClick={toggleLocale}>
          <Globe className="h-3.5 w-3.5 text-[#D6A51F]" />
          <span>{locale === "en" ? "العربية" : "EN"}</span>
        </Button>
      </div>

      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/logo.png"
            alt={t.common.appName}
            width={56}
            height={56}
            className="mb-4 h-14 w-14 rounded-2xl object-cover"
            priority
          />
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            {t.auth.companyLoginTitle}
          </h1>
          <p className="mt-1.5 text-sm text-[#A1A1AA]">
            {t.auth.companyLoginSubtitle}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <KeyRound className="h-4 w-4 text-[#D6A51F]" />
              <span>{t.common.appName}</span>
            </CardTitle>
            <CardDescription>{t.auth.accessCodeHint}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {errorMsg && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="accessCode">{t.auth.accessCodeLabel}</Label>
                <Input
                  id="accessCode"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                  placeholder={t.auth.accessCodePlaceholder}
                  className="font-mono tracking-wider uppercase"
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {submitting
                    ? t.auth.accessCodeSigningIn
                    : t.auth.accessCodeSignInButton}
                </span>
              </Button>
            </form>

            {isMockMode() && (
              <div className="space-y-4">
                <div className="space-y-2 rounded-xl border border-[#242427] bg-[#111111] p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    {t.auth.sampleAccessCodesLabel}
                  </p>
                  <div className="space-y-1.5">
                    {SAMPLE_MOCK_CODES.map((sample) => (
                      <button
                        key={sample.code}
                        type="button"
                        onClick={() => setAccessCode(sample.code)}
                        className="flex w-full items-center justify-between rounded-lg border border-[#242427] bg-[#151515] px-2.5 py-1.5 text-xs transition-colors hover:border-[#D6A51F]/40 cursor-pointer"
                      >
                        <span className="truncate text-zinc-300">{sample.name}</span>
                        <span className="font-mono text-[#E8B923]">{sample.code}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 rounded-xl border border-[#D6A51F]/25 bg-[#D6A51F]/[0.06] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#E8B923]">
                    <FlaskConical className="h-4 w-4" />
                    <span>{t.auth.devBypassTitle}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-400">
                    {t.auth.devBypassDesc}
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    className="w-full"
                    onClick={handleDevBypass}
                    disabled={submitting}
                  >
                    <ShieldCheck className="h-4 w-4 text-[#D6A51F]" />
                    <span>{t.auth.continueAsDevAdmin}</span>
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
