import { MOCK_PLANS } from "./data";
import type { SubscriptionPlan } from "@/types/subscription";

const sleep = (ms = 140) => new Promise((resolve) => setTimeout(resolve, ms));

export const subscriptionsMockService = {
  async getPlans(): Promise<SubscriptionPlan[]> {
    await sleep(140);
    return MOCK_PLANS.map((p) => ({ ...p }));
  },
};
