"use client";

import React from "react";
import { GitBranch, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { useCompanyBranches } from "@/hooks/useCompanyDetails";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatNumber } from "@/lib/utils";

export function CompanyBranches({ companyId }: { companyId: string }) {
  const { t, locale } = useLanguage();
  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";
  const { data, isLoading, isError, error, refetch } =
    useCompanyBranches(companyId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-44 w-full rounded-xl" />
        <Skeleton className="h-44 w-full rounded-xl" />
      </div>
    );
  }

  if (isError) {
    return <ErrorState message={error?.message} onRetry={() => refetch()} />;
  }

  if (!data?.enabled) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Branches List */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-[#D6A51F]" />
            <CardTitle>{t.companies.details.branches.branchesList}</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {data.branches.length === 0 ? (
            <EmptyState title={t.companies.details.branches.noBranches} />
          ) : (
            <div className="overflow-hidden rounded-xl border border-[#242427]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      {t.companies.details.branches.branchName}
                    </TableHead>
                    <TableHead>
                      {t.companies.details.branches.branchAddress}
                    </TableHead>
                    <TableHead>
                      {t.companies.details.branches.branchStatus}
                    </TableHead>
                    <TableHead className="text-end">
                      {t.companies.details.branches.scans}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.branches.map((branch) => (
                    <TableRow key={branch.id}>
                      <TableCell className="font-medium text-white">
                        {branch.name}
                      </TableCell>
                      <TableCell className="text-xs text-zinc-400">
                        {branch.address}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={branch.status} />
                      </TableCell>
                      <TableCell className="text-end font-semibold tabular-nums">
                        {formatNumber(branch.qrScans, numberLocale)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Employees List */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#D6A51F]" />
            <CardTitle>{t.companies.details.branches.employeesList}</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {data.employees.length === 0 ? (
            <EmptyState title={t.companies.details.branches.noEmployees} />
          ) : (
            <div className="overflow-hidden rounded-xl border border-[#242427]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      {t.companies.details.branches.employeeName}
                    </TableHead>
                    <TableHead>
                      {t.companies.details.branches.employeeRole}
                    </TableHead>
                    <TableHead>
                      {t.companies.details.branches.assignedBranch}
                    </TableHead>
                    <TableHead>{t.common.status}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.employees.map((emp) => (
                    <TableRow key={emp.id}>
                      <TableCell className="font-medium text-white">
                        {emp.name}
                      </TableCell>
                      <TableCell className="text-xs text-zinc-200">
                        {emp.role}
                      </TableCell>
                      <TableCell className="text-xs text-zinc-400">
                        {emp.branchName || t.common.all}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={emp.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
