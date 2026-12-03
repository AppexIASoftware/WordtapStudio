import { API_V1_URL, apiRequest } from "./client";
import type {
  AdminBillingPaymentsSummary,
  AdminMonetizationConfig,
  AdMobConfig,
} from "@/features/admin-monetization/types";

export interface OverviewCourseRow {
  id: string;
  title: string;
  level: string;
  access_tier: string;
  price_cents: number;
  currency: string;
  sales: number;
  revenue_cents: number;
  author_name: string;
}

export interface MonetizationOverviewResponse {
  currency: string;
  plans_config: AdminMonetizationConfig & { currency?: string };
  admob_config: AdMobConfig;
  courses: OverviewCourseRow[];
}

export async function getMonetizationOverviewApi(): Promise<{
  data: MonetizationOverviewResponse | null;
  error: string | null;
}> {
  return apiRequest<MonetizationOverviewResponse>(
    `${API_V1_URL}/admin/monetization/overview`,
    { cache: "no-store" }
  );
}

export async function getMonetizationPaymentsApi(limit = 30): Promise<{
  data: AdminBillingPaymentsSummary | null;
  error: string | null;
}> {
  return apiRequest<AdminBillingPaymentsSummary>(
    `${API_V1_URL}/admin/monetization/payments?limit=${limit}`,
    { cache: "no-store" }
  );
}
