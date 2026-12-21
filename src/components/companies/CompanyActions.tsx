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
  Eye,
  ExternalLink,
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
import { useAuth } from "@/providers/AuthProvider";
import type { Company } from "@/types/company";
import type { CompanyModalAction } from "./CompanyActionModals";

interface CompanyActionsProps {
  company: Company;
  onTriggerAction: (company: Company, action: CompanyModalAction) => void;
  hideViewDetails?: boolean;
}

export function CompanyActions({
  company,
  onTriggerAction,
  hideViewDetails = false,
}: CompanyActionsProps) {
  const { t, dir } = useLanguage();
  const { hasPermission } = useAuth();

  const canUpdate = hasPermission("companies:update");
  const canLifecycle = hasPermission("companies:lifecycle");
  const canManageSub = hasPermission("subscriptions:manage");
  const canSupport = hasPermission("support_access:use");
  const canArchive = hasPermission("companies:archive");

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
      <DropdownMenuContent align={dir === "rtl" ? "start" : "end"} className="w-52">
        {!hideViewDetails && (
          <DropdownMenuItem asChild>
            <Link href={`/dashboard/companies/${company.id}`}>
              <Eye className="h-4 w-4 text-zinc-400" />
              <span>{t.companies.actions.viewDetails}</span>
            </Link>
          </DropdownMenuItem>
        )}

        {canUpdate && (
          <DropdownMenuItem onClick={() => onTriggerAction(company, "edit")}>
            <Edit className="h-4 w-4 text-zinc-400" />
            <span>{t.companies.actions.editCompany}</span>
          </DropdownMenuItem>
        )}

        {!company.isArchived && (
          <>
            <DropdownMenuSeparator />

            {canLifecycle &&
              (company.status === "expired" || company.status === "trial") && (
                <DropdownMenuItem
                  onClick={() => onTriggerAction(company, "activate")}
                  className="text-emerald-400 focus:text-emerald-300"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{t.companies.actions.activate}</span>
                </DropdownMenuItem>
              )}

            {canLifecycle && company.status === "suspended" && (
              <DropdownMenuItem
                onClick={() => onTriggerAction(company, "reactivate")}
                className="text-emerald-400 focus:text-emerald-300"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{t.companies.actions.reactivate}</span>
              </DropdownMenuItem>
            )}

            {canLifecycle &&
              (company.status === "active" || company.status === "trial") && (
                <DropdownMenuItem
                  onClick={() => onTriggerAction(company, "suspend")}
                  className="text-orange-400 focus:text-orange-300"
                >
                  <PauseCircle className="h-4 w-4" />
                  <span>{t.companies.actions.suspend}</span>
                </DropdownMenuItem>
              )}

            {canManageSub && (
              <>
                <DropdownMenuItem
                  onClick={() => onTriggerAction(company, "change-plan")}
                >
                  <CreditCard className="h-4 w-4 text-zinc-400" />
                  <span>{t.companies.actions.changePlan}</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onTriggerAction(company, "extend")}
                >
                  <CalendarPlus className="h-4 w-4 text-zinc-400" />
                  <span>{t.companies.actions.extendSubscription}</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onTriggerAction(company, "trial")}
                >
                  <Clock className="h-4 w-4 text-zinc-400" />
                  <span>{t.companies.actions.startTrial}</span>
                </DropdownMenuItem>
              </>
            )}

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={() => onTriggerAction(company, "preview-menu")}
            >
              <ExternalLink className="h-4 w-4 text-[#D6A51F]" />
              <span>{t.companies.actions.previewMenu}</span>
            </DropdownMenuItem>

            {canSupport && (
              <DropdownMenuItem
                onClick={() => onTriggerAction(company, "support-access")}
              >
                <ShieldCheck className="h-4 w-4 text-[#D6A51F]" />
                <span>{t.companies.actions.supportAccess}</span>
              </DropdownMenuItem>
            )}

            {canArchive && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onTriggerAction(company, "archive")}
                  className="text-red-400 focus:text-red-300"
                >
                  <Archive className="h-4 w-4" />
                  <span>{t.companies.actions.archive}</span>
                </DropdownMenuItem>
              </>
            )}
          </>
        )}

        {company.isArchived && canArchive && (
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
