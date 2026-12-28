"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Loader2,
  RefreshCw,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useCreateCompany } from "@/hooks/useCompanies";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatCurrency } from "@/lib/utils";
import { getLocalizedText, type CompanyDetails } from "@/types/company";
import type { ApiError } from "@/types/api";
import { CompanyLogoField } from "./CompanyLogoField";

const createCompanySchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters.")
    .max(40, "Slug cannot exceed 40 characters.")
    .regex(
      /^[a-z0-9-]+$/,
      "Slug may contain only lowercase English letters, numbers, and hyphens."
    ),
  nameEn: z.string().trim().min(2, "English company name is required."),
  nameAr: z.string().trim().min(2, "Arabic company name is required."),
  kindEn: z.string().trim().min(2, "English business kind is required."),
  kindAr: z.string().trim().min(2, "Arabic business kind is required."),
  cityEn: z.string().trim().min(2, "English city is required."),
  cityAr: z.string().trim().min(2, "Arabic city is required."),
  pin: z
    .string()
    .trim()
    .min(4, "PIN / Access Code must be 4–32 characters.")
    .max(32, "PIN / Access Code must be 4–32 characters."),
  template: z.enum(["classic", "store"]),
  logo: z.string().optional(),
  phone: z.string().optional(),
  email: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Please enter a valid email address."
    ),
  addressEn: z.string().optional(),
  addressAr: z.string().optional(),
});

type CreateCompanyFormValues = z.infer<typeof createCompanySchema>;

function slugifyName(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}

function generatePin(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const part = (n: number) =>
    Array.from({ length: n }, () =>
      chars[Math.floor(Math.random() * chars.length)]
    ).join("");
  return `QREVO-${part(4)}-${part(4)}`;
}

