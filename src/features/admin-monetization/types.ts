export interface GatewayConfig {
  paypal: {
    mode: string;
    currency: string;
  };
}

export interface AdminMonetizationConfig {
  subPrice: number;
  subPriceUsd: number;
  exchangeRatePen: number;
  trialDays: number;
  freeLives: number;
  courseMin: number;
  courseMax: number;
  teacherSplit: number;
  platformSplit: number;
  gateways: GatewayConfig;
}

export interface AdminBillingPaymentRow {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  product_type: string;
  product_title: string;
  course_id?: string | null;
  teacher_id?: string;
  teacher_name?: string;
  provider: string;
  provider_checkout_id?: string | null;
  subscription_status?: string;
  amount_cents: number;
  teacher_split_pct?: number;
  teacher_amount_cents?: number;
  platform_amount_cents?: number;
  payout_status?: string;
  settled_at?: string | null;
  payout_reference?: string | null;
  currency: string;
  status: string;
  attempts?: number;
  paid_at?: string | null;
  created_at: string;
}

export interface AdminBillingPaymentsSummary {
  active_subscriptions: number;
  trialing_subscriptions: number;
  total_approved_pen_cents: number;
  total_approved_teacher_pen_cents?: number;
  total_pending_teacher_pen_cents?: number;
  total_settled_teacher_pen_cents?: number;
  total_approved_platform_pen_cents?: number;
  total_approved_usd_cents: number;
  payments: AdminBillingPaymentRow[];
}

export interface AdMobConfig {
  interstitialFreq: number;
  bannersEnabled: boolean;
  rewardedEnabled: boolean;
}

export interface TeacherCoursePricing {
  id: string;
  title: string;
  authorId: string;
  authorName: string;
  level: string;
  accessTier: string;
  model: string;
  sales: number;
  revenueCents: number;
  teacherRevenueCents: number;
  platformRevenueCents: number;
  pendingTeacherRevenueCents?: number;
  settledTeacherRevenueCents?: number;
  price: number;
}

export const MONETIZATION_TAB = {
  PLANS: "plans",
  ADMOB: "admob",
  REVENUE: "revenue",
} as const;

export type MonetizationTab = (typeof MONETIZATION_TAB)[keyof typeof MONETIZATION_TAB];
