"use client";

import { useState } from "react";
import { Loader2, Trash2, Edit } from "lucide-react";
import { Lesson } from "@/features/courses/types";
import { ConfirmActionModal, CONFIRM_ACTION_VARIANT } from "@/components/ui/confirm-action-modal";

interface EditLessonModalProps {
  isOpen: boolean;
  lesson: Lesson;
  onClose: () => void;
  onSave: (lessonId: string, title: string, subtitle: string, duration: string) => Promise<void>;
  onDelete: (lessonId: string) => Promise<void>;
}

export function EditLessonModal({
  isOpen,
  lesson,
  onClose,
  onSave,
  onDelete,
}: EditLessonModalProps) {
  const [title, setTitle] = useState(lesson.title);
  const [subtitle, setSubtitle] = useState(lesson.subtitle);
  const [duration, setDuration] = useState(lesson.duration);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const lessonKey = `${isOpen}:${lesson.id}:${lesson.title}:${lesson.subtitle}:${lesson.duration}`;
  const [prevLessonKey, setPrevLessonKey] = useState(lessonKey);
  if (prevLessonKey !== lessonKey) {
    setPrevLessonKey(lessonKey);
    setTitle(lesson.title);
    setSubtitle(lesson.subtitle);
    setDuration(lesson.duration);
    setError(null);
  }

  const changedLabels = [
    title.trim() !== lesson.title.trim() ? "Título" : null,
    subtitle.trim() !== lesson.subtitle.trim() ? "Subtítulo" : null,
    duration !== lesson.duration ? "Duración" : null,
  ].filter((label): label is string => label !== null);
  const isDirty = changedLabels.length > 0;

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDirty) return;
    setShowSaveConfirm(true);
  };

  const executeSave = async () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError("El título de la lección es obligatorio.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await onSave(lesson.id, cleanTitle, subtitle.trim(), duration);
      setShowSaveConfirm(false);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error al actualizar lección");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteRequest = () => {
    setDeleteError(null);
    setShowDeleteConfirm(true);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    setError(null);
    try {
      await onDelete(lesson.id);
      setShowDeleteConfirm(false);
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error al eliminar lección";
      setDeleteError(message);
      setError(message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-card border border-border-default rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-border-default pb-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Edit className="w-4 h-4 text-emerald-brand" />
            <span>Editar Lección</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-muted hover:text-white text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>

        {error && (
          <p className="text-xs text-rose-400 bg-rose-500/10 p-2.5 rounded-lg border border-rose-500/20">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-[11px] font-mono text-slate-subtle block mb-1">
              Título de la Lección
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-canvas border border-border-default text-white focus:outline-none focus:border-emerald-brand"
            />
          </div>

          <div>
            <label className="text-[11px] font-mono text-slate-subtle block mb-1">
              Subtítulo / Objetivo
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-canvas border border-border-default text-white focus:outline-none focus:border-emerald-brand"
            />
          </div>

          <div>
            <label className="text-[11px] font-mono text-slate-subtle block mb-1">
              Duración Estimada
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-canvas border border-border-default text-white focus:outline-none focus:border-emerald-brand"
            >
              <option value="5 min">5 min</option>
              <option value="10 min">10 min</option>
              <option value="15 min">15 min</option>
              <option value="20 min">20 min</option>
              <option value="30 min">30 min</option>
            </select>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-border-default">
            <button
              type="button"
              onClick={handleDeleteRequest}
              disabled={isDeleting || isSubmitting}
              className="px-3 py-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
              <span>Eliminar</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs text-slate-muted hover:text-white rounded-xl bg-canvas border border-border-default cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !title.trim() || !isDirty}
                className="px-4 py-2 text-xs rounded-xl bg-emerald-brand text-canvas font-bold hover:bg-mint-brand transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Guardar</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>

    <ConfirmActionModal
      isOpen={showDeleteConfirm}
      title="Eliminar lección"
      entityLabel={lesson.title}
      description="Se eliminará esta lección junto con todas sus tarjetas. Esta acción no se puede deshacer."
      confirmLabel="Eliminar lección"
      submittingLabel="Eliminando..."
      variant={CONFIRM_ACTION_VARIANT.DESTRUCTIVE}
      isSubmitting={isDeleting}
      errorMsg={deleteError}
      onClose={() => setShowDeleteConfirm(false)}
      onConfirm={handleDelete}
    />

    <ConfirmActionModal
      isOpen={showSaveConfirm}
      title="Guardar cambios de la lección"
      entityLabel={lesson.title}
      description={`Se actualizarán los siguientes campos: ${changedLabels.join(", ")}.`}
      confirmLabel="Guardar cambios"
      submittingLabel="Guardando..."
      variant={CONFIRM_ACTION_VARIANT.SUCCESS}
      isSubmitting={isSubmitting}
      errorMsg={error}
      onClose={() => setShowSaveConfirm(false)}
      onConfirm={executeSave}
    />
    </>
  );
}
