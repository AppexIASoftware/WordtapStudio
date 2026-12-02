export const REINFORCE_GAME_MODES = [
  { id: "match", label: "WordMatch Contrarreloj" },
  { id: "speed", label: "Speed Translation" },
  { id: "scramble", label: "Word Scramble (Anagramas)" },
  { id: "listening", label: "Listening Quiz Fonético" },
] as const;

export const STUMBLE_THRESHOLD_OPTIONS = [
  { value: 40, label: "≥ 40% fallos" },
  { value: 20, label: "≥ 20% fallos" },
  { value: -1, label: "Con dificultad" },
] as const;

export const CEFR_FILTER_LEVELS = ["A1", "A2", "B1", "B2", "C1"] as const;

export interface ReinforceStumbleOption {
  itemId?: string;
  itemKind?: string;
  term: string;
  failRate: string;
  desc: string;
  affectedStudents?: number;
  courseTitle?: string;
}
