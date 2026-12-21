"use client";

import React from "react";
import { Toaster } from "sonner";
import { QueryProvider } from "./QueryProvider";
import { LanguageProvider, useLanguage } from "@/i18n/LanguageProvider";
import { AuthProvider } from "./AuthProvider";

function ThemedToaster() {
  const { dir } = useLanguage();
  return (
    <Toaster
      dir={dir}
      position={dir === "rtl" ? "bottom-left" : "bottom-right"}
      theme="dark"
      toastOptions={{
        style: {
          background: "#151515",
          border: "1px solid #27272A",
          color: "#FFFFFF",
        },
      }}
    />
  );
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <LanguageProvider>
        <AuthProvider>
          {children}
          <ThemedToaster />
        </AuthProvider>
      </LanguageProvider>
    </QueryProvider>
  );
}
