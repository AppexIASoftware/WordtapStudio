"use client";

import { useState } from "react";
import { DragDropProvider } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { BookOpen, Layers } from "lucide-react";
import { Course } from "@/features/courses/types";
import { COURSE_GROUP, courseGroup, type CourseGroup } from "./course-groups";
import { CohortCourseCard } from "./cohort-course-card";
import { RESTRICT_TO_SORTABLE_PARENT } from "@/components/ui/use-grouped-order-list";

interface CohortCourseSelectorProps {
  availableCourses: Course[];
  selectedCourseIds: string[];
  selectedCoursesInOrder: Course[];
  selectedLessonIds: string[];
  isEditing: boolean;
  onToggleCourse: (courseId: string) => void;
  onToggleLesson: (lessonId: string, courseId: string) => void;
  onToggleAllLessonsForCourse: (courseId: string) => void;
  onReorderCourse: (courseId: string, toIndex: number) => void;
}

export function CohortCourseSelector({
  availableCourses,
  selectedCourseIds,
  selectedCoursesInOrder,
  selectedLessonIds,
  isEditing,
  onToggleCourse,
  onToggleLesson,
  onToggleAllLessonsForCourse,
  onReorderCourse,
}: CohortCourseSelectorProps) {
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>(null);
  const [activeGroup, setActiveGroup] = useState<CourseGroup>(COURSE_GROUP.AVAILABLE);
  const publishedCount = availableCourses.filter((course) => courseGroup(course.status) === COURSE_GROUP.AVAILABLE).length;
  const pendingCount = availableCourses.length - publishedCount;
  const visibleCourses = availableCourses.filter((course) => courseGroup(course.status) === activeGroup);
  const isAvailableGroup = activeGroup === COURSE_GROUP.AVAILABLE;

  // Selected courses lead the list in this classroom's own order; the rest follow.
  const selectedInGroup = isAvailableGroup
    ? selectedCoursesInOrder.filter((course) => courseGroup(course.status) === COURSE_GROUP.AVAILABLE)
    : [];
  const unselectedInGroup = isAvailableGroup
    ? visibleCourses.filter((course) => !selectedCourseIds.includes(course.id))
    : visibleCourses;
  const canReorder = selectedInGroup.length >= 2;

  const toggleExpand = (e: React.MouseEvent, courseId: string) => {
    e.stopPropagation();
    setExpandedCourseId((prev) => (prev === courseId ? null : courseId));
  };

  // Drag indices are within the published segment; translate to the full selected order.
  const reorderSelected = (courseId: string, segmentToIndex: number) => {
    const segmentIds = selectedInGroup.map((c) => c.id).filter((id) => id !== courseId);
    if (segmentIds.length === 0) return;
    const fullWithout = selectedCourseIds.filter((id) => id !== courseId);
    const targetIndex = Math.max(0, Math.min(segmentToIndex, segmentIds.length));
    const fullToIndex =
      targetIndex >= segmentIds.length
        ? fullWithout.indexOf(segmentIds[segmentIds.length - 1]) + 1
        : fullWithout.indexOf(segmentIds[targetIndex]);
    onReorderCourse(courseId, fullToIndex);
  };

  const totalActiveLessons = availableCourses
    .filter((c) => selectedCourseIds.includes(c.id))
    .flatMap((c) => c.lessons || [])
    .filter((l) => selectedLessonIds.includes(l.id)).length;

  const totalActiveWords = availableCourses
    .filter((c) => selectedCourseIds.includes(c.id))
    .flatMap((c) => c.lessons || [])
    .filter((l) => selectedLessonIds.includes(l.id))
    .reduce((acc, l) => acc + (l.items?.length || 0), 0);

  const renderCard = (course: Course, draggableIndex?: number) => {
    const fullPosition = selectedCourseIds.indexOf(course.id);
    return (
    <CohortCourseCard
      key={course.id}
      course={course}
      isSelected={fullPosition >= 0}
      selectedLessonIds={selectedLessonIds}
      isExpanded={expandedCourseId === course.id}
      draggableIndex={draggableIndex}
      positionLabel={
        fullPosition >= 0
          ? draggableIndex !== undefined
            ? draggableIndex + 1
            : fullPosition + 1
          : undefined
      }
      dragDisabled={!isEditing}
      onToggleCourse={onToggleCourse}
      onToggleLesson={onToggleLesson}
      onToggleAllLessonsForCourse={onToggleAllLessonsForCourse}
      onToggleExpand={toggleExpand}
    />
    );
  };

  return (
    <div className="p-6 rounded-2xl bg-card border border-border-default space-y-4 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border-default pb-3">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-emerald-brand/20 text-emerald-brand flex items-center justify-center font-mono text-[11px] font-bold">
              2
            </span>
            <BookOpen className="w-4 h-4 text-emerald-brand" />
            <span>Cursos y Lecciones Seleccionadas</span>
          </h3>
          <p className="text-[11px] text-slate-muted mt-0.5">
            Activa cursos temáticos y personaliza qué lecciones formarán el plan de estudio.
          </p>
        </div>
        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-brand/20 text-emerald-brand border border-emerald-brand/30">
            {selectedCourseIds.length} cursos
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/20 text-slate-300 border border-border-default">
            {totalActiveLessons} lecciones
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
            {totalActiveWords} palabras
          </span>
        </div>
      </div>

      {selectedCourseIds.length === 0 && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center gap-2">
          <span>⚠️ Selecciona al menos un curso temático para estructurar la cohorte y generar su mapa pedagógico.</span>
        </div>
      )}

      <div role="tablist" aria-label="Disponibilidad de cursos" className="flex flex-wrap gap-2 rounded-xl bg-canvas/60 p-1.5 border border-border-default">
        {([
          { id: COURSE_GROUP.AVAILABLE, label: "Cursos disponibles", count: publishedCount },
          { id: COURSE_GROUP.PENDING, label: "Cursos pendientes", count: pendingCount },
        ] as const).map((group) => (
          <button
            key={group.id}
            type="button"
            role="tab"
            aria-selected={activeGroup === group.id}
            onClick={() => { setActiveGroup(group.id); setExpandedCourseId(null); }}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${activeGroup === group.id ? "bg-emerald-brand/15 text-emerald-brand" : "text-slate-muted hover:text-white"}`}
          >
            {group.label}
            <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${activeGroup === group.id ? "bg-emerald-brand/20" : "bg-card-hover text-slate-400"}`}>{group.count}</span>
          </button>
        ))}
      </div>

      {isAvailableGroup && canReorder && (
        <p className="text-[11px] text-slate-muted">
          Arrastra los cursos asignados para definir el orden en esta aula. En la app, cada alumno
          verá primero los terminados (100%), luego los en progreso; dentro de cada grupo se respeta este orden.
        </p>
      )}

      {visibleCourses.length === 0 ? (
        <div className="p-8 text-center bg-canvas/40 border border-dashed border-border-default rounded-xl space-y-2">
          <Layers className="w-8 h-8 mx-auto text-slate-500" />
          <p className="text-xs font-semibold text-white">{isAvailableGroup ? "No hay cursos disponibles" : "No hay cursos pendientes"}</p>
          <p className="text-[11px] text-slate-muted">{isAvailableGroup ? "Los cursos publicados aparecerán aquí para asignarlos al aula." : "Tus cursos sin publicar aparecerán aquí."}</p>
        </div>
      ) : isAvailableGroup ? (
        <div className="space-y-3">
          {selectedInGroup.length > 0 && (
            <DragDropProvider
              modifiers={[RESTRICT_TO_SORTABLE_PARENT]}
              onDragEnd={(event) => {
                if (event.canceled) return;
                const { source } = event.operation;
                if (!isSortable(source)) return;
                const { initialIndex, index, id } = source;
                if (initialIndex === index) return;
                reorderSelected(String(id), index);
              }}
            >
              <div className="grid grid-cols-1 gap-3">
                {selectedInGroup.map((course, index) => renderCard(course, canReorder ? index : undefined))}
              </div>
            </DragDropProvider>
          )}
          {selectedInGroup.length > 0 && unselectedInGroup.length > 0 && (
            <p className="text-[11px] font-mono font-bold uppercase tracking-wide text-slate-subtle pt-1">
              Sin asignar
            </p>
          )}
          {unselectedInGroup.length > 0 && (
            <div className="grid grid-cols-1 gap-3">
              {unselectedInGroup.map((course) => renderCard(course))}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {visibleCourses.map((course) => renderCard(course))}
        </div>
      )}
    </div>
  );
}
