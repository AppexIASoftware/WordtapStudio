"use client";

import { useRouter } from "next/navigation";
import { ToastNotification } from "@/components/ui/toast-notification";
import { useStudentsProgress } from "../hooks/use-students-progress";
import { CohortCardsGrid } from "../components/cohort-cards-grid";
import { ClassroomsHeader } from "../components/classrooms-header";
import { CohortsSkeleton } from "../components/cohorts-skeleton";
import { GlobalStudentsTable } from "../components/global-students-table";
import { CohortCreationWorkspace } from "../components/cohort-creation-workspace";
import { BroadcastClassroomModal } from "../components/broadcast-classroom-modal";

export function StudentsProgressView() {
  const router = useRouter();
  const s = useStudentsProgress();

  if (s.viewMode === "create" || s.viewMode === "detail") {
    if (s.viewMode === "detail" && !s.detailClassroom) {
      return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
          <ToastNotification message={s.toastMessage} variant="emerald" />
          {s.isLoadingClassrooms ? (
            <CohortsSkeleton />
          ) : (
            <div className="p-8 rounded-2xl bg-card border border-border-default text-center space-y-3">
              <p className="text-sm font-semibold text-white">
                No se encontró el aula solicitada.
              </p>
              <button
                type="button"
                onClick={s.handleCloseWorkspace}
                className="px-4 py-2 rounded-xl bg-emerald-brand text-canvas text-xs font-bold cursor-pointer"
              >
                Volver a Aulas
              </button>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
        <ToastNotification message={s.toastMessage} variant="emerald" />
        <CohortCreationWorkspace
          initialClassroom={s.viewMode === "detail" ? s.detailClassroom : null}
          initialMode={s.viewMode === "detail" ? "view" : "create"}
          onCancel={s.handleCloseWorkspace}
          onClassroomCreated={(newCls) => {
            s.setClassrooms((prev) => [newCls, ...prev]);
            s.setSelectedClassId(newCls.id);
            s.handleCloseWorkspace();
          }}
          onClassroomUpdated={(updatedCls) => {
            s.setClassrooms((prev) =>
              prev.map((c) => (c.id === updatedCls.id ? updatedCls : c))
            );
            s.setDetailClassroom(updatedCls);
            s.triggerToast(`¡Aula "${updatedCls.name}" actualizada con éxito!`);
          }}
          triggerToast={s.triggerToast}
        />

        <BroadcastClassroomModal
          classroom={s.broadcastClassroom}
          isOpen={!!s.broadcastClassroom}
          onClose={s.handleCloseBroadcast}
          onSuccess={() => s.triggerToast("¡Aviso publicado con éxito a los alumnos!")}
        />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <ToastNotification message={s.toastMessage} variant="emerald" />
      <ClassroomsHeader
        classroomsCount={s.classrooms.length}
        mainTab={s.mainTab}
        onTabChange={s.setMainTab}
        onCreateClassroom={s.handleOpenCreate}
        onExportCsv={s.handleExportCsv}
      />

      {s.mainTab === "cohorts" && (
        s.isLoadingClassrooms ? (
          <CohortsSkeleton />
        ) : (
          <CohortCardsGrid
            classrooms={s.classrooms}
            selectedClassId={s.selectedClassId}
            onSelectClassroom={s.setSelectedClassId}
            onCopyCode={s.copyCode}
            onShareWhatsApp={s.shareWhatsApp}
            onOpenClassroomDetail={s.handleOpenDetail}
            onBroadcast={s.handleOpenBroadcast}
          />
        )
      )}

      {s.mainTab === "global" && (
        <GlobalStudentsTable
          students={s.globalStudentsState.students}
          courses={s.globalStudentsState.courses}
          total={s.globalStudentsState.total}
          page={s.globalStudentsState.page}
          pageSize={s.globalStudentsState.pageSize}
          onPageChange={s.globalStudentsState.setPage}
          searchQuery={s.globalStudentsState.searchQuery}
          onSearchChange={s.globalStudentsState.setSearchQuery}
          planFilter={s.globalStudentsState.planFilter}
          onPlanFilterChange={s.globalStudentsState.setPlanFilter}
          levelFilter={s.globalStudentsState.levelFilter}
          onLevelFilterChange={s.globalStudentsState.setLevelFilter}
          courseFilter={s.globalStudentsState.courseFilter}
          onCourseFilterChange={s.globalStudentsState.setCourseFilter}
          allowCoursePurchaseFilter
          onSelectStudent={(st) => router.push(`/teacher/students/${st.id}`)}
          isLoading={s.globalStudentsState.isLoading}
        />
      )}

      <BroadcastClassroomModal
        classroom={s.broadcastClassroom}
        isOpen={!!s.broadcastClassroom}
        onClose={s.handleCloseBroadcast}
        onSuccess={() => s.triggerToast("¡Aviso publicado con éxito a los alumnos!")}
      />
    </div>
  );
}
