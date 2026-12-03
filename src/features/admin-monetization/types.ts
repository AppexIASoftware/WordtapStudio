export interface GatewayConfig {
  paypal: {
    mode: string;
    currency: string;
  };
  stripe: {
    subPriceId: string;
    trialHoldId: string;
  };
  apple: {
    productId: string;
    tier: string;
  };
  google: {
    productId: string;
    basePlanId: string;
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
  provider: string;
  provider_checkout_id?: string | null;
  amount_cents: number;
  currency: string;
  status: string;
  paid_at?: string | null;
  created_at: string;
}

export interface AdminBillingPaymentsSummary {
  active_subscriptions: number;
  trialing_subscriptions: number;
  total_approved_pen_cents: number;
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
  level: string;
  model: string;
  sales: number;
  price: number;
}

/** Sub-tab activo de la sección. */
export type MonetizationTab = "plans" | "admob" | "teacher";

/** Pasarela que se está inspeccionando en el mapeo de precios. */
export type GatewayFilter = "all" | "paypal" | "stripe" | "apple" | "google";
