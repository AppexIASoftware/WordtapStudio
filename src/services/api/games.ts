import { API_V1_URL, apiRequest } from "./client";
import {
  TeacherGameDTO,
  CreateTeacherGamePayload,
  UpdateTeacherGamePayload,
  ReorderTeacherGamesPayload,
} from "./types";

function unwrapResponse<T>(res: {
  data: T | { data: T } | null;
  error: string | null;
}): { data: T | null; error: string | null } {
  if (
    res.data &&
    typeof res.data === "object" &&
    "data" in res.data &&
    !Array.isArray(res.data)
  ) {
    return { data: (res.data as { data: T }).data, error: res.error };
  }
  return res as { data: T | null; error: string | null };
}

// GET /api/v1/teacher/games
export async function getTeacherGamesApi(): Promise<{
  data: TeacherGameDTO[] | null;
  error: string | null;
}> {
  const res = await apiRequest<TeacherGameDTO[]>(`${API_V1_URL}/teacher/games`, {
    cache: "no-store",
  });
  return unwrapResponse(res);
}

// GET /api/v1/teacher/games/global
export async function getTeacherGlobalGamesApi(): Promise<{
  data: TeacherGameDTO[] | null;
  error: string | null;
}> {
  const res = await apiRequest<TeacherGameDTO[]>(
    `${API_V1_URL}/teacher/games/global`,
    { cache: "no-store" }
  );
  return unwrapResponse(res);
}

// GET /api/v1/admin/games
export async function getAdminGamesApi(): Promise<{
  data: TeacherGameDTO[] | null;
  error: string | null;
}> {
  const res = await apiRequest<TeacherGameDTO[]>(`${API_V1_URL}/admin/games`, {
    cache: "no-store",
  });
  return unwrapResponse(res);
}

// GET /api/v1/teacher/games/:id
export async function getTeacherGameDetailApi(
  id: string
): Promise<{
  data: TeacherGameDTO | null;
  error: string | null;
}> {
  const res = await apiRequest<TeacherGameDTO>(
    `${API_V1_URL}/teacher/games/${id}`,
    {
      cache: "no-store",
    }
  );
  return unwrapResponse(res);
}

// POST /api/v1/teacher/games
export async function createTeacherGameApi(
  payload: CreateTeacherGamePayload
): Promise<{
  data: TeacherGameDTO | null;
  error: string | null;
}> {
  const res = await apiRequest<TeacherGameDTO>(`${API_V1_URL}/teacher/games`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return unwrapResponse(res);
}

// PUT /api/v1/teacher/games/:id
export async function updateTeacherGameApi(
  id: string,
  payload: UpdateTeacherGamePayload
): Promise<{
  data: TeacherGameDTO | null;
  error: string | null;
}> {
  const res = await apiRequest<TeacherGameDTO>(
    `${API_V1_URL}/teacher/games/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    }
  );
  return unwrapResponse(res);
}

// DELETE /api/v1/teacher/games/:id
export async function deleteTeacherGameApi(
  id: string
): Promise<{
  data: unknown | null;
  error: string | null;
}> {
  const res = await apiRequest<unknown>(`${API_V1_URL}/teacher/games/${id}`, {
    method: "DELETE",
  });
  return unwrapResponse(res);
}

async function reorderGamesAt(
  path: string,
  payload: ReorderTeacherGamesPayload
): Promise<{ data: { status: string; updated: number } | null; error: string | null }> {
  const res = await apiRequest<{ status: string; updated: number }>(`${API_V1_URL}${path}`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return unwrapResponse(res);
}

// POST /api/v1/admin/games/reorder
export function reorderGlobalGamesApi(payload: ReorderTeacherGamesPayload) {
  return reorderGamesAt("/admin/games/reorder", payload);
}

// POST /api/v1/teacher/games/reorder
export function reorderTeacherGamesApi(payload: ReorderTeacherGamesPayload) {
  return reorderGamesAt("/teacher/games/reorder", payload);
}

// POST /api/v1/admin/games
export async function createGlobalGameApi(
  payload: CreateTeacherGamePayload
): Promise<{
  data: TeacherGameDTO | null;
  error: string | null;
}> {
  const res = await apiRequest<TeacherGameDTO>(`${API_V1_URL}/admin/games`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return unwrapResponse(res);
}

// PUT /api/v1/admin/games/:id
export async function updateGlobalGameApi(
  id: string,
  payload: UpdateTeacherGamePayload
): Promise<{
  data: TeacherGameDTO | null;
  error: string | null;
}> {
  const res = await apiRequest<TeacherGameDTO>(`${API_V1_URL}/admin/games/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return unwrapResponse(res);
}

// DELETE /api/v1/admin/games/:id
export interface DeleteGameResult {
  archived: boolean;
  usage_count: number;
}

export async function deleteGlobalGameApi(
  id: string
): Promise<{ data: DeleteGameResult | null; error: string | null }> {
  const res = await apiRequest<DeleteGameResult>(
    `${API_V1_URL}/admin/games/${id}`,
    {
      method: "DELETE",
    }
  );
  return unwrapResponse(res);
}

export interface ReviewCalibrationDTO {
  ease_factor: number;
  quality: number;
  repetitions: number;
}

export async function getReviewCalibrationApi(): Promise<{
  data: ReviewCalibrationDTO | null;
  error: string | null;
}> {
  const res = await apiRequest<ReviewCalibrationDTO>(
    `${API_V1_URL}/teacher/review-calibration`
  );
  return unwrapResponse(res);
}

export async function saveReviewCalibrationApi(
  payload: ReviewCalibrationDTO
): Promise<{ data: ReviewCalibrationDTO | null; error: string | null }> {
  const res = await apiRequest<ReviewCalibrationDTO>(
    `${API_V1_URL}/teacher/review-calibration`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    }
  );
  return unwrapResponse(res);
}
