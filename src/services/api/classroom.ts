import { API_V1_URL, apiRequest } from "./client";
import { CreateClassroomPayload, UpdateClassroomPayload, JoinClassroomPayload } from "./types";
import { Classroom, StumbleItem } from "@/features/classrooms/types";

function unwrapResponse<T>(res: { data: T | { data: T } | null; error: string | null }): { data: T | null; error: string | null } {
  if (res.data && typeof res.data === "object" && "data" in res.data && !Array.isArray(res.data)) {
    return { data: (res.data as { data: T }).data, error: res.error };
  }
  return res as { data: T | null; error: string | null };
}

// GET /api/v1/teacher/classrooms
export async function getTeacherClassroomsApi(): Promise<{
  data: Classroom[] | null;
  error: string | null;
}> {
  const res = await apiRequest<Classroom[]>(`${API_V1_URL}/teacher/classrooms`, {
    cache: "no-store",
  });
  return unwrapResponse(res);
}

// POST /api/v1/teacher/classrooms
export async function createClassroomApi(payload: CreateClassroomPayload): Promise<{
  data: Classroom | null;
  error: string | null;
}> {
  const res = await apiRequest<Classroom>(`${API_V1_URL}/teacher/classrooms`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return unwrapResponse(res);
}

// PUT /api/v1/teacher/classrooms/:id
export async function updateClassroomApi(
  id: string,
  payload: UpdateClassroomPayload
): Promise<{
  data: Classroom | null;
  error: string | null;
}> {
  const res = await apiRequest<Classroom>(`${API_V1_URL}/teacher/classrooms/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return unwrapResponse(res);
}

interface RawClassroomStumble {
  id?: string;
  item_id?: string;
  item_kind?: string;
  term?: string;
  translation?: string;
  fail_rate?: number;
  total_attempts?: number;
  affected_students?: number;
  course_id?: string;
  course_title?: string;
  notes?: string | null;
}

// GET /api/v1/teacher/classrooms/:id/stumbles
export async function getClassroomStumblesApi(
  id: string,
  options?: { courseId?: string; minFail?: number }
): Promise<{
  data: StumbleItem[] | null;
  error: string | null;
}> {
  const params = new URLSearchParams();
  if (options?.courseId) {
    params.set("course_id", options.courseId);
  }
  if (typeof options?.minFail === "number") {
    params.set("min_fail", String(options.minFail));
  }
  const qs = params.toString();
  const url = `${API_V1_URL}/teacher/classrooms/${encodeURIComponent(id)}/stumbles${qs ? `?${qs}` : ""}`;
  const res = await apiRequest<RawClassroomStumble[]>(url, {
    cache: "no-store",
  });
  const unwrapped = unwrapResponse(res);
  if (!unwrapped.data) {
    return { data: null, error: unwrapped.error };
  }
  return {
    data: unwrapped.data.map((raw) => ({
      itemId: raw.item_id,
      itemKind: raw.item_kind,
      term: raw.term || "",
      failRate: `${raw.fail_rate ?? 0}%`,
      desc: raw.notes?.trim() || raw.translation?.trim() || "",
      affectedStudents: raw.affected_students,
      totalAttempts: raw.total_attempts,
      courseId: raw.course_id,
      courseTitle: raw.course_title,
      isDemo: false,
    })),
    error: unwrapped.error,
  };
}

// POST /api/v1/classrooms/join
export async function joinClassroomApi(payload: JoinClassroomPayload): Promise<{
  data: unknown | null;
  error: string | null;
}> {
  const res = await apiRequest<unknown>(`${API_V1_URL}/classrooms/join`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return unwrapResponse(res);
}

export interface ReinforceClassroomResult {
  students_affected: number;
  terms_scheduled: number;
  devices_notified: number;
}

// POST /api/v1/teacher/classrooms/:id/reinforce
export async function reinforceClassroomApi(
  classroomId: string,
  payload: {
    terms: Array<{ term: string; item_id?: string; item_kind?: string }>;
    target?: "all" | "struggling";
    game_key?: string;
    title?: string;
    message?: string;
  }
): Promise<{
  data: ReinforceClassroomResult | null;
  error: string | null;
}> {
  const res = await apiRequest<ReinforceClassroomResult>(
    `${API_V1_URL}/teacher/classrooms/${encodeURIComponent(classroomId)}/reinforce`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
  return unwrapResponse(res);
}
