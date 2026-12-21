"use client";

import React from "react";
import { Receipt } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { useCompanyPayments } from "@/hooks/useCompanyDetails";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatCurrency, formatDate } from "@/lib/utils";

export function CompanyPayments({ companyId }: { companyId: string }) {
  const { t, locale } = useLanguage();
  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";
  const { data, isLoading, isError, error, refetch } =
    useCompanyPayments(companyId);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-[#D6A51F]" />
          <CardTitle>{t.companies.details.payments.title}</CardTitle>
        </div>
        <CardDescription>
          {t.companies.details.payments.subtitle}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState message={error?.message} onRetry={() => refetch()} />
        ) : !data || data.length === 0 ? (
          <EmptyState title={t.companies.details.payments.empty} />
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#242427]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    {t.companies.details.payments.paymentDate}
                  </TableHead>
                  <TableHead>{t.companies.details.payments.amount}</TableHead>
                  <TableHead>{t.companies.details.payments.currency}</TableHead>
                  <TableHead>{t.companies.details.payments.method}</TableHead>
                  <TableHead>{t.companies.details.payments.status}</TableHead>
                  <TableHead>{t.companies.details.payments.invoiceRef}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="text-xs text-zinc-300">
                      {formatDate(payment.paymentDate, numberLocale)}
                    </TableCell>
                    <TableCell className="font-semibold text-white tabular-nums">
                      {formatCurrency(
                        payment.amount,
                        payment.currency,
                        numberLocale
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-zinc-400">
                      {payment.currency}
                    </TableCell>
                    <TableCell className="text-xs text-zinc-300">
                      {payment.paymentMethod}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={payment.status} />
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#E8B923]">
                      {payment.invoiceReference}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
