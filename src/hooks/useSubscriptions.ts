"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { subscriptionsApi } from "@/services/api/subscriptions.api";
import { companyKeys } from "./useCompanies";
import { dashboardKeys } from "./useDashboard";
import type {
  ChangePlanPayload,
  CreateTrialPayload,
  ExtendSubscriptionPayload,
} from "@/types/subscription";

export const subscriptionKeys = {
  all: ["subscriptions"] as const,
  plans: () => [...subscriptionKeys.all, "plans"] as const,
};

export function useSubscriptionPlans() {
  return useQuery({
    queryKey: subscriptionKeys.plans(),
    queryFn: ({ signal }) => subscriptionsApi.getPlans(signal),
  });
}

export function useSubscriptionMutations() {
  const queryClient = useQueryClient();

  const invalidate = (companyId: string) => {
    queryClient.invalidateQueries({ queryKey: companyKeys.lists() });
    queryClient.invalidateQueries({ queryKey: companyKeys.detail(companyId) });
    queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
  };

  const changePlan = useMutation({
    mutationFn: ({
      companyId,
      payload,
    }: {
      companyId: string;
      payload: ChangePlanPayload;
    }) => subscriptionsApi.changePlan(companyId, payload),
    onSuccess: (_, vars) => invalidate(vars.companyId),
  });

  const extendSubscription = useMutation({
    mutationFn: ({
      companyId,
      payload,
    }: {
      companyId: string;
      payload: ExtendSubscriptionPayload;
    }) => subscriptionsApi.extendSubscription(companyId, payload),
    onSuccess: (_, vars) => invalidate(vars.companyId),
  });

  const createTrial = useMutation({
    mutationFn: ({
      companyId,
      payload,
    }: {
      companyId: string;
      payload: CreateTrialPayload;
    }) => subscriptionsApi.createTrial(companyId, payload),
    onSuccess: (_, vars) => invalidate(vars.companyId),
  });

  return {
    changePlan,
    extendSubscription,
    createTrial,
  };
}
