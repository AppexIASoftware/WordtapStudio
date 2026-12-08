import {
  TUTOR_QUOTA_MODE,
  TUTOR_TIER_KEY,
  TUTOR_TTS_MODE,
  TutorPolicyConfig,
  TutorTierKey,
} from "../types";

export const TUTOR_POLICY_SETTING_KEY = "tutor_policy_config";

export const INITIAL_TUTOR_POLICY_CONFIG: TutorPolicyConfig = {
  quota_mode: TUTOR_QUOTA_MODE.BOTH,
  tiers: {
    [TUTOR_TIER_KEY.FREE]: {
      enabled: true,
      daily_turns_limit: 5,
      daily_tokens_limit: 6000,
      daily_speech_limit: 3,
      voice_live_enabled: false,
      custom_voices_enabled: false,
      max_input_chars: 400,
    },
    [TUTOR_TIER_KEY.TRIAL]: {
      enabled: true,
      daily_turns_limit: 20,
      daily_tokens_limit: 25000,
      daily_speech_limit: 15,
      voice_live_enabled: true,
      custom_voices_enabled: true,
      max_input_chars: 800,
    },
    [TUTOR_TIER_KEY.COURSE_BUYER]: {
      enabled: true,
      daily_turns_limit: 30,
      daily_tokens_limit: 40000,
      daily_speech_limit: 25,
      voice_live_enabled: true,
      custom_voices_enabled: true,
      max_input_chars: 800,
    },
    [TUTOR_TIER_KEY.CLASSROOM]: {
      enabled: true,
      daily_turns_limit: 40,
      daily_tokens_limit: 55000,
      daily_speech_limit: 30,
      voice_live_enabled: true,
      custom_voices_enabled: true,
      max_input_chars: 800,
    },
    [TUTOR_TIER_KEY.SUBSCRIPTION]: {
      enabled: true,
      daily_turns_limit: 80,
      daily_tokens_limit: 150000,
      daily_speech_limit: 60,
      voice_live_enabled: true,
      custom_voices_enabled: true,
      max_input_chars: 1000,
    },
  },
  max_output_tokens: 360,
  max_history_turns: 6,
  cache_ttl_hours: 24,
  improvements_daily_limit: 20,
  tts_mode: TUTOR_TTS_MODE.CLOUD_WITH_FALLBACK,
  global_daily_turns_cap: 2000,
  global_daily_tokens_cap: 3000000,
  global_daily_speech_cap: 1500,
};

export const ORDERED_TUTOR_TIERS: TutorTierKey[] = [
  TUTOR_TIER_KEY.FREE,
  TUTOR_TIER_KEY.TRIAL,
  TUTOR_TIER_KEY.COURSE_BUYER,
  TUTOR_TIER_KEY.CLASSROOM,
  TUTOR_TIER_KEY.SUBSCRIPTION,
];

export const TUTOR_TIER_META: Record<
  TutorTierKey,
  { badge: string; title: string; subtitle: string; badgeClass: string; highlight?: boolean }
> = {
  [TUTOR_TIER_KEY.FREE]: {
    badge: "NIVEL 1 • FREE",
    title: "Plan Gratuito",
    subtitle: "Cupo base anti-sobreexplotación para cuentas sin pago.",
    badgeClass: "bg-slate-500/15 text-slate-300",
  },
  [TUTOR_TIER_KEY.TRIAL]: {
    badge: "NIVEL 2 • PRUEBA",
    title: "Prueba Gratuita",
    subtitle: "Estudiantes en periodo de prueba activa de suscripción.",
    badgeClass: "bg-amber-500/15 text-amber-400",
  },
  [TUTOR_TIER_KEY.COURSE_BUYER]: {
    badge: "NIVEL 3 • CURSO",
    title: "Cursos Comprados",
    subtitle: "Estudiantes con al menos un curso individual adquirido.",
    badgeClass: "bg-purple-500/15 text-purple-300",
  },
  [TUTOR_TIER_KEY.CLASSROOM]: {
    badge: "NIVEL 4 • AULA",
    title: "Aulas de Docentes",
    subtitle: "Alumnos matriculados en aulas activas y cursos por aula.",
    badgeClass: "bg-sky-500/15 text-sky-300",
  },
  [TUTOR_TIER_KEY.SUBSCRIPTION]: {
    badge: "NIVEL 5 • PRO",
    title: "Suscripción Mensual",
    subtitle: "Límites más altos por defecto y experiencia completa de voz.",
    badgeClass: "bg-emerald-brand/15 text-emerald-brand",
    highlight: true,
  },
};
