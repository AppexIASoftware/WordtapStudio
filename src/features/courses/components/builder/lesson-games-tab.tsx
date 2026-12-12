"use client";

import { useState } from "react";
import { AlertCircle, Info, Plus } from "lucide-react";
import { CoursesSkeleton } from "@/features/courses/components/skeleton";
import { useLessonGames } from "../../hooks/use-lesson-games";
import { LessonGamesList } from "./lesson-games-list";
import { LessonGamePicker } from "./lesson-game-picker";
import { GameDesigner } from "./game-designer";
import { LessonItem } from "@/features/courses/types";
import type { LessonGameDTO } from "@/services/api";
import { ConfirmActionModal, CONFIRM_ACTION_VARIANT } from "@/components/ui/confirm-action-modal";

interface LessonGamesTabProps {
  lessonId: string;
  lessonTitle?: string;
  lessonItems?: LessonItem[];
  courseId?: string;
  courseLevel?: string;
  canEdit: boolean;
  includeMine: boolean;
  isAdmin?: boolean;
  readOnlyReason: string | null;
  onToast: (message: string) => void;
  onContentChanged?: () => void;
}

export function LessonGamesTab({
  lessonId,
  lessonTitle,
  lessonItems,
  courseId,
  courseLevel = "",
  canEdit,
  includeMine,
  isAdmin = false,
  readOnlyReason,
  onToast,
  onContentChanged,
}: LessonGamesTabProps) {
  const [isDesigning, setIsDesigning] = useState(false);
  const [editingGame, setEditingGame] = useState<LessonGameDTO | null>(null);
  const {
    linkedGames,
    availableMine,
    availableGlobal,
    isLoading,
    error,
    busyGameId,
    linkGame,
    unlinkGame,
    setRequired,
    moveGame,
    reload,
  } = useLessonGames({
    lessonId,
    enabled: Boolean(lessonId),
    includeMine,
    onToast,
    onContentChanged,
  });
  const [pendingUnlinkGame, setPendingUnlinkGame] = useState<LessonGameDTO | null>(null);

  const handleRequestUnlink = (gameId: string) => {
    const target = linkedGames.find((game) => game.game_id === gameId);
    if (target) setPendingUnlinkGame(target);
  };

  const handleConfirmUnlink = async () => {
    if (!pendingUnlinkGame) return;
    await unlinkGame(pendingUnlinkGame.game_id);
    setPendingUnlinkGame(null);
  };

  // Si está en modo diseño o edición, ocupa todo el canvas con el diseñador en pantalla completa
  if (isDesigning || editingGame) {
    return (
      <div className="p-5 md:p-6">
        <GameDesigner
          lessonId={lessonId}
          lessonTitle={lessonTitle}
          lessonItems={lessonItems}
          courseId={courseId}
          courseLevel={courseLevel}
          isAdmin={isAdmin}
          initialGame={editingGame}
          onBack={() => {
            setIsDesigning(false);
            setEditingGame(null);
          }}
          onSuccess={(gameTitle) => {
            onToast(
              editingGame
                ? `Actividad "${gameTitle}" actualizada con éxito.`
                : `Actividad "${gameTitle}" creada y vinculada con éxito.`
            );
            setIsDesigning(false);
            setEditingGame(null);
            void reload();
          }}
        />
      </div>
    );
  }

  return (
    <div className="p-5 md:p-6 space-y-5">
      <header>
        <h3 className="text-base font-bold text-white">
          Minijuegos de esta lección
        </h3>
        <p className="text-xs text-slate-muted mt-0.5">
          Vincula actividades del catálogo y define el orden en que las recibe
          el alumno.
        </p>
      </header>

      {readOnlyReason && (
        <div className="flex items-start gap-2 rounded-xl border border-blue-500/20 bg-blue-500/10 px-3 py-2.5 text-[11px] text-blue-200">
          <Info className="w-4 h-4 text-blue-300 flex-shrink-0 mt-0.5" />
          <span>{readOnlyReason}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-[11px] text-rose-200">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-300 flex-shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={() => void reload()}
            className="px-2.5 py-1 rounded-lg border border-rose-500/30 text-rose-100 font-bold hover:bg-rose-500/20 transition-colors cursor-pointer flex-shrink-0"
          >
            Reintentar
          </button>
        </div>
      )}

      <div
        className={
          canEdit
            ? "grid grid-cols-1 xl:grid-cols-2 gap-5 items-start"
            : "space-y-5"
        }
      >
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white uppercase tracking-wide">
              En esta lección
            </h4>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-brand/10 text-emerald-brand border border-emerald-brand/20">
              {linkedGames.length}
            </span>
          </div>

          {isLoading ? (
            <CoursesSkeleton variant="list" count={3} />
          ) : (
            <LessonGamesList
              games={linkedGames}
              canEdit={canEdit}
              busyGameId={busyGameId}
              onMove={moveGame}
              onToggleRequired={setRequired}
              onUnlink={handleRequestUnlink}
              onEdit={(game) => setEditingGame(game)}
            />
          )}
        </section>

        {canEdit && (
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-white uppercase tracking-wide">
                Agregar minijuego
              </h4>
              <button
                type="button"
                onClick={() => setIsDesigning(true)}
                className="px-2.5 py-1 rounded-xl bg-emerald-brand text-canvas font-bold text-[11px] flex items-center gap-1 hover:bg-mint-brand transition-colors cursor-pointer shadow-sm flex-shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Diseñar para esta lección</span>
              </button>
            </div>
            <LessonGamePicker
              mine={availableMine}
              globalGames={availableGlobal}
              courseLevel={courseLevel}
              includeMine={includeMine}
              busyGameId={busyGameId}
              onLink={linkGame}
            />
          </section>
        )}
      </div>

      <ConfirmActionModal
        isOpen={!!pendingUnlinkGame}
        title="Desvincular minijuego"
        entityLabel={pendingUnlinkGame?.title}
        description="La actividad dejará de aparecer en esta lección. El minijuego no se elimina del catálogo y podrá volver a vincularse cuando quieras."
        confirmLabel="Desvincular"
        submittingLabel="Desvinculando..."
        variant={CONFIRM_ACTION_VARIANT.WARNING}
        isSubmitting={pendingUnlinkGame ? busyGameId === pendingUnlinkGame.game_id : false}
        onClose={() => setPendingUnlinkGame(null)}
        onConfirm={handleConfirmUnlink}
      />
    </div>
  );
}
