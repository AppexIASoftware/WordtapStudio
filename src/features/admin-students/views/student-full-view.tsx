"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  GraduationCap,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  ApiReinforceTermInput,
  getAdminStudentDetailApi,
  getAdminStudentVocabularyApi,
  reinforceAdminStudentApi,
  updateAdminStudentStatusApi,
  VOCAB_FILTER,
  VocabFilter,
} from "@/services/api";
import { ToastNotification } from "@/components/ui/toast-notification";
import {
  STUDENT_STATUS_ACTION,
  StudentStatusAction,
  StudentStatusModal,
} from "../components/status-modal";
import { StudentVocabularyTable } from "../components/vocabulary-table";
import { ReinforceModal } from "../components/reinforce-modal";
import { FullMetricsGrid } from "../components/full-metrics-grid";
import { FullEnrollmentsGrid } from "../components/full-enrollments-grid";

interface StudentFullViewProps {
  studentId: string;
  basePath?: string;
  canManageStatus?: boolean;
  canSendReinforce?: boolean;
  showDeviceCounters?: boolean;
  showClassrooms?: boolean;
  fetchDetail?: typeof getAdminStudentDetailApi;
  fetchVocabulary?: typeof getAdminStudentVocabularyApi;
  sendReinforce?: typeof reinforceAdminStudentApi;
}

const VOCAB_PAGE_SIZE = 15;

