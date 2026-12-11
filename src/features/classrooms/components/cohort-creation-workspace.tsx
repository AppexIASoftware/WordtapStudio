"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Classroom, COHORT_TAB } from "@/features/classrooms/types";
import { createClassroomApi, updateClassroomApi } from "@/services/api/classroom";
import { useCohortForm } from "../hooks/use-cohort-form";
import { CohortWorkspaceHeader } from "./cohort-workspace-header";
import { CohortPreviewCard } from "./cohort-preview-card";
import { CohortIdentityCard } from "./cohort-identity-card";
import { CohortCurriculumPanel } from "./cohort-curriculum-panel";
import { CohortCourseSelector } from "./cohort-course-selector";
import { CohortGoalSelector } from "./cohort-goal-selector";
import { CohortAutoReinforceCard } from "./cohort-auto-reinforce-card";
import { CohortStumbleCards } from "./cohort-stumble-cards";
import { CohortGamesTab } from "./cohort-games-tab";
import { NotificationHistoryPanel } from "./notifications/panel";
import {
  CohortStudentFilter,
  CohortStudentTable,
  filterClassroomStudents,
} from "./cohort-student-table";

interface CohortCreationWorkspaceProps {
  onCancel: () => void;
  onClassroomCreated: (classroom: Classroom) => void;
  onClassroomUpdated?: (classroom: Classroom) => void;
  triggerToast: (msg: string) => void;
  initialClassroom?: Classroom | null;
  initialMode?: "create" | "view";
}

