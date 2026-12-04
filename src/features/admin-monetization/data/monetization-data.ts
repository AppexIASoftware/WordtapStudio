import { AdminMonetizationConfig, AdMobConfig } from "../types";

export const INITIAL_MONETIZATION_CONFIG: AdminMonetizationConfig = {
  subPrice: 29.9,
  subPriceUsd: 7.97,
  exchangeRatePen: 3.75,
  trialDays: 7,
  freeLives: 5,
  courseMin: 20.0,
  courseMax: 199.9,
  teacherSplit: 70,
  platformSplit: 30,
  gateways: {
    paypal: {
      mode: "subscriptions",
      currency: "USD",
    },
  },
};

export const INITIAL_ADMOB_CONFIG: AdMobConfig = {
  interstitialFreq: 3,
  bannersEnabled: true,
  rewardedEnabled: true,
};