export function CompanyForm() {
  const { t, locale, dir } = useLanguage();
  const router = useRouter();
  const createCompany = useCreateCompany();

  const [apiBannerError, setApiBannerError] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [createdCompany, setCreatedCompany] = useState<CompanyDetails | null>(
    null
  );
  const [copiedCode, setCopiedCode] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateCompanyFormValues>({
    resolver: zodResolver(createCompanySchema),
    defaultValues: {
      slug: "",
      nameEn: "",
      nameAr: "",
      kindEn: "Cafe",
      kindAr: "كافيه",
      cityEn: "Cairo",
      cityAr: "القاهرة",
      pin: "",
      template: "classic",
      logo: "",
      phone: "",
      email: "",
      addressEn: "",
      addressAr: "",
    },
  });

  const handleCopyCode = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedCode(true);
      toast.success(t.companies.form.accessCodeCopied);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      toast.error("Failed to copy access code.");
    }
  };

  const onSubmit = async (values: CreateCompanyFormValues) => {
    setApiBannerError(null);
    try {
      const created = await createCompany.mutateAsync({
        slug: values.slug.trim(),
        name: { ar: values.nameAr.trim(), en: values.nameEn.trim() },
        kind: { ar: values.kindAr.trim(), en: values.kindEn.trim() },
        city: { ar: values.cityAr.trim(), en: values.cityEn.trim() },
        pin: values.pin.trim(),
        template: values.template,
        logo: values.logo?.trim() || "",
        phone: values.phone?.trim() || "",
        email: values.email?.trim() || "",
        address: {
          ar: values.addressAr?.trim() || "",
          en: values.addressEn?.trim() || "",
        },
      });
      setCreatedCompany(created);
      setCopiedCode(false);
      toast.success(t.companies.form.createSuccess);
      router.refresh();
    } catch (err) {
      const apiErr = err as ApiError;
      setApiBannerError(apiErr.message || "Unable to create company.");
      if (apiErr.statusCode === 409) {
        if (apiErr.message?.toLowerCase().includes("code") || apiErr.message?.toLowerCase().includes("pin")) {
          setError("pin", { type: "server", message: apiErr.message });
        } else {
          setError("slug", { type: "server", message: apiErr.message });
        }
      }
      toast.error(apiErr.message || "Failed to create company.");
    }
  };

  const handleReset = () => {
    setCreatedCompany(null);
    setSlugTouched(false);
    setCopiedCode(false);
    reset();
  };

  const busy = isSubmitting || createCompany.isPending;

  if (createdCompany) {
    const displayName = getLocalizedText(createdCompany.companyName, locale);
    const numberLocale = locale === "ar" ? "ar-EG" : "en-US";
    const resolvedCode = createdCompany.accessCode || getValues("pin");

    return (
      <div className="space-y-6">
        <div>
          <Button variant="ghost" size="sm" asChild className="-ms-2">
            <Link href="/dashboard/companies">
              <ArrowLeft className={`h-4 w-4 ${dir === "rtl" ? "rotate-180" : ""}`} />
              <span>{t.companies.details.backToCompanies}</span>
            </Link>
          </Button>
        </div>

        <Card className="mx-auto max-w-2xl border-[#D6A51F]/35">
          <CardHeader className="space-y-2">
            <div className="flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                {t.companies.form.createSuccess}
              </span>
            </div>
            <CardTitle className="text-xl">{displayName}</CardTitle>
            <CardDescription className="font-mono text-xs">
              companyId: {createdCompany.companyId}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#242427] bg-[#111111] p-4">
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-white">
                  {getLocalizedText(createdCompany.city, locale)} ·{" "}
                  {createdCompany.plan}
                </p>
                <p className="text-xs text-zinc-400">
                  {formatCurrency(
                    createdCompany.monthlyPrice ?? 0,
                    createdCompany.currency || "EGP",
                    numberLocale
                  )}
                </p>
              </div>
              <StatusBadge status={createdCompany.subscriptionStatus} />
            </div>

            <div className="rounded-xl border border-[#D6A51F]/40 bg-[#1A1812] p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[#E8B923]">
                <KeyRound className="h-4 w-4" />
                <span>{t.companies.details.overview.accessCodeLabel}</span>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <code className="rounded-lg border border-[#D6A51F]/30 bg-[#090909] px-4 py-2.5 font-mono text-base font-bold tracking-wider text-white select-all">
                  {resolvedCode}
                </code>
                <Button
                  type="button"
                  onClick={() => handleCopyCode(resolvedCode)}
                  className="shrink-0"
                >
                  {copiedCode ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span>
                    {copiedCode ? t.common.copied : t.companies.form.copyAccessCode}
                  </span>
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={handleReset}>
                {t.companies.form.createAnotherCompany}
              </Button>
              <Button variant="secondary" asChild>
                <Link href="/dashboard/companies">
                  {t.companies.details.backToCompanies}
                </Link>
              </Button>
              <Button asChild>
                <Link href={`/dashboard/companies/${createdCompany.companyId}`}>
                  {t.companies.form.goToCompanyDetails}
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Button variant="ghost" size="sm" asChild className="mb-2 -ms-2">
          <Link href="/dashboard/companies">
            <ArrowLeft className={`h-4 w-4 ${dir === "rtl" ? "rotate-180" : ""}`} />
            <span>{t.companies.details.backToCompanies}</span>
          </Link>
        </Button>
        <h2 className="text-xl font-semibold tracking-tight text-white">
          {t.companies.form.createTitle}
        </h2>
        <p className="mt-1 text-sm text-[#A1A1AA]">
          {t.companies.form.createSubtitle}
        </p>
      </div>

      {apiBannerError && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {apiBannerError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#D6A51F]" />
              <CardTitle>{t.companies.form.companyInfoSection}</CardTitle>
            </div>
            <CardDescription>
              {locale === "ar"
                ? "تبدأ الشركة الجديدة بباقة starter وحالة trial وبسعر 0 EGP مع فرع افتراضي واحد."
                : "New companies start on starter plan, trial status, 0 EGP monthly price, and one default branch."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="nameEn">Company Name (English) *</Label>
                <Input
                  id="nameEn"
                  {...register("nameEn", {
                    onChange: (e) => {
                      if (!slugTouched) {
                        setValue("slug", slugifyName(e.target.value), {
                          shouldValidate: false,
                        });
                      }
                    },
                  })}
                  placeholder="New Cafe"
                />
                {errors.nameEn && (
                  <p className="text-xs text-red-400">{errors.nameEn.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="nameAr">اسم الشركة (عربي) *</Label>
                <Input
                  id="nameAr"
                  dir="rtl"
                  {...register("nameAr")}
                  placeholder="كافيه جديد"
                />
                {errors.nameAr && (
                  <p className="text-xs text-red-400">{errors.nameAr.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="slug">Slug (companyId, max 40 chars) *</Label>
                <Input
                  id="slug"
                  maxLength={40}
                  {...register("slug", {
                    onChange: () => setSlugTouched(true),
                  })}
                  placeholder="new-cafe"
                  className="font-mono lowercase"
                />
                {errors.slug && (
                  <p className="text-xs text-red-400">{errors.slug.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label>Template *</Label>
                <Controller
                  name="template"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="classic">classic</SelectItem>
                        <SelectItem value="store">store</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="kindEn">Business Kind (English) *</Label>
                <Input id="kindEn" {...register("kindEn")} placeholder="Cafe" />
                {errors.kindEn && (
                  <p className="text-xs text-red-400">{errors.kindEn.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="kindAr">نوع النشاط (عربي) *</Label>
                <Input
                  id="kindAr"
                  dir="rtl"
                  {...register("kindAr")}
                  placeholder="كافيه"
                />
                {errors.kindAr && (
                  <p className="text-xs text-red-400">{errors.kindAr.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cityEn">City (English) *</Label>
                <Input id="cityEn" {...register("cityEn")} placeholder="Cairo" />
                {errors.cityEn && (
                  <p className="text-xs text-red-400">{errors.cityEn.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cityAr">المدينة (عربي) *</Label>
                <Input
                  id="cityAr"
                  dir="rtl"
                  {...register("cityAr")}
                  placeholder="القاهرة"
                />
                {errors.cityAr && (
                  <p className="text-xs text-red-400">{errors.cityAr.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone">
                  {t.companies.form.companyPhone} ({t.common.optional})
                </Label>
                <Input
                  id="phone"
                  {...register("phone")}
                  placeholder="+20 100 000 0000"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">
                  Email ({t.common.optional})
                </Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  placeholder="contact@restaurant.com"
                />
                {errors.email && (
                  <p className="text-xs text-red-400">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="addressEn">
                  Address (English) ({t.common.optional})
                </Label>
                <Input id="addressEn" {...register("addressEn")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="addressAr">
                  العنوان (عربي) ({t.common.optional})
                </Label>
                <Input id="addressAr" dir="rtl" {...register("addressAr")} />
              </div>

              <div className="sm:col-span-2">
                <Controller
                  name="logo"
                  control={control}
                  render={({ field }) => (
                    <CompanyLogoField
                      id="logo"
                      label={`Logo URL (${t.common.optional})`}
                      value={field.value || ""}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#D6A51F]" />
              <CardTitle>{t.companies.form.accessCodeSection}</CardTitle>
            </div>
            <CardDescription>{t.companies.form.accessCodeAutoNote}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Label htmlFor="pin">Access Code / PIN (4–32 characters) *</Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                id="pin"
                {...register("pin")}
                placeholder="1234 or QREVO-XXXX-XXXX"
                className="font-mono"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  const code = generatePin();
                  setValue("pin", code, { shouldValidate: true });
                }}
                className="shrink-0"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[#D6A51F]" />
                <span>{locale === "ar" ? "توليد رمز" : "Generate Code"}</span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  const current = getValues("pin");
                  if (current) handleCopyCode(current);
                }}
                className="shrink-0"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>{t.common.copy}</span>
              </Button>
            </div>
            {errors.pin && (
              <p className="text-xs text-red-400">{errors.pin.message}</p>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button type="button" variant="outline" asChild disabled={busy}>
            <Link href="/dashboard/companies">{t.common.cancel}</Link>
          </Button>
          <Button type="submit" disabled={busy}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{busy ? t.common.creating : t.companies.form.submitCreate}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
