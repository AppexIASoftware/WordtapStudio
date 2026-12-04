import { API_V1_URL, apiRequest } from "./client";
import type { ApiAdminStudentDetail } from "./dashboard";

export const VOCAB_FILTER = {
  ALL: "all",
  DUE: "due",
  DIFFICULT: "difficult",
  MASTERED: "mastered",
} as const;

export type VocabFilter = (typeof VOCAB_FILTER)[keyof typeof VOCAB_FILTER];

export interface ApiSm2Policy {
  initial_ease_factor: number;
  min_ease_factor: number;
  first_interval_days: number;
  second_interval_days: number;
  critical_fail_threshold: number;
  auto_reminder_enabled: boolean;
  auto_reminder_min_due: number;
  auto_reminder_cooldown_hours: number;
}

export interface ApiAdminGlobalCriticalTerm {
  item_id: string;
  item_kind: string;
  term: string;
  translation: string;
  affected_students: number;
  total_attempts: number;
  fail_rate_percent: number;
  avg_ease_factor: number;
  course_id?: string;
  course_title?: string;
}

export interface ApiGlobalStumblesResponse {
  terms: ApiAdminGlobalCriticalTerm[];
  courses: Array<{ id: string; title: string }>;
  policy?: ApiSm2Policy;
  target_counts: {
    all: number;
    struggling: number;
  };
  threshold: number;
}

export interface ApiAdminAtRiskStudent {
  id: string;
  name: string;
  email: string;
  learning_level: string;
  due_count: number;
  total_attempts?: number;
  accuracy_percent: number;
  last_activity_date?: string | null;
}

export interface ApiAdminGlobalDiagnostics {
  students_tracked: number;
  total_vocab_records: number;
  total_due_reviews: number;
  avg_accuracy_percent: number;
  at_risk_students_count: number;
  critical_threshold: number;
  courses?: Array<{ id: string; title: string }>;
  critical_terms: ApiAdminGlobalCriticalTerm[];
  at_risk_students: ApiAdminAtRiskStudent[];
}

export interface ApiAdminGlobalDiagnosticsResponse {
  diagnostics: ApiAdminGlobalDiagnostics;
  policy: ApiSm2Policy;
}

export interface ApiAdminStudentVocabularyItem {
  id: string;
  item_id: string;
  item_kind: string;
  term: string;
  translation: string;
  status: string;
  times_seen: number;
  times_correct: number;
  fail_rate_percent: number;
  ease_factor: number;
  interval_days: number;
  repetition_number: number;
  is_difficult: boolean;
  next_review_date?: string | null;
  last_reviewed_at?: string | null;
}

export interface ApiAdminStudentVocabularyPage {
  items: ApiAdminStudentVocabularyItem[];
  total: number;
  limit: number;
  offset: number;
  courses?: Array<{ id: string; title: string }>;
}

export interface ApiReinforceTermInput {
  item_id?: string;
  item_kind?: string;
  term: string;
}

export interface ApiReinforceResult {
  students_affected: number;
  students_skipped?: number;
  terms_scheduled: number;
  devices_notified: number;
}

export async function getAdminGlobalDiagnosticsApi(): Promise<{
  data: ApiAdminGlobalDiagnosticsResponse | null;
  error: string | null;
}> {
  return apiRequest<ApiAdminGlobalDiagnosticsResponse>(
    `${API_V1_URL}/admin/students/diagnostics`,
    { cache: "no-store" }
  );
}

export async function saveAdminSm2PolicyApi(payload: ApiSm2Policy): Promise<{
  data: ApiSm2Policy | null;
  error: string | null;
}> {
  return apiRequest<ApiSm2Policy>(
    `${API_V1_URL}/admin/students/sm2-policy`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    }
  );
}

