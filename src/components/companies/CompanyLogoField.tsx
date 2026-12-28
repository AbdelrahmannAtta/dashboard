"use client";

import React, { useRef } from "react";
import { ImageIcon, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUploadCompanyLogo } from "@/hooks/useCompanies";
import { useLanguage } from "@/i18n/LanguageProvider";
import { resolveCompanyLogoUrl } from "@/types/company";
import type { ApiError } from "@/types/api";

interface CompanyLogoFieldProps {
  id?: string;
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function CompanyLogoField({
  id = "company-logo",
  label,
  value,
  onChange,
  placeholder = "https://api.qrevo.net/uploads/... or /uploads/...",
  disabled = false,
}: CompanyLogoFieldProps) {
  const { locale } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadLogo = useUploadCompanyLogo();
  const previewUrl = resolveCompanyLogoUrl(value);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const result = await uploadLogo.mutateAsync(file);
      onChange(result.url);
      toast.success(
        locale === "ar" ? "تم رفع الشعار بنجاح" : "Logo uploaded successfully"
      );
    } catch (err) {
      const apiErr = err as ApiError;
      toast.error(
        apiErr?.message ||
          (locale === "ar" ? "فشل رفع الشعار" : "Failed to upload logo")
      );
    }
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#242427] bg-[#111111]">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageIcon className="h-4 w-4 text-zinc-500" />
          )}
        </div>
        <Input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled || uploadLogo.isPending}
          className="flex-1"
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <Button
          type="button"
          variant="outline"
          disabled={disabled || uploadLogo.isPending}
          onClick={() => fileInputRef.current?.click()}
          className="shrink-0"
        >
          {uploadLogo.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Upload className="h-3.5 w-3.5 text-[#D6A51F]" />
          )}
          <span>{locale === "ar" ? "رفع صورة" : "Upload"}</span>
        </Button>
      </div>
    </div>
  );
}
