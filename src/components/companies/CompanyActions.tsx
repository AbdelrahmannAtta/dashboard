"use client";

import React from "react";
import Link from "next/link";
import {
  Archive,
  CalendarPlus,
  CheckCircle2,
  Clock,
  CreditCard,
  Edit,
  ExternalLink,
  Eye,
  MoreHorizontal,
  PauseCircle,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/i18n/LanguageProvider";
import type { CompanyListItem } from "@/types/company";

export type CompanyModalAction =
  | "activate"
  | "pause"
  | "change-plan"
  | "extend"
  | "trial"
  | "archive"
  | "restore"
  | "preview-menu"
  | "support-access"
  | "edit";

interface CompanyActionsProps {
  company: CompanyListItem;
  onTriggerAction: (company: CompanyListItem, action: CompanyModalAction) => void;
  hideViewDetails?: boolean;
}

export function CompanyActions({
  company,
  onTriggerAction,
  hideViewDetails = false,
}: CompanyActionsProps) {
  const { t, dir, locale } = useLanguage();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t.common.actions}
          className="h-8 w-8"
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={dir === "rtl" ? "start" : "end"} className="w-56">
        {!hideViewDetails && (
          <DropdownMenuItem asChild>
            <Link href={`/dashboard/companies/${company.companyId}`}>
              <Eye className="h-4 w-4 text-zinc-400" />
              <span>{t.companies.actions.viewDetails}</span>
            </Link>
          </DropdownMenuItem>
        )}

        <DropdownMenuItem onClick={() => onTriggerAction(company, "edit")}>
          <Edit className="h-4 w-4 text-zinc-400" />
          <span>{t.companies.actions.editCompany}</span>
        </DropdownMenuItem>

        {!company.isArchived ? (
          <>
            <DropdownMenuSeparator />

            {company.subscriptionStatus !== "active" && (
              <DropdownMenuItem
                onClick={() => onTriggerAction(company, "activate")}
                className="text-emerald-400 focus:text-emerald-300"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{t.companies.actions.activate}</span>
              </DropdownMenuItem>
            )}

            {company.subscriptionStatus !== "paused" && (
              <DropdownMenuItem
                onClick={() => onTriggerAction(company, "pause")}
                className="text-[#E8B923] focus:text-[#E8B923]"
              >
                <PauseCircle className="h-4 w-4" />
                <span>{locale === "ar" ? "إيقاف مؤقت" : "Pause Temporarily"}</span>
              </DropdownMenuItem>
            )}

            <DropdownMenuItem
              onClick={() => onTriggerAction(company, "change-plan")}
            >
              <CreditCard className="h-4 w-4 text-zinc-400" />
              <span>{t.companies.actions.changePlan}</span>
            </DropdownMenuItem>

            <DropdownMenuItem onClick={() => onTriggerAction(company, "extend")}>
              <CalendarPlus className="h-4 w-4 text-zinc-400" />
              <span>{t.companies.actions.extendSubscription}</span>
            </DropdownMenuItem>

            <DropdownMenuItem onClick={() => onTriggerAction(company, "trial")}>
              <Clock className="h-4 w-4 text-zinc-400" />
              <span>{t.companies.actions.startTrial}</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={() => onTriggerAction(company, "preview-menu")}
            >
              <ExternalLink className="h-4 w-4 text-[#D6A51F]" />
              <span>{t.companies.actions.previewMenu}</span>
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() => onTriggerAction(company, "support-access")}
            >
              <ShieldCheck className="h-4 w-4 text-[#D6A51F]" />
              <span>{t.companies.actions.supportAccess}</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={() => onTriggerAction(company, "archive")}
              className="text-red-400 focus:text-red-300"
            >
              <Archive className="h-4 w-4" />
              <span>{t.companies.actions.archive}</span>
            </DropdownMenuItem>
          </>
        ) : (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onTriggerAction(company, "restore")}
              className="text-emerald-400 focus:text-emerald-300"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t.companies.actions.restore}</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
