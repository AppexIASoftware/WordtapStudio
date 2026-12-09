export const TUTOR_TTS_MODE = {
  CLOUD_WITH_FALLBACK: "cloud_with_fallback",
  NATIVE_ONLY: "native_only",
} as const;

export type TutorTtsMode = (typeof TUTOR_TTS_MODE)[keyof typeof TUTOR_TTS_MODE];

export const TUTOR_TIER_KEY = {
  FREE: "free",
  TRIAL: "trial",
  COURSE_BUYER: "course_buyer",
  CLASSROOM: "classroom",
  SUBSCRIPTION: "subscription",
} as const;

export type TutorTierKey = (typeof TUTOR_TIER_KEY)[keyof typeof TUTOR_TIER_KEY];

export interface TutorTierPolicy {
  enabled: boolean;
  daily_turns_limit: number;
  cloud_voice_enabled: boolean;
  voice_live_enabled: boolean;
  custom_voices_enabled: boolean;
  max_input_chars: number;
}

export interface TutorPolicyConfig {
  tiers: Record<TutorTierKey, TutorTierPolicy>;
  max_output_tokens: number;
  max_history_turns: number;
  cache_ttl_hours: number;
  improvements_daily_limit: number;
  tts_mode: TutorTtsMode;
  global_daily_turns_cap: number;
  global_daily_speech_cap: number;
}
