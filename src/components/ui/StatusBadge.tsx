"use client";

import React from "react";
import { Badge } from "./badge";
import { useLanguage } from "@/i18n/LanguageProvider";
import type { CompanyStatus, PaymentStatus } from "@/types/company";

type SupportedStatus =
  | CompanyStatus
  | PaymentStatus
  | "archived"
  | "invited"
  | "disabled"
  | "inactive";

export function StatusBadge({ status }: { status: SupportedStatus }) {
  const { t } = useLanguage();

  const variantMap: Record<
    SupportedStatus,
    "success" | "info" | "danger" | "warning" | "secondary"
  > = {
    active: "success",
    paid: "success",
    trial: "info",
    invited: "info",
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
    expired: "bg-red-400",
    failed: "bg-red-400",
    suspended: "bg-orange-400",
    pending: "bg-orange-400",
    archived: "bg-zinc-400",
    refunded: "bg-zinc-400",
    disabled: "bg-zinc-500",
    inactive: "bg-zinc-500",
  };

  return (
    <Badge variant={variantMap[status]} className="whitespace-nowrap">
      <span className={`h-1.5 w-1.5 rounded-full ${dotMap[status]}`} />
      <span>{t.status[status]}</span>
    </Badge>
  );
}
