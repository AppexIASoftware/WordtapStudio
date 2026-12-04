"use client";

import { useCallback, useState } from "react";
import { Classroom } from "@/features/classrooms/types";
import {
  getClassroomStumblesApi,
  getTeacherClassroomsApi,
  reinforceClassroomApi,
} from "@/services/api/classroom";
import { BulkReinforceWorkspace } from "@/features/reinforcement/components/bulk-reinforce-workspace";
import { isClassroomStudentStruggling } from "@/features/classrooms/components/cohort-student-table";

interface ClassroomReinforceViewProps {
  classroomId: string;
  initialCourseId?: string;
  initialMinFail?: number;
}

/** Classroom-scoped group SM-2 reinforcement wrapper for Teachers. */
export function ClassroomReinforceView({
  classroomId,
  initialCourseId = "",
  initialMinFail,
}: ClassroomReinforceViewProps) {
  const [classroom, setClassroom] = useState<Classroom | null>(null);

  const loadData = useCallback(
    async ({ courseId, minFail }: { courseId: string; level: string; minFail?: number }) => {
      const [clsRes, stumblesRes] = await Promise.all([
        getTeacherClassroomsApi(),
        getClassroomStumblesApi(classroomId, {
          courseId: courseId || undefined,
          minFail,
        }),
      ]);

      const found = clsRes.data?.find((c) => c.id === classroomId) ?? null;
      if (found) setClassroom(found);

      if (stumblesRes.error) {
        return { terms: [], courses: found?.courses ?? [], error: stumblesRes.error };
      }
      const studentsTotal = found?.studentsCount ?? 0;
      const strugglingCount =
        found?.students?.filter(isClassroomStudentStruggling).length ?? 0;

      const auto = found?.autoReinforce;
      const automationSummary = auto?.enabled
        ? `Automatización del aula activa: cada ${auto.cooldownHours}h · umbral ≥ ${auto.minFail}% fallos.`
        : null;

      return {
        terms: stumblesRes.data ?? [],
        courses: found?.courses ?? [],
        targetCounts: found
          ? { all: studentsTotal, struggling: strugglingCount }
          : undefined,
        automationSummary,
      };
    },
    [classroomId]
  );

  return (
    <BulkReinforceWorkspace
      mode="classroom"
      title={classroom?.name || "Aula"}
      subtitle={
        classroom
          ? `${classroom.name} · ${classroom.studentsCount} alumno(s) inscritos`
          : "Configura los términos críticos y la audiencia del aula."
      }
      badge={classroom?.code}
      backHref={`/teacher/students?view=detail&classId=${encodeURIComponent(classroomId)}&tab=students`}
      backLabel="Volver a Estudiantes"
      initialCourseId={initialCourseId}
      initialMinFail={initialMinFail}
      defaultTarget="struggling"
      loadData={loadData}
      onLaunch={({ terms, target, game_key, title, message }) =>
        reinforceClassroomApi(classroomId, { terms, target, game_key, title, message })
      }
    />
  );
}