export function StudentFullView({
  studentId,
  basePath = "/admin/students",
  canManageStatus = true,
  canSendReinforce = true,
  showDeviceCounters = true,
  showClassrooms = false,
  fetchDetail = getAdminStudentDetailApi,
  fetchVocabulary = getAdminStudentVocabularyApi,
  sendReinforce = reinforceAdminStudentApi,
}: StudentFullViewProps) {
  const searchParams = useSearchParams();
  const classId = searchParams.get("classId");
  const rawFrom = searchParams.get("from");
  const safeFrom = rawFrom && rawFrom.startsWith("/") && !rawFrom.startsWith("//") ? rawFrom : null;
  const backHref =
    safeFrom ||
    (classId && basePath === "/teacher/students"
      ? `${basePath}?view=detail&classId=${encodeURIComponent(classId)}&tab=students`
      : basePath);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [statusAction, setStatusAction] = useState<StudentStatusAction | null>(
    null
  );
  const [showReinforceModal, setShowReinforceModal] = useState(false);
  const [vocabFilter, setVocabFilter] = useState<VocabFilter>(VOCAB_FILTER.ALL);
  const [vocabSearch, setVocabSearch] = useState("");
  const [vocabCourseId, setVocabCourseId] = useState("");
  const [vocabPage, setVocabPage] = useState(1);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const detailQuery = useQuery({
    queryKey: ["students", "detail", basePath, studentId],
    queryFn: async () => {
      const res = await fetchDetail(studentId);
      if (res.error || !res.data) {
        throw new Error(
          res.error || "No se pudo cargar la ficha del estudiante."
        );
      }
      return res.data;
    },
  });

  const vocabQuery = useQuery({
    queryKey: [
      "students",
      "vocabulary",
      basePath,
      studentId,
      vocabFilter,
      vocabSearch,
      vocabCourseId,
      vocabPage,
    ],
    enabled: Boolean(detailQuery.data),
    queryFn: async () => {
      const res = await fetchVocabulary(studentId, {
        filter: vocabFilter,
        q: vocabSearch,
        course_id: vocabCourseId || undefined,
        limit: VOCAB_PAGE_SIZE,
        offset: (vocabPage - 1) * VOCAB_PAGE_SIZE,
      });
      if (res.error || !res.data) {
        throw new Error(res.error || "No se pudo cargar el vocabulario.");
      }
      return res.data;
    },
  });

  const handleConfirmStatus = async (nextIsActive: boolean) => {
    const res = await updateAdminStudentStatusApi(studentId, nextIsActive);
    if (res.error) throw new Error(res.error);
    setStatusAction(null);
    await detailQuery.refetch();
    triggerToast(
      nextIsActive
        ? `Cuenta de ${res.data?.name || "alumno"} reactivada`
        : `Cuenta de ${res.data?.name || "alumno"} suspendida`
    );
  };

  const handleConfirmReinforce = async (payload: {
    terms: ApiReinforceTermInput[];
    game_key: string;
    title: string;
    message: string;
  }) => {
    const res = await sendReinforce(studentId, payload);
    if (res.error || !res.data) {
      throw new Error(
        res.error || "No se pudo enviar el refuerzo al estudiante."
      );
    }
    setShowReinforceModal(false);
    await Promise.all([detailQuery.refetch(), vocabQuery.refetch()]);
    triggerToast(
      `Refuerzo programado (${res.data.terms_scheduled} término(s), ${res.data.devices_notified} aviso(s) enviados)`
    );
  };

  const student = detailQuery.data;

  const reinforceCandidates = (
    vocabQuery.data?.items?.length
      ? vocabQuery.data.items
      : student?.sm2_summary?.weak_terms ?? []
  )
    .map((t) => ({
      item_id: t.item_id,
      item_kind: t.item_kind,
      term: t.term,
      translation: t.translation,
      fail_rate_percent: t.fail_rate_percent,
      status:
        "status" in t && typeof t.status === "string" ? t.status : "difficult",
    }))
    .sort((a, b) => Number(a.status === "mastered") - Number(b.status === "mastered"));

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <ToastNotification message={toastMessage} variant="emerald" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            className="p-2 rounded-xl bg-card border border-border-default text-slate-muted hover:text-white"
            aria-label={
              safeFrom?.startsWith("/teacher/monetization")
                ? "Volver a Monetización"
                : classId
                ? "Volver al aula"
                : "Volver al directorio"
            }
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">
              {student ? student.name : "Ficha del Estudiante"}
            </h1>
            <p className="text-xs text-slate-muted">
              {student
                ? `${student.email} · Nivel ${student.learning_level} · Plan ${student.access_tier}`
                : "Supervisión integral de progreso, repaso y notificaciones."}
            </p>
          </div>
        </div>

        {student && (
          <div className="flex flex-wrap items-center gap-2">
            {canSendReinforce && (
              <button
                type="button"
                onClick={() => setShowReinforceModal(true)}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-canvas text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Enviar Repaso / Refuerzo</span>
              </button>
            )}
            {canManageStatus &&
              (student.is_active ? (
                <button
                  type="button"
                  onClick={() => setStatusAction(STUDENT_STATUS_ACTION.SUSPEND)}
                  className="px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-xs font-semibold text-red-400 flex items-center gap-1.5 cursor-pointer"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Suspender</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setStatusAction(STUDENT_STATUS_ACTION.REACTIVATE)
                  }
                  className="px-3.5 py-2 rounded-xl bg-emerald-brand/15 hover:bg-emerald-brand/25 border border-emerald-brand/30 text-xs font-semibold text-emerald-brand flex items-center gap-1.5 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Reactivar</span>
                </button>
              ))}
          </div>
        )}
      </div>

      {detailQuery.isLoading ? (
        <div className="space-y-5 animate-pulse">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-2xl bg-card border border-border-default"
              />
            ))}
          </div>
          <div className="h-72 rounded-2xl bg-card border border-border-default" />
        </div>
      ) : detailQuery.isError || !student ? (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>
            {detailQuery.error instanceof Error
              ? detailQuery.error.message
              : "No se pudo cargar la información del estudiante."}
          </span>
        </div>
      ) : (
        <>
          <FullMetricsGrid
            student={student}
            showDeviceCounters={showDeviceCounters}
          />

          <StudentVocabularyTable
            items={vocabQuery.data?.items ?? []}
            total={vocabQuery.data?.total ?? 0}
            page={vocabPage}
            pageSize={VOCAB_PAGE_SIZE}
            filter={vocabFilter}
            search={vocabSearch}
            courses={vocabQuery.data?.courses}
            selectedCourseId={vocabCourseId}
            isLoading={vocabQuery.isLoading}
            onFilterChange={(next) => {
              setVocabFilter(next);
              setVocabPage(1);
            }}
            onSearchChange={(next) => {
              setVocabSearch(next);
              setVocabPage(1);
            }}
            onCourseChange={(next) => {
              setVocabCourseId(next);
              setVocabPage(1);
            }}
            onPageChange={setVocabPage}
          />

          <FullEnrollmentsGrid
            courses={student.courses}
            classrooms={student.classrooms}
            showClassrooms={showClassrooms}
          />
        </>
      )}

      {student && canManageStatus && statusAction && (
        <StudentStatusModal
          studentName={student.name}
          studentEmail={student.email}
          action={statusAction}
          onConfirm={handleConfirmStatus}
          onClose={() => setStatusAction(null)}
        />
      )}

      {student && canSendReinforce && showReinforceModal && (
        <ReinforceModal
          studentName={student.name}
          studentEmail={student.email}
          terms={reinforceCandidates}
          onConfirm={handleConfirmReinforce}
          onClose={() => setShowReinforceModal(false)}
        />
      )}
    </div>
  );
}
