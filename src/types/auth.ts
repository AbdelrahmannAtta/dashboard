import type { CompanyDetail } from "./company";

export type AdminRole = "super_admin" | "operations_admin" | "support_admin";

export type AdminPermission =
  | "dashboard:read"
  | "companies:read"
  | "companies:create"
  | "companies:update"
  | "companies:lifecycle"
  | "subscriptions:manage"
  | "support_access:use"
  | "companies:archive"
  | "finance:read"
  | "settings:manage";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  avatarUrl: string | null;
  permissions: AdminPermission[];
}

export interface AuthSession {
  authenticated: boolean;
  user: AdminUser | null;
  expiresAt: string | null;
  isSimulated?: boolean;
}

export interface DevAdminSessionResponse {
  accessToken: string;
  user: AdminUser;
  expiresAt: string;
}

export interface AccessCodeLoginPayload {
  accessCode: string;
}

export interface CompanyAuthSession {
  authenticated: boolean;
  company: CompanyDetail | null;
  expiresAt: string | null;
  isSimulated?: boolean;
}

export interface AccessCodeLoginResponse {
  accessToken: string;
  company: CompanyDetail;
  expiresAt: string;
  isSimulated?: boolean;
}
