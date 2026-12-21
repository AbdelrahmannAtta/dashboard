import type { LucideIcon } from "lucide-react";
import {
  Award,
  Building2,
  LayoutDashboard,
  Palette,
  Settings,
  Wallet,
} from "lucide-react";
import type { TranslationDictionary } from "@/i18n/types";

export interface NavItemConfig {
  key: keyof TranslationDictionary["nav"];
  href: string;
  icon: LucideIcon;
  exact?: boolean;
  badgeKey?: "comingSoon";
}

export const PRIMARY_NAV_ITEMS: NavItemConfig[] = [
  {
    key: "overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    key: "companies",
    href: "/dashboard/companies",
    icon: Building2,
  },
  {
    key: "loyalty",
    href: "/dashboard/loyalty",
    icon: Award,
  },
  {
    key: "menuDesign",
    href: "/dashboard/menu-design",
    icon: Palette,
  },
  {
    key: "finance",
    href: "/dashboard/finance",
    icon: Wallet,
  },
];

export const BOTTOM_NAV_ITEMS: NavItemConfig[] = [
  {
    key: "settings",
    href: "/dashboard/settings",
    icon: Settings,
  },
];
