"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  PauseCircle,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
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
import { useLanguage } from "@/i18n/LanguageProvider";
import {
  useCompanyActionMutations,
  useSubscriptionPlans,
  useUpdateCompany,
} from "@/hooks/useCompanies";
import { useCompanyDetails } from "@/hooks/useCompanyDetails";
import { companiesApi } from "@/services/api/companies.api";
import { APP_CONFIG } from "@/lib/constants";
import { formatCurrency, formatDateTime, isValidExternalUrl } from "@/lib/utils";
import {
  getLocalizedText,
  type CompanyDetails,
  type CompanyListItem,
  type CompanyStatus,
  type SupportAccessResponse,
  type UpdateCompanyPayload,
  type VenueTemplate,
} from "@/types/company";
import type { ApiError } from "@/types/api";
import type { CompanyModalAction } from "./CompanyActions";
import { CompanyLogoField } from "./CompanyLogoField";

interface CompanyActionModalsProps {
  company: CompanyListItem | CompanyDetails | null;
  action: CompanyModalAction | null;
  onClose: () => void;
}

export function CompanyActionModals({
  company,
  action,
  onClose,
}: CompanyActionModalsProps) {
  if (!company || !action) return null;
  return (
    <CompanyActionModalsInner
      key={`${company.companyId}-${action}`}
      company={company}
      action={action}
      onClose={onClose}
    />
  );
}

function toDateInput(iso: string | null | undefined): string {
  if (!iso) return "";
  return iso.split("T")[0] || "";
}

function toIsoDateOrNull(dateStr: string): string | null {
  if (!dateStr) return null;
  return new Date(`${dateStr}T00:00:00.000Z`).toISOString();
}

