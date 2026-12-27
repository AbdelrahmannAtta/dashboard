import type { AdminUser } from "@/types/auth";

export const MOCK_ADMIN_USER: AdminUser = {
  id: "adm_01",
  name: "Tariq Al-Mansoor",
  email: "admin@qrevo-control.dev",
  role: "super_admin",
  avatarUrl: null,
  permissions: [
    "dashboard:read",
    "companies:read",
    "companies:create",
    "companies:update",
    "companies:lifecycle",
    "subscriptions:manage",
    "support_access:use",
    "companies:archive",
    "finance:read",
    "settings:manage",
  ],
};