function buildVocabularyQueryPath(
  prefix: string,
  studentId: string,
  params: { filter?: VocabFilter; q?: string; course_id?: string; limit?: number; offset?: number }
): string {
  const qs = new URLSearchParams();
  if (params.filter) qs.set("filter", params.filter);
  if (params.q) qs.set("q", params.q);
  if (params.course_id) qs.set("course_id", params.course_id);
  if (params.limit) qs.set("limit", String(params.limit));
  if (typeof params.offset === "number") qs.set("offset", String(params.offset));
  const query = qs.toString();
  return `${API_V1_URL}/${prefix}/${encodeURIComponent(studentId)}/vocabulary${query ? `?${query}` : ""}`;
}

export async function getAdminGlobalStumblesApi(
  params: { courseId?: string; level?: string; minFail?: number; q?: string } = {}
): Promise<{
  data: ApiGlobalStumblesResponse | null;
  error: string | null;
}> {
  const qs = new URLSearchParams();
  if (params.courseId) qs.set("course_id", params.courseId);
  if (params.level) qs.set("level", params.level);
  if (typeof params.minFail === "number") qs.set("min_fail", String(params.minFail));
  if (params.q) qs.set("q", params.q);
  const query = qs.toString();
  return apiRequest<ApiGlobalStumblesResponse>(
    `${API_V1_URL}/admin/students/stumbles${query ? `?${query}` : ""}`,
    { cache: "no-store" }
  );
}

export async function bulkReinforceAdminStudentsApi(payload: {
  terms: ApiReinforceTermInput[];
  course_id?: string;
  level?: string;
  target: "all" | "struggling";
  game_key?: string;
  title?: string;
  message?: string;
}): Promise<{
  data: ApiReinforceResult | null;
  error: string | null;
}> {
  return apiRequest<ApiReinforceResult>(`${API_V1_URL}/admin/students/reinforce`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

async function postStudentReinforce(
  prefix: string,
  studentId: string,
  payload: { terms: ApiReinforceTermInput[]; game_key?: string; title?: string; message?: string }
): Promise<{ data: ApiReinforceResult | null; error: string | null }> {
  return apiRequest<ApiReinforceResult>(
    `${API_V1_URL}/${prefix}/${encodeURIComponent(studentId)}/reinforce`,
    { method: "POST", body: JSON.stringify(payload) }
  );
}

export async function getAdminStudentVocabularyApi(
  studentId: string,
  params: { filter?: VocabFilter; q?: string; course_id?: string; limit?: number; offset?: number } = {}
): Promise<{
  data: ApiAdminStudentVocabularyPage | null;
  error: string | null;
}> {
  return apiRequest<ApiAdminStudentVocabularyPage>(
    buildVocabularyQueryPath("admin/students", studentId, params),
    { cache: "no-store" }
  );
}

export async function reinforceAdminStudentApi(
  studentId: string,
  payload: { terms: ApiReinforceTermInput[]; game_key?: string; title?: string; message?: string }
): Promise<{
  data: ApiReinforceResult | null;
  error: string | null;
}> {
  return postStudentReinforce("admin/students", studentId, payload);
}

export async function getTeacherStudentDetailApi(studentId: string): Promise<{
  data: ApiAdminStudentDetail | null;
  error: string | null;
}> {
  return apiRequest<ApiAdminStudentDetail>(
    `${API_V1_URL}/teacher/students/${encodeURIComponent(studentId)}`,
    { cache: "no-store" }
  );
}

export async function getTeacherStudentVocabularyApi(
  studentId: string,
  params: { filter?: VocabFilter; q?: string; course_id?: string; limit?: number; offset?: number } = {}
): Promise<{
  data: ApiAdminStudentVocabularyPage | null;
  error: string | null;
}> {
  return apiRequest<ApiAdminStudentVocabularyPage>(
    buildVocabularyQueryPath("teacher/students", studentId, params),
    { cache: "no-store" }
  );
}

export async function reinforceTeacherStudentApi(
  studentId: string,
  payload: { terms: ApiReinforceTermInput[]; game_key?: string; title?: string; message?: string }
): Promise<{
  data: ApiReinforceResult | null;
  error: string | null;
}> {
  return postStudentReinforce("teacher/students", studentId, payload);
}
