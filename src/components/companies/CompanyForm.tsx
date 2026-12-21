"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  KeyRound,
  Loader2,
  Upload,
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useCreateCompany, useUploadCompanyLogo } from "@/hooks/useCompanies";
import { useSubscriptionPlans } from "@/hooks/useSubscriptions";
import { useLanguage } from "@/i18n/LanguageProvider";
import { addDaysToIsoDate, addMonthsToIsoDate } from "@/lib/utils";
import type { ApiError } from "@/types/api";
import type { CompanyDetail } from "@/types/company";

const createCompanySchema = z
  .object({
    name: z.string().trim().min(2, "Company name must be at least 2 characters."),
    logo: z.string().nullable(),
    phone: z
      .string()
      .trim()
      .min(6, "Please enter a valid phone number.")
      .regex(/^[+\d\s()-]{6,24}$/, "Phone number contains invalid characters."),
    address: z.string().optional(),
    country: z.string().trim().min(2, "Country is required."),
    city: z.string().trim().min(2, "City is required."),
    description: z.string().optional(),
    subscriptionPlanId: z.string().min(1, "Please select a subscription plan."),
    subscriptionStartDate: z.string().min(1, "Start date is required."),
    subscriptionDurationMonths: z.number().int().min(1).max(36),
    subscriptionEndDate: z.string().min(1, "Expiration date is required."),
    initialStatus: z.enum(["active", "trial"]),
    isFreeTrial: z.boolean(),
  })
  .refine(
    (data) => new Date(data.subscriptionEndDate) > new Date(data.subscriptionStartDate),
    {
      path: ["subscriptionEndDate"],
      message: "Expiration date must be after start date.",
    }
  );

type CreateCompanyFormValues = z.infer<typeof createCompanySchema>;

