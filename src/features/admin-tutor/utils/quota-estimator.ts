import {
  TUTOR_TTS_MODE,
  TutorPolicyConfig,
  TutorTtsMode,
} from "../types";

const BASE_PROMPT_TOKENS = 420;

/** Estima el consumo promedio/alto de tokens por turno según los límites actuales de la política. */
export function estimateTokensPerTurn(
  maxInputChars: number,
  maxHistoryTurns: number,
  maxOutputTokens: number
): number {
  const safeInput = Math.max(100, maxInputChars);
  const effectiveHistory = Math.min(Math.max(1, maxHistoryTurns), 4);
  const inputTokens = Math.ceil((safeInput * 0.65 * effectiveHistory + safeInput) / 4);
  const outputTokens = Math.max(120, maxOutputTokens);
  return BASE_PROMPT_TOKENS + inputTokens + outputTokens;
}

export function deriveAutoTokensFromTurns(
  turns: number,
  policy: Pick<TutorPolicyConfig, "max_history_turns" | "max_output_tokens">,
  maxInputChars: number
): number {
  const perTurn = estimateTokensPerTurn(
    maxInputChars,
    policy.max_history_turns,
    policy.max_output_tokens
  );
  return Math.min(2000000, Math.max(0, Math.round(turns * perTurn)));
}

export function deriveEstimatedTurnsFromTokens(
  tokens: number,
  policy: Pick<TutorPolicyConfig, "max_history_turns" | "max_output_tokens">,
  maxInputChars: number
): number {
  const perTurn = estimateTokensPerTurn(
    maxInputChars,
    policy.max_history_turns,
    policy.max_output_tokens
  );
  if (perTurn <= 0) return 0;
  return Math.max(0, Math.floor(tokens / perTurn));
}

export function deriveAutoSpeechFromTurns(
  turns: number,
  ttsMode: TutorTtsMode
): number {
  if (ttsMode === TUTOR_TTS_MODE.NATIVE_ONLY || turns <= 0) {
    return 0;
  }
  return Math.min(5000, Math.ceil(turns * 1.2));
}
