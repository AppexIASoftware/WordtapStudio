"use client";

import { useEffect, useState } from "react";
import { useSpeak } from "@/hooks/use-speak";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  X,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  UserCheck,
  MessageSquare,
  Smartphone,
  BookOpen,
  FileText,
  ExternalLink,
  PauseCircle,
  Plus,
  Minus,
  Pencil,
  ArrowUpDown,
  SlidersHorizontal,
} from "lucide-react";
import { ModeratorPR } from "@/features/moderation/types";
import {
  DIFF_CHANGE_KIND,
  type DiffChangeKind,
} from "@/features/moderation/utils/diff-inspector";
import { PublishCourseModal } from "./publish-course-modal";
import { ReassignReviewerModal } from "./reassign-reviewer-modal";
import { RejectCourseModal } from "./reject-course-modal";
import { RequestChangesModal } from "./request-changes-modal";
import { SuspendReviewModal } from "./suspend-review-modal";
import { CurriculumPreviewTab } from "./curriculum-preview-tab";
import { FeedbackTextRenderer } from "@/components/ui/feedback-text-renderer";
import { PlaytestDrawer } from "@/features/games/components/playtest-drawer";
import { Lesson } from "@/features/courses/types";
import { getCourseDetailApi } from "@/services/api";
import { mapApiLessonToLesson } from "@/features/courses/utils/course-mapper";

const PR_STATUS = {
  OPEN: "open",
  IN_REVIEW: "in_review",
  APPROVED: "approved",
  CHANGES_REQUESTED: "changes_requested",
  REJECTED: "rejected",
  WITHDRAWN: "withdrawn",
} as const;

const DIFF_KIND_STYLE: Record<
  DiffChangeKind,
  { label: string; badge: string; accent: string; icon: typeof Plus }
> = {
  [DIFF_CHANGE_KIND.ADDED]: {
    label: "Agregada",
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    accent: "border-l-emerald-400",
    icon: Plus,
  },
  [DIFF_CHANGE_KIND.REMOVED]: {
    label: "Eliminada",
    badge: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    accent: "border-l-rose-400",
    icon: Minus,
  },
  [DIFF_CHANGE_KIND.EDITED]: {
    label: "Editada",
    badge: "bg-blue-500/15 text-blue-300 border-blue-500/30",
    accent: "border-l-blue-400",
    icon: Pencil,
  },
  [DIFF_CHANGE_KIND.REORDERED]: {
    label: "Reordenada",
    badge: "bg-slate-500/15 text-slate-300 border-slate-500/30",
    accent: "border-l-slate-400",
    icon: ArrowUpDown,
  },
  [DIFF_CHANGE_KIND.COURSE]: {
    label: "Curso",
    badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    accent: "border-l-amber-400",
    icon: SlidersHorizontal,
  },
  [DIFF_CHANGE_KIND.GENERIC]: {
    label: "Cambio",
    badge: "bg-slate-500/15 text-slate-300 border-slate-500/30",
    accent: "border-l-slate-500",
    icon: FileText,
  },
};

const CAN_REVIEW_STATUS: Record<ModeratorPR["status"], boolean> = {
  [PR_STATUS.OPEN]: true,
  [PR_STATUS.IN_REVIEW]: true,
  [PR_STATUS.APPROVED]: false,
  [PR_STATUS.CHANGES_REQUESTED]: false,
  [PR_STATUS.REJECTED]: false,
  [PR_STATUS.WITHDRAWN]: false,
};

interface ApprovalAuditDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activePr: ModeratorPR | null;
  thread: { sender: string; text: string; time: string; isMod: boolean }[];
  showPublishModal: boolean;
  setShowPublishModal: (open: boolean) => void;
  showReassignModal: boolean;
  setShowReassignModal: (open: boolean) => void;
  showRejectModal: boolean;
  setShowRejectModal: (open: boolean) => void;
  showRequestChangesModal: boolean;
  setShowRequestChangesModal: (open: boolean) => void;
  showSuspendModal: boolean;
  setShowSuspendModal: (open: boolean) => void;
  onPublish: () => void | Promise<void>;
  onRequestChanges: (feedback: string) => void | Promise<void>;
  onReject: (feedback: string) => void | Promise<void>;
  onReassign: (reviewerName: string) => void | Promise<void>;
  onSuspendToReview: (reason: string) => Promise<{ ok: boolean; error?: string }>;
}