export function CohortCreationWorkspace({
  onCancel,
  onClassroomCreated,
  onClassroomUpdated,
  triggerToast,
  initialClassroom,
  initialMode = "create",
}: CohortCreationWorkspaceProps) {
  const router = useRouter();
  const {
    isExisting,
    isEditing,
    setIsEditing,
    name,
    setName,
    level,
    setLevel,
    description,
    setDescription,
    availableCourses,
    selectedCourseIds,
    selectedLessonIds,
    selectedGameTypes,
    weeklyGoal,
    setWeeklyGoal,
    autoReinforceEnabled,
    setAutoReinforceEnabled,
    autoReinforceMinFail,
    setAutoReinforceMinFail,
    autoReinforceCooldownH,
    setAutoReinforceCooldownH,
    autoReinforceGameKey,
    setAutoReinforceGameKey,
    activeTab,
    isSubmitting,
    setIsSubmitting,
    toggleCourse,
    reorderSelectedCourse,
    toggleLesson,
    toggleAllLessonsForCourse,
    handleCancelEdit,
    handleTabChange,
    simulatedCode,
    primaryCourse,
    selectedCoursesInOrder,
  } = useCohortForm({ initialClassroom, initialMode });

  const [studentFilter, setStudentFilter] = useState<CohortStudentFilter>("all");
  const [studentSearch, setStudentSearch] = useState("");
  const classroomStudents = initialClassroom?.students ?? [];
  const classroomCourses =
    initialClassroom?.courses !== undefined
      ? initialClassroom.courses
      : selectedCoursesInOrder
          .filter((c) => c.status === "published")
          .map((c) => ({ id: c.id, title: c.title }));
  const filteredClassroomStudents = filterClassroomStudents(
    classroomStudents,
    studentFilter,
    studentSearch
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      triggerToast("El nombre del aula es obligatorio.");
      return;
    }

    if (selectedCourseIds.length === 0) {
      triggerToast("Debes seleccionar al menos un curso temático.");
      return;
    }

    if (selectedLessonIds.length === 0) {
      triggerToast("Debes seleccionar al menos una lección para estructurar el plan de estudio.");
      return;
    }

    setIsSubmitting(true);
    const primaryTitle = primaryCourse ? primaryCourse.title : "Curso Asignado";

    // Actualización de aula existente en API
    if (isExisting && initialClassroom) {
      const fallbackUpdated: Classroom = {
        ...initialClassroom,
        name: trimmedName,
        level,
        courseId: selectedCourseIds[0] || initialClassroom.courseId,
        courseTitle: primaryTitle,
        assignedCourses: selectedCourseIds,
        assignedLessons: selectedLessonIds,
        activeGames: selectedGameTypes,
        weeklyGoalWords: weeklyGoal,
        autoReinforce: {
          enabled: autoReinforceEnabled,
          minFail: autoReinforceMinFail,
          cooldownHours: autoReinforceCooldownH,
          gameKey: autoReinforceGameKey,
          lastRunAt: initialClassroom.autoReinforce?.lastRunAt,
        },
      };

      try {
        const res = await updateClassroomApi(initialClassroom.id, {
          name: trimmedName,
          level,
          course_id: selectedCourseIds[0] || initialClassroom.courseId,
          course_ids: selectedCourseIds,
          lesson_ids: selectedLessonIds,
          game_ids: selectedGameTypes,
          weekly_goal_words: weeklyGoal,
          description: description.trim() || undefined,
          auto_reinforce_enabled: autoReinforceEnabled,
          auto_reinforce_min_fail: autoReinforceMinFail,
          auto_reinforce_cooldown_hours: autoReinforceCooldownH,
          auto_reinforce_game_key: autoReinforceGameKey,
        });

        if (res.data) {
          const apiUpdated: Classroom = {
            ...fallbackUpdated,
            ...res.data,
            courseTitle: res.data.courseTitle || primaryTitle,
          };
          if (onClassroomUpdated) {
            onClassroomUpdated(apiUpdated);
          }
          triggerToast(`¡Aula "${trimmedName}" actualizada con éxito!`);
          setIsSubmitting(false);
          setIsEditing(false);
          return;
        }
      } catch {
        // Keep the editor open so the teacher can retry without losing changes.
      }

      triggerToast("No se pudo actualizar el aula. Comprueba tu conexión e inténtalo de nuevo.");
      setIsSubmitting(false);
      return;
    }

    // Creación de nueva aula en API
    try {
      const res = await createClassroomApi({
        name: trimmedName,
        level,
        course_id: selectedCourseIds[0],
        course_ids: selectedCourseIds,
        lesson_ids: selectedLessonIds,
          game_ids: selectedGameTypes,
          weekly_goal_words: weeklyGoal,
          description: description.trim() || undefined,
          auto_reinforce_enabled: autoReinforceEnabled,
          auto_reinforce_min_fail: autoReinforceMinFail,
          auto_reinforce_cooldown_hours: autoReinforceCooldownH,
          auto_reinforce_game_key: autoReinforceGameKey,
        });

      if (res.data) {
        onClassroomCreated({
          id: res.data.id,
          name: res.data.name,
          code: res.data.code,
          courseId: res.data.courseId || selectedCourseIds[0] || "c-1",
          courseTitle: res.data.courseTitle || primaryTitle,
          assignedCourses: selectedCourseIds,
          assignedLessons: res.data.assignedLessons ?? selectedLessonIds,
          activeGames: selectedGameTypes,
          weeklyGoalWords: weeklyGoal,
          level: res.data.level || level,
          created: res.data.created || "Hoy",
          studentsCount: res.data.studentsCount || 0,
          stats: res.data.stats || { sub: 0, trial: 0, free: 0, scholar: 0 },
          stumble: res.data.stumble || [],
          students: res.data.students || [],
          isDemo: false,
        });
        triggerToast(`¡Aula "${res.data.name}" creada con código ${res.data.code}!`);
        setIsSubmitting(false);
        return;
      }
    } catch {
      // Keep the editor open so the teacher can retry without losing changes.
    }

    triggerToast("No se pudo crear el aula. Comprueba tu conexión e inténtalo de nuevo.");
    setIsSubmitting(false);
  };

  return (
    <div id="cohort-workspace-top" className="space-y-6">
      <CohortWorkspaceHeader
        name={name || initialClassroom?.name || "Nueva Cohorte"}
        code={initialClassroom?.code}
        isExisting={isExisting}
        isEditing={isEditing}
        activeTab={activeTab}
        selectedCourseCount={selectedCourseIds.length}
        selectedLessonCount={selectedLessonIds.length}
        studentsCount={classroomStudents.length}
        gamesCount={initialClassroom?.activeGames?.length || selectedGameTypes.length}
        isSubmitting={isSubmitting}
        onCancel={onCancel}
        onEnableEdit={() => {
          setIsEditing(true);
          triggerToast("Modo edición habilitado. Puedes ajustar los parámetros del aula.");
        }}
        onCancelEdit={handleCancelEdit}
        onSubmit={handleSubmit}
        onTabChange={handleTabChange}
      />

      {activeTab === COHORT_TAB.GENERAL ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            <CohortIdentityCard
              name={name}
              isEditing={isEditing}
              onNameChange={setName}
              description={description}
              onDescriptionChange={setDescription}
              level={level}
              onSelectLevel={isEditing ? setLevel : () => {}}
              selectedCourses={selectedCoursesInOrder}
            />

            <CohortCourseSelector
              availableCourses={availableCourses}
              selectedCourseIds={selectedCourseIds}
              selectedCoursesInOrder={selectedCoursesInOrder}
              selectedLessonIds={selectedLessonIds}
              isEditing={isEditing}
              onToggleCourse={toggleCourse}
              onToggleLesson={toggleLesson}
              onToggleAllLessonsForCourse={toggleAllLessonsForCourse}
              onReorderCourse={reorderSelectedCourse}
            />

            <CohortGoalSelector
              weeklyGoal={weeklyGoal}
              onSelectGoal={isEditing ? setWeeklyGoal : () => {}}
            />

            <CohortAutoReinforceCard
              enabled={autoReinforceEnabled}
              minFail={autoReinforceMinFail}
              cooldownHours={autoReinforceCooldownH}
              gameKey={autoReinforceGameKey}
              lastRunAt={initialClassroom?.autoReinforce?.lastRunAt}
              isEditing={isEditing}
              onChangeEnabled={setAutoReinforceEnabled}
              onChangeMinFail={setAutoReinforceMinFail}
              onChangeCooldown={setAutoReinforceCooldownH}
              onChangeGameKey={setAutoReinforceGameKey}
            />

            <div className="p-4 rounded-2xl bg-card border border-border-default flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
              <div>
                <p className="text-xs font-bold text-white">¿Deseas inspeccionar la ruta pedagógica?</p>
                <p className="text-[11px] text-slate-muted">
                  Visualiza las estaciones de aprendizaje, retos y minijuegos secuenciados.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleTabChange(COHORT_TAB.CURRICULUM)}
                className="px-4 py-2 rounded-xl bg-emerald-brand text-canvas font-bold text-xs hover:bg-mint-brand transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm whitespace-nowrap self-start sm:self-auto"
              >
                <span>Ver Mapa Pedagógico</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 sticky top-6 space-y-4">
            <CohortPreviewCard
              name={name}
              level={level}
              simulatedCode={simulatedCode}
              selectedCourseCount={selectedCourseIds.length}
              selectedLessonCount={selectedLessonIds.length}
              weeklyGoal={weeklyGoal}
              isSubmitting={isSubmitting}
              onSubmit={handleSubmit}
              onCancel={onCancel}
              isViewOnly={isExisting && !isEditing}
              onEnableEdit={() => {
                setIsEditing(true);
                triggerToast("Modo edición habilitado. Puedes ajustar los parámetros del aula.");
              }}
              submitLabel={isExisting ? "Guardar Cambios" : "Confirmar y Crear Aula"}
              cancelLabel={isExisting && !isEditing ? "Volver a Aulas" : "Cancelar"}
            />
              </div>
            </div>
          ) : activeTab === COHORT_TAB.CURRICULUM ? (
        <CohortCurriculumPanel
          selectedCourses={selectedCoursesInOrder}
          weeklyGoal={weeklyGoal}
          selectedLessonIds={selectedLessonIds}
          isExisting={isExisting}
          isEditing={isEditing}
          isSubmitting={isSubmitting}
          onCancel={onCancel}
          onBackToGeneral={() => handleTabChange(COHORT_TAB.GENERAL)}
          onEnableEdit={() => {
            setIsEditing(true);
            triggerToast("Modo edición habilitado. Puedes ajustar los parámetros del aula.");
          }}
          onSubmit={handleSubmit}
        />
      ) : activeTab === COHORT_TAB.STUDENTS && initialClassroom ? (
        <div className="space-y-6">
          <CohortStumbleCards
            key={initialClassroom.id}
            classroomId={initialClassroom.id}
            stumbles={initialClassroom.stumble}
            courses={classroomCourses}
            studentsCount={initialClassroom.studentsCount}
            isDemo={initialClassroom.isDemo}
            onOpenReinforcement={({ courseId, minFail }) => {
              const params = new URLSearchParams();
              if (courseId) params.set("courseId", courseId);
              if (minFail !== 40) params.set("minFail", String(minFail));
              const qs = params.toString();
              router.push(
                `/teacher/classrooms/${encodeURIComponent(initialClassroom.id)}/reinforce${qs ? `?${qs}` : ""}`
              );
            }}
          />
          <CohortStudentTable
            students={filteredClassroomStudents}
            totalStudents={classroomStudents.length}
            stats={initialClassroom.stats}
            classroomName={initialClassroom.name}
            isDemo={initialClassroom.isDemo}
            filter={studentFilter}
            onFilterChange={setStudentFilter}
            searchQuery={studentSearch}
            onSearchChange={setStudentSearch}
            onSelectStudent={(st) =>
              router.push(
                `/teacher/students/${st.studentId || st.id}?classId=${encodeURIComponent(initialClassroom.id)}`
              )
            }
          />
        </div>
      ) : activeTab === COHORT_TAB.GAMES && initialClassroom ? (
        <CohortGamesTab
          activeGameSlugs={initialClassroom.activeGames}
          classroomName={initialClassroom.name}
          classroomId={initialClassroom.id}
          isDemo={initialClassroom.isDemo}
          onUpdateActiveGames={(games) => {
            if (onClassroomUpdated) {
              onClassroomUpdated({ ...initialClassroom, activeGames: games });
            }
          }}
          triggerToast={triggerToast}
        />
      ) : (
        <NotificationHistoryPanel
          scope="teacher"
          classroomId={initialClassroom?.id}
          title="Historial de Avisos"
          onClose={() => handleTabChange(COHORT_TAB.GENERAL)}
        />
      )}
    </div>
  );
}
