"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, Loader2, ShieldAlert, ShieldCheck } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useCompanyLifecycleMutations, useUpdateCompany } from "@/hooks/useCompanies";
import { useSubscriptionMutations, useSubscriptionPlans } from "@/hooks/useSubscriptions";
import { companiesApi } from "@/services/api/companies.api";
import {
  addDaysToIsoDate,
  addMonthsToIsoDate,
  formatDateTime,
  isValidExternalUrl,
} from "@/lib/utils";
import type { Company, CompanyDetail, SupportAccessResponse } from "@/types/company";
import type { ApiError } from "@/types/api";

export type CompanyModalAction =
  | "activate"
  | "suspend"
  | "reactivate"
  | "change-plan"
  | "extend"
  | "trial"
  | "archive"
  | "restore"
  | "support-access"
  | "preview-menu"
  | "edit";

interface CompanyActionModalsProps {
  company: Company | CompanyDetail | null;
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
      key={`${company.id}-${action}`}
      company={company}
      action={action}
      onClose={onClose}
    />
  );
}

function CompanyActionModalsInner({
  company,
  action,
  onClose,
}: {
  company: Company | CompanyDetail;
  action: CompanyModalAction;
  onClose: () => void;
}) {
  const { t, locale } = useLanguage();
  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";

  const { activate, suspend, reactivate, archive, restore, requestSupportAccess } =
    useCompanyLifecycleMutations();
  const { changePlan, extendSubscription, createTrial } = useSubscriptionMutations();
  const { data: plans = [] } = useSubscriptionPlans();
  const updateCompany = useUpdateCompany(company.id);

  const todayIso = new Date().toISOString().split("T")[0];
  const detailed = company as CompanyDetail;

  const [reason, setReason] = useState("");
  const [selectedPlanId, setSelectedPlanId] = useState(company.subscriptionPlanId);
  const [planNotes, setPlanNotes] = useState("");

  const [extensionMonths, setExtensionMonths] = useState(3);
  const [newExpirationDate, setNewExpirationDate] = useState(() =>
    addMonthsToIsoDate(company.subscriptionEndDate, 3)
  );

  const [trialStartDate, setTrialStartDate] = useState(todayIso);
  const [trialDurationDays, setTrialDurationDays] = useState(14);
  const [trialExpirationDate, setTrialExpirationDate] = useState(() =>
    addDaysToIsoDate(todayIso, 14)
  );
  const [trialNotes, setTrialNotes] = useState("");

  const [supportSession, setSupportSession] = useState<SupportAccessResponse | null>(null);
  const [menuPreviewState, setMenuPreviewState] = useState<{
    loading: boolean;
    available: boolean;
    url: string | null;
    reason?: string;
  }>({ loading: action === "preview-menu", available: false, url: null });

  const [editName, setEditName] = useState(company.name);
  const [editPhone, setEditPhone] = useState(company.phone || "");
  const [editCity, setEditCity] = useState(detailed.city || "");
  const [editCountry, setEditCountry] = useState(detailed.country || "");
  const [editAddress, setEditAddress] = useState(detailed.address || "");
  const [editDescription, setEditDescription] = useState(detailed.description || "");
  const [editBranchEnabled, setEditBranchEnabled] = useState(
    company.branchManagementEnabled
  );

  useEffect(() => {
    if (action !== "preview-menu") return;
    let active = true;
    companiesApi
      .getMenuPreview(company.id)
      .then((res) => {
        if (!active) return;
        setMenuPreviewState({
          loading: false,
          available: res.available && isValidExternalUrl(res.url),
          url: res.url,
          reason: res.reason,
        });
      })
      .catch((err: ApiError) => {
        if (!active) return;
        setMenuPreviewState({
          loading: false,
          available: false,
          url: null,
          reason: err.message,
        });
      });
    return () => {
      active = false;
    };
  }, [action, company.id]);

  const showError = (err: unknown) => {
    const apiErr = err as ApiError;
    toast.error(apiErr?.message || t.common.unavailable);
  };

  const handleConfirmActivate = async () => {
    try {
      await activate.mutateAsync(company.id);
      toast.success(`${company.name} — ${t.status.active}`);
      onClose();
    } catch (err) {
      showError(err);
    }
  };

  const handleConfirmSuspend = async () => {
    try {
      await suspend.mutateAsync({ companyId: company.id, payload: { reason } });
      toast.success(`${company.name} — ${t.status.suspended}`);
      onClose();
    } catch (err) {
      showError(err);
    }
  };

  const handleConfirmReactivate = async () => {
    try {
      await reactivate.mutateAsync(company.id);
      toast.success(`${company.name} — ${t.status.active}`);
      onClose();
    } catch (err) {
      showError(err);
    }
  };

  const handleConfirmArchive = async () => {
    try {
      await archive.mutateAsync({ companyId: company.id, payload: { reason } });
      toast.success(`${company.name} — ${t.status.archived}`);
      onClose();
    } catch (err) {
      showError(err);
    }
  };

  const handleConfirmRestore = async () => {
    try {
      await restore.mutateAsync(company.id);
      toast.success(`${company.name} — ${t.companies.actions.restore}`);
      onClose();
    } catch (err) {
      showError(err);
    }
  };

  const handleChangePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await changePlan.mutateAsync({
        companyId: company.id,
        payload: { planId: selectedPlanId, notes: planNotes || undefined },
      });
      toast.success(t.companies.actions.changePlan);
      onClose();
    } catch (err) {
      showError(err);
    }
  };

  const handleExtendSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !newExpirationDate ||
      new Date(newExpirationDate) <= new Date(company.subscriptionEndDate)
    ) {
      toast.error("New expiration date must be after the current expiration date.");
      return;
    }
    try {
      await extendSubscription.mutateAsync({
        companyId: company.id,
        payload: {
          extensionMonths,
          newExpirationDate,
          reason: reason || undefined,
        },
      });
      toast.success(t.companies.actions.extendSubscription);
      onClose();
    } catch (err) {
      showError(err);
    }
  };

  const handleCreateTrial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !trialStartDate ||
      !trialExpirationDate ||
      new Date(trialExpirationDate) <= new Date(trialStartDate)
    ) {
      toast.error("Trial expiration date must be after start date.");
      return;
    }
    try {
      await createTrial.mutateAsync({
        companyId: company.id,
        payload: {
          startDate: trialStartDate,
          durationDays: trialDurationDays,
          expirationDate: trialExpirationDate,
          notes: trialNotes || undefined,
        },
      });
      toast.success(t.companies.actions.startTrial);
      onClose();
    } catch (err) {
      showError(err);
    }
  };

  const handleSupportAccess = async () => {
    try {
      const res = await requestSupportAccess.mutateAsync(company.id);
      setSupportSession(res);
      toast.success(t.companies.modals.supportSessionGranted);
    } catch (err) {
      showError(err);
    }
  };

  const handleEditCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) {
      toast.error("Please provide a valid company name.");
      return;
    }
    try {
      await updateCompany.mutateAsync({
        name: editName.trim(),
        phone: editPhone.trim() || null,
        city: editCity.trim() || null,
        country: editCountry.trim() || null,
        address: editAddress.trim() || null,
        description: editDescription.trim() || null,
        branchManagementEnabled: editBranchEnabled,
      });
      toast.success(t.companies.form.updateSuccess);
      onClose();
    } catch (err) {
      showError(err);
    }
  };

  return (
    <>
      <AlertDialog open={action === "activate"} onOpenChange={(o) => !o && onClose()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.companies.modals.activateTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.companies.modals.activateDesc.replace("{name}", company.name)}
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

      <AlertDialog open={action === "reactivate"} onOpenChange={(o) => !o && onClose()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.companies.modals.reactivateTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.companies.modals.reactivateDesc.replace("{name}", company.name)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={reactivate.isPending}>
              {t.common.cancel}
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={reactivate.isPending}
              onClick={(e) => {
                e.preventDefault();
                handleConfirmReactivate();
              }}
            >
              {reactivate.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {t.companies.actions.reactivate}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={action === "suspend"} onOpenChange={(o) => !o && onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.companies.modals.suspendTitle}</DialogTitle>
            <DialogDescription>
              {t.companies.modals.suspendDesc.replace("{name}", company.name)}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label>
              {t.common.reason} ({t.common.optional})
            </Label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t.companies.modals.suspendReasonPlaceholder}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={onClose} disabled={suspend.isPending}>
              {t.common.cancel}
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmSuspend}
              disabled={suspend.isPending}
            >
              {suspend.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {t.companies.actions.suspend}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={action === "archive"} onOpenChange={(o) => !o && onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.companies.modals.archiveTitle}</DialogTitle>
            <DialogDescription>
              {t.companies.modals.archiveDesc.replace("{name}", company.name)}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label>
              {t.common.reason} ({t.common.optional})
            </Label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t.companies.modals.archiveReasonPlaceholder}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={onClose} disabled={archive.isPending}>
              {t.common.cancel}
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmArchive}
              disabled={archive.isPending}
            >
              {archive.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {t.companies.actions.archive}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={action === "restore"} onOpenChange={(o) => !o && onClose()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.companies.modals.restoreTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.companies.modals.restoreDesc.replace("{name}", company.name)}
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

      <Dialog open={action === "change-plan"} onOpenChange={(o) => !o && onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.companies.modals.changePlanTitle}</DialogTitle>
            <DialogDescription>
              {t.companies.modals.changePlanDesc.replace("{name}", company.name)}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleChangePlan} className="space-y-4">
            <div className="rounded-lg border border-[#242427] bg-[#111111] p-3 text-xs">
              <span className="text-zinc-400">
                {t.companies.modals.currentPlanLabel}:{" "}
              </span>
              <span className="font-semibold text-white">
                {company.subscriptionPlan}
              </span>
            </div>
            <div className="space-y-2">
              <Label>{t.companies.modals.newPlanLabel}</Label>
              <Select value={selectedPlanId} onValueChange={setSelectedPlanId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {plans.map((plan) => (
                    <SelectItem key={plan.id} value={plan.id}>
                      {plan.name} — ${plan.monthlyPrice}/mo
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>
                {t.common.notes} ({t.common.optional})
              </Label>
              <Textarea
                value={planNotes}
                onChange={(e) => setPlanNotes(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                {t.common.cancel}
              </Button>
              <Button type="submit" disabled={changePlan.isPending || !selectedPlanId}>
                {changePlan.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                {t.common.confirm}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={action === "extend"} onOpenChange={(o) => !o && onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.companies.modals.extendTitle}</DialogTitle>
            <DialogDescription>
              {t.companies.modals.extendDesc.replace("{name}", company.name)}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleExtendSubscription} className="space-y-4">
            <div className="space-y-2">
              <Label>{t.companies.modals.extensionMonths}</Label>
              <Select
                value={String(extensionMonths)}
                onValueChange={(val) => {
                  const months = Number(val);
                  setExtensionMonths(months);
                  setNewExpirationDate(
                    addMonthsToIsoDate(company.subscriptionEndDate, months)
                  );
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 3, 6, 12].map((m) => (
                    <SelectItem key={m} value={String(m)}>
                      +{m} {m === 1 ? "Month" : "Months"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t.companies.modals.newExpirationDate}</Label>
              <Input
                type="date"
                value={newExpirationDate}
                onChange={(e) => setNewExpirationDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>
                {t.common.reason} ({t.common.optional})
              </Label>
              <Textarea value={reason} onChange={(e) => setReason(e.target.value)} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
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

      <Dialog open={action === "trial"} onOpenChange={(o) => !o && onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.companies.modals.trialTitle}</DialogTitle>
            <DialogDescription>
              {t.companies.modals.trialDesc.replace("{name}", company.name)}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateTrial} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>{t.companies.modals.trialStartDate}</Label>
                <Input
                  type="date"
                  value={trialStartDate}
                  onChange={(e) => {
                    const start = e.target.value;
                    setTrialStartDate(start);
                    if (start) {
                      setTrialExpirationDate(addDaysToIsoDate(start, trialDurationDays));
                    }
                  }}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>{t.companies.modals.trialDurationDays}</Label>
                <Input
                  type="number"
                  min={1}
                  max={90}
                  value={trialDurationDays}
                  onChange={(e) => {
                    const days = Math.max(1, Number(e.target.value) || 1);
                    setTrialDurationDays(days);
                    if (trialStartDate) {
                      setTrialExpirationDate(addDaysToIsoDate(trialStartDate, days));
                    }
                  }}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>{t.companies.modals.trialExpirationDate}</Label>
              <Input
                type="date"
                value={trialExpirationDate}
                onChange={(e) => setTrialExpirationDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>
                {t.common.notes} ({t.common.optional})
              </Label>
              <Textarea
                value={trialNotes}
                onChange={(e) => setTrialNotes(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                {t.common.cancel}
              </Button>
              <Button type="submit" disabled={createTrial.isPending}>
                {createTrial.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                {t.common.confirm}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={action === "support-access"} onOpenChange={(o) => !o && onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#D6A51F]" />
              {t.companies.modals.supportAccessTitle}
            </DialogTitle>
            <DialogDescription>
              {t.companies.modals.supportAccessDesc.replace("{name}", company.name)}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="rounded-lg border border-[#D6A51F]/25 bg-[#D6A51F]/[0.06] p-3 text-xs text-zinc-300 leading-relaxed">
              {t.companies.modals.supportAccessSecurityNote}
            </div>

            {supportSession ? (
              <div className="space-y-2 rounded-xl border border-[#2A2A2E] bg-[#111111] p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-emerald-400">
                    {t.companies.modals.supportSessionGranted}
                  </span>
                  {supportSession.isSimulated && (
                    <Badge variant="default" className="text-[10px]">
                      Simulated
                    </Badge>
                  )}
                </div>
                <div className="grid gap-1.5 pt-1 text-zinc-300">
                  <div>
                    <span className="text-zinc-500">
                      {t.companies.modals.sessionIdLabel}:{" "}
                    </span>
                    <span className="font-mono">{supportSession.sessionId}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Admin ID: </span>
                    <span className="font-mono">{supportSession.adminId}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Company ID: </span>
                    <span className="font-mono">{supportSession.companyId}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">
                      {t.companies.modals.expiresAtLabel}:{" "}
                    </span>
                    <span>
                      {formatDateTime(supportSession.expiresAt, numberLocale)}
                    </span>
                  </div>
                </div>
                <p className="pt-2 text-[11px] text-zinc-400">
                  {supportSession.notice}
                </p>
                {supportSession.portalUrl &&
                isValidExternalUrl(supportSession.portalUrl) ? (
                  <Button size="sm" asChild className="mt-2">
                    <a
                      href={supportSession.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t.common.openLink}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              {t.common.close}
            </Button>
            {!supportSession && (
              <Button
                onClick={handleSupportAccess}
                disabled={requestSupportAccess.isPending}
              >
                {requestSupportAccess.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {t.companies.modals.grantSupportAccess}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={action === "preview-menu"} onOpenChange={(o) => !o && onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.companies.modals.menuPreviewTitle}</DialogTitle>
            <DialogDescription>{company.name}</DialogDescription>
          </DialogHeader>
          {menuPreviewState.loading ? (
            <div className="flex items-center justify-center py-8 text-sm text-zinc-400 gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-[#D6A51F]" />
              {t.common.loading}
            </div>
          ) : menuPreviewState.available && menuPreviewState.url ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-[#2A2A2E] bg-[#111111] p-3 text-xs font-mono text-zinc-300 break-all">
                {menuPreviewState.url}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={onClose}>
                  {t.common.close}
                </Button>
                <Button asChild>
                  <a
                    href={menuPreviewState.url}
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

      <Dialog open={action === "edit"} onOpenChange={(o) => !o && onClose()}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{t.companies.form.editTitle}</DialogTitle>
            <DialogDescription>{company.name}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditCompany} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>{t.companies.form.companyName}</Label>
                <Input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>{t.companies.form.companyPhone}</Label>
                <Input
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>{t.companies.form.city}</Label>
                <Input
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>{t.companies.form.country}</Label>
                <Input
                  value={editCountry}
                  onChange={(e) => setEditCountry(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>{t.companies.form.address}</Label>
                <Input
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>{t.companies.form.description}</Label>
              <Textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[#242427] bg-[#111111] px-3 py-2.5">
              <span className="text-xs font-medium text-zinc-300">
                {t.companies.details.tabs.branches}
              </span>
              <Switch
                checked={editBranchEnabled}
                onCheckedChange={setEditBranchEnabled}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                {t.common.cancel}
              </Button>
              <Button type="submit" disabled={updateCompany.isPending}>
                {updateCompany.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {t.common.save}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
