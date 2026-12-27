"use client";

import React from "react";
import { Badge } from "./badge";
import { useLanguage } from "@/i18n/LanguageProvider";
import type { CompanyStatus } from "@/types/company";

type SupportedStatus =
  | CompanyStatus
  | "archived"
  | "paid"
  | "pending"
  | "failed"
  | "refunded"
  | "invited"
  | "disabled"
  | "inactive";

export function StatusBadge({ status }: { status: SupportedStatus }) {
  const { t } = useLanguage();

  const variantMap: Record<
    SupportedStatus,
    "success" | "info" | "danger" | "warning" | "default" | "secondary"
  > = {
    active: "success",
    paid: "success",
    trial: "info",
    invited: "info",
    paused: "default",
    expired: "danger",
    failed: "danger",
    suspended: "warning",
    pending: "warning",
    archived: "secondary",
    refunded: "secondary",
    disabled: "secondary",
    inactive: "secondary",
  };

  const dotMap: Record<SupportedStatus, string> = {
    active: "bg-emerald-400",
    paid: "bg-emerald-400",
    trial: "bg-blue-400",
    invited: "bg-blue-400",
    paused: "bg-[#E8B923]",
    expired: "bg-red-400",
    failed: "bg-red-400",
    suspended: "bg-orange-400",
    pending: "bg-orange-400",
    archived: "bg-zinc-400",
    refunded: "bg-zinc-400",
    disabled: "bg-zinc-500",
    inactive: "bg-zinc-500",
  };

  const safeStatus = (status in variantMap ? status : "trial") as SupportedStatus;

  return (
    <Badge variant={variantMap[safeStatus]} className="whitespace-nowrap">
      <span className={`h-1.5 w-1.5 rounded-full ${dotMap[safeStatus]}`} />
      <span>{t.status[safeStatus]}</span>
    </Badge>
  );
}
