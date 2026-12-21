export type SubscriptionPlanId = "starter" | "growth" | "enterprise" | "custom";

export interface SubscriptionPlan {
  id: SubscriptionPlanId | string;
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  currency: string;
  maxBranches: number | null;
  loyaltyIncluded: boolean;
  description: string;
}

export interface ChangePlanPayload {
  planId: string;
  effectiveImmediately?: boolean;
  notes?: string;
}

export interface ExtendSubscriptionPayload {
  extensionMonths?: number;
  extensionDays?: number;
  newExpirationDate?: string;
  reason?: string;
}

export interface CreateTrialPayload {
  startDate: string;
  durationDays: number;
  expirationDate: string;
  notes?: string;
}

export interface SubscriptionHistoryItem {
  id: string;
  planName: string;
  status: string;
  startDate: string;
  endDate: string;
  changedBy: string;
  changedAt: string;
  notes: string | null;
}