export function CompanyForm() {
  const { t, dir } = useLanguage();
  const createCompany = useCreateCompany();
  const uploadLogo = useUploadCompanyLogo();
  const { data: plans = [] } = useSubscriptionPlans();

  const [apiBannerError, setApiBannerError] = useState<string | null>(null);
  const [createdCompany, setCreatedCompany] = useState<CompanyDetail | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [logoUploadMeta, setLogoUploadMeta] = useState<{
    fileKey: string;
    isSimulated?: boolean;
  } | null>(null);

  const defaultToday = "2026-12-20";

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateCompanyFormValues>({
    resolver: zodResolver(createCompanySchema),
    defaultValues: {
      name: "",
      logo: null,
      phone: "",
      address: "",
      country: "",
      city: "",
      description: "",
      subscriptionPlanId: "growth",
      subscriptionStartDate: defaultToday,
      subscriptionDurationMonths: 12,
      subscriptionEndDate: addMonthsToIsoDate(defaultToday, 12),
      initialStatus: "active",
      isFreeTrial: false,
    },
  });

  useEffect(() => {
    const todayIso = new Date().toISOString().split("T")[0];
    setValue("subscriptionStartDate", todayIso);
    setValue("subscriptionEndDate", addMonthsToIsoDate(todayIso, 12));
  }, [setValue]);

  const startDate = useWatch({ control, name: "subscriptionStartDate" });
  const durationMonths = useWatch({ control, name: "subscriptionDurationMonths" });
  const isFreeTrial = useWatch({ control, name: "isFreeTrial" });
  const logoUrl = useWatch({ control, name: "logo" });
  const companyName = useWatch({ control, name: "name" });

  // Keep expiration date synchronized when duration/trial changes
  useEffect(() => {
    if (!startDate) return;
    if (isFreeTrial) {
      setValue("initialStatus", "trial");
      setValue("subscriptionEndDate", addDaysToIsoDate(startDate, 14), {
        shouldValidate: true,
      });
    } else {
      setValue(
        "subscriptionEndDate",
        addMonthsToIsoDate(startDate, durationMonths || 1),
        { shouldValidate: true }
      );
    }
  }, [startDate, durationMonths, isFreeTrial, setValue]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (PNG, JPG, WebP, SVG).");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Logo file size must be under 2 MB.");
      return;
    }

    try {
      const uploaded = await uploadLogo.mutateAsync(file);
      setValue("logo", uploaded.url, { shouldDirty: true });
      setLogoUploadMeta({
        fileKey: uploaded.fileKey,
        isSimulated: uploaded.isSimulated,
      });
      toast.success(t.companies.form.logoUploaded);
    } catch (err) {
      const apiErr = err as ApiError;
      toast.error(apiErr.message || "Failed to upload logo.");
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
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
      const created = await createCompany.mutateAsync(values);
      setCreatedCompany(created);
      setCopiedCode(false);
      toast.success(t.companies.form.createSuccess);
    } catch (err) {
      const apiErr = err as ApiError;
      setApiBannerError(apiErr.message || "Unable to create company.");
      if (apiErr.fieldErrors) {
        Object.entries(apiErr.fieldErrors).forEach(([field, msg]) => {
          setError(field as keyof CreateCompanyFormValues, {
            type: "server",
            message: msg,
          });
        });
      }
      toast.error(apiErr.message || "Failed to create company.");
    }
  };

  const handleResetForAnother = () => {
    const todayIso = new Date().toISOString().split("T")[0];
    setCreatedCompany(null);
    setLogoUploadMeta(null);
    setCopiedCode(false);
    reset({
      name: "",
      logo: null,
      phone: "",
      address: "",
      country: "",
      city: "",
      description: "",
      subscriptionPlanId: "growth",
      subscriptionStartDate: todayIso,
      subscriptionDurationMonths: 12,
      subscriptionEndDate: addMonthsToIsoDate(todayIso, 12),
      initialStatus: "active",
      isFreeTrial: false,
    });
  };

  const busy = isSubmitting || createCompany.isPending;

  if (createdCompany) {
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
            <CardTitle className="text-xl">
              {t.companies.form.generatedCodeTitle}
            </CardTitle>
            <CardDescription>
              {t.companies.form.generatedCodeDesc.replace(
                "{name}",
                createdCompany.name
              )}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#242427] bg-[#111111] p-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">
                  {createdCompany.name}
                </p>
                <p className="text-xs text-zinc-400">
                  {createdCompany.subscriptionPlan}
                </p>
              </div>
              <StatusBadge status={createdCompany.status} />
            </div>

            <div className="rounded-xl border border-[#D6A51F]/40 bg-[#1A1812] p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[#E8B923]">
                <KeyRound className="h-4 w-4" />
                <span>{t.companies.details.overview.accessCodeLabel}</span>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <code className="rounded-lg border border-[#D6A51F]/30 bg-[#090909] px-4 py-2.5 font-mono text-lg font-bold tracking-widest text-white select-all">
                  {createdCompany.accessCode}
                </code>

                <Button
                  type="button"
                  onClick={() => handleCopyCode(createdCompany.accessCode)}
                  className="shrink-0"
                >
                  {copiedCode ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span>
                    {copiedCode
                      ? t.common.copied
                      : t.companies.form.copyAccessCode}
                  </span>
                </Button>
              </div>

              <p className="text-xs text-zinc-400">
                {t.companies.form.generatedCodeWarning}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleResetForAnother}
              >
                {t.companies.form.createAnotherCompany}
              </Button>
              <Button asChild>
                <Link href={`/dashboard/companies/${createdCompany.id}`}>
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
      <div className="flex flex-wrap items-center justify-between gap-3">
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
      </div>

      {apiBannerError && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {apiBannerError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Section 1: Company Information */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#D6A51F]" />
              <CardTitle>{t.companies.form.companyInfoSection}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Logo Upload Service Integration */}
            <div className="flex flex-col gap-4 rounded-xl border border-[#242427] bg-[#111111] p-4 sm:flex-row sm:items-center">
              <Avatar className="h-16 w-16 shrink-0 rounded-xl">
                {logoUrl ? <AvatarImage src={logoUrl} alt="Company logo" /> : null}
                <AvatarFallback className="text-base">
                  {companyName ? companyName.slice(0, 2).toUpperCase() : "QR"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Label htmlFor="logo-upload" className="text-sm text-white">
                    {t.companies.form.companyLogo}
                  </Label>
                  {logoUploadMeta && (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {logoUploadMeta.fileKey}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#A1A1AA]">
                  {t.companies.form.logoUploadNote}
                </p>
                <div className="pt-1">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#2A2A2E] bg-[#18181B] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#D6A51F]/50">
                    {uploadLogo.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D6A51F]" />
                    ) : (
                      <Upload className="h-3.5 w-3.5 text-[#D6A51F]" />
                    )}
                    <span>
                      {uploadLogo.isPending
                        ? t.companies.form.uploadingLogo
                        : t.companies.form.uploadLogo}
                    </span>
                    <input
                      id="logo-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="sr-only"
                      disabled={uploadLogo.isPending}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">{t.companies.form.companyName} *</Label>
                <Input id="name" {...register("name")} placeholder="e.g. Saffron & Cedar" />
                {errors.name && (
                  <p className="text-xs text-red-400">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone">{t.companies.form.companyPhone} *</Label>
                <Input
                  id="phone"
                  {...register("phone")}
                  placeholder="+971 4 555 0199"
                />
                {errors.phone && (
                  <p className="text-xs text-red-400">{errors.phone.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="country">{t.companies.form.country} *</Label>
                <Input
                  id="country"
                  {...register("country")}
                  placeholder="United Arab Emirates"
                />
                {errors.country && (
                  <p className="text-xs text-red-400">{errors.country.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="city">{t.companies.form.city} *</Label>
                <Input id="city" {...register("city")} placeholder="Dubai" />
                {errors.city && (
                  <p className="text-xs text-red-400">{errors.city.message}</p>
                )}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="address">{t.companies.form.address}</Label>
                <Input
                  id="address"
                  {...register("address")}
                  placeholder="Boulevard Tower, Suite 4"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">{t.companies.form.description}</Label>
              <Textarea
                id="description"
                {...register("description")}
                placeholder="Brief summary of cuisine, branches, or onboarding notes..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Section 2: Access Code Information */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#D6A51F]" />
              <CardTitle>{t.companies.form.accessCodeSection}</CardTitle>
            </div>
            <CardDescription className="pt-1 text-xs leading-relaxed">
              {t.companies.form.accessCodeAutoNote}
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Section 3: Subscription Information */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#D6A51F]" />
              <CardTitle>{t.companies.form.subscriptionInfoSection}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center justify-between rounded-xl border border-[#242427] bg-[#111111] px-4 py-3">
              <div>
                <p className="text-sm font-medium text-white">
                  {t.companies.form.freeTrialOption}
                </p>
                <p className="text-xs text-[#A1A1AA]">14-day evaluation period</p>
              </div>
              <Controller
                name="isFreeTrial"
                control={control}
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={(checked) => {
                      field.onChange(checked);
                      if (!checked) {
                        setValue("initialStatus", "active");
                      }
                    }}
                  />
                )}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="space-y-1.5">
                <Label>{t.companies.form.subscriptionPlan} *</Label>
                <Controller
                  name="subscriptionPlanId"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {plans.map((plan) => (
                          <SelectItem key={plan.id} value={plan.id}>
                            {plan.name} (${plan.monthlyPrice}/mo)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.subscriptionPlanId && (
                  <p className="text-xs text-red-400">
                    {errors.subscriptionPlanId.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="subscriptionStartDate">
                  {t.companies.form.startDate} *
                </Label>
                <Input
                  id="subscriptionStartDate"
                  type="date"
                  {...register("subscriptionStartDate")}
                />
                {errors.subscriptionStartDate && (
                  <p className="text-xs text-red-400">
                    {errors.subscriptionStartDate.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label>{t.companies.form.durationMonths}</Label>
                <Controller
                  name="subscriptionDurationMonths"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={String(field.value)}
                      onValueChange={(v) => field.onChange(Number(v))}
                      disabled={isFreeTrial}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 3, 6, 12, 24].map((m) => (
                          <SelectItem key={m} value={String(m)}>
                            {m} {m === 1 ? "Month" : "Months"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="subscriptionEndDate">
                  {t.companies.form.expirationDate} *
                </Label>
                <Input
                  id="subscriptionEndDate"
                  type="date"
                  {...register("subscriptionEndDate")}
                />
                {errors.subscriptionEndDate && (
                  <p className="text-xs text-red-400">
                    {errors.subscriptionEndDate.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label>{t.companies.form.initialStatus}</Label>
                <Controller
                  name="initialStatus"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isFreeTrial}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">{t.status.active}</SelectItem>
                        <SelectItem value="trial">{t.status.trial}</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button type="button" variant="outline" asChild disabled={busy}>
            <Link href="/dashboard/companies">{t.common.cancel}</Link>
          </Button>
          <Button type="submit" disabled={busy || uploadLogo.isPending}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>
              {busy ? t.common.creating : t.companies.form.submitCreate}
            </span>
          </Button>
        </div>
      </form>
    </div>
  );
}
