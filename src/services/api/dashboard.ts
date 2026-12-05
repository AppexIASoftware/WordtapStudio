import { API_V1_URL, apiRequest } from "./client";

export interface DashboardUserStats {
  total_users: number;
  students: number;
  instructors: number;
  moderators: number;
  admins: number;
  free_students: number;
  course_students: number;
  subscription_students: number;
}

export interface DashboardCatalogStats {
  total_courses: number;
  published_courses: number;
  in_review_courses: number;
  draft_courses: number;
  platform_courses?: number;
  platform_published?: number;
  platform_drafts?: number;
  teacher_courses?: number;
  teacher_published?: number;
  teacher_in_review?: number;
  teacher_drafts?: number;
  pending_teacher_apps: number;
  approved_teacher_apps: number;
  total_vault_items: number;
  platform_vault_items?: number;
  teacher_vault_items?: number;
  total_games: number;
  total_classrooms: number;
}

export interface DashboardEventItem {
  id: string;
  action: string;
  summary: string;
  actor: string;
  created_at: string;
}

export interface AdminDashboardData {
  users: DashboardUserStats;
  catalog: DashboardCatalogStats;
  recent_events: DashboardEventItem[];
  generated_at: string;
}

export async function getAdminDashboardApi(): Promise<{
  data: AdminDashboardData | null;
  error: string | null;
}> {
  return apiRequest<AdminDashboardData>(`${API_V1_URL}/admin/dashboard`, {
    cache: "no-store",
  });
}

export type TeacherDashboardPeriod = "today" | "7d" | "30d" | "year";

export interface TeacherDashboardData {
  period: TeacherDashboardPeriod;
  active_students: number;
  avg_streak_days: number;
  total_students: number;
  retention_percent: number;
  vault_items: number;
  own_vault_items?: number;
  official_vault_items?: number;
  vault_banks: number;
  revenue_cents: number;
  paid_orders: number;
  active_subscriptions: number;
  generated_at: string;
}

export async function getTeacherDashboardApi(
  period: TeacherDashboardPeriod = "7d"
): Promise<{
  data: TeacherDashboardData | null;
  error: string | null;
}> {
  return apiRequest<TeacherDashboardData>(
    `${API_V1_URL}/teacher/dashboard?period=${encodeURIComponent(period)}`,
    { cache: "no-store" }
  );
}

export interface ApiGlobalStudentItem {
  id: string;
  name: string;
  email: string;
  learning_level: string;
  course_id: string;
  course_title: string;
  current_streak_days: number;
  progress_percent: number;
  access_tier: "free" | "course" | "subscription" | string;
  is_active?: boolean;
  created_at?: string;
  last_activity_date?: string | null;
}

export interface ApiGlobalCourseOption {
  id: string;
  title: string;
}

export interface ApiGlobalStudentsResponse {
  items: ApiGlobalStudentItem[];
  total: number;
  courses: ApiGlobalCourseOption[];
}

export async function getTeacherGlobalStudentsApi(params?: {
  q?: string;
  plan?: string;
  level?: string;
  course_id?: string;
  status?: string;
  limit?: number;
  offset?: number;
}): Promise<{
  data: ApiGlobalStudentsResponse | null;
  error: string | null;
}> {
  const qs = new URLSearchParams();
  if (params?.q?.trim()) qs.set("q", params.q.trim());
  if (params?.plan && params.plan !== "all") qs.set("plan", params.plan);
  if (params?.level && params.level !== "all") qs.set("level", params.level);
  if (params?.course_id && params.course_id !== "all") qs.set("course_id", params.course_id);
  if (params?.status && params.status !== "all") qs.set("status", params.status);
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.offset) qs.set("offset", String(params.offset));
  const query = qs.toString() ? `?${qs.toString()}` : "";
  return apiRequest<ApiGlobalStudentsResponse>(
    `${API_V1_URL}/teacher/global-students${query}`,
    { cache: "no-store" }
  );
}

export interface ApiAdminStudentCourseProgress {
  course_id: string;
  course_title: string;
  completed_lessons: number;
  total_lessons: number;
  progress_percent: number;
  last_activity_at?: string | null;
}

export interface ApiAdminStudentClassroom {
  classroom_id: string;
  classroom_name: string;
  teacher_name: string;
  enrolled_at: string;
}

export interface ApiAdminStudentWeakTerm {
  item_id: string;
  item_kind: string;
  term: string;
  translation: string;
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

export interface ApiAdminStudentSM2Summary {
  total_tracked: number;
  due_count: number;
  mastered_count: number;
  accuracy_percent: number;
  weak_terms: ApiAdminStudentWeakTerm[];
}

export interface ApiAdminStudentDetail {
  id: string;
  name: string;
  email: string;
  learning_level: string;
  access_tier: string;
  is_active: boolean;
  created_at: string;
  current_streak_days: number;
  longest_streak_days: number;
  total_points: number;
  total_stars: number;
  lives_remaining: number;
  lessons_completed: number;
  games_completed: number;
  words_learned: number;
  accuracy_percent: number;
  push_devices_count: number;
  notifications_sent_count: number;
  last_activity_date?: string | null;
  courses: ApiAdminStudentCourseProgress[];
  classrooms: ApiAdminStudentClassroom[];
  sm2_summary?: ApiAdminStudentSM2Summary;
}

export interface ApiAdminStudentStatusResult {
  id: string;
  name: string;
  email: string;
  is_active: boolean;
}

export async function getAdminStudentDetailApi(studentId: string): Promise<{
  data: ApiAdminStudentDetail | null;
  error: string | null;
}> {
  return apiRequest<ApiAdminStudentDetail>(
    `${API_V1_URL}/admin/students/${encodeURIComponent(studentId)}`,
    { cache: "no-store" }
  );
}

export async function updateAdminStudentStatusApi(
  studentId: string,
  isActive: boolean
): Promise<{
  data: ApiAdminStudentStatusResult | null;
  error: string | null;
}> {
  return apiRequest<ApiAdminStudentStatusResult>(
    `${API_V1_URL}/admin/students/${encodeURIComponent(studentId)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ is_active: isActive }),
    }
  );
}
