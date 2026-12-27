import type { Localized } from "./dashboard";
import type { PlanId } from "./company";

export interface SubscriptionPlan {
  planId: PlanId;
  name: Localized;
  description: Localized;
  monthlyPrice: number;
  currency: string;
  features: Localized[];
  maxBranches: number | null;
  status: "active" | "inactive" | string;
}

export interface SubscriptionPlansResponse {
  items: SubscriptionPlan[];
}
