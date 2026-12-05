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
  status?: string;
  access_tier: string;
  price_cents: number;
  currency: string;
  sales: number;
  revenue_cents: number;
  teacher_revenue_cents?: number;
  platform_revenue_cents?: number;
  pending_teacher_revenue_cents?: number;
  settled_teacher_revenue_cents?: number;
  author_id?: string;
  author_name: string;
}

export interface MonetizationOverviewResponse {
  currency: string;
  plans_config: AdminMonetizationConfig & { currency?: string };
  admob_config: AdMobConfig;
  courses: OverviewCourseRow[];
}

export interface TeacherMonetizationDetailResponse {
  teacher_id: string;
  teacher_name: string;
  currency: string;
  plans_config: AdminMonetizationConfig & { currency?: string };
  courses: OverviewCourseRow[];
  payments_summary: AdminBillingPaymentsSummary;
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

export async function getMonetizationTeacherDetailApi(teacherId: string): Promise<{
  data: TeacherMonetizationDetailResponse | null;
  error: string | null;
}> {
  return apiRequest<TeacherMonetizationDetailResponse>(
    `${API_V1_URL}/admin/monetization/teachers/${encodeURIComponent(teacherId)}`,
    { cache: "no-store" }
  );
}

export interface SettlePayoutResponse {
  settled: boolean;
  settled_count: number;
}

export async function settleMonetizationOrderApi(
  orderId: string,
  reference: string
): Promise<{ data: SettlePayoutResponse | null; error: string | null }> {
  return apiRequest<SettlePayoutResponse>(
    `${API_V1_URL}/admin/monetization/orders/${encodeURIComponent(orderId)}/settle`,
    {
      method: "POST",
      body: JSON.stringify({ reference }),
    }
  );
}

export async function settleMonetizationTeacherApi(
  teacherId: string,
  reference: string
): Promise<{ data: SettlePayoutResponse | null; error: string | null }> {
  return apiRequest<SettlePayoutResponse>(
    `${API_V1_URL}/admin/monetization/teachers/${encodeURIComponent(teacherId)}/settle`,
    {
      method: "POST",
      body: JSON.stringify({ reference }),
    }
  );
}
