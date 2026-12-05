"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAdminCoursesApi } from "@/services/api/admin";
import { getCourseLessonsApi } from "@/services/api/lessons";
import { listStaffApi, STAFF_ROLE_VALUE } from "@/services/api/staff";
import type { ComboboxOption } from "../components/notifications/entity-combobox";

/** Carga y memoiza las opciones de docentes, cursos y lecciones para filtros de notificaciones admin. */
export function useNotificationEntityOptions(enabled: boolean, courseId?: string) {
  const coursesQuery = useQuery({
    queryKey: ["admin", "notifications", "filter-courses"],
    queryFn: async () => (await getAdminCoursesApi()).data ?? [],
    staleTime: 60_000,
    enabled,
  });

  const staffQuery = useQuery({
    queryKey: ["admin", "notifications", "filter-teachers"],
    queryFn: async () => (await listStaffApi()).data?.staff ?? [],
    staleTime: 60_000,
    enabled,
  });

  const lessonsQuery = useQuery({
    queryKey: ["admin", "notifications", "filter-lessons", courseId],
    queryFn: async () => (courseId ? (await getCourseLessonsApi(courseId)).data ?? [] : []),
    staleTime: 60_000,
    enabled: enabled && Boolean(courseId),
  });

  const teacherOptions = useMemo<ComboboxOption[]>(
    () =>
      (staffQuery.data ?? [])
        .filter((u) => u.role === STAFF_ROLE_VALUE.INSTRUCTOR || u.role === STAFF_ROLE_VALUE.ADMIN)
        .map((u) => ({ id: u.id, label: u.name || u.email, sublabel: u.email })),
    [staffQuery.data]
  );

  const courseOptions = useMemo<ComboboxOption[]>(
    () =>
      (coursesQuery.data ?? []).map((c) => ({
        id: c.id,
        label: c.title,
        sublabel: c.level ? `Nivel ${c.level}` : undefined,
      })),
    [coursesQuery.data]
  );

  const lessonOptions = useMemo<ComboboxOption[]>(
    () =>
      (lessonsQuery.data ?? []).map((l, idx) => ({
        id: l.id,
        label: l.title,
        sublabel: `Lección ${l.sort_order ?? idx + 1}`,
      })),
    [lessonsQuery.data]
  );

  return {
    teacherOptions,
    courseOptions,
    lessonOptions,
    loadingTeachers: staffQuery.isLoading,
    loadingCourses: coursesQuery.isLoading,
    loadingLessons: lessonsQuery.isLoading,
  };
}
