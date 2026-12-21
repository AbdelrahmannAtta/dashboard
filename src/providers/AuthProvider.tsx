"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authApi } from "@/services/api/auth.api";
import { registerUnauthorizedHandler } from "@/services/api/client";
import type { AdminPermission, AdminUser } from "@/types/auth";
import type { CompanyDetail } from "@/types/company";
import { useLanguage } from "@/i18n/LanguageProvider";

interface AuthContextValue {
  user: AdminUser | null;
  companySession: CompanyDetail | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isCompanyAuthenticated: boolean;
  isSimulatedSession: boolean;
  hasPermission: (permission: AdminPermission) => boolean;
  loginWithAccessCode: (accessCode: string) => Promise<void>;
  enterDevSession: () => Promise<void>;
  logout: () => Promise<void>;
  logoutCompany: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { t } = useLanguage();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [companySession, setCompanySession] = useState<CompanyDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSimulatedSession, setIsSimulatedSession] = useState(false);

  const refreshSession = useCallback(async () => {
    setIsLoading(true);
    try {
      const [adminRes, companyRes] = await Promise.all([
        authApi.getSession().catch(() => null),
        authApi.getCompanySession().catch(() => null),
      ]);

      if (adminRes?.authenticated && adminRes.user) {
        setUser(adminRes.user);
        setIsSimulatedSession(Boolean(adminRes.isSimulated));
      } else {
        setUser(null);
      }

      if (companyRes?.authenticated && companyRes.company) {
        setCompanySession(companyRes.company);
        if (companyRes.isSimulated) setIsSimulatedSession(true);
      } else {
        setCompanySession(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      authApi.getSession().catch(() => null),
      authApi.getCompanySession().catch(() => null),
    ])
      .then(([adminRes, companyRes]) => {
        if (!active) return;
        if (adminRes?.authenticated && adminRes.user) {
          setUser(adminRes.user);
          setIsSimulatedSession(Boolean(adminRes.isSimulated));
        } else {
          setUser(null);
        }

        if (companyRes?.authenticated && companyRes.company) {
          setCompanySession(companyRes.company);
          if (companyRes.isSimulated) setIsSimulatedSession(true);
        } else {
          setCompanySession(null);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setUser(null);
      setCompanySession(null);
      toast.error(t.auth.sessionExpired);
      router.replace("/login");
    });
    return () => registerUnauthorizedHandler(null);
  }, [router, t.auth.sessionExpired]);

  const hasPermission = useCallback(
    (permission: AdminPermission) => {
      if (!user) return false;
      if (user.role === "super_admin") return true;
      return user.permissions.includes(permission);
    },
    [user]
  );

  const loginWithAccessCode = useCallback(
    async (accessCode: string) => {
      const response = await authApi.loginWithAccessCode({ accessCode });
      setCompanySession(response.company);
      setIsSimulatedSession(Boolean(response.isSimulated));
      router.replace(`/company/${response.company.id}`);
    },
    [router]
  );

  const enterDevSession = useCallback(async () => {
    const response = await authApi.enterDevSession();
    setUser(response.user);
    setIsSimulatedSession(true);
    router.replace("/dashboard");
  }, [router]);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
    toast.success(t.auth.signOutSuccess);
    router.replace("/login");
  }, [router, t.auth.signOutSuccess]);

  const logoutCompany = useCallback(async () => {
    await authApi.logoutCompany();
    setCompanySession(null);
    toast.success(t.auth.signOutSuccess);
    router.replace("/login");
  }, [router, t.auth.signOutSuccess]);

  return (
    <AuthContext.Provider
      value={{
        user,
        companySession,
        isLoading,
        isAuthenticated: Boolean(user),
        isCompanyAuthenticated: Boolean(companySession),
        isSimulatedSession,
        hasPermission,
        loginWithAccessCode,
        enterDevSession,
        logout,
        logoutCompany,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
