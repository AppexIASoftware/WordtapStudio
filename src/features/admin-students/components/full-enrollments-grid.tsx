"use client";

import type { ApiAdminStudentDetail } from "@/services/api";

interface FullEnrollmentsGridProps {
  courses: ApiAdminStudentDetail["courses"];
  classrooms: ApiAdminStudentDetail["classrooms"];
  showClassrooms?: boolean;
}

export function FullEnrollmentsGrid({
  courses,
  classrooms,
  showClassrooms = false,
}: FullEnrollmentsGridProps) {
  return (
    <div className={`grid grid-cols-1 ${showClassrooms ? "lg:grid-cols-2" : ""} gap-6`}>
      <div className="p-5 rounded-2xl bg-card border border-border-default space-y-3">
        <h3 className="text-xs font-mono uppercase tracking-wider text-slate-subtle">
          Progreso por curso ({courses.length})
        </h3>
        {courses.length === 0 ? (
          <p className="p-3.5 rounded-xl bg-canvas border border-border-default text-xs text-slate-muted">
            Sin progreso registrado en cursos todavía.
          </p>
        ) : (
          <div className="space-y-2">
            {courses.map((c) => (
              <div
                key={c.course_id}
                className="p-3.5 rounded-xl bg-canvas border border-border-default space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-white truncate">
                    {c.course_title}
                  </span>
                  <span className="font-mono text-slate-muted shrink-0">
                    {c.completed_lessons}/{c.total_lessons} ({c.progress_percent}
                    %)
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-card-hover overflow-hidden">
                  <div
                    className="h-full bg-emerald-brand rounded-full"
                    style={{ width: `${c.progress_percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showClassrooms && (
        <div className="p-5 rounded-2xl bg-card border border-border-default space-y-3">
          <h3 className="text-xs font-mono uppercase tracking-wider text-slate-subtle">
            Aulas inscritas ({classrooms.length})
          </h3>
          {classrooms.length === 0 ? (
            <p className="p-3.5 rounded-xl bg-canvas border border-border-default text-xs text-slate-muted">
              No pertenece a ningún aula docente.
            </p>
          ) : (
            <div className="space-y-2">
              {classrooms.map((cl) => (
                <div
                  key={cl.classroom_id}
                  className="p-3 rounded-xl bg-canvas border border-border-default flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-semibold text-white">
                    {cl.classroom_name}
                  </span>
                  <span className="text-[11px] text-slate-muted">
                    Docente: {cl.teacher_name}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