function CompanyActionModalsInner({
  company,
  action,
  onClose,
}: {
  company: CompanyListItem | CompanyDetails;
  action: CompanyModalAction;
  onClose: () => void;
}) {
  const { t, locale } = useLanguage();
  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";
  const displayName = getLocalizedText(company.companyName, locale);

  const {
    activate,
    pause,
    changeSubscription,
    extendSubscription,
    startTrial,
    archive,
    restore,
    supportAccess,
  } = useCompanyActionMutations();

  const updateCompany = useUpdateCompany(company.companyId);
  const { data: allPlans = [] } = useSubscriptionPlans();
  const activePlans = allPlans.filter((p) => p.status === "active");

  // Fetch full CompanyDetails when editing so address, kind, monthlyPrice, currency are accurate
  const shouldFetchFullDetails = action === "edit" && !("branches" in company);
  const { data: fetchedDetails } = useCompanyDetails(
    shouldFetchFullDetails ? company.companyId : ""
  );
  const fullDetails: CompanyDetails | null =
    "branches" in company ? company : fetchedDetails ?? null;

  // Change Plan state
  const [selectedPlanId, setSelectedPlanId] = useState<string>(company.plan || "");
  const [planPrice, setPlanPrice] = useState<string>("");
  const [planCurrency, setPlanCurrency] = useState<string>(
    APP_CONFIG.defaultCurrency
  );
  const [planStatus, setPlanStatus] = useState<CompanyStatus>("active");
  const [planStartDate, setPlanStartDate] = useState<string>(
    toDateInput(company.subscriptionStartsAt)
  );
  const [planEndDate, setPlanEndDate] = useState<string>(
    toDateInput(company.subscriptionEndsAt)
  );

  // Extend Subscription state
  const [extendMode, setExtendMode] = useState<"duration" | "date">("duration");
  const [extensionDuration, setExtensionDuration] = useState<string>("30");
  const [extendNewEndDate, setExtendNewEndDate] = useState<string>("");
  const [extendReason, setExtendReason] = useState<string>("");

  // Start Trial state
  const [trialMode, setTrialMode] = useState<"duration" | "date">("duration");
  const [trialDuration, setTrialDuration] = useState<string>("14");
  const [trialEndsAt, setTrialEndsAt] = useState<string>("");

  // Menu Preview state
  const [menuPreviewState, setMenuPreviewState] = useState<{
    loading: boolean;
    available: boolean;
    menuUrl: string | null;
    reason?: string;
  }>({
    loading: action === "preview-menu",
    available: false,
    menuUrl: null,
  });

  // Support Access state
  const [adminName, setAdminName] = useState<string>(APP_CONFIG.defaultAdminActor);
  const [supportSession, setSupportSession] =
    useState<SupportAccessResponse | null>(null);

  useEffect(() => {
    if (action !== "preview-menu") return;
    let active = true;
    companiesApi
      .getMenuPreview(company.companyId)
      .then((res) => {
        if (!active) return;
        const targetUrl = res.menuUrl || res.previewUrl || null;
        const valid = Boolean(res.available && isValidExternalUrl(targetUrl));
        setMenuPreviewState({
          loading: false,
          available: valid,
          menuUrl: targetUrl,
          reason: res.reason,
        });
        if (valid && targetUrl) {
          window.open(targetUrl, "_blank", "noopener,noreferrer");
        }
      })
      .catch((err: ApiError) => {
        if (!active) return;
        setMenuPreviewState({
          loading: false,
          available: false,
          menuUrl: null,
          reason: err.message,
        });
      });
    return () => {
      active = false;
    };
  }, [action, company.companyId]);

  const showError = (err: unknown) => {
    const apiErr = err as ApiError;
    toast.error(apiErr?.message || t.common.unavailable);
  };

  const handleConfirmActivate = async () => {
    if (activate.isPending) return;
    try {
      await activate.mutateAsync(company.companyId);
      toast.success(`${displayName} — ${t.status.active}`);
      onClose();
    } catch (err) {
      showError(err);
    }
  };

  const handleConfirmPause = async () => {
    if (pause.isPending) return;
    try {
      await pause.mutateAsync(company.companyId);
      toast.success(`${displayName} — ${t.status.paused}`);
      onClose();
    } catch (err) {
      showError(err);
    }
  };

  const handleConfirmArchive = async () => {
    if (archive.isPending) return;
    try {
      await archive.mutateAsync(company.companyId);
      toast.success(`${displayName} — ${t.status.archived}`);
      onClose();
    } catch (err) {
      showError(err);
    }
  };

  const handleConfirmRestore = async () => {
    if (restore.isPending) return;
    try {
      await restore.mutateAsync(company.companyId);
      toast.success(`${displayName} — ${t.companies.actions.restore}`);
      onClose();
    } catch (err) {
      showError(err);
    }
  };

  const handleChangePlanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (changeSubscription.isPending || !selectedPlanId) return;

    const payload: {
      plan: string;
      subscriptionMonthlyPrice?: number;
      subscriptionCurrency?: string;
      subscriptionStartsAt?: string | null;
      subscriptionEndsAt?: string | null;
      subscriptionStatus?: CompanyStatus;
    } = {
      plan: selectedPlanId,
      subscriptionStatus: planStatus,
      subscriptionCurrency: planCurrency.trim() || APP_CONFIG.defaultCurrency,
    };

    if (planPrice.trim() !== "") {
      const num = Number(planPrice);
      if (Number.isNaN(num) || num < 0) {
        toast.error("Price must be a valid non-negative number.");
        return;
      }
      payload.subscriptionMonthlyPrice = num;
    }

    if (planStartDate) {
      payload.subscriptionStartsAt = toIsoDateOrNull(planStartDate);
    }
    if (planEndDate) {
      payload.subscriptionEndsAt = toIsoDateOrNull(planEndDate);
    }

    try {
      await changeSubscription.mutateAsync({
        companyId: company.companyId,
        payload,
      });
      toast.success(t.companies.actions.changePlan);
      onClose();
    } catch (err) {
      showError(err);
    }
  };

  const handleExtendSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (extendSubscription.isPending) return;

    try {
      if (extendMode === "duration") {
        const days = Number(extensionDuration);
        if (Number.isNaN(days) || days < 1) {
          toast.error("Extension duration must be at least 1 day.");
          return;
        }
        await extendSubscription.mutateAsync({
          companyId: company.companyId,
          payload: {
            extensionDuration: days,
            ...(extendReason.trim() ? { reason: extendReason.trim() } : {}),
          },
        });
      } else {
        if (!extendNewEndDate) {
          toast.error("Please select a new expiration date.");
          return;
        }
        await extendSubscription.mutateAsync({
          companyId: company.companyId,
          payload: {
            newEndDate: new Date(`${extendNewEndDate}T00:00:00.000Z`).toISOString(),
            ...(extendReason.trim() ? { reason: extendReason.trim() } : {}),
          },
        });
      }
      toast.success(t.companies.actions.extendSubscription);
      onClose();
    } catch (err) {
      showError(err);
    }
  };

  const handleStartTrialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (startTrial.isPending) return;

    try {
      if (trialMode === "duration") {
        const days = Number(trialDuration);
        if (Number.isNaN(days) || days < 1) {
          toast.error("Trial duration must be at least 1 day.");
          return;
        }
        await startTrial.mutateAsync({
          companyId: company.companyId,
          payload: { trialDuration: days },
        });
      } else {
        if (!trialEndsAt) {
          toast.error("Please select a trial end date.");
          return;
        }
        await startTrial.mutateAsync({
          companyId: company.companyId,
          payload: {
            trialEndsAt: new Date(`${trialEndsAt}T00:00:00.000Z`).toISOString(),
          },
        });
      }
      toast.success(t.companies.actions.startTrial);
      onClose();
    } catch (err) {
      showError(err);
    }
  };

  const handleSupportAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (supportAccess.isPending) return;
    try {
      const res = await supportAccess.mutateAsync({
        companyId: company.companyId,
        payload: { adminName: adminName.trim() || APP_CONFIG.defaultAdminActor },
      });
      setSupportSession(res);
      toast.success(t.companies.modals.supportSessionGranted);
      if (res.redirectUrl && isValidExternalUrl(res.redirectUrl)) {
        window.open(res.redirectUrl, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      showError(err);
    }
  };

  return (
    <>
      {/* Activate */}
      <AlertDialog open={action === "activate"} onOpenChange={(o) => !o && onClose()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              {t.companies.modals.activateTitle}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t.companies.modals.activateDesc.replace("{name}", displayName)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={activate.isPending}>
              {t.common.cancel}
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={activate.isPending}
              onClick={(e) => {
                e.preventDefault();
                handleConfirmActivate();
              }}
            >
              {activate.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {t.companies.actions.activate}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Pause Temporarily */}
      <AlertDialog open={action === "pause"} onOpenChange={(o) => !o && onClose()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <PauseCircle className="h-5 w-5 text-[#E8B923]" />
              {locale === "ar"
                ? "إيقاف الشركة مؤقتاً"
                : "Pause Company Temporarily"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {locale === "ar"
                ? `إيقاف ${displayName} مؤقتاً (حالة Paused مستقلة عن Suspended).`
                : `Temporarily pause ${displayName}. Paused is distinct from Suspended and can be reactivated anytime.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pause.isPending}>
              {t.common.cancel}
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={pause.isPending}
              onClick={(e) => {
                e.preventDefault();
                handleConfirmPause();
              }}
            >
              {pause.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {locale === "ar" ? "إيقاف مؤقت" : "Pause"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Archive */}
      <AlertDialog open={action === "archive"} onOpenChange={(o) => !o && onClose()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.companies.modals.archiveTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.companies.modals.archiveDesc.replace("{name}", displayName)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={archive.isPending}>
              {t.common.cancel}
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={archive.isPending}
              className="bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30"
              onClick={(e) => {
                e.preventDefault();
                handleConfirmArchive();
              }}
            >
              {archive.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {t.companies.actions.archive}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Restore */}
      <AlertDialog open={action === "restore"} onOpenChange={(o) => !o && onClose()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.companies.modals.restoreTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.companies.modals.restoreDesc.replace("{name}", displayName)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={restore.isPending}>
              {t.common.cancel}
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={restore.isPending}
              onClick={(e) => {
                e.preventDefault();
                handleConfirmRestore();
              }}
            >
              {restore.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {t.companies.actions.restore}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Change Subscription Plan */}
      <Dialog open={action === "change-plan"} onOpenChange={(o) => !o && onClose()}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t.companies.modals.changePlanTitle}</DialogTitle>
            <DialogDescription>
              {t.companies.modals.changePlanDesc.replace("{name}", displayName)}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleChangePlanSubmit} className="space-y-4">
            <div className="rounded-lg border border-[#242427] bg-[#111111] p-3 text-xs">
              <span className="text-zinc-400">
                {t.companies.modals.currentPlanLabel}:{" "}
              </span>
              <span className="font-semibold text-white">{company.plan}</span>
            </div>

            <div className="space-y-1.5">
              <Label>{t.companies.modals.newPlanLabel} *</Label>
              <Select value={selectedPlanId} onValueChange={setSelectedPlanId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {activePlans.map((plan) => (
                    <SelectItem key={plan.planId} value={plan.planId}>
                      {getLocalizedText(plan.name, locale)} —{" "}
                      {formatCurrency(plan.monthlyPrice, plan.currency, numberLocale)}
                      /mo (
                      {plan.maxBranches === null
                        ? locale === "ar"
                          ? "فروع غير محدودة"
                          : "Unlimited branches"
                        : `${plan.maxBranches} ${locale === "ar" ? "فروع" : "branches"}`}
                      )
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>
                  {locale === "ar" ? "السعر" : "Price"} ({t.common.optional})
                </Label>
                <Input
                  type="number"
                  min={0}
                  value={planPrice}
                  onChange={(e) => setPlanPrice(e.target.value)}
                  placeholder="Catalog price"
                />
              </div>
              <div className="space-y-1.5">
                <Label>{t.companies.details.payments.currency}</Label>
                <Input
                  value={planCurrency}
                  onChange={(e) => setPlanCurrency(e.target.value.toUpperCase())}
                />
              </div>
              <div className="space-y-1.5">
                <Label>{t.common.status}</Label>
                <Select
                  value={planStatus}
                  onValueChange={(v) => setPlanStatus(v as CompanyStatus)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">{t.status.active}</SelectItem>
                    <SelectItem value="trial">{t.status.trial}</SelectItem>
                    <SelectItem value="paused">{t.status.paused}</SelectItem>
                    <SelectItem value="suspended">{t.status.suspended}</SelectItem>
                    <SelectItem value="expired">{t.status.expired}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>{t.companies.table.startDate}</Label>
                <Input
                  type="date"
                  value={planStartDate}
                  onChange={(e) => setPlanStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>{t.companies.table.expirationDate}</Label>
                <Input
                  type="date"
                  value={planEndDate}
                  onChange={(e) => setPlanEndDate(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={changeSubscription.isPending}
              >
                {t.common.cancel}
              </Button>
              <Button
                type="submit"
                disabled={changeSubscription.isPending || !selectedPlanId}
              >
                {changeSubscription.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {t.common.confirm}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Extend Subscription */}
      <Dialog open={action === "extend"} onOpenChange={(o) => !o && onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.companies.modals.extendTitle}</DialogTitle>
            <DialogDescription>
              {t.companies.modals.extendDesc.replace("{name}", displayName)}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleExtendSubmit} className="space-y-4">
            <div className="inline-flex rounded-lg border border-[#242427] bg-[#111111] p-1">
              <button
                type="button"
                onClick={() => setExtendMode("duration")}
                className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                  extendMode === "duration"
                    ? "bg-[#1E1B12] text-[#E8B923]"
                    : "text-zinc-400"
                }`}
              >
                {locale === "ar" ? "مدة بالأيام" : "Duration (Days)"}
              </button>
              <button
                type="button"
                onClick={() => setExtendMode("date")}
                className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                  extendMode === "date"
                    ? "bg-[#1E1B12] text-[#E8B923]"
                    : "text-zinc-400"
                }`}
              >
                {t.companies.modals.newExpirationDate}
              </button>
            </div>

            {extendMode === "duration" ? (
              <div className="space-y-1.5">
                <Label>{locale === "ar" ? "أيام التمديد" : "Extension Days"}</Label>
                <Input
                  type="number"
                  min={1}
                  value={extensionDuration}
                  onChange={(e) => setExtensionDuration(e.target.value)}
                  required
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label>{t.companies.modals.newExpirationDate}</Label>
                <Input
                  type="date"
                  value={extendNewEndDate}
                  onChange={(e) => setExtendNewEndDate(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label>
                {t.common.reason} ({t.common.optional})
              </Label>
              <Textarea
                value={extendReason}
                onChange={(e) => setExtendReason(e.target.value)}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={extendSubscription.isPending}
              >
                {t.common.cancel}
              </Button>
              <Button type="submit" disabled={extendSubscription.isPending}>
                {extendSubscription.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {t.common.confirm}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Start Trial */}
      <Dialog open={action === "trial"} onOpenChange={(o) => !o && onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.companies.modals.trialTitle}</DialogTitle>
            <DialogDescription>
              {t.companies.modals.trialDesc.replace("{name}", displayName)}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleStartTrialSubmit} className="space-y-4">
            <div className="inline-flex rounded-lg border border-[#242427] bg-[#111111] p-1">
              <button
                type="button"
                onClick={() => setTrialMode("duration")}
                className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                  trialMode === "duration"
                    ? "bg-[#1E1B12] text-[#E8B923]"
                    : "text-zinc-400"
                }`}
              >
                {t.companies.modals.trialDurationDays}
              </button>
              <button
                type="button"
                onClick={() => setTrialMode("date")}
                className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                  trialMode === "date"
                    ? "bg-[#1E1B12] text-[#E8B923]"
                    : "text-zinc-400"
                }`}
              >
                {t.companies.modals.trialExpirationDate}
              </button>
            </div>

            {trialMode === "duration" ? (
              <div className="space-y-1.5">
                <Label>{t.companies.modals.trialDurationDays}</Label>
                <Input
                  type="number"
                  min={1}
                  max={90}
                  value={trialDuration}
                  onChange={(e) => setTrialDuration(e.target.value)}
                  required
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label>{t.companies.modals.trialExpirationDate}</Label>
                <Input
                  type="date"
                  value={trialEndsAt}
                  onChange={(e) => setTrialEndsAt(e.target.value)}
                  required
                />
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={startTrial.isPending}
              >
                {t.common.cancel}
              </Button>
              <Button type="submit" disabled={startTrial.isPending}>
                {startTrial.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {t.common.confirm}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Menu Preview */}
      <Dialog open={action === "preview-menu"} onOpenChange={(o) => !o && onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.companies.modals.menuPreviewTitle}</DialogTitle>
            <DialogDescription>{displayName}</DialogDescription>
          </DialogHeader>
          {menuPreviewState.loading ? (
            <div className="flex items-center justify-center py-8 text-sm text-zinc-400 gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-[#D6A51F]" />
              {t.common.loading}
            </div>
          ) : menuPreviewState.available && menuPreviewState.menuUrl ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-[#2A2A2E] bg-[#111111] p-3 text-xs font-mono text-zinc-300 break-all">
                {menuPreviewState.menuUrl}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={onClose}>
                  {t.common.close}
                </Button>
                <Button asChild>
                  <a
                    href={menuPreviewState.menuUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t.companies.details.overview.openPublicMenu}
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-lg border border-orange-500/25 bg-orange-500/5 p-3.5 text-xs text-zinc-300">
                <ShieldAlert className="h-4 w-4 shrink-0 text-orange-400 mt-0.5" />
                <span>
                  {menuPreviewState.reason ||
                    t.companies.modals.menuPreviewUnavailable}
                </span>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={onClose}>
                  {t.common.close}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Technical Support Login (`POST /company/venues/:companyId/support-access`) */}
      <Dialog open={action === "support-access"} onOpenChange={(o) => !o && onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#D6A51F]" />
              {t.companies.modals.supportAccessTitle}
            </DialogTitle>
            <DialogDescription>
              {t.companies.modals.supportAccessDesc.replace("{name}", displayName)}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSupportAccess} className="space-y-4">
            <div className="rounded-lg border border-[#D6A51F]/25 bg-[#D6A51F]/[0.06] p-3 text-xs text-zinc-300 leading-relaxed">
              {t.companies.modals.supportAccessSecurityNote}
            </div>

            {!supportSession ? (
              <div className="space-y-1.5">
                <Label>
                  {locale === "ar" ? "اسم المشرف (Audit)" : "Administrator Name"}
                </Label>
                <Input
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  required
                />
              </div>
            ) : (
              <div className="space-y-2 rounded-xl border border-[#2A2A2E] bg-[#111111] p-4 text-xs">
                <p className="font-semibold text-emerald-400">
                  {t.companies.modals.supportSessionGranted}
                </p>
                {supportSession.expiresAt && (
                  <p className="text-zinc-300">
                    {t.companies.modals.expiresAtLabel}:{" "}
                    {formatDateTime(supportSession.expiresAt, numberLocale)}
                  </p>
                )}
                {supportSession.redirectUrl &&
                isValidExternalUrl(supportSession.redirectUrl) ? (
                  <Button size="sm" asChild className="mt-2">
                    <a
                      href={supportSession.redirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t.common.openLink}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </Button>
                ) : null}
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                {t.common.close}
              </Button>
              {!supportSession && (
                <Button type="submit" disabled={supportAccess.isPending}>
                  {supportAccess.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  {t.companies.modals.grantSupportAccess}
                </Button>
              )}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Company (`PATCH /company/venues/:companyId` — sends ONLY changed fields) */}
      <Dialog open={action === "edit"} onOpenChange={(o) => !o && onClose()}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t.companies.form.editTitle}</DialogTitle>
            <DialogDescription>
              {displayName} ({company.companyId})
            </DialogDescription>
          </DialogHeader>
          <EditCompanyForm
            key={fullDetails?.updatedAt || company.companyId}
            company={fullDetails ?? company}
            isPending={updateCompany.isPending}
            onCancel={onClose}
            onSubmit={async (diffPayload) => {
              if (Object.keys(diffPayload).length === 0) {
                onClose();
                return;
              }
              try {
                await updateCompany.mutateAsync(diffPayload);
                toast.success(t.companies.form.updateSuccess);
                onClose();
              } catch (err) {
                showError(err);
              }
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

function EditCompanyForm({
  company,
  isPending,
  onCancel,
  onSubmit,
}: {
  company: CompanyListItem | CompanyDetails;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (payload: UpdateCompanyPayload) => Promise<void>;
}) {
  const { t, locale } = useLanguage();
  const { data: allPlans = [] } = useSubscriptionPlans();
  const activePlans = allPlans.filter((p) => p.status === "active");
  const details = "branches" in company ? company : null;

  const initialAddrEn =
    typeof details?.address === "object" && details.address
      ? details.address.en
      : typeof details?.address === "string"
      ? details.address
      : "";
  const initialAddrAr =
    typeof details?.address === "object" && details.address
      ? details.address.ar
      : "";

  const [nameEn, setNameEn] = useState(company.companyName.en);
  const [nameAr, setNameAr] = useState(company.companyName.ar);
  const [kindEn, setKindEn] = useState(details?.kind?.en || "");
  const [kindAr, setKindAr] = useState(details?.kind?.ar || "");
  const [cityEn, setCityEn] = useState(company.city.en);
  const [cityAr, setCityAr] = useState(company.city.ar);
  const [addressEn, setAddressEn] = useState(initialAddrEn);
  const [addressAr, setAddressAr] = useState(initialAddrAr);
  const [logo, setLogo] = useState(company.logo || "");
  const [phone, setPhone] = useState(company.phone || "");
  const [email, setEmail] = useState(company.email || "");
  const [enabled, setEnabled] = useState(company.enabled);
  const [status, setStatus] = useState<CompanyStatus>(company.subscriptionStatus);
  const [plan, setPlan] = useState<string>(company.plan);
  const [monthlyPrice, setMonthlyPrice] = useState(
    details ? String(details.monthlyPrice ?? 0) : ""
  );
  const [currency, setCurrency] = useState(
    details?.currency || APP_CONFIG.defaultCurrency
  );
  const [startsAt, setStartsAt] = useState(toDateInput(company.subscriptionStartsAt));
  const [endsAt, setEndsAt] = useState(toDateInput(company.subscriptionEndsAt));
  const [template, setTemplate] = useState<VenueTemplate | "">(
    details?.template || ""
  );
  const [accessCode, setAccessCode] = useState(company.accessCode || "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const diff: UpdateCompanyPayload = {};

    if (nameEn !== company.companyName.en || nameAr !== company.companyName.ar) {
      diff.name = { en: nameEn.trim(), ar: nameAr.trim() };
    }
    if (
      kindEn !== (details?.kind?.en || "") ||
      kindAr !== (details?.kind?.ar || "")
    ) {
      if (kindEn.trim() || kindAr.trim()) {
        diff.kind = { en: kindEn.trim(), ar: kindAr.trim() };
      }
    }
    if (cityEn !== company.city.en || cityAr !== company.city.ar) {
      diff.city = { en: cityEn.trim(), ar: cityAr.trim() };
    }
    if (addressEn !== initialAddrEn || addressAr !== initialAddrAr) {
      diff.address = { en: addressEn.trim(), ar: addressAr.trim() };
    }
    if (logo !== (company.logo || "")) {
      diff.logo = logo.trim();
    }
    if (phone !== (company.phone || "")) {
      diff.phone = phone.trim();
    }
    if (email !== (company.email || "")) {
      diff.email = email.trim();
    }
    if (enabled !== company.enabled) {
      diff.enabled = enabled;
    }
    if (status !== company.subscriptionStatus) {
      diff.subscriptionStatus = status;
    }
    if (plan !== company.plan) {
      diff.plan = plan;
    }
    if (
      monthlyPrice !== "" &&
      Number(monthlyPrice) !== (details?.monthlyPrice ?? 0)
    ) {
      diff.subscriptionMonthlyPrice = Number(monthlyPrice);
    }
    if (
      details &&
      currency.trim() !== (details.currency || APP_CONFIG.defaultCurrency)
    ) {
      diff.subscriptionCurrency = currency.trim();
    }
    if (startsAt !== toDateInput(company.subscriptionStartsAt)) {
      diff.subscriptionStartsAt = toIsoDateOrNull(startsAt);
    }
    if (endsAt !== toDateInput(company.subscriptionEndsAt)) {
      diff.subscriptionEndsAt = toIsoDateOrNull(endsAt);
    }
    if (template && template !== (details?.template || "")) {
      diff.template = template;
    }
    if (accessCode.trim() && accessCode.trim() !== company.accessCode) {
      diff.accessCode = accessCode.trim();
    }

    await onSubmit(diff);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Name (EN) *</Label>
          <Input value={nameEn} onChange={(e) => setNameEn(e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label>الاسم (AR) *</Label>
          <Input
            dir="rtl"
            value={nameAr}
            onChange={(e) => setNameAr(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label>City (EN) *</Label>
          <Input value={cityEn} onChange={(e) => setCityEn(e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label>المدينة (AR) *</Label>
          <Input
            dir="rtl"
            value={cityAr}
            onChange={(e) => setCityAr(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label>Kind (EN)</Label>
          <Input value={kindEn} onChange={(e) => setKindEn(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>النوع (AR)</Label>
          <Input dir="rtl" value={kindAr} onChange={(e) => setKindAr(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Address (EN)</Label>
          <Input value={addressEn} onChange={(e) => setAddressEn(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>العنوان (AR)</Label>
          <Input
            dir="rtl"
            value={addressAr}
            onChange={(e) => setAddressAr(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>{t.companies.table.phone}</Label>
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Email</Label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <CompanyLogoField
            id="edit-company-logo"
            label="Logo URL"
            value={logo}
            onChange={setLogo}
          />
        </div>
        <div className="space-y-1.5">
          <Label>{t.companies.table.accessCode} / PIN</Label>
          <Input
            value={accessCode}
            onChange={(e) => setAccessCode(e.target.value)}
            className="font-mono"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label>{t.companies.table.plan}</Label>
          <Select value={plan} onValueChange={setPlan}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {activePlans.map((p) => (
                <SelectItem key={p.planId} value={p.planId}>
                  {getLocalizedText(p.name, locale)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>{t.companies.table.status}</Label>
          <Select
            value={status}
            onValueChange={(v) => setStatus(v as CompanyStatus)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">{t.status.active}</SelectItem>
              <SelectItem value="trial">{t.status.trial}</SelectItem>
              <SelectItem value="paused">{t.status.paused}</SelectItem>
              <SelectItem value="suspended">{t.status.suspended}</SelectItem>
              <SelectItem value="expired">{t.status.expired}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Template</Label>
          <Select
            value={template || "classic"}
            onValueChange={(v) => setTemplate(v as VenueTemplate)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="classic">classic</SelectItem>
              <SelectItem value="store">store</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <div className="space-y-1.5">
          <Label>{locale === "ar" ? "السعر الشهري" : "Monthly Price"}</Label>
          <Input
            type="number"
            min={0}
            value={monthlyPrice}
            onChange={(e) => setMonthlyPrice(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>{t.companies.details.payments.currency}</Label>
          <Input
            value={currency}
            onChange={(e) => setCurrency(e.target.value.toUpperCase())}
          />
        </div>
        <div className="space-y-1.5">
          <Label>{t.companies.table.startDate}</Label>
          <Input
            type="date"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>{t.companies.table.expirationDate}</Label>
          <Input
            type="date"
            value={endsAt}
            onChange={(e) => setEndsAt(e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-[#242427] bg-[#111111] px-3.5 py-2.5">
        <Label className="text-xs text-zinc-200">
          {locale === "ar" ? "تفعيل الحساب (enabled)" : "Account Enabled"}
        </Label>
        <Switch checked={enabled} onCheckedChange={setEnabled} />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
          {t.common.cancel}
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {t.common.save}
        </Button>
      </DialogFooter>
    </form>
  );
}