export function ApprovalAuditDrawer({
  isOpen,
  onClose,
  activePr,
  thread,
  showPublishModal,
  setShowPublishModal,
  showReassignModal,
  setShowReassignModal,
  showRejectModal,
  setShowRejectModal,
  showRequestChangesModal,
  setShowRequestChangesModal,
  showSuspendModal,
  setShowSuspendModal,
  onPublish,
  onRequestChanges,
  onReject,
  onReassign,
  onSuspendToReview,
}: ApprovalAuditDrawerProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");
  const approvalsPath = isAdminRoute ? "/admin/approvals" : "/moderator/approvals";
  const catalogPath = isAdminRoute ? "/admin/courses" : "/moderator/courses";
  const canDecide = activePr ? CAN_REVIEW_STATUS[activePr.status] : false;
  const [activeTab, setActiveTab] = useState<"curriculum" | "verdict">("curriculum");
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [isLoadingLessons, setIsLoadingLessons] = useState(false);
  const [isPlaytestOpen, setIsPlaytestOpen] = useState(false);
  const [playtestLesson, setPlaytestLesson] = useState<Lesson | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Carga asíncrona no-bloqueante del árbol curricular
  useEffect(() => {
    let isMounted = true;

    const loadCourse = async () => {
      if (!isOpen || !activePr?.courseId) {
        setLessons([]);
        return;
      }
      setIsLoadingLessons(true);
      try {
        const res = await getCourseDetailApi(activePr.courseId, { audit: true });
        if (!isMounted) return;

        if (res.data?.lessons && res.data.lessons.length > 0) {
          setLessons(res.data.lessons.map(mapApiLessonToLesson));
        } else {
          setLessons([]);
        }
      } catch {
        if (!isMounted) return;
        setLessons([]);
      } finally {
        if (isMounted) setIsLoadingLessons(false);
      }
    };

    void loadCourse();

    return () => {
      isMounted = false;
    };
  }, [isOpen, activePr?.courseId]);

  const speak = useSpeak();

  const handleOpenPlaytest = (lesson: Lesson) => {
    setPlaytestLesson(lesson);
    setIsPlaytestOpen(true);
  };

  if (!isOpen || !activePr) return null;

  const diffKindCounts = activePr.diffItems.reduce<Partial<Record<DiffChangeKind, number>>>(
    (acc, item) => {
      const kind = item.kind ?? DIFF_CHANGE_KIND.GENERIC;
      acc[kind] = (acc[kind] ?? 0) + 1;
      return acc;
    },
    {}
  );
  const diffSummaryChips = (
    [
      DIFF_CHANGE_KIND.ADDED,
      DIFF_CHANGE_KIND.EDITED,
      DIFF_CHANGE_KIND.REMOVED,
      DIFF_CHANGE_KIND.REORDERED,
      DIFF_CHANGE_KIND.COURSE,
      DIFF_CHANGE_KIND.GENERIC,
    ] as DiffChangeKind[]
  ).filter((kind) => (diffKindCounts[kind] ?? 0) > 0);

  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-40 flex justify-end animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl lg:max-w-3xl bg-card border-l border-border-default h-full flex flex-col shadow-2xl relative animate-in slide-in-from-right duration-200 text-xs"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera Fijada */}
        <div className="p-5 border-b border-border-default bg-canvas/80 backdrop-blur-md flex flex-col gap-3 sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-mint-brand">{activePr.id}</span>
              <span
                className={`text-xs font-mono px-2 py-0.5 rounded border ${
                  activePr.status === "in_review"
                    ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                    : activePr.status === "approved"
                    ? "bg-emerald-brand/20 text-emerald-brand border-emerald-brand/30"
                    : "bg-amber-500/20 text-amber-300 border-amber-500/30"
                }`}
              >
                {activePr.statusLabel}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-card border border-border-default hover:border-slate-400 text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Cerrar auditoría (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white">{activePr.title}</h3>
            <p className="text-xs text-slate-muted mt-0.5">
              Docente: <strong className="text-slate-200">{activePr.author}</strong> ({activePr.authorEmail}) • {activePr.summary}
            </p>
          </div>

          {/* Barra de Acciones de Inspección y Dictamen */}
          <div className="space-y-2.5 pt-2.5 border-t border-border-default/60">
            <div className="flex flex-wrap items-center gap-2">
              {lessons.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleOpenPlaytest(lessons[0])}
                  className="px-3 py-1.5 rounded-xl bg-card border border-emerald-brand/50 hover:border-emerald-brand text-emerald-brand hover:bg-emerald-brand/10 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                  title="Abrir Simulador Móvil de Playtest con las lecciones reales del curso"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Playtest Móvil</span>
                </button>
              )}

              {activePr.courseId && (
                <Link
                  href={`/moderator/courses?courseId=${activePr.courseId}&pr=${activePr.id}&from=${approvalsPath}`}
                  className="px-3 py-1.5 rounded-xl bg-card border border-blue-500/40 hover:border-blue-500 text-blue-300 hover:text-white hover:bg-blue-500/10 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                  title="Abrir en vista de pantalla completa tipo Creador de Cursos (Solo Lectura)"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Vista Completa (Creador)</span>
                </Link>
              )}

              {canDecide && (
                <button
                  type="button"
                  onClick={() => setShowReassignModal(true)}
                  className="px-3 py-1.5 rounded-xl bg-canvas border border-border-default hover:border-blue-400 text-xs font-medium text-slate-300 transition-colors flex items-center gap-1.5 cursor-pointer ml-auto"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Reasignar</span>
                </button>
              )}

              {activePr.status === PR_STATUS.APPROVED && (
                <div className="flex flex-wrap items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setShowSuspendModal(true)}
                    className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 hover:border-amber-400 text-xs font-semibold text-amber-300 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <PauseCircle className="w-3.5 h-3.5" />
                    <span>Suspender & Enviar a Revisión</span>
                  </button>
                  <Link
                    href={catalogPath}
                    className="px-3 py-1.5 rounded-xl bg-emerald-brand/10 border border-emerald-brand/30 hover:border-emerald-brand text-xs font-semibold text-emerald-brand transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Ver en Catálogo</span>
                  </Link>
                </div>
              )}
            </div>

            {canDecide && (
              <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setShowRejectModal(true)}
                className="px-3 py-2 rounded-xl bg-card border border-rose-500/30 hover:border-rose-500 text-xs font-semibold text-rose-400 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Rechazar</span>
              </button>

              <button
                type="button"
                onClick={() => setShowRequestChangesModal(true)}
                className="px-3 py-2 rounded-xl bg-card border border-amber-500/30 hover:border-amber-500 text-xs font-semibold text-amber-400 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Pedir Cambios</span>
              </button>

              <button
                type="button"
                onClick={() => setShowPublishModal(true)}
                className="px-3.5 py-2 rounded-xl bg-emerald-brand text-canvas font-bold text-xs hover:bg-mint-brand transition-colors flex items-center justify-center gap-1.5 shadow-glow-emerald cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Aprobar & Publicar</span>
              </button>
              </div>
            )}
            {!canDecide && (
              <p className="text-[11px] text-slate-muted font-mono">
                {activePr.status === PR_STATUS.APPROVED
                  ? "Curso aprobado y publicado en el catálogo oficial."
                  : "Dictamen emitido — a la espera de actualización por parte del docente."}
              </p>
            )}
          </div>
        </div>

        {/* Pestañas de Navegación del Drawer */}
        <div className="flex items-center gap-2 px-5 border-b border-border-default bg-canvas/40">
          <button
            type="button"
            onClick={() => setActiveTab("curriculum")}
            className={`px-3 py-2.5 border-b-2 font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "curriculum"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Contenido Curricular</span>
            <span className="px-1.5 py-0.2 rounded-full bg-blue-500/20 text-blue-300 font-mono text-[10px]">
              {lessons.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("verdict")}
            className={`px-3 py-2.5 border-b-2 font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "verdict"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Dictamen & Feedback</span>
            {activePr.diffItems.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-card text-slate-300 font-mono text-[10px]">
                {activePr.diffItems.length}
              </span>
            )}
          </button>
        </div>

        {/* Cuerpo con Scroll de Auditoría */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {activeTab === "curriculum" ? (
            <CurriculumPreviewTab
              courseTitle={activePr.title}
              lessons={lessons}
              isLoading={isLoadingLessons}
              onPlaytestLesson={handleOpenPlaytest}
              onSpeak={speak}
            />
          ) : (
            <>
              {/* Comparación Visual del Diff */}
              <div className="p-4 rounded-2xl bg-canvas border border-border-default space-y-3">
                <div className="flex items-center justify-between border-b border-border-default pb-2">
                  <span className="font-mono text-slate-subtle font-bold uppercase text-[10px]">
                    Cambios Detectados en el Curso
                  </span>
                  <span className="px-2 py-0.5 rounded bg-card text-slate-400 font-mono text-[10px]">
                    {activePr.diffItems.length}{" "}
                    {activePr.diffItems.length === 1 ? "cambio" : "cambios"}
                  </span>
                </div>

                {diffSummaryChips.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {diffSummaryChips.map((kind) => {
                      const style = DIFF_KIND_STYLE[kind];
                      const Icon = style.icon;
                      return (
                        <span
                          key={kind}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${style.badge}`}
                        >
                          <Icon className="w-3 h-3" />
                          {diffKindCounts[kind]} {style.label}
                          {diffKindCounts[kind] === 1 ? "" : "s"}
                        </span>
                      );
                    })}
                  </div>
                )}

                <div className="space-y-2">
                  {activePr.diffItems.length === 0 ? (
                    <p className="text-slate-400 text-xs px-1 py-2">
                      Sin cambios detectados en esta solicitud.
                    </p>
                  ) : (
                    activePr.diffItems.map((item, idx) => {
                      const kind = item.kind ?? DIFF_CHANGE_KIND.GENERIC;
                      const style = DIFF_KIND_STYLE[kind];
                      const Icon = style.icon;
                      const hasDetail =
                        item.original && item.original !== "Versión anterior";
                      return (
                        <div
                          key={idx}
                          className={`flex gap-3 p-3 rounded-xl bg-card border border-border-default border-l-4 ${style.accent}`}
                        >
                          <span
                            className={`inline-flex items-center justify-center w-7 h-7 rounded-lg border flex-shrink-0 ${style.badge}`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`inline-flex items-center px-1.5 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-wide ${style.badge}`}
                              >
                                {style.label}
                              </span>
                              {item.lesson && (
                                <span className="text-slate-subtle text-[10px] font-semibold uppercase tracking-wide">
                                  {item.lesson}
                                </span>
                              )}
                            </div>
                            <p className="text-slate-100 text-xs font-semibold break-words">
                              {item.field}
                            </p>
                            {hasDetail && (
                              <p className="text-slate-400 text-[11px] break-words">
                                {item.original}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Hilo de Feedback Pedagógico */}
              <div className="p-4 rounded-2xl bg-card border border-border-default space-y-3 shadow-sm">
                <div className="flex items-center gap-2 border-b border-border-default pb-2">
                  <MessageSquare className="w-4 h-4 text-blue-400" />
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    Hilo de Feedback Pedagógico
                  </h4>
                </div>

                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {thread.map((msg, i) => (
                    <div
                      key={i}
                      className={`p-3 rounded-xl border text-xs space-y-1 ${
                        msg.isMod
                          ? "bg-blue-500/10 border-blue-500/30 ml-4"
                          : "bg-canvas border-border-default mr-4"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <strong className={msg.isMod ? "text-blue-300" : "text-emerald-brand"}>
                          {msg.sender}
                        </strong>
                        <span className="text-slate-subtle font-mono text-[10px]">{msg.time}</span>
                      </div>
                      <FeedbackTextRenderer text={msg.text} />
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-border-default/50 text-[11px] text-slate-400">
                  <span>Dictamen oficial emitido por el equipo de moderación.</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modales de Decisión */}
        <PublishCourseModal
          isOpen={showPublishModal}
          onClose={() => setShowPublishModal(false)}
          onConfirm={onPublish}
          activePr={activePr}
        />

        <ReassignReviewerModal
          isOpen={showReassignModal}
          onClose={() => setShowReassignModal(false)}
          onConfirm={onReassign}
        />

        <RejectCourseModal
          isOpen={showRejectModal}
          onClose={() => setShowRejectModal(false)}
          onConfirm={onReject}
          activePr={activePr}
        />

        <RequestChangesModal
          isOpen={showRequestChangesModal}
          onClose={() => setShowRequestChangesModal(false)}
          onConfirm={onRequestChanges}
          activePr={activePr}
        />

        <SuspendReviewModal
          isOpen={showSuspendModal}
          onClose={() => setShowSuspendModal(false)}
          onConfirm={onSuspendToReview}
          activePr={activePr}
        />

        {/* Simulador Playtest Móvil Integrado */}
        {isPlaytestOpen && playtestLesson && (
          <PlaytestDrawer
            isOpen={isPlaytestOpen}
            currentLesson={playtestLesson}
            onClose={() => setIsPlaytestOpen(false)}
            onSpeak={speak}
          />
        )}
      </div>
    </div>
  );
}
