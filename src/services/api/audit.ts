import { apiRequest, API_V1_URL } from "./client";

export interface ApiAuditActor {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface ApiAuditLog {
  id: string;
  actor_user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  changes: string;
  ip_address: string | null;
  created_at: string;
  actor_user?: ApiAuditActor | null;
}

export interface ApiAuditSummary {
  events_today: number;
  open_reports: number;
  reviewing_reports: number;
  resolved_today_reports: number;
  approvals_this_month: number;
  distinct_ips: number;
  total_events: number;
  total_reports: number;
}

export interface ApiAuditLogsResponse {
  summary: ApiAuditSummary;
  items: ApiAuditLog[];
  total: number;
}

export interface ApiContentReport {
  id: string;
  reporter_user_id: string | null;
  lesson_id: string | null;
  game_question_id: string | null;
  game_id: string | null;
  classroom_id: string | null;
  reason: string;
  description: string | null;
  status: "open" | "reviewing" | "resolved" | "dismissed";
  resolved_by: string | null;
  resolved_at: string | null;
  created_at: string;
  reporter_user?: ApiAuditActor | null;
  lesson?: {
    id: string;
    course_id: string;
    title: string;
  } | null;
  game_question?: {
    id: string;
    prompt: string;
  } | null;
  game?: {
    id: string;
    title: string;
    course_id?: string | null;
  } | null;
}

export interface ApiContentReportsResponse {
  items: ApiContentReport[];
  total: number;
}

export async function getAdminAuditLogsApi(params?: {
  cat?: string;
  q?: string;
  limit?: number;
  offset?: number;
}): Promise<{ data: ApiAuditLogsResponse | null; error: string | null }> {
  const qs = new URLSearchParams();
  if (params?.cat && params.cat !== "all") qs.set("cat", params.cat);
  if (params?.q?.trim()) qs.set("q", params.q.trim());
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.offset) qs.set("offset", String(params.offset));
  const query = qs.toString() ? `?${qs.toString()}` : "";
  return apiRequest<ApiAuditLogsResponse>(`${API_V1_URL}/admin/audit-logs${query}`, {
    cache: "no-store",
  });
}

type ContentReportsParams = {
  status?: string;
  limit?: number;
  offset?: number;
};

type ContentReportDecisionStatus = "reviewing" | "resolved" | "dismissed";

function fetchContentReportsApi(
  path: string,
  params?: ContentReportsParams
): Promise<{ data: ApiContentReportsResponse | null; error: string | null }> {
  const qs = new URLSearchParams();
  if (params?.status && params.status !== "all") qs.set("status", params.status);
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.offset) qs.set("offset", String(params.offset));
  const query = qs.toString() ? `?${qs.toString()}` : "";
  return apiRequest<ApiContentReportsResponse>(`${API_V1_URL}${path}${query}`, {
    cache: "no-store",
  });
}

function decideContentReportRequest(
  path: string,
  reportId: string,
  status: ContentReportDecisionStatus
): Promise<{ data: ApiContentReport | null; error: string | null }> {
  return apiRequest<ApiContentReport>(`${API_V1_URL}${path}/${reportId}/decision`, {
    method: "POST",
    body: JSON.stringify({ status }),
  });
}

/** Cola de plataforma (admin/moderador): scoped server-side al contenido de plataforma. */
export function getAdminContentReportsApi(params?: ContentReportsParams) {
  return fetchContentReportsApi("/admin/content-reports", params);
}

/** Bandeja del docente: scoped server-side a sus cursos, juegos y aulas. */
export function getTeacherContentReportsApi(params?: ContentReportsParams) {
  return fetchContentReportsApi("/teacher/content-reports", params);
}

export function decideContentReportApi(reportId: string, status: ContentReportDecisionStatus) {
  return decideContentReportRequest("/admin/content-reports", reportId, status);
}

export function decideTeacherContentReportApi(reportId: string, status: ContentReportDecisionStatus) {
  return decideContentReportRequest("/teacher/content-reports", reportId, status);
}
